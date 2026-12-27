# apps/services/ — Backend Services

All four services are Go 1.27, standard library first, and internal-only: only `apps/web` is public. Each service runs locally through `scripts/dev.mjs` (`go run .`) and is built by CI into a multi-arch image pushed to GHCR.

## Services

| Service    | Port | Description                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chat/`    | 9000 | Comment service: DeepSeek comment replies and moderation, global budget/quota/concurrency; state file on `chat_data`.                                                                                                                                                                                                                                                  |
| `news/`    | 9002 | AI news: standard-library RSS/Atom fetch scheduler over expanded public feeds (AI builders, product/design, insider voices; general outlets filtered to AI items) + bounded article-text fetch/extraction with title+summary fallback + DeepSeek translation and one full-coverage bilingual daily brief per CST publication day (newest seven); state on `news_data`. |
| `storage/` | 9001 | Photography storage: image processing with `disintegration/imaging` (Lanczos), `gen2brain/webp` (pure-Go libwebp), `rwcarlsen/goexif`; WebP display copies, EXIF stripping, metadata extraction; `StorageProvider` local disk (default) / Qiniu REST adapter; writes display copies to `photos_data`.                                                                  |
| `tts/`     | 8001 | Article narration: `edge-tts-go` client (pinned pseudo-version), content-hash cache (30 days / 1 GiB cleanup), Range requests, 409 while generating, sentence-chunked MP3 streaming; cache on `tts_cache`.                                                                                                                                                             |

## Conventions

- One directory per service; each owns its `go.mod`, `go.sum`, `Dockerfile`, and `.env.example`, and shares no code or build logic with the others.
- Go 1.27, standard library first. Third-party dependencies only where the standard library has no equivalent, pinned via `go.sum`.
- Multi-stage `Dockerfile`: build on `golang:1.27-alpine`, run on `alpine:3.25` as a non-root user with `ca-certificates` and a `HEALTHCHECK`.
- Internal-only HTTP + JSON/SSE contracts; every service exposes `GET /healthz` and returns structured JSON errors.
- No shared database. SQLite belongs to `apps/web` only; each service owns its state files on its own volume.
- Configuration via environment variables. Commit a `.env.example` documenting the keys; never commit `.env`.
- Required checks: `go vet ./... && go test -race ./...` (CI also runs `go build ./...`).
- Surface auth is fail-closed when a service secret is required: for example, `storage` returns 503 when `STORAGE_API_KEY` is empty.
- Add `THIRD_PARTY_NOTICES.md` when third-party code (not just modules) is vendored or adapted; delete it when that code is removed.
- Service images are built in CI and pushed to GHCR (`ghcr.io/zhangshichuan/maxzhang-site-<service>`); the production host only pulls them.

## Service Layout

```text
apps/services/<name>/
├── Dockerfile
├── go.mod
├── go.sum
├── .env.example
├── THIRD_PARTY_NOTICES.md   # only when third-party code is used
└── ...
```
