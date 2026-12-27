package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestQuotaStoreRemovesStaleTempFileOnLoad(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "comment-quota.json")
	if err := os.WriteFile(path, []byte(`{"date":"2000-01-01","spentChars":1,"requests":1}`), 0o600); err != nil {
		t.Fatal(err)
	}
	tmpPath := path + ".tmp"
	if err := os.WriteFile(tmpPath, []byte("partial"), 0o600); err != nil {
		t.Fatal(err)
	}

	store := &quotaStore{}
	store.ensureLoadedLocked(path)

	if _, err := os.Stat(tmpPath); !os.IsNotExist(err) {
		t.Fatalf("stale temp file should be removed, stat err = %v", err)
	}
	if store.path != path {
		t.Fatalf("path = %q, want %q", store.path, path)
	}
}
