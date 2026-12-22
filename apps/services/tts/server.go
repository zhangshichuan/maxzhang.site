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

	mu  sync.Mutex
	gen map[string]struct{} // 正在生成中的 hash（每个 hash 同时只允许一个生成任务）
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
		gen:     make(map[string]struct{}),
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

// genEvent 是后台生成 goroutine 发往 HTTP handler 的事件：
// 普通事件携带一个分片的音频；done=true 的事件表示生成结束（err 非空即失败）。
type genEvent struct {
	audio []byte
	err   error
	done  bool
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

	if !s.beginGeneration(hash) {
		writeError(w, http.StatusConflict, "generation in progress")
		return
	}
	// 拿到 hash 锁后再看一次缓存：可能与刚完成的生成任务竞争。
	if size, ok := s.cachedSize(hash); ok && size > 0 {
		s.endGeneration(hash)
		s.serveCached(w, r, hash, "")
		return
	}

	chunks := ChunkText(req.Text)
	if len(chunks) == 0 {
		s.endGeneration(hash)
		writeError(w, http.StatusBadRequest, "empty text")
		return
	}

	s.streamGeneration(w, r, hash, chunks, req.Voice)
}

// streamGeneration 启动后台生成任务并把分片流式写给客户端。
// 生成任务与请求 context 解耦：客户端断开时 handler 返回，后台任务继续跑完并写入缓存。
func (s *Server) streamGeneration(w http.ResponseWriter, r *http.Request, hash string, chunks []string, voice string) {
	events := make(chan genEvent, 1)
	// stopForward 在 handler 退出时关闭；生成 goroutine 看到它后不再等待发送（直接丢弃分片继续合成）。
	stopForward := make(chan struct{})
	defer close(stopForward)

	start := time.Now()
	s.logger.Info("tts generation started", "hash", hashPrefix(hash), "chunks", len(chunks), "voice", voice)
	s.launchGeneration(hash, chunks, voice, events, stopForward, start)

	flusher, _ := w.(http.Flusher)
	// ResponseController 的写超时对不支持 deadline 的 ResponseWriter（如测试录制器）返回错误，忽略即可。
	rc := http.NewResponseController(w)
	headersSent := false

	for {
		select {
		case <-r.Context().Done():
			// 客户端断开：生成任务继续在后台完成并落盘，handler 直接返回。
			s.logger.Info("tts client disconnected, generation continues", "hash", hashPrefix(hash))
			return
		case ev, ok := <-events:
			if !ok {
				// 生成 goroutine 保证先发 done 事件再关闭 channel，此分支正常不会走到。
				if !headersSent {
					writeError(w, http.StatusBadGateway, "synthesis failed")
				} else {
					panic(http.ErrAbortHandler)
				}
				return
			}
			if ev.done {
				if ev.err != nil {
					if !headersSent {
						writeError(w, http.StatusBadGateway, "synthesis failed")
					} else {
						// 响应头已发出，无法再改状态码：中止连接，避免下游把截断音频当完整文件缓存。
						panic(http.ErrAbortHandler)
					}
				}
				return
			}
			if !headersSent {
				w.Header().Set("Content-Type", audioMediaType)
				w.Header().Set("Cache-Control", audioCacheControl)
				w.WriteHeader(http.StatusOK)
				headersSent = true
			}
			// 写超时覆盖 Write 与 Flush，避免不读数据的客户端卡住 handler 与后台任务。
			_ = rc.SetWriteDeadline(time.Now().Add(clientWriteTimeout))
			_, writeErr := w.Write(ev.audio)
			if writeErr == nil && flusher != nil {
				flusher.Flush()
			}
			_ = rc.SetWriteDeadline(time.Time{})
			if writeErr != nil {
				s.logger.Info("tts client write failed, generation continues", "hash", hashPrefix(hash), "err", writeErr)
				return
			}
		}
	}
}

func (s *Server) launchGeneration(hash string, chunks []string, voice string, events chan genEvent, stop <-chan struct{}, started time.Time) {
	go func() {
		defer s.endGeneration(hash)
		ctx, cancel := context.WithTimeout(s.baseCtx, s.cfg.GenerationTimeout)
		defer cancel()

		err := s.generate(ctx, hash, chunks, voice, events, stop)
		dur := time.Since(started).Round(time.Millisecond)
		if err != nil {
			s.logger.Warn("tts generation failed", "hash", hashPrefix(hash), "chunks", len(chunks), "voice", voice, "duration", dur, "err", err)
		} else {
			s.logger.Info("tts generation finished", "hash", hashPrefix(hash), "chunks", len(chunks), "voice", voice, "duration", dur)
		}
		// done 事件不随任务 ctx 取消：即使生成超时，也要让仍在监听的 handler 收到失败并退出。
		sendEvent(context.Background(), events, stop, genEvent{done: true, err: err})
		close(events)
	}()
}

// generate 在后台完成实际合成：逐片写入临时文件并转发给 handler，全部成功后原子重命名到最终缓存路径。
func (s *Server) generate(ctx context.Context, hash string, chunks []string, voice string, events chan genEvent, stop <-chan struct{}) error {
	target := cachePath(s.cfg.CacheDir, hash)
	dir := filepath.Dir(target)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return fmt.Errorf("create shard dir: %w", err)
	}
	f, err := os.CreateTemp(dir, hash+".*.tmp")
	if err != nil {
		return fmt.Errorf("create temp file: %w", err)
	}
	tmpName := f.Name()
	committed := false
	defer func() {
		if !committed {
			_ = f.Close()
			_ = os.Remove(tmpName)
		}
	}()

	var total int64
	for i, piece := range chunks {
		chunkCtx, cancel := context.WithTimeout(ctx, s.cfg.ChunkTimeout)
		audio, synthErr := s.synth.Synthesize(chunkCtx, piece, voice)
		cancel()
		if synthErr != nil {
			return fmt.Errorf("chunk %d/%d: %w", i+1, len(chunks), synthErr)
		}
		if len(audio) == 0 {
			continue
		}
		if _, err := f.Write(audio); err != nil {
			return fmt.Errorf("write temp file: %w", err)
		}
		total += int64(len(audio))
		sendEvent(ctx, events, stop, genEvent{audio: audio})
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

// sendEvent 在 handler 仍在监听时投递事件；handler 已退出或任务已取消则丢弃，绝不阻塞合成。
func sendEvent(ctx context.Context, events chan<- genEvent, stop <-chan struct{}, ev genEvent) {
	select {
	case events <- ev:
	case <-stop:
	case <-ctx.Done():
	}
}

func (s *Server) cachedSize(hash string) (int64, bool) {
	info, err := os.Stat(cachePath(s.cfg.CacheDir, hash))
	if err != nil || !info.Mode().IsRegular() || info.Size() <= 0 {
		return 0, false
	}
	return info.Size(), true
}

func (s *Server) beginGeneration(hash string) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, busy := s.gen[hash]; busy {
		return false
	}
	s.gen[hash] = struct{}{}
	return true
}

func (s *Server) endGeneration(hash string) {
	s.mu.Lock()
	delete(s.gen, hash)
	s.mu.Unlock()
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
