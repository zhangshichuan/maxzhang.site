# ADR-0018: Tech Stack Standard — Go-Only Backend, TanStack Start Web

Status: accepted

Date: 2026-12-22

Supersedes: ADR-0004 (Python TTS service), ADR-0009 (NestJS storage service)

## Context

The repository grew by trying new stacks: Next.js, then TanStack Start; FastAPI, then Go, then NestJS for small backend services. With AI writing most of the code, stack breadth no longer demonstrates capability; it only adds toolchains, containers, lockfiles, and cross-service contracts to maintain. The site needs a standard that prioritizes security, maintainability, and how reliably AI can write and review the code, while keeping measured performance adequate.

The full assessment, measurements, rules, and completed migration plan live in [docs/tech-stack.md](../tech-stack.md). CI/CD delivery is recorded separately in [ADR-0019](0019-ci-built-images-and-ghcr.md).

## Decision

1. **Web and BFF:** keep TanStack Start (Router + Vite + Nitro), React 19, Tailwind CSS 4, Prisma 7 + SQLite (better-sqlite3 adapter), build-time MDX, self-hosted i18n, and server functions as BFF. Do not migrate to Next.js. One web app is the only public service (:3000).
2. **Backend services — Go 1.27 only.** Go 1.27 is the only backend language; standard library first, with small pinned third-party libraries only where the standard library has no equivalent. All four services are Go:
   - `apps/services/chat` (:9000, internal): standard-library SSE relay to DeepSeek, Round Table host-routed roundtable, global budget/quota, AI comment replies and comment moderation; state file on `chat_data`.
   - `apps/services/news` (:9002, internal): standard-library RSS/Atom scheduler + DeepSeek translation; state on `news_data`.
   - `apps/services/storage` (:9001, internal): rewritten from NestJS to Go standard library with `disintegration/imaging` (Lanczos), `gen2brain/webp` (pure-Go libwebp), and `rwcarlsen/goexif`; same contract (`POST /uploads`, `GET /files/{key}`, `DELETE /objects`, `GET /healthz`, `x-storage-key` auth, fail-closed with 503 when `STORAGE_API_KEY` is empty); WebP display copies q95/3000 px large + q85/800 px thumb, EXIF stripped, capture metadata extracted; `StorageProvider` abstraction with local disk (default) and Qiniu REST adapter; writes display copies to `photos_data`, which web serves same-origin.
   - `apps/services/tts` (:8001, internal): rewritten from Python/FastAPI to Go standard library using `github.com/wujunwei928/edge-tts-go`, pinned to `v0.0.3-0.20261104144930-df1e1524239b` (tag `v0.0.2` fails the Edge handshake; newer main fixes `Sec-MS-GEC`); same contract (`GET/POST /tts/{hash}`, `GET /healthz`), content-hash cache (30 days / 1 GiB cleanup), Range requests, 409 while generating, MP3 streamed from sentence-aligned chunks (first ~500 runes, then ~2000).
3. **Single-owner TTS normalization.** The web route extracts and normalizes article text and computes the SHA-256; the TTS service only verifies `sha256(received text) == hash` and does not re-run MDX stripping.
4. **Image processing stays in Go** in the storage service (imaging + webp + goexif), not in web, not in Node/sharp, and not in Python.
5. **TTS stays in Go** via edge-tts-go. Risk: a small community library tracking an undocumented Edge endpoint; mitigated by pinning the exact pseudo-version. Revisit trigger: the library is unmaintained or breaks, or a paid TTS API is preferred — switch to a paid TTS API or vendor/patch the client, not Python.
6. **Rust:** not adopted. Revisit only for a measured CPU-bound hot path, a strict memory ceiling, or a Rust-only library, and then in one isolated service with an ADR.
7. **No Python, no NestJS, no Next.js, no Turborepo.** Python and uv are no longer prerequisites. Turborepo is a task runner, not a framework, and is not needed while there is one JS app; pnpm workspace scripts are sufficient. Stay on TanStack Start.
8. **Frontend styling rule.** Style with Tailwind CSS utilities in TSX (including arbitrary values and token-backed classes). Do not add new custom CSS files: design tokens and global styles live in the existing `apps/web/src/styles/*` files (Tailwind v4 `@theme` tokens etc.). Only when Tailwind cannot express something (`@keyframes`, complex selectors, third-party overrides) may CSS be added, and it must go into those existing global stylesheets. No CSS-in-JS.
9. **Pin prerelease dependencies exactly:** `nitro 3.0.260610-beta`, `h3 2.0.1-rc.22`, `@tanstack/react-start 1.170.1`.
10. **Topology:** five long-running containers (web, chat, news, storage, tts) plus a one-shot `migrate` image (Prisma migrate deploy, compose profile `migrate`). Only web is public.
11. **CI/CD:** PRs and pushes run `verify` and the Go matrix; only `main` pushes and manual dispatches build multi-arch images and push them to GHCR and deploy by pulling the exact `sha-<commit>` tag. See ADR-0019.

## Consequences

- Python and uv are removed from prerequisites, `scripts/dev.mjs`, Dockerfiles, and CI; NestJS is removed from the repository.
- `apps/services/storage` is rewritten in Go with the same HTTP contract, the same provider abstraction, and fail-closed auth (503 when `STORAGE_API_KEY` is empty).
- `apps/services/tts` is rewritten in Go with the same `/tts/{hash}` contract; the single-owner hash contract fixes the 10 of 128 article-locale files that previously failed with a 502 on a cache miss.
- Go 1.22 (EOL 2025-02-11) is bumped to 1.27 across modules, Dockerfiles, CI, and local dev; Node 24 LTS is used in Docker/CI; pnpm 10 is the package manager.
- CI gaps are closed: `verify` runs lint, Vitest, and the web build; the Go matrix runs `go vet`, `go test -race`, and `go build` for chat, news, storage, and tts; images are built in CI and pulled from GHCR (ADR-0019).
- Local dev runs five processes: Web (Vite :3000) plus four `go run .` services (tts :8001, chat :9000, storage :9001, news :9002).
- This ADR supersedes ADR-0004 and ADR-0009, and is consistent with ADR-0001, 0002, 0003, 0006, 0007, 0010, 0011, 0016, and 0019.

## Considered Options

- **Rust for all backend services:** better peak performance and memory, but slower iteration, a larger dependency surface (Tokio, axum/hyper, serde, XML, HTTP clients), and complex async code for workloads that are I/O-bound and tiny. Rejected.
- **Keep Python for TTS:** edge-tts is the reference client, but a Go port exists and clears the measured need; keeping Python adds a toolchain, uv lockfile, base image, and test pattern for one network-bound adapter. Rejected.
- **Keep NestJS for storage:** familiar structure, but a full framework, no tests, a lockfile-less Dockerfile, and a second backend language for image resizing. Rejected.
- **Fold storage into the web app with sharp:** would remove one container, but reintroduces Node image-processing dependencies and a second backend language; the Go rewrite keeps one backend language and the existing contract. Rejected.
- **Migrate to Next.js:** no capability this site needs and would discard working i18n and MDX pipelines. Rejected.
