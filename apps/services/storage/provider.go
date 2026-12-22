package main

import (
	"context"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
)

// StoredObject is the metadata returned after an object has been written.
type StoredObject struct {
	Key         string `json:"key"`
	URL         string `json:"url"`
	Size        int    `json:"size"`
	ContentType string `json:"contentType"`
}

// ReadObjectResult is the payload returned when reading an object back.
type ReadObjectResult struct {
	Data        []byte
	ContentType string
}

// StorageProvider abstracts the object store backend. Only the methods the
// service needs are exposed: put, read, delete and name. Adding S3-compatible
// vendors later means implementing this interface.
type StorageProvider interface {
	Name() string
	GetPublicURL(key string) string
	PutObject(ctx context.Context, key string, data []byte, contentType string) (StoredObject, error)
	ReadObject(ctx context.Context, key string) (ReadObjectResult, error)
	DeleteObject(ctx context.Context, key string) error
}

var errInvalidObjectKey = errors.New("invalid object key")

// LocalProvider stores display copies on the server's local disk under PHOTOS_DIR.
// Originals are discarded after processing; only the processed variants are kept.
type LocalProvider struct {
	root          string
	publicBaseURL string
}

// NewLocalProvider resolves photosDir once so every key is checked against the
// same absolute root prefix.
func NewLocalProvider(photosDir, publicBaseURL string) (*LocalProvider, error) {
	if strings.TrimSpace(photosDir) == "" {
		return nil, errors.New("local provider: PHOTOS_DIR is empty")
	}
	root, err := filepath.Abs(photosDir)
	if err != nil {
		return nil, fmt.Errorf("local provider: resolve PHOTOS_DIR: %w", err)
	}
	return &LocalProvider{
		root:          filepath.Clean(root),
		publicBaseURL: strings.TrimRight(publicBaseURL, "/"),
	}, nil
}

func (p *LocalProvider) Name() string { return "local" }

func (p *LocalProvider) GetPublicURL(key string) string {
	return p.publicBaseURL + "/" + key
}

// resolve maps an object key onto PHOTOS_DIR and rejects absolute keys and any
// path that would escape the root (path traversal protection).
func (p *LocalProvider) resolve(key string) (string, error) {
	if key == "" || strings.ContainsRune(key, 0) {
		return "", errInvalidObjectKey
	}
	local := filepath.FromSlash(key)
	if filepath.IsAbs(local) {
		return "", errInvalidObjectKey
	}
	full := filepath.Clean(filepath.Join(p.root, local))
	rel, err := filepath.Rel(p.root, full)
	if err != nil || rel == "." || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) {
		return "", errInvalidObjectKey
	}
	return full, nil
}

func (p *LocalProvider) PutObject(_ context.Context, key string, data []byte, contentType string) (StoredObject, error) {
	target, err := p.resolve(key)
	if err != nil {
		return StoredObject{}, err
	}
	if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
		return StoredObject{}, fmt.Errorf("local: create directory for %q: %w", key, err)
	}
	if err := os.WriteFile(target, data, 0o644); err != nil {
		return StoredObject{}, fmt.Errorf("local: write %q: %w", key, err)
	}
	return StoredObject{
		Key:         key,
		URL:         p.GetPublicURL(key),
		Size:        len(data),
		ContentType: contentType,
	}, nil
}

func (p *LocalProvider) ReadObject(_ context.Context, key string) (ReadObjectResult, error) {
	target, err := p.resolve(key)
	if err != nil {
		return ReadObjectResult{}, err
	}
	data, err := os.ReadFile(target)
	if err != nil {
		return ReadObjectResult{}, err
	}
	return ReadObjectResult{Data: data, ContentType: contentTypeForKey(key)}, nil
}

func (p *LocalProvider) DeleteObject(_ context.Context, key string) error {
	target, err := p.resolve(key)
	if err != nil {
		return err
	}
	if err := os.Remove(target); err != nil && !errors.Is(err, fs.ErrNotExist) {
		return fmt.Errorf("local: delete %q: %w", key, err)
	}
	return nil
}

func contentTypeForKey(key string) string {
	switch strings.ToLower(filepath.Ext(key)) {
	case ".webp":
		return "image/webp"
	case ".jpg", ".jpeg":
		return "image/jpeg"
	case ".png":
		return "image/png"
	default:
		return "application/octet-stream"
	}
}
