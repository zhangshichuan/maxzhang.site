package main

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"sync"
	"time"
	"unicode/utf8"
)

// maxRequestBodyBytes 是 POST 请求体上限：远大于 20 万 rune 文本所需（UTF-8 最多约 800 KiB）。
const maxRequestBodyBytes = 4 << 20

// clientWriteTimeout 是单次向客户端写出分片的写超时。客户端停止读取时，
// Write 会在超时后返回错误并让 handler 退出，避免拖住后台生成任务与 hash 锁。
const clientWriteTimeout = 30 * time.Second

var allowedVoices = map[string]struct{}{
	"zh-CN-XiaoxiaoNeural": {},
	"en-US-JennyNeural":    {},
}

// Server 持有配置、合成器与生成状态。
type Server struct {
	cfg    Config
	synth  Synth
	logger *slog.Logger

	// baseCtx 是后台合成任务的根 context；Close 时取消，用于优雅退出。
	baseCtx context.Context
	cancel  context.CancelFunc

	mu   sync.Mutex
	jobs map[string]*generationJob // 正在生成中的 hash → 任务
}

// NewServer 创建服务实例，确保缓存目录存在并填充缺省配置。
func NewServer(cfg Config, synth Synth, logger *slog.Logger) (*Server, error) {
	if synth == nil {
		return nil, errors.New("synth is nil")
	}
	if logger == nil {
		logger = slog.Default()
	}
	if cfg.CacheDir == "" {
		cfg.CacheDir = defaultCacheDir
	}
	if cfg.CleanupInterval <= 0 {
		cfg.CleanupInterval = defaultCleanupInterval
	}
	if cfg.MaxTextLength <= 0 {
		cfg.MaxTextLength = defaultMaxTextLength
	}
	if cfg.GenerationTimeout <= 0 {
		cfg.GenerationTimeout = defaultGenerationTimeout
	}
	if cfg.ChunkTimeout <= 0 {
		cfg.ChunkTimeout = defaultChunkTimeout
	}
	if cfg.CacheMaxBytes < 0 {
		cfg.CacheMaxBytes = 0
	}
	if cfg.CacheMaxAge < 0 {
		cfg.CacheMaxAge = 0
	}
	if err := os.MkdirAll(cfg.CacheDir, 0o755); err != nil {
		return nil, fmt.Errorf("create cache dir: %w", err)
	}
	baseCtx, cancel := context.WithCancel(context.Background())
	return &Server{
		cfg:     cfg,
		synth:   synth,
		logger:  logger,
		baseCtx: baseCtx,
		cancel:  cancel,
		jobs:    make(map[string]*generationJob),
	}, nil
}

// Close 取消所有后台合成任务（用于优雅退出）。
func (s *Server) Close() {
	s.cancel()
}

// Handler 返回 HTTP 路由。
func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", s.handleHealthz)
	mux.HandleFunc("GET /tts/{hash}", s.handleGetTTS)
	mux.HandleFunc("POST /tts/{hash}", s.handlePostTTS)
	return mux
}

func (s *Server) handleHealthz(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func (s *Server) handleGetTTS(w http.ResponseWriter, r *http.Request) {
	hash := r.PathValue("hash")
	if !validHash(hash) {
		writeError(w, http.StatusBadRequest, "invalid hash")
		return
	}
	s.serveCached(w, r, hash, r.Header.Get("Range"))
}

type ttsRequest struct {
	Text  string `json:"text"`
	Voice string `json:"voice"`
}

// generationJob 表示某个 hash 正在进行的后台合成任务。
// 生成 goroutine 把音频写入临时文件并在 job.mu 下更新可读大小、广播 changed；
// 任意多个 HTTP 请求可以加入同一个 job，从临时文件重放已生成字节并跟随新分片。
type generationJob struct {
	hash    string
	tmpPath string

	mu      sync.Mutex
	size    int64
	done    bool
	err     error
	changed chan struct{} // 每次状态变化（新音频或结束）都会关闭并替换
}

func newGenerationJob(hash, tmpPath string) *generationJob {
	return &generationJob{hash: hash, tmpPath: tmpPath, changed: make(chan struct{})}
}

// notifyLocked 广播任务状态变化；调用前必须持有 job.mu。
func (j *generationJob) notifyLocked() {
	close(j.changed)
	j.changed = make(chan struct{})
}

// append 把新分片写入临时文件，更新可读大小并通知所有正在读取的流。
// 顺序必须是先写文件再更新 size，读取方看到新 size 时对应字节已可读。
func (j *generationJob) append(f *os.File, audio []byte) error {
	if _, err := f.Write(audio); err != nil {
		return fmt.Errorf("write temp file: %w", err)
	}
	j.mu.Lock()
	j.size += int64(len(audio))
	j.notifyLocked()
	j.mu.Unlock()
	return nil
}

func (s *Server) handlePostTTS(w http.ResponseWriter, r *http.Request) {
	hash := r.PathValue("hash")
	if !validHash(hash) {
		writeError(w, http.StatusBadRequest, "invalid hash")
		return
	}

	var req ttsRequest
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxRequestBodyBytes))
	if err := dec.Decode(&req); err != nil {
		var maxErr *http.MaxBytesError
		if errors.As(err, &maxErr) {
			writeError(w, http.StatusRequestEntityTooLarge, "request body too large")
			return
		}
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}
	// 只接受单个 JSON 对象，拒绝尾随数据。
	if err := dec.Decode(&struct{}{}); err != io.EOF {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}

	// 文本归一化（stripMdxToPlainText + preprocessForTts）由 web 端唯一负责，
	// 本服务只校验原始文本的 sha256 与路径 hash 完全一致，不改写文本。
	if req.Text == "" {
		writeError(w, http.StatusBadRequest, "empty text")
		return
	}
	if utf8.RuneCountInString(req.Text) > s.cfg.MaxTextLength {
		writeError(w, http.StatusBadRequest, "text too long")
		return
	}
	if _, ok := allowedVoices[req.Voice]; !ok {
		writeError(w, http.StatusBadRequest, "unknown voice")
		return
	}
	if sha256Hex(req.Text) != hash {
		writeError(w, http.StatusBadRequest, "hash mismatch")
		return
	}

	// 已有非空缓存：直接返回全量文件。
	if size, ok := s.cachedSize(hash); ok && size > 0 {
		s.serveCached(w, r, hash, "")
		return
	}

	chunks := ChunkText(req.Text)
	if len(chunks) == 0 {
		writeError(w, http.StatusBadRequest, "empty text")
		return
	}

	// 在同一把锁内复查缓存、加入已有任务或创建新任务，避免并发请求漏接生成中的流。
	s.mu.Lock()
	if size, ok := s.cachedSize(hash); ok && size > 0 {
		s.mu.Unlock()
		s.serveCached(w, r, hash, "")
		return
	}
	if job := s.jobs[hash]; job != nil {
		s.mu.Unlock()
		s.logger.Info("tts client joined generation", "hash", hashPrefix(hash))
		s.streamJob(w, r, job)
		return
	}
	target := cachePath(s.cfg.CacheDir, hash)
	dir := filepath.Dir(target)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		s.mu.Unlock()
		s.logger.Warn("create tts shard dir", "hash", hashPrefix(hash), "err", err)
		writeError(w, http.StatusInternalServerError, "cache write failed")
		return
	}
	f, err := os.CreateTemp(dir, hash+".*.tmp")
	if err != nil {
		s.mu.Unlock()
		s.logger.Warn("create tts temp file", "hash", hashPrefix(hash), "err", err)
		writeError(w, http.StatusInternalServerError, "cache write failed")
		return
	}
	job := newGenerationJob(hash, f.Name())
	s.jobs[hash] = job
	s.mu.Unlock()

	started := time.Now()
	s.logger.Info("tts generation started", "hash", hashPrefix(hash), "chunks", len(chunks), "voice", req.Voice)
	go s.runGeneration(job, f, chunks, req.Voice, started)
	s.streamJob(w, r, job)
}

// runGeneration 在后台完成合成：逐片写入临时文件并通知所有已加入的流；
// 全部成功后原子重命名到最终缓存路径。客户端断开不会取消它。
func (s *Server) runGeneration(job *generationJob, f *os.File, chunks []string, voice string, started time.Time) {
	err := s.generate(job, f, chunks, voice)

	// 先移除活跃任务再标记结束，使后续 POST 要么命中已经落盘的缓存，
	// 要么在失败后立刻创建新的生成任务。
	s.mu.Lock()
	if s.jobs[job.hash] == job {
		delete(s.jobs, job.hash)
	}
	job.mu.Lock()
	job.done = true
	job.err = err
	job.notifyLocked()
	job.mu.Unlock()
	s.mu.Unlock()

	dur := time.Since(started).Round(time.Millisecond)
	if err != nil {
		s.logger.Warn("tts generation failed", "hash", hashPrefix(job.hash), "chunks", len(chunks), "voice", voice, "duration", dur, "err", err)
	} else {
		s.logger.Info("tts generation finished", "hash", hashPrefix(job.hash), "chunks", len(chunks), "voice", voice, "duration", dur)
	}
}

// generate 完成实际合成：逐片写入临时文件并通过 job 通知所有等待的流；
// 全部成功后原子重命名到最终缓存路径。
func (s *Server) generate(job *generationJob, f *os.File, chunks []string, voice string) error {
	hash := job.hash
	target := cachePath(s.cfg.CacheDir, hash)
	tmpName := job.tmpPath
	ctx, cancel := context.WithTimeout(s.baseCtx, s.cfg.GenerationTimeout)
	defer cancel()

	committed := false
	defer func() {
		if !committed {
			_ = f.Close()
			_ = os.Remove(tmpName)
		}
	}()

	var total int64
	for i, piece := range chunks {
		chunkCtx, cancelChunk := context.WithTimeout(ctx, s.cfg.ChunkTimeout)
		audio, synthErr := s.synth.Synthesize(chunkCtx, piece, voice)
		cancelChunk()
		if synthErr != nil {
			return fmt.Errorf("chunk %d/%d: %w", i+1, len(chunks), synthErr)
		}
		if len(audio) == 0 {
			continue
		}
		if err := job.append(f, audio); err != nil {
			return err
		}
		total += int64(len(audio))
	}
	if total == 0 {
		return errors.New("synth produced no audio")
	}
	if err := f.Chmod(0o644); err != nil {
		return fmt.Errorf("chmod temp file: %w", err)
	}
	if err := f.Close(); err != nil {
		return fmt.Errorf("close temp file: %w", err)
	}
	if err := os.Rename(tmpName, target); err != nil {
		return fmt.Errorf("commit cache file: %w", err)
	}
	committed = true
	return nil
}

// streamJob 把生成任务的音频流写给客户端。新加入的请求从临时文件开头重放，
// 再随生成进度继续读取新写入的分片；客户端断开时只退出本 handler，
// 后台生成继续完成并写入缓存。
func (s *Server) streamJob(w http.ResponseWriter, r *http.Request, job *generationJob) {
	var f *os.File
	for {
		opened, err := os.Open(job.tmpPath)
		if err == nil {
			f = opened
			break
		}
		job.mu.Lock()
		done, jobErr, waitCh := job.done, job.err, job.changed
		job.mu.Unlock()
		if done {
			if jobErr == nil {
				s.serveCached(w, r, job.hash, "")
			} else {
				writeError(w, http.StatusBadGateway, "synthesis failed")
			}
			return
		}
		if !errors.Is(err, os.ErrNotExist) {
			s.logger.Warn("open tts temp file", "hash", hashPrefix(job.hash), "err", err)
			writeError(w, http.StatusInternalServerError, "cache read failed")
			return
		}
		// 临时文件刚被重命名到缓存路径：等待任务状态变化后重试（通常会命中缓存）。
		select {
		case <-r.Context().Done():
			s.logger.Info("tts client disconnected, generation continues", "hash", hashPrefix(job.hash))
			return
		case <-waitCh:
		}
	}
	defer f.Close()

	flusher, _ := w.(http.Flusher)
	// ResponseController 的写超时对不支持 deadline 的 ResponseWriter（如测试录制器）返回错误，忽略即可。
	rc := http.NewResponseController(w)
	headersSent := false
	var sent int64
	buf := make([]byte, 32*1024)

	for {
		job.mu.Lock()
		size := job.size
		done := job.done
		jobErr := job.err
		waitCh := job.changed
		job.mu.Unlock()

		for sent < size {
			want := size - sent
			if want > int64(len(buf)) {
				want = int64(len(buf))
			}
			read, readErr := f.ReadAt(buf[:want], sent)
			if read > 0 {
				if !headersSent {
					w.Header().Set("Content-Type", audioMediaType)
					w.Header().Set("Cache-Control", audioCacheControl)
					w.WriteHeader(http.StatusOK)
					headersSent = true
				}
				// 写超时覆盖 Write 与 Flush，避免不读数据的客户端卡住 handler。
				_ = rc.SetWriteDeadline(time.Now().Add(clientWriteTimeout))
				_, writeErr := w.Write(buf[:read])
				if writeErr == nil && flusher != nil {
					flusher.Flush()
				}
				_ = rc.SetWriteDeadline(time.Time{})
				if writeErr != nil {
					s.logger.Info("tts client write failed, generation continues", "hash", hashPrefix(job.hash), "err", writeErr)
					return
				}
				sent += int64(read)
			}
			if read > 0 && readErr == nil {
				continue
			}
			if read > 0 && errors.Is(readErr, io.EOF) && sent >= size {
				break
			}
			s.logger.Warn("read tts temp file", "hash", hashPrefix(job.hash), "read", read, "want", want, "err", readErr)
			if headersSent {
				panic(http.ErrAbortHandler)
			}
			writeError(w, http.StatusInternalServerError, "cache read failed")
			return
		}
		if done {
			if jobErr != nil {
				if !headersSent {
					writeError(w, http.StatusBadGateway, "synthesis failed")
				} else {
					// 响应头已发出，无法再改状态码：中止连接，避免下游把截断音频当完整文件缓存。
					panic(http.ErrAbortHandler)
				}
			}
			return
		}
		if sent < size {
			continue
		}
		select {
		case <-r.Context().Done():
			// 客户端断开：生成任务继续在后台完成并落盘，handler 直接返回。
			s.logger.Info("tts client disconnected, generation continues", "hash", hashPrefix(job.hash))
			return
		case <-waitCh:
		}
	}
}

func (s *Server) cachedSize(hash string) (int64, bool) {
	info, err := os.Stat(cachePath(s.cfg.CacheDir, hash))
	if err != nil || !info.Mode().IsRegular() || info.Size() <= 0 {
		return 0, false
	}
	return info.Size(), true
}

// CleanupLoop 立即执行一次清理，之后按 Config.CleanupInterval 周期执行，直到 ctx 结束。
func (s *Server) CleanupLoop(ctx context.Context) {
	s.cleanupOnce(time.Now())
	ticker := time.NewTicker(s.cfg.CleanupInterval)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case now := <-ticker.C:
			s.cleanupOnce(now)
		}
	}
}

func (s *Server) cleanupOnce(now time.Time) {
	stats, err := Cleanup(s.cfg.CacheDir, s.cfg.CacheMaxBytes, s.cfg.CacheMaxAge, now)
	removed := stats.RemovedTemps + stats.RemovedExpired + stats.RemovedOverLimit
	if err != nil {
		s.logger.Warn("cache cleanup incomplete", "removed_tmp", stats.RemovedTemps, "removed_expired", stats.RemovedExpired, "removed_over_limit", stats.RemovedOverLimit, "remaining_bytes", stats.RemainingBytes, "err", err)
		return
	}
	if removed > 0 {
		s.logger.Info("cache cleanup", "removed_tmp", stats.RemovedTemps, "removed_expired", stats.RemovedExpired, "removed_over_limit", stats.RemovedOverLimit, "remaining_bytes", stats.RemainingBytes)
	}
}

func sha256Hex(text string) string {
	sum := sha256.Sum256([]byte(text))
	return hex.EncodeToString(sum[:])
}

func hashPrefix(hash string) string {
	if len(hash) > 8 {
		return hash[:8]
	}
	return hash
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}
