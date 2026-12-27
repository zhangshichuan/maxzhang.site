# Tech Stack and Architecture Standard

This document is the source of truth for language, framework, service-shape, and delivery decisions in this repository. It applies to new code and to migrations.

## 1. Principles

1. **Security and correctness first.** Supported toolchains, lockfile installs, non-root containers, fail-closed service auth, server-side validation and quotas.
2. **Fewer moving parts.** Every extra language, framework, container, and port is a permanent maintenance and failure cost. The site runs five small containers, but they share one backend language, one build shape, and one deploy pipeline.
3. **Performance against measured needs.** Optimize the paths users feel (static HTML, SSE latency, image processing, TTS start) and keep idle footprints small. Do not add Rust, Redis, Postgres, or a queue until a trigger in section 8 is hit.
4. **One backend language.** If Go can meet the measured need (HTTP, SSE, XML/JSON, image resizing, WebP, EXIF, TTS relay), use Go, even when another ecosystem has a better-known library. Add a small pinned Go library when the standard library has no equivalent. A second backend language requires updating this standard with a trigger and an exit plan.
5. **AI-writability.** Prefer boring languages with one obvious way to do things, standard libraries over frameworks, small dependency trees, typed boundaries, and colocated tests.
6. **Every new stack component needs a trigger and an exit plan.** "It is interesting" and "it shows range" are not triggers; record the change in this document.

## 2. Stack Standard

| Layer            | Standard                                                                                                                                                           | Not allowed                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Web + BFF        | TypeScript 5, TanStack Start (TanStack Router + Vite + Nitro), React 19, Tailwind CSS 4, TanStack Query                                                            | Next.js, a second SPA, NestJS, a separate BFF                                           |
| Data             | Prisma 7 + SQLite (better-sqlite3 adapter), owned by web                                                                                                           | A database per service; Postgres/Redis before a trigger                                 |
| Backend services | Go 1.27, standard library first; small pinned libraries only where needed (`go.sum`)                                                                               | Python, Node/NestJS, Rust services; a Go web framework unless stdlib becomes painful    |
| Image processing | Go `storage` service: `disintegration/imaging` (Lanczos), `gen2brain/webp`, `rwcarlsen/goexif`                                                                     | sharp/Node, Python, vendor-side processing                                              |
| TTS              | Go `tts` service: `wujunwei928/edge-tts-go` pinned to `v0.0.3-0.20261104144930-df1e1524239b`                                                                       | Python/FastAPI/uv; re-normalizing article text inside the service                       |
| Styling          | Tailwind CSS 4 utilities in TSX; tokens and global CSS only in existing `apps/web/src/styles/*`                                                                    | New custom `.css` files; CSS-in-JS                                                      |
| Toolchains       | Go 1.27, Node 24 LTS in Docker/CI (local Node 24+), pnpm 10, Oxc (`oxlint` + `oxfmt`)                                                                              | End-of-life toolchains; Python/uv; ESLint/Prettier                                      |
| Monorepo tooling | pnpm workspace + root scripts                                                                                                                                      | Turborepo/Nx until a trigger in section 8 is met                                        |
| Deployment       | Docker Compose on one server: web, chat, news, storage, tts + `migrate` image behind host Nginx; images built in CI and pulled from GHCR; host policy in `deploy/` | Kubernetes, service mesh, per-service databases, building images on the production host |

### Topology

```text
Browser
  | HTTPS
  v
host Nginx  (TLS, HTTP/2, gzip, cache + security headers from deploy/nginx)
  | 127.0.0.1:3000
  v
web  (TanStack Start on Node 24, the only published service, loopback only)
  |- SQLite (sqlite_data)
  |- photos_data volume
  |- chat    (Go, :9000, internal)  --> DeepSeek (comment replies, moderation, budget/quota; chat_data)
  |- news    (Go, :9002, internal)  --> RSS/Atom feeds + DeepSeek translation and a full-coverage bilingual daily brief per CST day, latest seven days (news_data)
  |- storage (Go, :9001, internal)  --> local disk (photos_data) or Qiniu (Lanczos resize, WebP, EXIF)
  '- tts     (Go, :8001, internal)  --> Edge TTS (content-hash cache on tts_cache, Range, chunked MP3 stream)

migrate  (one-shot Prisma migrate deploy image, compose profile `migrate`, not a long-running service)
```

Only `web` publishes a port. Compose binds it to `127.0.0.1:3000`, so host Nginx is the only public entry. `chat`, `news`, `storage`, and `tts` are internal HTTP services with JSON/SSE contracts. Host Nginx and other machine policy live in `deploy/` and are applied by CI; see `docs/server-config.md`.

## 3. Backend Language

Go is the default and only backend language. It covers HTTP APIs, SSE relays, crawlers, schedulers, quotas, glue, and media pipelines with small static binaries and low memory use. Rust becomes justified only when one of these triggers is met: (a) a CPU-bound path misses a measured latency or throughput budget that Go cannot meet, (b) a strict memory ceiling at high concurrency, or (c) a Rust-only library is essential to a feature. When triggered, isolate Rust in one service and update this document; never migrate the whole backend.

**TTS (`apps/services/tts`).** Go standard library + `github.com/wujunwei928/edge-tts-go`, pinned to pseudo-version `v0.0.3-0.20261104144930-df1e1524239b`.

- HTTP contract: `GET/POST /tts/{hash}`, `GET /healthz`.
- Content-hash cache with 30-day / 1 GiB cleanup and Range requests. MP3 is streamed from small sentence-aligned chunks (120-rune first chunk, 400-rune follow-ups); concurrent POSTs for a hash that is still generating join the same job, replay the temp file from the start, and follow new chunks instead of returning `409`. Streamed responses set `X-Accel-Buffering: no` so proxy buffering does not delay the first chunk.
- Risk: a small community library tracks an undocumented Edge endpoint that periodically breaks. Mitigations: exact pseudo-version pin and the content-hash cache. Revisit trigger: library unmaintained or repeatedly broken, or a paid TTS API becomes preferable.

**Single-owner normalization.** The web route extracts and normalizes article text and computes its SHA-256. The TTS service verifies `sha256(received text) == hash` and does not re-run MDX stripping or preprocessing.

**Image processing (`apps/services/storage`).** Go standard library + `github.com/disintegration/imaging` (Lanczos), `github.com/gen2brain/webp` (pure-Go libwebp), and `github.com/rwcarlsen/goexif`.

- HTTP contract: `POST /uploads`, `GET /files/{key}`, `DELETE /objects`, `GET /healthz`, `x-storage-key` auth; fail-closed with `503` when `STORAGE_API_KEY` is empty.
- Output: WebP q95/3000 px large + q85/800 px thumbnail, EXIF stripped from outputs, capture metadata extracted for SQLite.
- `StorageProvider` abstraction: local disk (default) and Qiniu REST adapter. Display copies land on the `photos_data` volume, which web serves same-origin.

## 4. Frontend Standards

- **TanStack Start only.** Web stays on TanStack Start for per-route SSR/SSG control, type-safe server functions, streaming, build-time MDX, and self-hosted i18n. Do not migrate to Next.js; RSC, ISR, and Vercel integrations are not needed.
- **No task runner yet.** With one JS app, pnpm workspace scripts are sufficient. Adopt Turborepo or Nx only when at least three JS packages or apps share build/test pipelines.
- **One TanStack Start app.** It is the only public entry and the BFF. Server functions call internal Go services; business logic does not move into a second backend layer.
- **Lint and format with Oxc.** `oxlint` and `oxfmt` are the only linters and formatter. Both run from the repository root with `.oxlintrc.json` and `.oxfmtrc.json`; `oxlint` runs ESLint/TypeScript/React hooks rules plus `eslint-plugin-better-tailwindcss` (configured with `settings["better-tailwindcss"].cwd = "./apps/web"` and the Tailwind v4 entry point `apps/web/src/styles/design-system.css`), while `oxfmt` formats JS/TS/JSON/CSS/Markdown/MDX/YAML and sorts Tailwind classes against the same stylesheet. Do not add ESLint or Prettier configs or dependencies; `schema.prisma` stays on `prisma format`.
- **Pin prerelease dependencies exactly.** `nitro 3.0.260610-beta`, `h3 2.0.1-rc.22`, and `@tanstack/react-start 1.170.1` are pinned without caret ranges. Upgrade them deliberately with a smoke test of prerender, server functions, and the production server.
- **Tailwind-only styling.** Use Tailwind CSS utilities in TSX, including arbitrary values and token-backed classes. Do not add new custom `.css` files; design tokens and global styles live in the existing `apps/web/src/styles/*` files. Add CSS there only when Tailwind cannot express it (`@keyframes`, complex selectors, third-party overrides). No CSS-in-JS.

## 5. Service Rules

- **Single public surface.** Only `web` publishes a port, bound to `127.0.0.1:3000` on the host behind Nginx. `chat`, `news`, `storage`, and `tts` stay on the internal Docker network; local dev uses `:8001`, `:9000`, `:9001`, and `:9002` and must not be exposed on an untrusted network.
- **Contracts.** Service-to-service calls are HTTP + JSON or SSE. Validate every input at the receiving boundary, set timeouts on every outbound call, and keep wire types in one place per direction.
- **Single owner for normalization and hashing.** Compute a content hash where the canonical text lives; downstream services must not re-normalize.
- **State ownership.** SQLite belongs to `web` only. Each service owns its state file and volume (`chat_data`, `news_data`, `tts_cache`; `photos_data` holds display copies written by `storage` and served by `web`). No cross-service database access.
- **Fail-closed service auth.** If a shared secret is configured in the environment, reject requests without it; if production is missing the secret, refuse requests. Storage returns `503` when `STORAGE_API_KEY` is empty.
- **Secrets only via environment.** Never in client bundles or logs. Keep the redaction behavior in chat and news.
- **Containers.** Non-root user, pinned base image tags (never `:latest`), healthcheck, minimal runtime image, lockfile installs (`pnpm --frozen-lockfile`, Go modules verified by `go.sum`).
- **Performance budgets (idle RSS).** Go service <= 30 MB; production web <= 150 MB. Container images: Go <= 30 MB, web <= 350 MB.
- **Toolchains.** Go 1.27, Node 24 LTS in Docker and CI (local Node 24+), pnpm 10. Python is not required.
- **Errors.** Every service exposes `GET /healthz` and returns structured JSON errors. API keys are never echoed. Storage upload errors may include the upstream provider message for authenticated admin callers.

## 6. CI/CD Rules

- **Triggers.** `.github/workflows/deploy.yml` runs on `pull_request`, push to `main`, and `workflow_dispatch`.
- **Change detection.** `scripts/ci-changes.mjs` runs in `verify` and writes the deployment plan as job outputs. On push it classifies `github.event.before..github.sha` with renames disabled so both old and new paths count; on `pull_request` it produces an empty plan; on `workflow_dispatch`, a missing or all-zero `before`, or a failed diff it falls back to the full plan (all six images, all runtime services, migration, Compose reconcile, host-config apply). The path mapping table lives in `docs/server-config.md`.
- **Verify (all triggers).** Node 24 with pnpm cache: run change detection, `node --test scripts/ci-changes.test.mjs scripts/deploy-release.test.mjs`, `bash -n deploy/server/apply-server-config.sh`, `bash -n deploy/server/deploy-release.sh`, parse `deploy/docker/daemon.json`, `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm test`, `pnpm build`.
- **Go matrix (all triggers).** Go 1.27 with module cache, matrix `[chat, news, storage, tts]`: `go vet ./...`, `go test -race ./...`, `go build ./...`.
- **Build and push (push to `main` and manual dispatch, changed images only).** `build-images` runs only when the plan lists images; its dynamic matrix is the plan's `images` array. It builds multi-arch (`linux/amd64`, `linux/arm64`) images with Buildx and pushes only those images to GHCR as `ghcr.io/zhangshichuan/maxzhang-site-{web,migrate,chat,news,storage,tts}`, tagged `sha-<full commit sha>` and `latest`, with provenance (`mode=max`), SBOM, and GitHub Actions cache (`type=gha`). Unchanged images are not built or pushed.
- **Deploy (push to `main` and manual dispatch, when images, `docker-compose.yml`, host config, or deploy server scripts changed).** `deploy` uses status-checked `needs` results so it still runs when `build-images` was skipped for config-only changes; `verify` and `go` must succeed and `build-images` must be `success` or `skipped`. It copies `docker-compose.yml` and `deploy/` to the server via SCP, then runs `deploy/server/deploy-release.sh` with the release tag, changed runtime services, and change flags. The script applies host config with `apply-server-config.sh` only when host config changed (backup to `/var/backups/maxzhang`, rollback on failure); rewrites `.env` atomically (mode 600) with the GitHub Actions secrets and per-service image tags (`WEB_IMAGE_TAG`, `MIGRATE_IMAGE_TAG`, `CHAT_IMAGE_TAG`, `NEWS_IMAGE_TAG`, `STORAGE_IMAGE_TAG`, `TTS_IMAGE_TAG`), preserving the tags of unchanged services, falling back to the legacy `IMAGE_TAG` on the first migration, preserving unrelated keys, and dropping the legacy `IMAGE_TAG`; when container work is needed, logs in to GHCR with the ephemeral `GITHUB_TOKEN` in a temporary `DOCKER_CONFIG` directory that is logged out and removed via `trap`, prunes Docker build cache and unused images older than seven days, and pulls only changed images; runs migrations only when the migrate image changed (stop `app`, `docker compose run --rm migrate`, `prisma migrate status`, restore `app` and the previous `.env` on failure); on `docker-compose.yml` changes it runs `docker compose up -d --remove-orphans` to reconcile with preserved tags, otherwise it runs `docker compose up -d --no-deps` only for changed services in `chat news storage tts app` order (and restarts `app` after a migrate-only run). Unchanged services are not pulled or restarted. A failure before runtime container updates restores the previous `.env`; a failure after runtime updates begin keeps the new `.env` so a workflow rerun retries with the same tags. The job then triggers IndexNow. Server config map, path mapping, and rollback steps are in `docs/server-config.md`.
- **PRs must pass `verify` and the Go matrix; only `main` pushes and manual dispatches build, push, and deploy.** No source tarball is shipped to the server; images are never built on the production host.
- **Unchanged services stay untouched.** A service whose image inputs did not change is not rebuilt, pulled, or restarted. Docs-only and CI-tooling changes run verification only; Compose-only and host-config-only changes do not rebuild images, and host config is not re-applied when unchanged.
- **Immutable images.** Deploys reference exact per-service `sha-<commit>` tags; `latest` is convenience only.
- **Secrets never echoed.** `GITHUB_TOKEN` is ephemeral, used only for the GHCR login inside the temporary `DOCKER_CONFIG`, then logged out and removed. Deploy secrets are passed through a mode-600 temporary file written from a quoted heredoc and merged into `.env` without logging values.
- **Dependency updates.** Dependabot (`.github/dependabot.yml`, weekly) covers GitHub Actions, npm, Go modules per service, and Docker.

## 7. Authoring Rules

- Default to the standard stack. A new language, framework, database, or infrastructure component needs a trigger, an exit plan, and an update to this document.
- Prefer the standard library and small dependency trees. Every third-party dependency must be actively maintained and pinned (exact versions in `go.sum`; exact npm versions for prereleases).
- Keep one obvious place for each concern: feature folders in `apps/web/src/features`, server infrastructure in `apps/web/src/server`, and one directory per service in `apps/services`.
- Style with Tailwind utilities and token-backed classes in TSX; do not add new `.css` files.
- Tests are part of the definition of done and run in CI: Go `go vet`, `go test -race`, and `go build`; Vitest, typecheck, Oxlint, Oxfmt, and the production build for web.
- Do not duplicate logic across a service boundary. One side owns a transformation and the other verifies the result.
- Do not bypass the pipeline: PRs pass `verify` and the Go matrix; only `main` builds images and deploys.
- Update this document in the same change that alters the stack.

## 8. Revisit Triggers

| Trigger                                                                                            | Reconsider                                                                  |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Three or more JS packages or apps share build/test pipelines                                       | Turborepo or Nx                                                             |
| A CPU-bound path misses a measured budget that Go cannot meet, or a Rust-only library is essential | One isolated Rust service; update this document                             |
| Web runs more than one instance (chat rate limits are in memory)                                   | Move counters to SQLite or Redis                                            |
| Photo uploads become multi-user or high-volume                                                     | Extract a dedicated media worker (still Go, or Rust)                        |
| edge-tts-go breaks repeatedly or becomes unmaintained                                              | Paid TTS API or vendor/patch the client; not Python                         |
| GHCR pulls from the production host become unreliable                                              | Registry mirror or alternative registry                                     |
| Traffic exceeds one server                                                                         | Managed Postgres and object storage; keep the same language rules           |
| A Next.js-only capability becomes essential                                                        | Reconsider the web framework in this document (unlikely for a content site) |
