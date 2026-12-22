// Photo storage service
//
// Accepts original photos on POST /uploads, produces large and thumbnail WebP
// variants (EXIF auto-rotation applied, EXIF stripped), stores them through the
// configured provider (local disk or Qiniu Kodo) and returns an EXIF summary.
// Display copies are served from GET /files/{key}, objects can be removed with
// DELETE /objects. Everything except GET /healthz requires the x-storage-key
// header; an empty STORAGE_API_KEY fails closed (503).
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

const (
	shutdownTimeout   = 10 * time.Second
	readHeaderTimeout = 10 * time.Second
	idleTimeout       = 120 * time.Second
)

func main() {
	cfg, err := loadConfig(os.Getenv)
	if err != nil {
		log.Fatalf("storage: %v", err)
	}
	provider, err := newProvider(cfg)
	if err != nil {
		log.Fatalf("storage: %v", err)
	}

	if cfg.APIKey == "" {
		log.Printf("storage: WARNING STORAGE_API_KEY is empty: every protected route will answer 503 until it is set (fail-closed)")
	}
	if cfg.Provider == "qiniu" {
		if missing := cfg.missingQiniuSettings(); len(missing) > 0 {
			log.Printf("storage: WARNING STORAGE_PROVIDER=qiniu but %v are empty", missing)
		}
	}

	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           NewServer(cfg, provider, log.Default()),
		ReadHeaderTimeout: readHeaderTimeout,
		IdleTimeout:       idleTimeout,
		MaxHeaderBytes:    1 << 20,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	serveErr := make(chan error, 1)
	go func() {
		log.Printf(
			"storage: listening on :%s (provider=%s, max_photos_per_work=%d, max_photo_bytes=%d)",
			cfg.Port, provider.Name(), cfg.MaxPhotosPerWork, cfg.MaxPhotoBytes,
		)
		serveErr <- server.ListenAndServe()
	}()

	select {
	case err := <-serveErr:
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("storage: server error: %v", err)
		}
		return
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownTimeout)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Printf("storage: shutdown error: %v", err)
	}
	if err := <-serveErr; err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Printf("storage: server error: %v", err)
	}
}

func newProvider(cfg Config) (StorageProvider, error) {
	switch cfg.Provider {
	case "local":
		return NewLocalProvider(cfg.PhotosDir, cfg.PublicBaseURL)
	case "qiniu":
		return NewQiniuProvider(cfg.Qiniu, cfg.MaxPhotoBytes, nil), nil
	default:
		return nil, fmt.Errorf("unsupported STORAGE_PROVIDER %q (want local or qiniu)", cfg.Provider)
	}
}
