package main

import (
	"context"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"regexp"
	"strconv"
	"sync"
	"time"
)

const (
	imageWebPContentType = "image/webp"

	// maxDeleteKeys caps DELETE /objects fan-out (one request per key upstream).
	maxDeleteKeys = 100
	// maxDeleteBodyBytes bounds the JSON body of DELETE /objects.
	maxDeleteBodyBytes = 1 << 20
	// maxMultipartOverhead is added on top of files*MaxPhotoBytes for the
	// overall MaxBytesReader cap so multipart boundaries and headers fit while
	// an oversized request still cannot exhaust memory.
	maxMultipartOverhead = 1 << 20
	// cleanupTimeout bounds best-effort deletes (upload rollback, DELETE /objects).
	cleanupTimeout = 15 * time.Second
)

// objectKeyPattern is the whitelist for GET /files/{key...}: only processed photo
// variants can be read, which blocks path traversal and arbitrary object access.
var objectKeyPattern = regexp.MustCompile(`^photos/[a-zA-Z0-9-]+/[0-9]+-(large|thumb)\.webp$`)

// UploadedPhotoResult is one photo entry in the POST /uploads response.
type UploadedPhotoResult struct {
	Large  StoredObject `json:"large"`
	Thumb  StoredObject `json:"thumb"`
	Width  int          `json:"width"`
	Height int          `json:"height"`
	Exif   PhotoExif    `json:"exif"`
}

type uploadResponse struct {
	Provider string                `json:"provider"`
	Photos   []UploadedPhotoResult `json:"photos"`
}

type healthResponse struct {
	OK       bool   `json:"ok"`
	Provider string `json:"provider"`
}

type deleteRequest struct {
	Keys []string `json:"keys"`
}

type deleteResponse struct {
	Deleted int `json:"deleted"`
}

type errorResponse struct {
	Error string `json:"error"`
}

// Server wires the HTTP routes to a provider and the image pipeline.
type Server struct {
	cfg      Config
	provider StorageProvider
	process  func([]byte) (ProcessedPhoto, error)
	logger   *log.Logger
	root     *http.ServeMux
}

// NewServer builds the HTTP handler. GET /healthz is public; every other route
// goes through the x-storage-key check first.
func NewServer(cfg Config, provider StorageProvider, logger *log.Logger) *Server {
	if cfg.MaxPhotosPerWork <= 0 {
		cfg.MaxPhotosPerWork = defaultMaxPhotosPerWork
	}
	if cfg.MaxPhotoBytes <= 0 {
		cfg.MaxPhotoBytes = defaultMaxPhotoBytes
	}
	if logger == nil {
		logger = log.Default()
	}

	s := &Server{
		cfg:      cfg,
		provider: provider,
		process:  processPhoto,
		logger:   logger,
	}

	api := http.NewServeMux()
	api.HandleFunc("POST /uploads", s.handleUpload)
	api.HandleFunc("GET /files/{key...}", s.handleReadFile)
	api.HandleFunc("DELETE /objects", s.handleDeleteObjects)

	root := http.NewServeMux()
	root.HandleFunc("GET /healthz", s.handleHealth)
	root.Handle("/", s.requireAPIKey(api))
	s.root = root
	return s
}

func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	s.root.ServeHTTP(w, r)
}

// requireAPIKey enforces the shared secret. It fails closed: when
// STORAGE_API_KEY is empty, no request can satisfy it and protected routes
// answer 503 instead of running unauthenticated.
func (s *Server) requireAPIKey(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if s.cfg.APIKey == "" {
			writeError(w, http.StatusServiceUnavailable, "storage api key is not configured")
			return
		}
		provided := r.Header.Get("x-storage-key")
		if subtle.ConstantTimeCompare([]byte(provided), []byte(s.cfg.APIKey)) != 1 {
			writeError(w, http.StatusUnauthorized, "invalid storage api key")
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (s *Server) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, healthResponse{OK: true, Provider: s.provider.Name()})
}

func (s *Server) handleUpload(w http.ResponseWriter, r *http.Request) {
	// Cap the whole request body: at most MaxPhotosPerWork files of MaxPhotoBytes
	// plus a small multipart allowance. Everything past that fails as 400.
	maxBody := s.cfg.MaxPhotoBytes*int64(s.cfg.MaxPhotosPerWork) + maxMultipartOverhead
	r.Body = http.MaxBytesReader(w, r.Body, maxBody)

	reader, err := r.MultipartReader()
	if err != nil {
		writeError(w, http.StatusBadRequest, "expected multipart/form-data body")
		return
	}

	prefix, err := newUUID()
	if err != nil {
		s.logger.Printf("storage: upload: %v", err)
		writeError(w, http.StatusInternalServerError, "upload failed")
		return
	}

	var (
		// writtenKeys tracks every key we attempted to write (including the one
		// whose PutObject failed) so a mid-upload failure can roll all of them back.
		writtenKeys []string
		results     = make([]UploadedPhotoResult, 0, 1)
		fileCount   int
	)
	fail := func(status int, message string) {
		s.deleteBestEffort(r.Context(), writtenKeys)
		writeError(w, status, message)
	}

	for {
		part, err := reader.NextPart()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			fail(http.StatusBadRequest, uploadReadErrorMessage(err))
			return
		}

		// Only file parts sent under the "files" field are photos. Other form
		// fields are drained and ignored, mirroring multer's FilesInterceptor.
		if part.FormName() != "files" || part.FileName() == "" {
			if _, err := io.Copy(io.Discard, part); err != nil {
				fail(http.StatusBadRequest, uploadReadErrorMessage(err))
				return
			}
			continue
		}

		fileCount++
		if fileCount > s.cfg.MaxPhotosPerWork {
			fail(http.StatusBadRequest, fmt.Sprintf("too many files: at most %d per upload", s.cfg.MaxPhotosPerWork))
			return
		}

		data, err := readFilePart(part, s.cfg.MaxPhotoBytes)
		if errors.Is(err, errFileTooLarge) {
			fail(http.StatusBadRequest, fmt.Sprintf("file too large: at most %d bytes per photo", s.cfg.MaxPhotoBytes))
			return
		}
		if err != nil {
			fail(http.StatusBadRequest, uploadReadErrorMessage(err))
			return
		}

		processed, err := s.processSafe(data)
		if err != nil {
			s.logger.Printf("storage: upload: %v", err)
			fail(http.StatusInternalServerError, err.Error())
			return
		}

		baseKey := fmt.Sprintf("photos/%s/%d", prefix, fileCount-1)
		largeKey := baseKey + "-large.webp"
		thumbKey := baseKey + "-thumb.webp"

		writtenKeys = append(writtenKeys, largeKey)
		large, err := s.provider.PutObject(r.Context(), largeKey, processed.Large, imageWebPContentType)
		if err != nil {
			s.logger.Printf("storage: upload: put %s: %v", largeKey, err)
			fail(http.StatusInternalServerError, err.Error())
			return
		}

		writtenKeys = append(writtenKeys, thumbKey)
		thumb, err := s.provider.PutObject(r.Context(), thumbKey, processed.Thumb, imageWebPContentType)
		if err != nil {
			s.logger.Printf("storage: upload: put %s: %v", thumbKey, err)
			fail(http.StatusInternalServerError, err.Error())
			return
		}

		results = append(results, UploadedPhotoResult{
			Large:  large,
			Thumb:  thumb,
			Width:  processed.Width,
			Height: processed.Height,
			Exif:   processed.Exif,
		})
	}

	if len(results) == 0 {
		writeError(w, http.StatusBadRequest, "no files uploaded")
		return
	}

	writeJSON(w, http.StatusOK, uploadResponse{Provider: s.provider.Name(), Photos: results})
}

// processSafe runs the image pipeline and converts panics into errors so a
// pathological input still takes the rollback path in handleUpload instead of
// leaving already-written objects behind.
func (s *Server) processSafe(data []byte) (processed ProcessedPhoto, err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("process photo: %v", r)
		}
	}()
	return s.process(data)
}

func (s *Server) handleReadFile(w http.ResponseWriter, r *http.Request) {
	key := r.PathValue("key")
	if !objectKeyPattern.MatchString(key) {
		writeError(w, http.StatusNotFound, "object not found")
		return
	}
	object, err := s.provider.ReadObject(r.Context(), key)
	if err != nil {
		writeError(w, http.StatusNotFound, "object not found")
		return
	}
	w.Header().Set("Content-Type", imageWebPContentType)
	w.Header().Set("Content-Length", strconv.Itoa(len(object.Data)))
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(object.Data)
}

func (s *Server) handleDeleteObjects(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxDeleteBodyBytes)

	var body deleteRequest
	decoder := json.NewDecoder(r.Body)
	if err := decoder.Decode(&body); err != nil {
		var maxErr *http.MaxBytesError
		if errors.As(err, &maxErr) {
			writeError(w, http.StatusBadRequest, "request body too large")
			return
		}
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	// Reject trailing data after the JSON object (e.g. `{"keys":[]} junk`).
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	if len(body.Keys) > maxDeleteKeys {
		writeError(w, http.StatusBadRequest, fmt.Sprintf("too many keys: at most %d per request", maxDeleteKeys))
		return
	}

	s.deleteBestEffort(r.Context(), body.Keys)
	writeJSON(w, http.StatusOK, deleteResponse{Deleted: len(body.Keys)})
}

// deleteBestEffort removes every key in parallel and only logs failures, the
// same allSettled semantics the NestJS controller had. Cleanup keeps going even
// if the client disconnected, bounded by cleanupTimeout.
func (s *Server) deleteBestEffort(ctx context.Context, keys []string) {
	if len(keys) == 0 {
		return
	}
	ctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), cleanupTimeout)
	defer cancel()

	var wg sync.WaitGroup
	for _, key := range keys {
		wg.Add(1)
		go func(key string) {
			defer wg.Done()
			if err := s.provider.DeleteObject(ctx, key); err != nil {
				s.logger.Printf("storage: best-effort delete %q failed: %v", key, err)
			}
		}(key)
	}
	wg.Wait()
}

var errFileTooLarge = errors.New("file too large")

// readFilePart reads one multipart file with a hard cap. Reading maxBytes+1
// distinguishes an exact-limit file from an oversized one without buffering
// the oversized remainder.
func readFilePart(r io.Reader, maxBytes int64) ([]byte, error) {
	data, err := io.ReadAll(io.LimitReader(r, maxBytes+1))
	if err != nil {
		return nil, err
	}
	if int64(len(data)) > maxBytes {
		return nil, errFileTooLarge
	}
	return data, nil
}

func uploadReadErrorMessage(err error) string {
	var maxErr *http.MaxBytesError
	if errors.As(err, &maxErr) {
		return "upload request too large"
	}
	return "invalid multipart body"
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	body, err := json.Marshal(payload)
	if err != nil {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.WriteHeader(http.StatusInternalServerError)
		_, _ = w.Write([]byte(`{"error":"internal error"}`))
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_, _ = w.Write(body)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, errorResponse{Error: message})
}
