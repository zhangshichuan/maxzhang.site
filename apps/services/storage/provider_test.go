package main

import (
	"bytes"
	"context"
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"testing"
)

func TestLocalProviderPutReadDelete(t *testing.T) {
	ctx := context.Background()
	dir := t.TempDir()
	p, err := NewLocalProvider(dir, "http://localhost:9001/files/")
	if err != nil {
		t.Fatalf("NewLocalProvider: %v", err)
	}
	if p.Name() != "local" {
		t.Errorf("Name() = %q, want local", p.Name())
	}

	key := "photos/abc-123/0-large.webp"
	payload := []byte("fake-webp-bytes")
	obj, err := p.PutObject(ctx, key, payload, imageWebPContentType)
	if err != nil {
		t.Fatalf("PutObject: %v", err)
	}
	if obj.Key != key || obj.URL != "http://localhost:9001/files/"+key || obj.Size != len(payload) || obj.ContentType != imageWebPContentType {
		t.Errorf("PutObject result = %+v", obj)
	}

	diskPath := filepath.Join(dir, "photos", "abc-123", "0-large.webp")
	onDisk, err := os.ReadFile(diskPath)
	if err != nil {
		t.Fatalf("read written file: %v", err)
	}
	if !bytes.Equal(onDisk, payload) {
		t.Errorf("on-disk bytes = %q, want %q", onDisk, payload)
	}
	info, err := os.Stat(diskPath)
	if err != nil {
		t.Fatalf("stat written file: %v", err)
	}
	if perm := info.Mode().Perm(); perm&0o111 != 0 || perm&0o600 != 0o600 {
		t.Errorf("written file mode = %o, want non-executable owner rw (0644 under umask 022)", perm)
	}

	got, err := p.ReadObject(ctx, key)
	if err != nil {
		t.Fatalf("ReadObject: %v", err)
	}
	if !bytes.Equal(got.Data, payload) || got.ContentType != imageWebPContentType {
		t.Errorf("ReadObject = %q / %q", got.Data, got.ContentType)
	}

	if err := p.DeleteObject(ctx, key); err != nil {
		t.Fatalf("DeleteObject: %v", err)
	}
	if _, err := os.Stat(diskPath); !errors.Is(err, fs.ErrNotExist) {
		t.Errorf("file still exists after DeleteObject: %v", err)
	}
	// Deleting a missing object is not an error.
	if err := p.DeleteObject(ctx, key); err != nil {
		t.Errorf("second DeleteObject: %v", err)
	}
	if _, err := p.ReadObject(ctx, key); !errors.Is(err, fs.ErrNotExist) {
		t.Errorf("ReadObject after delete = %v, want fs.ErrNotExist", err)
	}

	// Content type detection by extension.
	for name, want := range map[string]string{
		"photos/x/0-large.webp": "image/webp",
		"photos/x/0-large.JPG":  "image/jpeg",
		"photos/x/0-large.jpeg": "image/jpeg",
		"photos/x/0-large.png":  "image/png",
		"photos/x/0-large.bin":  "application/octet-stream",
	} {
		if got := contentTypeForKey(name); got != want {
			t.Errorf("contentTypeForKey(%q) = %q, want %q", name, got, want)
		}
	}

	// Public base URL without a trailing slash is also normalised.
	p2, err := NewLocalProvider(dir, "http://localhost:9001/files")
	if err != nil {
		t.Fatalf("NewLocalProvider: %v", err)
	}
	if got := p2.GetPublicURL(key); got != "http://localhost:9001/files/"+key {
		t.Errorf("GetPublicURL = %q", got)
	}
}

func TestLocalProviderRejectsPathTraversal(t *testing.T) {
	ctx := context.Background()
	parent := t.TempDir()
	root := filepath.Join(parent, "photos-root")
	if err := os.MkdirAll(root, 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	p, err := NewLocalProvider(root, "http://localhost:9001/files")
	if err != nil {
		t.Fatalf("NewLocalProvider: %v", err)
	}

	badKeys := []string{
		"../escape.webp",
		"photos/../../escape.webp",
		"photos/abc/../../../escape.webp",
		"/etc/passwd",
		"/tmp/escape.webp",
		".",
		"",
		"photos/..",
		"photos/abc/0-large.webp\x00.png",
	}
	for _, key := range badKeys {
		if _, err := p.PutObject(ctx, key, []byte("x"), imageWebPContentType); !errors.Is(err, errInvalidObjectKey) {
			t.Errorf("PutObject(%q) error = %v, want errInvalidObjectKey", key, err)
		}
		if _, err := p.ReadObject(ctx, key); !errors.Is(err, errInvalidObjectKey) {
			t.Errorf("ReadObject(%q) error = %v, want errInvalidObjectKey", key, err)
		}
		if err := p.DeleteObject(ctx, key); !errors.Is(err, errInvalidObjectKey) {
			t.Errorf("DeleteObject(%q) error = %v, want errInvalidObjectKey", key, err)
		}
	}

	// Nothing may have been created outside the root directory.
	entries, err := os.ReadDir(parent)
	if err != nil {
		t.Fatalf("read parent dir: %v", err)
	}
	if len(entries) != 1 || entries[0].Name() != "photos-root" {
		t.Errorf("parent dir entries = %v, want only photos-root", entries)
	}
	if _, err := os.Stat(filepath.Join(parent, "escape.webp")); !errors.Is(err, fs.ErrNotExist) {
		t.Errorf("escape.webp was created outside PHOTOS_DIR: %v", err)
	}
	if _, err := os.Stat(filepath.Join(root, "photos", "escape.webp")); !errors.Is(err, fs.ErrNotExist) {
		t.Errorf("traversal key created a file inside PHOTOS_DIR: %v", err)
	}

	// A key that normalises to a path inside the root is accepted.
	if _, err := p.PutObject(ctx, "photos/a/../b/0-large.webp", []byte("ok"), imageWebPContentType); err != nil {
		t.Errorf("in-root key rejected: %v", err)
	}
}

func TestNewUUID(t *testing.T) {
	pattern := regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`)
	seen := make(map[string]bool, 200)
	for i := 0; i < 200; i++ {
		id, err := newUUID()
		if err != nil {
			t.Fatalf("newUUID: %v", err)
		}
		if !pattern.MatchString(id) {
			t.Fatalf("uuid %q is not a version 4 UUID", id)
		}
		if seen[id] {
			t.Fatalf("duplicate uuid %q", id)
		}
		seen[id] = true
	}
}
