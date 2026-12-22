package main

import (
	"strings"
	"testing"
)

func TestLoadConfigDefaults(t *testing.T) {
	cfg, err := loadConfig(func(string) string { return "" })
	if err != nil {
		t.Fatalf("loadConfig: %v", err)
	}
	if cfg.Port != "9001" || cfg.APIKey != "" || cfg.MaxPhotosPerWork != 10 || cfg.MaxPhotoBytes != 50*1024*1024 {
		t.Errorf("unexpected defaults: %+v", cfg)
	}
	if cfg.Provider != "local" || cfg.PhotosDir != "./data/photos" || cfg.PublicBaseURL != "http://localhost:9001/files" {
		t.Errorf("unexpected provider defaults: %+v", cfg)
	}
	if cfg.Qiniu.UploadHost != "https://upload.qiniup.com" || cfg.Qiniu.RSHost != "https://rs.qiniu.com" {
		t.Errorf("unexpected qiniu host defaults: %+v", cfg.Qiniu)
	}
}

func TestLoadConfigOverrides(t *testing.T) {
	env := map[string]string{
		"PORT":                    "19001",
		"STORAGE_API_KEY":         "test-storage-key",
		"MAX_PHOTOS_PER_WORK":     "4",
		"MAX_PHOTO_BYTES":         "123456",
		"STORAGE_PROVIDER":        " Qiniu ",
		"PHOTOS_DIR":              "/data/photos",
		"STORAGE_PUBLIC_BASE_URL": "https://site.example.com/files/",
		"QINIU_ACCESS_KEY":        "ak",
		"QINIU_SECRET_KEY":        "sk",
		"QINIU_BUCKET":            "bkt",
		"QINIU_DOMAIN":            "https://img.example.com/",
		"QINIU_UPLOAD_HOST":       "https://up.example.com/",
		"QINIU_RS_HOST":           "https://rs.example.com/",
	}
	cfg, err := loadConfig(func(key string) string { return env[key] })
	if err != nil {
		t.Fatalf("loadConfig: %v", err)
	}
	if cfg.Port != "19001" || cfg.APIKey != "test-storage-key" || cfg.MaxPhotosPerWork != 4 || cfg.MaxPhotoBytes != 123456 {
		t.Errorf("unexpected numeric/key values: %+v", cfg)
	}
	if cfg.Provider != "qiniu" || cfg.PhotosDir != "/data/photos" || cfg.PublicBaseURL != "https://site.example.com/files/" {
		t.Errorf("unexpected provider values: %+v", cfg)
	}
	if cfg.Qiniu.AccessKey != "ak" || cfg.Qiniu.SecretKey != "sk" || cfg.Qiniu.Bucket != "bkt" {
		t.Errorf("unexpected qiniu credentials: %+v", cfg.Qiniu)
	}
	if cfg.Qiniu.Domain != "https://img.example.com" || cfg.Qiniu.UploadHost != "https://up.example.com" || cfg.Qiniu.RSHost != "https://rs.example.com" {
		t.Errorf("qiniu hosts should be trimmed of trailing slashes: %+v", cfg.Qiniu)
	}
	if missing := cfg.missingQiniuSettings(); len(missing) != 0 {
		t.Errorf("missingQiniuSettings = %v, want none", missing)
	}
}

func TestLoadConfigInvalidNumbersFallBack(t *testing.T) {
	env := map[string]string{
		"MAX_PHOTOS_PER_WORK": "abc",
		"MAX_PHOTO_BYTES":     "-5",
		"STORAGE_PROVIDER":    "local",
	}
	cfg, err := loadConfig(func(key string) string { return env[key] })
	if err != nil {
		t.Fatalf("loadConfig: %v", err)
	}
	if cfg.MaxPhotosPerWork != defaultMaxPhotosPerWork {
		t.Errorf("MaxPhotosPerWork = %d, want default %d", cfg.MaxPhotosPerWork, defaultMaxPhotosPerWork)
	}
	if cfg.MaxPhotoBytes != defaultMaxPhotoBytes {
		t.Errorf("MaxPhotoBytes = %d, want default %d", cfg.MaxPhotoBytes, defaultMaxPhotoBytes)
	}

	if missing := cfg.missingQiniuSettings(); len(missing) != 4 {
		t.Errorf("missingQiniuSettings = %v, want all four Qiniu vars", missing)
	}
}

func TestLoadConfigRejectsUnknownProvider(t *testing.T) {
	_, err := loadConfig(func(key string) string {
		if key == "STORAGE_PROVIDER" {
			return "s3"
		}
		return ""
	})
	if err == nil || !strings.Contains(err.Error(), "STORAGE_PROVIDER") {
		t.Fatalf("loadConfig error = %v, want unsupported STORAGE_PROVIDER error", err)
	}
}

func TestNewProvider(t *testing.T) {
	local, err := newProvider(Config{Provider: "local", PhotosDir: t.TempDir(), PublicBaseURL: "http://localhost:9001/files"})
	if err != nil {
		t.Fatalf("newProvider(local): %v", err)
	}
	if local.Name() != "local" {
		t.Errorf("local provider name = %q", local.Name())
	}

	qiniu, err := newProvider(Config{
		Provider:      "qiniu",
		MaxPhotoBytes: 1 << 20,
		Qiniu:         QiniuConfig{AccessKey: "ak", SecretKey: "sk", Bucket: "bkt", Domain: "https://img.example.com"},
	})
	if err != nil {
		t.Fatalf("newProvider(qiniu): %v", err)
	}
	if qiniu.Name() != "qiniu" {
		t.Errorf("qiniu provider name = %q", qiniu.Name())
	}
	if got := qiniu.GetPublicURL("photos/x/0-large.webp"); got != "https://img.example.com/photos/x/0-large.webp" {
		t.Errorf("qiniu public URL = %q", got)
	}

	if _, err := newProvider(Config{Provider: "nope"}); err == nil {
		t.Errorf("newProvider(nope) succeeded, want error")
	}
}
