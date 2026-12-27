package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestPurgeTempFiles(t *testing.T) {
	dir := t.TempDir()
	dataFile := filepath.Join(dir, "news.json")
	for _, name := range []string{".news-123.tmp", ".news-abc.tmp", "news.json", "other.tmp"} {
		if err := os.WriteFile(filepath.Join(dir, name), []byte("x"), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.Mkdir(filepath.Join(dir, ".news-dir.tmp"), 0o700); err != nil {
		t.Fatal(err)
	}

	if removed := purgeTempFiles(dataFile); removed != 2 {
		t.Fatalf("removed = %d, want 2", removed)
	}
	for _, name := range []string{"news.json", "other.tmp", ".news-dir.tmp"} {
		if _, err := os.Stat(filepath.Join(dir, name)); err != nil {
			t.Errorf("expected %s to remain: %v", name, err)
		}
	}
	for _, name := range []string{".news-123.tmp", ".news-abc.tmp"} {
		if _, err := os.Stat(filepath.Join(dir, name)); !os.IsNotExist(err) {
			t.Errorf("expected %s removed, got %v", name, err)
		}
	}
	if purgeTempFiles("") != 0 {
		t.Fatal("empty data file should remove nothing")
	}
	if purgeTempFiles(filepath.Join(dir, "missing", "news.json")) != 0 {
		t.Fatal("missing dir should remove nothing")
	}
}
