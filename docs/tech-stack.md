# Tech Stack and Architecture Standard

Status: accepted (2026-12-22). Companion decision records: [ADR-0018](adr/0018-tech-stack-standard.md) (tech stack standard), [ADR-0019](adr/0019-ci-built-images-and-ghcr.md) (CI-built images and GHCR), [ADR-0020](adr/0020-oxc-lint-and-format.md) (Oxc lint and format), and [ADR-0023](adr/0023-server-config-as-code.md) (server configuration as code).

This document is the source of truth for language, framework, service-shape, and delivery decisions in this repository. It applies to new code and to migrations. It answers one question: given that AI writes most of the code, which stack is the best default for this repository on **performance, security, and maintainability (how easy it is to write and keep)**?

When this document conflicts with an older ADR, this document wins. It supersedes ADR-0004 (Python TTS) and ADR-0009 (NestJS storage service), and is consistent with ADR-0001 (TanStack Start), ADR-0002 (self-hosted i18n), ADR-0003 (build-time MDX), ADR-0006 (Go chat), ADR-0007 (stateless chat), ADR-0010 (photography display copies), ADR-0011 (local disk first), ADR-0016 (chat quotas), ADR-0019 (CI-built images), and ADR-0020 (Oxc lint/format).

## 1. Principles

1. **Security and correctness first.** Supported toolchains, lockfile installs, non-root containers, fail-closed service auth, server-side validation and quotas.
2. **Fewer moving parts.** Every extra language, framework, container, and port is a permanent maintenance and failure cost. The site runs five small containers, but they share one backend language, one build shape, and one deploy pipeline.
3. **Performance against measured needs, not fashion.** Optimize the paths users feel (static HTML, SSE latency, image processing, TTS start) and keep idle footprints small. Do not add Rust, Redis, Postgres, or a queue until a trigger in section 11 is hit.
4. **One backend language.** If Go can meet the measured need (HTTP, SSE, XML/JSON, image resizing, WebP, EXIF, TTS relay), use Go, even when another ecosystem has a better-known library. Add a small pinned Go library when the standard library has no equivalent. A second backend language requires an ADR.
5. **AI-writability.** Prefer boring languages with one obvious way to do things, standard libraries over frameworks, small dependency trees, typed boundaries, and colocated tests. AI produces more reliable code when the codebase has fewer distinct shapes to imitate.
6. **Every new stack component needs an ADR and a trigger.** "It is interesting" and "it shows range" are not triggers.

## 2. Current-State Assessment (December 2026)

Post-refactor snapshot: one TanStack Start web app and four Go 1.27 services.

| Component               | Stack (post-refactor)                                                                                                             | Measured footprint                                                     | Verdict                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------- |
| `apps/web`              | TanStack Start (Router + Vite + Nitro), React 19, Tailwind CSS 4, Prisma 7 + SQLite, build-time MDX, BFF                          | production server ~52 MB RSS after one request (Vite dev is dev-only)  | Keep; only public service    |
| `apps/services/chat`    | Go 1.27 standard library, SSE relay to DeepSeek, Round Table host routing, global budget/quota, AI comment replies and moderation | 7.0 MB binary, 8.8 MB RSS                                              | Keep                         |
| `apps/services/news`    | Go 1.27 standard library, RSS/Atom scheduler + DeepSeek translation                                                               | 6.9 MB binary, 18.2 MB RSS                                             | Keep                         |
| `apps/services/storage` | Go 1.27 standard library + imaging (Lanczos), gen2brain/webp, goexif; local disk / Qiniu provider                                 | ~0.9 s to encode a 24 MP image (post-refactor RSS not re-measured)     | Keep (rewritten from NestJS) |
| `apps/services/tts`     | Go 1.27 standard library + edge-tts-go (pinned pseudo-version); content-hash cache, Range, chunked MP3 stream                     | ~1.4 s for short text via Edge TTS (post-refactor RSS not re-measured) | Keep (rewritten from Python) |

### What the 2026-12-22 refactor fixed

- **TTS hash drift.** Text normalization and SHA-256 now have a single owner (the web route); the TTS service only verifies `sha256(received text) == hash` and no longer re-runs MDX stripping. This fixed the 10 of 128 article-locale files (5 slugs × 2 locales) that returned a 502 on a cache miss.
- **End-of-life toolchain.** Go 1.22 (EOL 2025-02-11) was bumped to Go 1.27 across modules, Dockerfiles, CI, and local dev; Docker and CI run Node 24 LTS; pnpm 10 is the package manager.
- **Language and framework sprawl.** The NestJS storage service and the Python/FastAPI TTS service were rewritten in Go; Python, uv, and NestJS are gone. Storage kept its own container and HTTP contract, and now fails closed.
- **CI gaps.** PRs now run `verify` (`pnpm lint`, `pnpm test`, `pnpm build`) and a Go matrix (`go vet`, `go test -race`, `go build` for chat, news, storage, tts). `main` builds multi-arch images to GHCR and deploys by pulling the exact commit tag; Dependabot is configured (ADR-0019).

## 3. Target Stack

| Layer            | Standard                                                                                                                                                                                                           | Rationale                                                                                                                                                        | Not allowed                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Web + BFF        | TypeScript 5, TanStack Start (TanStack Router + Vite + Nitro), React 19, Tailwind CSS 4, TanStack Query                                                                                                            | Already in place; per-route SSR/SSG prerender, type-safe server functions, self-hosted i18n, build-time MDX with zero runtime parsing, self-hostable Node output | Next.js, a second SPA, NestJS, a separate BFF                                           |
| Data             | Prisma 7 + SQLite (better-sqlite3 adapter), owned by web                                                                                                                                                           | Single-owner data, migrations via the `migrate` image, no cross-service database access                                                                          | A database per service; Postgres/Redis before a trigger                                 |
| Backend services | Go 1.27, standard library first; small pinned libraries only where the standard library has no equivalent (`go.sum`)                                                                                               | One language, one build shape, and one test pattern for all four services; static binaries, low RSS, simple concurrency for SSE and I/O; easiest for AI to write | Python, Node/NestJS, Rust services; a Go web framework unless stdlib becomes painful    |
| Image processing | Go `storage` service: `disintegration/imaging` (Lanczos), `gen2brain/webp` (pure-Go libwebp), `rwcarlsen/goexif`                                                                                                   | Pure Go, no cgo, keeps the backend single-language; ~0.9 s for a 24 MP encode; existing HTTP contract and provider abstraction preserved                         | sharp/Node, Python, vendor-side processing                                              |
| TTS              | Go `tts` service: `wujunwei928/edge-tts-go` pinned to `v0.0.3-0.20261104144930-df1e1524239b`                                                                                                                       | Network-bound and cached; removes the Python/uv toolchain; ~1.4 s for short text                                                                                 | Python/FastAPI/uv; re-normalizing article text inside the service                       |
| Styling          | Tailwind CSS 4 utilities in TSX; tokens and global CSS only in the existing `apps/web/src/styles/*`                                                                                                                | Single styling system, no CSS drift, tokens stay centralized                                                                                                     | New custom `.css` files; CSS-in-JS                                                      |
| Toolchains       | Go 1.27 (supported releases 1.26/1.27 as of Dec 2026), Node 24 LTS in Docker/CI (local Node 24+), pnpm 10, Oxc (`oxlint` + `oxfmt`), no Python                                                                     | Supported, lockfile-installed, reproducible                                                                                                                      | End-of-life toolchains; Python/uv; ESLint/Prettier                                      |
| Monorepo tooling | pnpm workspace + root scripts                                                                                                                                                                                      | One JS app; no pipeline to orchestrate                                                                                                                           | Turborepo/Nx until the trigger in section 11                                            |
| Deployment       | Docker Compose on one server: 5 containers (web, chat, news, storage, tts) + `migrate` image behind host Nginx; images built in CI and pulled from GHCR; Nginx and host policy live in `deploy/` and apply on push | Simple, cheap, matches traffic; Nginx is the only public entry, web binds loopback; reproducible multi-arch builds off the production host (ADR-0019, ADR-0023)  | Kubernetes, service mesh, per-service databases, building images on the production host |

### Topology

```text
Browser
  | HTTPS
  v
host Nginx  (TLS, HTTP/2, gzip, cache + security headers from deploy/nginx)
  | 127.0.0.1:3000
  v
web  (TanStack Start on Node 24, the only published service, loopback only)
  |- SQLite (sqlite_data)              views, comments, AI replies, photo metadata, admin lockouts
  |- photos_data volume                storage writes display copies; web serves them same-origin
  |- chat    (Go, :9000, internal)  --> DeepSeek (SSE relay, Round Table, global budget, AI comment replies and moderation; chat_data)
  |- news    (Go, :9002, internal)  --> RSS/Atom feeds + DeepSeek translation (news_data)
  |- storage (Go, :9001, internal)  --> local disk (photos_data) or Qiniu (Lanczos resize, WebP, EXIF)
  '- tts     (Go, :8001, internal)  --> Edge TTS (content-hash cache on tts_data, Range, chunked MP3 stream)

migrate  (one-shot Prisma migrate deploy image, compose profile `migrate`, not a long-running service)
```

Only `web` publishes a port, and Compose binds it to `127.0.0.1:3000` so host Nginx is the only public entry. `chat`, `news`, `storage`, and `tts` are internal-only HTTP services with JSON/SSE contracts. Host Nginx and other machine policy are maintained in `deploy/` and applied by CI (ADR-0023, `docs/server-config.md`).

## 4. Go vs Rust

Both are memory-safe, compile to small self-contained binaries, and are easy to containerize. The difference that matters here is not peak throughput; it is what each language costs per service over its lifetime.

| Axis                  | Go                                                                                                                                                          | Rust                                                                                   | Weight in this repository                                   |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Compile and iteration | About a second for these services                                                                                                                           | Seconds to minutes, longer with release optimizations and generics                     | High: AI iterates in tight loops                            |
| Runtime performance   | Excellent for I/O-bound HTTP/SSE/XML/JSON, and adequate for media (~0.9 s to encode a 24 MP image in pure Go); sub-millisecond GC pauses at this heap size  | Higher throughput ceiling, no GC, lower memory at extreme load                         | Low: traffic is a personal site; measured Go RSS is 9-18 MB |
| Concurrency           | Goroutines and channels; streaming SSE is trivial                                                                                                           | Tokio + async/await with `Send`/`Sync` and lifetimes                                   | High: chat, news, and TTS are mostly concurrent I/O         |
| Standard library      | `net/http`, `encoding/xml`, `encoding/json`, `crypto/*` cover chat and news with **zero** third-party deps; storage and tts add four small pinned libraries | Needs tokio, hyper/axum, serde, quick-xml, reqwest, image, etc.                        | High: fewer deps to audit and update                        |
| Safety                | Memory-safe; race detector in CI                                                                                                                            | Memory-safe; data races are compile errors                                             | Medium: no service needs `unsafe`                           |
| Deployment            | `CGO_ENABLED=0` static binary, 7 MB, trivial cross-build (the WebP library is pure Go, so no cgo)                                                           | Static musl builds need target setup; binary 2-8 MB                                    | Low: both are easy                                          |
| AI-writability        | Small language, one obvious way, uniform error handling; first-pass code usually compiles                                                                   | Borrow checker and async traits cause more iteration, though the compiler catches more | High: the stated priority                                   |
| Best fit              | HTTP APIs, SSE relays, crawlers, schedulers, quotas, glue, media pipelines                                                                                  | CPU-bound hot paths, codecs, strict p99 or memory ceilings, Rust-only libraries        | All four services are Go workloads                          |

**Decision: Go is the default and only backend language; Rust is not adopted for services.** The performance gap between Go and Rust is invisible at this site's load, and pure-Go image encoding and TTS relaying clear the measured needs. Oxc (`oxlint` + `oxfmt`) is dev-time JavaScript tooling, not a backend service, and does not change this rule (ADR-0020). Rust becomes justified only when one of these triggers is met: (a) a CPU-bound path misses a measured latency or throughput budget that Go cannot meet, (b) a strict memory ceiling at high concurrency, or (c) a Rust-only library is essential to a feature. If triggered, isolate Rust in **one** service with an ADR; never migrate the whole backend.

## 5. Go TTS & Media

**One backend language.** All four services use Go 1.27, `go.mod`/`go.sum`, a multi-stage Dockerfile, `go vet` + `go test -race`, and a `go run .` local dev process. Chat and news still use only the standard library; storage and tts add small, pinned third-party libraries. Python, uv, FastAPI, and NestJS are gone.

**TTS (`apps/services/tts`).** Go standard library + `github.com/wujunwei928/edge-tts-go`, pinned to pseudo-version `v0.0.3-0.20261104144930-df1e1524239b`. Tag `v0.0.2` fails the Edge handshake; the newer main fixes `Sec-MS-GEC` signing.

- Same HTTP contract: `GET/POST /tts/{hash}`, `GET /healthz`.
- Content-hash cache with 30-day / 1 GiB cleanup, Range requests, `409` while a hash is generating, and MP3 streamed from sentence-aligned chunks (first ~500 runes, then ~2000).
- Measured latency: ~1.4 s for short text.
- Risk: a small community library tracking an undocumented Edge endpoint that periodically breaks (403s, handshake changes). Mitigations: exact pseudo-version pin (never a floating ref) and the content-hash cache, which absorbs re-generation. Revisit trigger: library unmaintained or repeatedly broken, or a paid TTS API becomes preferable, then switch to a paid TTS API or vendor/patch the client, not back to Python.

**Single-owner normalization.** The web route extracts and normalizes article text and computes its SHA-256. The TTS service only verifies `sha256(received text) == hash` and does **not** re-run MDX stripping or preprocessing. This removed the duplicated normalizer that disagreed on 10 of 128 article-locale files (backtick code spans containing `*`) and caused 502s on a cache miss.

**Image processing (`apps/services/storage`).** Go standard library + `github.com/disintegration/imaging` (Lanczos resampling), `github.com/gen2brain/webp` (pure-Go libwebp), and `github.com/rwcarlsen/goexif`.

- Same contract: `POST /uploads`, `GET /files/{key}`, `DELETE /objects`, `GET /healthz`, `x-storage-key` auth; fail-closed with `503` when `STORAGE_API_KEY` is empty.
- Output unchanged (ADR-0010): WebP q95/3000 px large + q85/800 px thumbnail, EXIF stripped from outputs, capture metadata extracted for SQLite.
- `StorageProvider` abstraction: local disk (default) and Qiniu REST adapter. Display copies land on the `photos_data` volume, which web serves same-origin.
- Measured: ~0.9 s for a 24 MP image encode in pure Go.

## 6. Frontend Decisions

**Stay on TanStack Start; do not migrate to Next.js.** ADR-0001 already moved the site from Next.js 16 to TanStack Start for per-route SSR/SSG control, type-safe server functions, and streaming. Content pages are prerendered, MDX is compiled at build time, i18n is self-hosted, and the output runs as a plain Node container. Next.js's differentiators (RSC, ISR, Vercel image/font/caching integrations) are not needed here, so a migration would be pure churn and would discard working i18n and MDX pipelines.

**Turborepo is not a frontend framework.** It is a task runner and cache for JavaScript monorepos. With one JS app, pnpm workspace scripts are sufficient; Turborepo would add configuration and cache semantics for no current pipeline. Adopt it only when at least three JS packages or apps share build/test pipelines.

**One TanStack Start app is enough.** It is the only public entry and the BFF. Server functions call internal Go services; they do not become a second backend language layer for business logic.

**Lint and format with Oxc.** `oxlint` and `oxfmt` replace ESLint and Prettier (ADR-0020). Both run from the repository root with `.oxlintrc.json` and `.oxfmtrc.json`; `oxlint` runs ESLint/TypeScript/React hooks rules plus `eslint-plugin-better-tailwindcss` (configured with `settings["better-tailwindcss"].cwd = "./apps/web"` and the Tailwind v4 entry point `apps/web/src/styles/design-system.css`), while `oxfmt` formats JS/TS/JSON/CSS/Markdown/MDX/YAML and sorts Tailwind classes against the same stylesheet. Do not add ESLint or Prettier configs or dependencies; `schema.prisma` remains on `prisma format`.

**Pin prerelease dependencies exactly.** `nitro 3.0.260610-beta`, `h3 2.0.1-rc.22`, and `@tanstack/react-start 1.170.1` are pinned without caret ranges; a caret on a beta can pull an unexpected prerelease on the next install. Upgrade them deliberately with a smoke test of prerender, server functions, and the production server.

**Styling is Tailwind-only.** Use Tailwind CSS utilities for styling in TSX (including arbitrary values and token-backed classes). Do **not** add new custom CSS files: design tokens and global styles live in the existing `apps/web/src/styles/*` files (Tailwind v4 `@theme` tokens and the like). Only when Tailwind cannot express something, such as `@keyframes`, complex selectors, or third-party overrides, may CSS be added, and it must go into those existing global stylesheets, never a new `.css` file. No CSS-in-JS.

## 7. Service Rules

- **Single public surface.** Only `web` publishes a port, bound to `127.0.0.1:3000` on the host behind Nginx. `chat`, `news`, `storage`, and `tts` stay on the internal Docker network; in local dev they listen on their usual ports (`:8001`, `:9000`, `:9001`, `:9002`) on the machine's interfaces, matching the containers, so do not expose them on an untrusted network.
- **Contracts.** Service-to-service calls are HTTP + JSON or SSE. Validate every input at the receiving boundary, set timeouts on every outbound call, and keep wire types in one place per direction.
- **Single owner for normalization and hashing.** Compute a content hash where the canonical text lives; downstream services must not re-normalize. TTS: the web sends already-normalized text; the TTS service verifies `sha256(received text) == path hash` and skips MDX stripping/preprocessing on the request body.
- **State ownership.** SQLite belongs to `web` only. Each service owns its state file and its volume (`chat_data`, `news_data`, `tts_data`; `photos_data` holds display copies written by `storage` and served by `web`). No cross-service database access.
- **Service auth is fail-closed in production.** If a shared secret is configured in the environment, reject requests without it; if production is missing the secret, refuse requests rather than silently allowing them. Storage returns `503` when `STORAGE_API_KEY` is empty.
- **Secrets only via environment.** Never in client bundles or logs. Keep the existing redaction behavior in chat and news.
- **Containers.** Non-root user, pinned base image tags (never `:latest`), healthcheck, minimal runtime image, dependencies installed from a lockfile (`pnpm --frozen-lockfile`, Go modules verified by `go.sum`).
- **Performance budgets (idle RSS).** Go service <= 30 MB; production web <= 150 MB. Container images: Go <= 30 MB, web <= 350 MB. Current measurements are well inside these budgets.
- **Supported toolchains.** Go 1.27 (supported releases are the current and previous major, 1.26/1.27 as of Dec 2026); Node 24 LTS in Docker and CI (local Node 24+; Node 22 reaches EOL 2027-04-30); pnpm 10. Python is not required.
- **Error handling.** Every service exposes `GET /healthz` and returns structured JSON errors; API keys are never echoed. Storage upload errors may include the upstream provider message for authenticated admin callers (parity with the old service).

## 8. CI/CD Rules

- **Triggers.** `.github/workflows/deploy.yml` runs on `pull_request`, push to `main`, and `workflow_dispatch`.
- **Verify (all triggers).** Node 24 with pnpm cache: `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm test`, `pnpm build`.
- **Go matrix (all triggers).** Go 1.27 with module cache, matrix `[chat, news, storage, tts]`: `go vet ./...`, `go test -race ./...`, `go build ./...`.
- **Build and push (only push to `main` and manual dispatch).** `build-images` builds multi-arch (`linux/amd64`, `linux/arm64`) Docker images with Buildx and pushes to GHCR as `ghcr.io/zhangshichuan/maxzhang-site-{web,migrate,chat,news,storage,tts}`, tagged `sha-<full commit sha>` and `latest`, with provenance (`mode=max`), SBOM, and GitHub Actions cache (`type=gha`).
- **Deploy (same condition).** Copies `docker-compose.yml` and `deploy/` to the server via SCP; applies host configuration (Nginx, journald, sshd, Docker defaults) with `deploy/server/apply-server-config.sh`, which backs up to `/var/backups/maxzhang` and rolls back on failure; logs in to GHCR with the ephemeral `GITHUB_TOKEN` in a temporary `DOCKER_CONFIG` directory that is logged out and removed via `trap`; writes `.env` (secrets + `IMAGE_TAG=sha-<sha>`); prunes Docker build cache and unused images older than 7 days; runs `docker compose --profile migrate pull`, stops `app`, runs `docker compose run --rm migrate` with rollback (`docker compose start app`) on failure, verifies `prisma migrate status`, runs `docker compose up -d --remove-orphans`, then triggers IndexNow. Server config map and rollback steps are in `docs/server-config.md` (ADR-0023).
- **PRs must pass `verify` and the Go matrix; only `main` pushes build/push/deploy.** No source tarball is shipped to the server, and images are never built on the production host.
- **Immutable images.** Deploys reference the exact `sha-<commit>` tag; `latest` is convenience only.
- **Secrets never echoed.** `GITHUB_TOKEN` is ephemeral, used only for the GHCR login inside the temporary `DOCKER_CONFIG`, then logged out and removed.
- **Dependency updates.** Dependabot (`.github/dependabot.yml`, weekly) covers GitHub Actions, npm, Go modules per service, and Docker. See ADR-0019.

## 9. AI-Era Authoring Rules

- Default to the standard stack. A new language, framework, database, or infrastructure component requires an ADR with a trigger and an exit plan.
- Prefer the standard library and small dependency trees. Every third-party dependency must be actively maintained and pinned (exact versions in `go.sum`; exact npm versions for prereleases); adding one is a reviewed decision.
- Keep one obvious place for each concern: feature folders in `apps/web/src/features`, server infrastructure in `apps/web/src/server`, and one directory per service in `apps/services`.
- Style with Tailwind utilities and token-backed classes in TSX; do not add new `.css` files (see Frontend Decisions).
- Tests are part of the definition of done and run in CI: Go `go vet`, `go test -race`, and `go build` for every service; Vitest, typecheck, Oxlint, Oxfmt, and the production build for web.
- Do not duplicate logic across a service boundary. If two services must agree on a transformation, one side owns it and the other verifies the result.
- Do not bypass the pipeline: PRs must pass `verify` and the Go matrix; only `main` builds images and deploys.
- Update this document and the relevant ADR in the same change that alters the stack.

## 10. Migration Plan (completed 2026-12-22)

All phases were completed on 2026-12-22. They are kept as a record of what changed.

### Phase 0 — Hygiene (completed)

- TTS contract made single-owner: web normalizes and hashes; TTS verifies the hash without re-normalizing, removing the 10/128 article-locale mismatch.
- Go 1.22 (EOL 2025-02-11) bumped to Go 1.27 in modules, Dockerfiles, CI, and local dev; Node 24 LTS in Docker and CI.
- Prerelease npm dependencies pinned exactly: `nitro 3.0.260610-beta`, `h3 2.0.1-rc.22`, `@tanstack/react-start 1.170.1`.

### Phase 1 — Go rewrite of storage and TTS (completed)

- `apps/services/storage` rewritten from NestJS + sharp to Go standard library + imaging + gen2brain/webp + goexif; same HTTP contract, fail-closed `STORAGE_API_KEY` (503 when empty), local and Qiniu providers.
- `apps/services/tts` rewritten from Python/FastAPI/uv to Go standard library + edge-tts-go (pinned pseudo-version); same `/tts/{hash}` contract, Range, 409 while generating, sentence-chunked MP3 streaming.
- Python, uv, and NestJS removed from prerequisites, `scripts/dev.mjs`, Dockerfiles, and CI. `pnpm dev` now starts Web plus four `go run .` services.

### Phase 2 — CI/CD and GHCR (completed)

- `deploy.yml` now runs `verify` and the Go matrix on PRs and pushes to `main`; on `main` and manual dispatch it builds multi-arch images with Buildx and pushes them to GHCR, then deploys by pulling the exact `sha-<commit>` tag with an ephemeral GHCR login, migrations with rollback, and IndexNow (ADR-0019).
- Dependabot added for GitHub Actions, npm, Go modules per service, and Docker.

### Phase 3 — Documentation (completed)

- ADR-0018 and ADR-0019 accepted; `docs/tech-stack.md`, `README.md`, `AGENTS.md`, and `apps/services/README.md` updated to the Go-only architecture. `apps/services/README.md` rewritten without the Python template.

## 11. Revisit Triggers

| Trigger                                                                                            | Reconsider                                                        |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Three or more JS packages or apps share build/test pipelines                                       | Turborepo or Nx                                                   |
| A CPU-bound path misses a measured budget that Go cannot meet, or a Rust-only library is essential | One isolated Rust service, with an ADR                            |
| Web runs more than one instance (chat rate limits are in memory)                                   | Move counters to SQLite or Redis                                  |
| Photo uploads become multi-user or high-volume                                                     | Extract a dedicated media worker (still Go, or Rust with an ADR)  |
| edge-tts-go breaks repeatedly or becomes unmaintained                                              | Paid TTS API or vendor/patch the client; not Python               |
| GHCR pulls from the production host become unreliable                                              | Registry mirror or alternative registry, with an ADR              |
| Traffic exceeds one server                                                                         | Managed Postgres and object storage; keep the same language rules |
| A Next.js-only capability becomes essential                                                        | Revisit with an ADR (unlikely for a content site)                 |

## Appendix: Evidence and Method

- **Memory:** `ps -o rss` on 2026-12-22 for local dev processes: chat 8.8 MB, news 18.2 MB; Vite dev 932 MB (dev server, excluded from budgets). Production web: `node .output/server/index.mjs` idle after one HTTP 200 response, 52.3 MB.
- **Binaries:** `go build -trimpath -ldflags="-s -w"` on darwin/arm64: chat 7.0 MB, news 6.9 MB.
- **Image processing:** ~0.9 s to encode a 24 MP image with pure-Go `imaging` + `gen2brain/webp`.
- **TTS latency:** ~1.4 s for short text through `edge-tts-go` to Edge TTS.
- **TTS parity (pre-refactor, since fixed):** running the web normalizer (`stripMdxToPlainText` + `preprocessForTts`) and the removed Python normalizer (`strip_mdx` + `preprocess_for_tts`) over all 128 MDX files gave 10 mismatches (5 slugs × 2 locales: `convention-vs-explicit-ai-era`, `docker-k3d-frontend-guide`, `go-language-quick-start-guide`, `nodejs-logging-monitoring-guide`, `nodejs-security-guide`). The first divergence was a backtick code span containing `*`. Single-owner normalization removes the second normalizer.
- **Pre-refactor footprints (retired, not applicable):** NestJS storage 58.2 MB RSS (tsx) and 43 MB `node_modules`; Python TTS 36.7 MB RSS (uvicorn reloader + worker) and 28 MB `.venv`.
- **Support windows:** endoflife.date for Go (1.22 EOL 2025-02-11; supported 1.26, 1.27), Node.js (22 EOL 2027-04-30; 24 LTS EOL 2028-04-30), and Python (3.12 EOL 2028-10-31).
