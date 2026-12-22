package main

import (
	"errors"
	"fmt"
	"io"
	"io/fs"
	"math"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"time"
)

const (
	// maxTempAge 是残留 *.tmp 的保留上限：超过 1 小时的临时文件会被清理。
	maxTempAge        = time.Hour
	audioMediaType    = "audio/mpeg"
	audioCacheControl = "public, max-age=86400"
)

// validHash 校验缓存键格式：必须是 64 位小写十六进制（sha256）。
func validHash(hash string) bool {
	if len(hash) != 64 {
		return false
	}
	for i := 0; i < len(hash); i++ {
		c := hash[i]
		if (c < '0' || c > '9') && (c < 'a' || c > 'f') {
			return false
		}
	}
	return true
}

// cachePath 返回缓存文件路径：CACHE_DIR/<hash[:2]>/<hash>.mp3（分目录避免单目录文件过多）。
func cachePath(cacheDir, hash string) string {
	return filepath.Join(cacheDir, hash[:2], hash+".mp3")
}

// parseRange 解析单区间 Range 头（bytes=start-end / bytes=start- / bytes=-suffix）。
// 与旧 Python 服务保持一致：只取第一个区间；非法或越界返回 ok=false，
// 由调用方回退为 200 全量响应。
func parseRange(header string, size int64) (start, end int64, ok bool) {
	if size <= 0 || !strings.HasPrefix(header, "bytes=") {
		return 0, 0, false
	}
	spec := strings.TrimSpace(strings.SplitN(header[len("bytes="):], ",", 2)[0])
	dash := strings.IndexByte(spec, '-')
	if dash < 0 {
		return 0, 0, false
	}
	startStr := strings.TrimSpace(spec[:dash])
	endStr := strings.TrimSpace(spec[dash+1:])

	if startStr == "" {
		// 后缀范围：bytes=-N，返回最后 N 字节。
		suffix, valid := parseRangeInt(endStr)
		if !valid || suffix <= 0 {
			return 0, 0, false
		}
		if suffix >= size {
			return 0, size - 1, true
		}
		return size - suffix, size - 1, true
	}

	s, valid := parseRangeInt(startStr)
	if !valid || s < 0 || s >= size {
		return 0, 0, false
	}
	e := size - 1
	if endStr != "" {
		parsed, valid := parseRangeInt(endStr)
		if !valid || parsed < s {
			return 0, 0, false
		}
		if parsed < e {
			e = parsed
		}
	}
	return s, e, true
}

func parseRangeInt(raw string) (int64, bool) {
	if raw == "" {
		return 0, false
	}
	v, err := strconv.ParseInt(raw, 10, 64)
	if err != nil {
		// 超出 int64 的正数视为极大值（例如超长的 end），负溢出视为非法。
		if errors.Is(err, strconv.ErrRange) && !strings.HasPrefix(raw, "-") && isAllDigits(raw) {
			return math.MaxInt64, true
		}
		return 0, false
	}
	return v, true
}

func isAllDigits(s string) bool {
	if s == "" {
		return false
	}
	for i := 0; i < len(s); i++ {
		if s[i] < '0' || s[i] > '9' {
			return false
		}
	}
	return true
}

// serveCached 返回缓存文件；命中时支持单区间 Range，未命中返回 404 {"error":"cache miss"}。
func (s *Server) serveCached(w http.ResponseWriter, r *http.Request, hash, rangeHeader string) {
	path := cachePath(s.cfg.CacheDir, hash)
	f, err := os.Open(path)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			writeError(w, http.StatusNotFound, "cache miss")
			return
		}
		s.logger.Warn("open cache file", "hash", hashPrefix(hash), "err", err)
		writeError(w, http.StatusInternalServerError, "cache read failed")
		return
	}
	defer f.Close()

	info, err := f.Stat()
	if err != nil {
		s.logger.Warn("stat cache file", "hash", hashPrefix(hash), "err", err)
		writeError(w, http.StatusInternalServerError, "cache read failed")
		return
	}
	if !info.Mode().IsRegular() || info.Size() <= 0 {
		writeError(w, http.StatusNotFound, "cache miss")
		return
	}

	size := info.Size()
	start, end := int64(0), size-1
	partial := false
	if rangeHeader != "" {
		if st, en, ok := parseRange(rangeHeader, size); ok {
			start, end, partial = st, en, true
		}
	}
	length := end - start + 1

	h := w.Header()
	h.Set("Content-Type", audioMediaType)
	h.Set("Accept-Ranges", "bytes")
	h.Set("Cache-Control", audioCacheControl)
	h.Set("Content-Length", strconv.FormatInt(length, 10))
	status := http.StatusOK
	if partial {
		status = http.StatusPartialContent
		h.Set("Content-Range", fmt.Sprintf("bytes %d-%d/%d", start, end, size))
	}
	w.WriteHeader(status)
	if r.Method == http.MethodHead {
		return
	}
	if start > 0 {
		if _, err := f.Seek(start, io.SeekStart); err != nil {
			s.logger.Warn("seek cache file", "hash", hashPrefix(hash), "err", err)
			return
		}
	}
	if _, err := io.CopyN(w, f, length); err != nil {
		s.logger.Warn("write cached audio", "hash", hashPrefix(hash), "err", err)
	}
}

// CleanupStats 汇总一次清理的结果。
type CleanupStats struct {
	RemovedTemps     int
	RemovedExpired   int
	RemovedOverLimit int
	RemainingBytes   int64
}

type cacheEntry struct {
	path  string
	size  int64
	mtime time.Time
}

// Cleanup 清理缓存目录：
//  1. 删除 mtime 超过 1 小时的 *.tmp；
//  2. 删除 mtime 超过 maxAge 的 *.mp3；
//  3. 若剩余 *.mp3 总大小超过 maxBytes，按 mtime 从旧到新删除，直到不超限。
//
// 单个文件操作失败不会中断整体流程，错误通过返回值汇总，由调用方记录日志。
func Cleanup(cacheDir string, maxBytes int64, maxAge time.Duration, now time.Time) (CleanupStats, error) {
	var stats CleanupStats
	var errs []error
	if _, err := os.Stat(cacheDir); err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return stats, nil
		}
		return stats, err
	}

	var mp3s []cacheEntry
	walkErr := filepath.WalkDir(cacheDir, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			errs = append(errs, fmt.Errorf("walk %s: %w", path, err))
			if d != nil && d.IsDir() {
				return fs.SkipDir
			}
			return nil
		}
		if d.IsDir() || !d.Type().IsRegular() {
			return nil
		}
		name := d.Name()
		isTmp := strings.HasSuffix(name, ".tmp")
		isMP3 := strings.HasSuffix(name, ".mp3")
		if !isTmp && !isMP3 {
			return nil
		}
		info, err := d.Info()
		if err != nil {
			errs = append(errs, fmt.Errorf("stat %s: %w", path, err))
			return nil
		}
		age := now.Sub(info.ModTime())
		if isTmp {
			if age > maxTempAge {
				if err := os.Remove(path); err != nil && !errors.Is(err, os.ErrNotExist) {
					errs = append(errs, fmt.Errorf("remove temp %s: %w", path, err))
				} else if err == nil {
					stats.RemovedTemps++
				}
			}
			return nil
		}
		if age > maxAge {
			if err := os.Remove(path); err != nil && !errors.Is(err, os.ErrNotExist) {
				errs = append(errs, fmt.Errorf("remove expired %s: %w", path, err))
			} else if err == nil {
				stats.RemovedExpired++
			}
			return nil
		}
		mp3s = append(mp3s, cacheEntry{path: path, size: info.Size(), mtime: info.ModTime()})
		return nil
	})
	if walkErr != nil {
		errs = append(errs, walkErr)
	}

	sort.Slice(mp3s, func(i, j int) bool {
		if !mp3s[i].mtime.Equal(mp3s[j].mtime) {
			return mp3s[i].mtime.Before(mp3s[j].mtime)
		}
		return mp3s[i].path < mp3s[j].path
	})
	var total int64
	for _, e := range mp3s {
		total += e.size
	}
	for _, e := range mp3s {
		if total <= maxBytes {
			break
		}
		if err := os.Remove(e.path); err != nil && !errors.Is(err, os.ErrNotExist) {
			errs = append(errs, fmt.Errorf("remove over-limit %s: %w", e.path, err))
			continue
		}
		total -= e.size
		stats.RemovedOverLimit++
	}
	if total < 0 {
		total = 0
	}
	stats.RemainingBytes = total
	return stats, errors.Join(errs...)
}

// PurgeTemp 删除缓存目录中所有 *.tmp（启动时调用，清理上次进程异常退出留下的临时文件）。
func (s *Server) PurgeTemp() (int, error) {
	var removed int
	var errs []error
	if _, err := os.Stat(s.cfg.CacheDir); err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return 0, nil
		}
		return 0, err
	}
	walkErr := filepath.WalkDir(s.cfg.CacheDir, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			errs = append(errs, fmt.Errorf("walk %s: %w", path, err))
			return nil
		}
		if d.IsDir() || !d.Type().IsRegular() || !strings.HasSuffix(d.Name(), ".tmp") {
			return nil
		}
		if err := os.Remove(path); err != nil && !errors.Is(err, os.ErrNotExist) {
			errs = append(errs, fmt.Errorf("remove temp %s: %w", path, err))
		} else if err == nil {
			removed++
		}
		return nil
	})
	if walkErr != nil {
		errs = append(errs, walkErr)
	}
	return removed, errors.Join(errs...)
}
