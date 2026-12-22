package main

import (
	"fmt"
	"log"
	"strconv"
	"strings"
)

const (
	defaultPort             = "9001"
	defaultMaxPhotosPerWork = 10
	defaultMaxPhotoBytes    = 50 * 1024 * 1024
	defaultPhotosDir        = "./data/photos"
	defaultPublicBaseURL    = "http://localhost:9001/files"
	defaultQiniuUploadHost  = "https://upload.qiniup.com"
	defaultQiniuRSHost      = "https://rs.qiniu.com"
)

// QiniuConfig holds the Qiniu Kodo credentials and endpoints.
type QiniuConfig struct {
	AccessKey  string
	SecretKey  string
	Bucket     string
	Domain     string
	UploadHost string
	RSHost     string
}

// Config is the full runtime configuration. Every value comes from the process
// environment; the service never reads .env files (the dev script and
// docker-compose inject them). Env names match the previous NestJS service.
type Config struct {
	Port             string
	APIKey           string
	MaxPhotosPerWork int
	MaxPhotoBytes    int64
	Provider         string // "local" or "qiniu"
	PhotosDir        string
	PublicBaseURL    string
	Qiniu            QiniuConfig
}

// loadConfig reads every setting through getenv (os.Getenv in production).
// Invalid numeric values fall back to their defaults with a log line; an
// unknown STORAGE_PROVIDER is rejected so a typo cannot silently select local disk.
func loadConfig(getenv func(string) string) (Config, error) {
	provider := strings.ToLower(strings.TrimSpace(getenv("STORAGE_PROVIDER")))
	if provider == "" {
		provider = "local"
	}
	if provider != "local" && provider != "qiniu" {
		return Config{}, fmt.Errorf("unsupported STORAGE_PROVIDER %q (want local or qiniu)", provider)
	}

	return Config{
		Port:             envOr(getenv, "PORT", defaultPort),
		APIKey:           getenv("STORAGE_API_KEY"),
		MaxPhotosPerWork: envPositiveInt(getenv, "MAX_PHOTOS_PER_WORK", defaultMaxPhotosPerWork),
		MaxPhotoBytes:    envPositiveInt64(getenv, "MAX_PHOTO_BYTES", defaultMaxPhotoBytes),
		Provider:         provider,
		PhotosDir:        envOr(getenv, "PHOTOS_DIR", defaultPhotosDir),
		PublicBaseURL:    envOr(getenv, "STORAGE_PUBLIC_BASE_URL", defaultPublicBaseURL),
		Qiniu: QiniuConfig{
			AccessKey:  strings.TrimSpace(getenv("QINIU_ACCESS_KEY")),
			SecretKey:  strings.TrimSpace(getenv("QINIU_SECRET_KEY")),
			Bucket:     strings.TrimSpace(getenv("QINIU_BUCKET")),
			Domain:     strings.TrimRight(strings.TrimSpace(getenv("QINIU_DOMAIN")), "/"),
			UploadHost: strings.TrimRight(envOr(getenv, "QINIU_UPLOAD_HOST", defaultQiniuUploadHost), "/"),
			RSHost:     strings.TrimRight(envOr(getenv, "QINIU_RS_HOST", defaultQiniuRSHost), "/"),
		},
	}, nil
}

// missingQiniuSettings lists the Qiniu variables that are still empty. It is
// only used to emit a startup warning; requests fail later if the backend is
// truly unusable.
func (c Config) missingQiniuSettings() []string {
	var missing []string
	for _, item := range []struct{ name, value string }{
		{"QINIU_ACCESS_KEY", c.Qiniu.AccessKey},
		{"QINIU_SECRET_KEY", c.Qiniu.SecretKey},
		{"QINIU_BUCKET", c.Qiniu.Bucket},
		{"QINIU_DOMAIN", c.Qiniu.Domain},
	} {
		if item.value == "" {
			missing = append(missing, item.name)
		}
	}
	return missing
}

func envOr(getenv func(string) string, key, fallback string) string {
	if value := strings.TrimSpace(getenv(key)); value != "" {
		return value
	}
	return fallback
}

func envPositiveInt(getenv func(string) string, key string, fallback int) int {
	raw := strings.TrimSpace(getenv(key))
	if raw == "" {
		return fallback
	}
	value, err := strconv.Atoi(raw)
	if err != nil || value <= 0 {
		log.Printf("storage: ignoring invalid %s=%q, using %d", key, raw, fallback)
		return fallback
	}
	return value
}

func envPositiveInt64(getenv func(string) string, key string, fallback int64) int64 {
	raw := strings.TrimSpace(getenv(key))
	if raw == "" {
		return fallback
	}
	value, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || value <= 0 {
		log.Printf("storage: ignoring invalid %s=%q, using %d", key, raw, fallback)
		return fallback
	}
	return value
}
