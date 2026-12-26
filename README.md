# Max Zhang — Personal Website

Max Zhang's personal site: bilingual technical writing (English and Chinese), article annotations with AI replies, a collection of records, screen works with cast plates, and books, the Round Table AI discussion, a daily AI news feed, and on-demand article narration generated with edge-tts.

Live site: <https://maxzhang.site>

## Tech Stack

- **Web**: TanStack Start (TanStack Router + Vite + Nitro), React 19, TypeScript
- **Styling**: Tailwind CSS 4 utilities only (no new custom CSS files); the Night Instrument design system is defined in [DESIGN.md](DESIGN.md)
- **Mobile web app**: phones and touch-first tablets switch to an app shell with a sticky top app bar, fixed five-tab bottom bar, and safe-area-aware spacing; `apps/web/public/manifest.webmanifest` plus 192/512/maskable icons make the site installable in standalone mode. No service worker is shipped, so pages always load current server content.
- **Data**: Prisma + SQLite (Better-SQLite3 driver adapter)
- **Content**: MDX compiled at build time, 64 articles each in English and Chinese; remark-gfm, bespoke article figures, and shared MDX content components
- **i18n**: thin self-hosted layer. English is the default with no URL prefix; Chinese lives under `/zh`. The URL is authoritative; a boot script redirects first visits to `/zh` when the device language or a stored `mz-locale` choice is Chinese, while explicit `/zh` URLs always stay Chinese.
- **Backend services**: all four services under `apps/services/` are Go 1.27, standard library first; no Python, Node/NestJS, or Rust
- **TTS**: `apps/services/tts` (Go standard library + edge-tts-go); content-hash caching, Range requests, and streaming MP3 responses; article text is normalized and hashed once on the web side
- **Round Table**: `apps/services/chat` (Go standard library + DeepSeek streaming relay, host-routed round table, global budget/quota, AI comment replies and comment moderation); prompts for 20 seated guests live in `apps/services/chat/personas/`
- **Legacy storage**: `apps/services/storage` (Go standard library + imaging/webp/goexif, provider abstraction) stays in the stack for now, but Web no longer calls it after the photography upload flow was retired; fails closed with 503 when `STORAGE_API_KEY` is empty
- **AI news**: `apps/services/news` (Go standard library) periodically fetches public RSS/Atom feeds and groups them into models, tools, embodied AI, and industry
- **Toolchains**: Go 1.27, Node 24 LTS in Docker/CI (local Node 24+), pnpm 10; Python and uv are not required
- **Deployment**: Docker Compose stack of five containers plus a `migrate` image; GitHub Actions verifies PRs and `main`, builds multi-arch images to GHCR on `main`, and deploys by pulling the exact commit tag (see [docs/adr/0019-ci-built-images-and-ghcr.md](docs/adr/0019-ci-built-images-and-ghcr.md))

## Repository Layout

```text
apps/
  web/               # TanStack Start site (routes / feature domains / shared code / server infrastructure)
    articles/        # MDX articles (64 in en, 64 in zh)
    messages/        # i18n message files (zh.json / en.json)
    scripts/         # build-time MDX generation
    src/routes/      # file routes (en unprefixed, zh under /zh)
    src/features/    # feature domains (components/queries/services/server-functions/model)
    src/shared/      # cross-feature components and utilities
    src/server/      # server infrastructure such as the Prisma client
    src/styles/      # Night Instrument tokens, pages, and MDX styles
    tests/           # Vitest tests mirroring src/features
  services/          # four Go 1.27 services (see apps/services/README.md)
    tts/             # Go streaming narration service (edge-tts-go, port 8001)
    chat/            # Go service for Round Table, quotas, comment moderation, and AI comment replies (port 9000)
    storage/         # Go legacy image storage service (port 9001; retired from Web)
    news/            # Go AI news crawler and translation service (port 9002)
docs/
  adr/               # architecture decision records
  article-style-guide.md
  article-figures.md # per-article React/MDX figure guide
  mdx-components.md  # MDX authoring reference
deploy/              # host config as code (nginx, journald, sshd, docker, apply script)
scripts/             # dev launcher, article style/figure checkers, IndexNow helper
DESIGN.md            # current design-system source of truth
AGENTS.md            # repository guidelines for contributors
```

## Local Development

Prerequisites: Node.js 24+, pnpm 10, and Go 1.27+. Python and uv are no longer required.

```bash
cp apps/web/.env.example apps/web/.env
pnpm install        # install dependencies (postinstall runs prisma generate)
pnpm db:migrate     # create apps/web/prisma/dev.db on first run
pnpm dev            # start Web + TTS + chat + storage + news together
```

`pnpm dev` starts five processes through `scripts/dev.mjs`:

- **Web**: Vite + TanStack Start dev server at http://localhost:3000 with hot reload.
- **TTS**: `go run .` on port 8001.
- **Chat**: `go run .` on port 9000. Requires `DEEPSEEK_API_KEY`; put it in `apps/services/chat/.env` (the file takes precedence over shell environment variables).
- **Storage**: `go run .` on port 9001. Set `STORAGE_API_KEY` and `PHOTOS_DIR` in `apps/services/storage/.env`; the service returns 503 while `STORAGE_API_KEY` is empty.
- **News**: `go run .` on port 9002. Fetches public AI news sources every 24 hours by default and writes state to `tmp/news-dev.json`; override port, cadence, and data file through `apps/services/news/.env`.

Before starting services, the dev script terminates leftover processes on ports 3000 / 8001 / 9000 / 9001 / 9002 (SIGTERM first, then SIGKILL after one second) so stale instances do not hold ports.

Useful variants:

```bash
pnpm dev:web          # Web only
pnpm dev:services     # TTS + chat + storage + news only
pnpm dev:clean        # clear TanStack/Vite caches first (fixes stale "Invalid server function ID" errors)
pnpm dev:otel         # start the observability stack (Collector/Jaeger/Prometheus/Grafana/Loki)
pnpm dev:otel:stop    # stop the observability stack
```

With `pnpm dev:otel`: Jaeger http://localhost:16686, Prometheus http://localhost:9090, Grafana http://localhost:3333 (admin/admin, avoiding the Web port 3000), Loki http://localhost:3100. Demo Node/Go/Python services in articles can send OTLP to `localhost:4318`.

Environment variables live in per-service `.env` files (all gitignored; see each `.env.example`):

- `apps/web/.env`: `DATABASE_URL`, `PUSH_API_KEY`, optional `TTS_BASE_URL`, `CHAT_BASE_URL`, `STORAGE_BASE_URL`, `NEWS_BASE_URL`; read automatically by Vite/Nitro in development.
- `apps/services/chat/.env`: `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`, `DEEPSEEK_BASE_URL`, and related settings; read and injected by `scripts/dev.mjs` (`.env` takes precedence over the parent environment).
- `apps/services/tts/.env`: optional settings such as `TTS_CACHE_DIR`, `TTS_MAX_TEXT_LENGTH` (default 200000), and `TTS_GENERATION_TIMEOUT_SECONDS` (default 7200), injected by `scripts/dev.mjs`.
- `apps/services/storage/.env`: `STORAGE_API_KEY`, `STORAGE_PROVIDER=local`, `PHOTOS_DIR`, injected by `scripts/dev.mjs`.
- `apps/services/news/.env`: optional `NEWS_REFRESH_HOURS`, `NEWS_MAX_ITEMS`, `NEWS_DATA_FILE`, `NEWS_REFRESH_TOKEN`, `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`; local `scripts/dev.mjs` falls back to `apps/services/chat/.env` for DeepSeek credentials.

Web defaults to TTS on `http://localhost:8001`, chat on `http://localhost:9000`, storage on `http://localhost:9001`, and news on `http://localhost:9002`. Production does not read `.env`; secrets are injected by CI/deployment.

## Common Commands

| Command                                     | Description                                                       |
| ------------------------------------------- | ----------------------------------------------------------------- |
| `pnpm dev`                                  | Start Web + TTS + chat + storage + news                           |
| `pnpm dev:web`                              | Start Web only (:3000)                                            |
| `pnpm dev:services`                         | Start TTS (:8001) + chat (:9000) + storage (:9001) + news (:9002) |
| `pnpm dev:otel` / `pnpm dev:otel:stop`      | Start / stop the observability stack                              |
| `pnpm build`                                | Generate MDX, build `.output`, and run `tsc --noEmit`             |
| `pnpm start`                                | Run the production server (`node .output/server/index.mjs`)       |
| `pnpm lint`                                 | Check-only: tsc, oxlint, oxfmt --check, prisma format check       |
| `pnpm format`                               | Fix: oxlint --fix, oxfmt, prisma format                           |
| `pnpm test` / `pnpm test:watch`             | Vitest single run / watch mode                                    |
| `pnpm db:migrate` / `pnpm db:studio`        | Prisma migrations / database UI                                   |
| `cd apps/services/chat && go test ./...`    | Go chat service tests                                             |
| `cd apps/services/news && go test ./...`    | Go news service tests                                             |
| `cd apps/services/storage && go test ./...` | Go storage service tests                                          |
| `cd apps/services/tts && go test ./...`     | Go TTS service tests                                              |

CI runs `go vet ./...`, `go test -race ./...`, and `go build ./...` for each of the four Go services, alongside `pnpm lint`, `pnpm test`, and `pnpm build` for the web app.

Husky's pre-commit hook runs Oxc (`oxlint`/`oxfmt`) only on staged files through `lint-staged`; it never formats or stages unrelated working-tree changes.

## Content Maintenance

- Articles live in `apps/web/articles/{zh,en}/`; the filename is the slug.
- Required frontmatter: `title`, `date`, `summary`, `tags`, `category`, `author`.
- `category` must be one of `Frontend`, `Backend`, `DevOps`, or `AI`; tags are free-form.
- Articles follow the rules in [docs/article-style-guide.md](docs/article-style-guide.md): `node scripts/check-ai-style.mjs` (Chinese sentence patterns) and `node scripts/check-article-figures.mjs` (article-specific figures) before committing.
- Article narration is generated on demand: the text SHA-256 is the cache key, content updates trigger regeneration, and no audio files are stored in the repository.
- Internationalization and SEO: public pages emit canonical, hreflang (en / zh-CN / x-default), Open Graph, Twitter Card, and JSON-LD metadata; `/sitemap.xml`, `/rss.xml`, `/zh/rss.xml`, `/llms.txt`, and `/robots.txt` are generated by the site.
- Analytics: GA4 property `G-9N7CP87XXG` is initialized in `apps/web/src/routes/__root.tsx` and loads only on `maxzhang.site` and `www.maxzhang.site`.
- Images are served directly from the Korea-hosted server without a CDN. Static artwork and portraits are pre-sized for the web: the avatar is an 800×800 JPEG around 100 KB, with a 96×96 `/media/avatar-nav.jpg` thumbnail for the app-shell top bar; covers, posters, and photos stay under 300 KB, so pages stay sharp without shipping multi-megabyte originals.

## Article Annotations and AI Replies

- Selecting prose opens an inline quote composer; quoted text is highlighted with a wavy underline, expands into the thread on hover, and supports further replies in a dialog.
- Quote discussions trigger AI: a new quoted root comment and any reply inside a quoted thread (replying to AI or another reader). Ordinary comment threads without a quoted root do not trigger AI.
- AI replies are capped at 300 characters, can discuss the article and add public examples or product categories, and reject code generation, long-form writing, or full-article translation. The server verifies that the quote actually appears in the article and sanitizes code blocks and Markdown.
- Quotas are hard gates in SQLite: 500/day site-wide (`AI_COMMENT_DAILY_LIMIT`), 30/day per fingerprint (`AI_COMMENT_PER_USER_DAILY_LIMIT`), and 100 per article per 24 hours (`AI_COMMENT_PER_ARTICLE_DAILY_LIMIT`). Concurrent requests reserve atomically and release on failure. User comments have separate limits: 30 per article per 24 hours per fingerprint and 50 per 24 hours site-wide per fingerprint. AI annotations and the Round Table share the chat service's daily character budget, call cap, and concurrency gate (Compose sets `CHAT_DAILY_BUDGET_CHARS=8,000,000`, `DEEPSEEK_DAILY_LIMIT=1,500`, `CHAT_MAX_CONCURRENCY=6`). When a reply refuses because the article does not cover a topic, the system retries once; the retry counts as one Web-level reply but both chat calls are billed against the chat budget. See `apps/web/src/features/engagement/services/ai-reply.server.ts` and `apps/services/chat/main.go`.
- Prose anchoring uses the UTF-16 offset saved when the comment was created and falls back to quote text matching after edits. Highlighting uses the CSS Custom Highlight API without mutating the React-managed article DOM.

## Comment Moderation

- Every comment written to the shared `Comment` table is enqueued in `CommentModeration` in the same transaction (one row per comment, no copied body); posting returns immediately and never waits for moderation. AI-authored comments skip the queue.
- A background worker in the web process claims pending rows atomically in small batches (every 5 seconds, batch of 4), calls the chat service's `POST /api/v1/comment/moderate`, and finishes in seconds. Stale `processing` rows are recovered after 3 minutes, and comment reads nudge the queue so a restart drains leftovers.
- The judge returns `allow` or `block` with a category (`cn_politics`, `porn`, `violence_terror`, `cult`, `other`). A block verdict hard-deletes the entire comment subtree in one transaction, including replies, AI replies, and moderation rows; nothing is soft-deleted.
- Transient failures back off over 1m, 5m, 15m, 1h, 4h, 12h, and 24h; `SERVICE_DAILY_LIMIT` waits at least an hour and ordinary rate limits wait a minute. After 8 failed attempts the row is marked `failed` and the comment stays published.
- Cost control lives in the chat service: one short non-streaming call per comment (`max_tokens` 48, temperature 0), its own daily cap (`MODERATION_DAILY_LIMIT`, default 3000), concurrency gate (default 2), and 12-second timeout, counted separately from the chat budget. Web-side settings are `MODERATION_MAX_ATTEMPTS`, `MODERATION_CLIENT_TIMEOUT_MS`, and `MODERATION_POLL_MS`.
- See `apps/web/src/features/engagement/services/moderation.server.ts` and `apps/services/chat/moderation.go`, plus [docs/adr/0021-async-ai-comment-moderation.md](docs/adr/0021-async-ai-comment-moderation.md).

## Collection (`/taste`)

- `/taste` (zh: `/zh/taste`) is the collection: one page per work, split into records (albums — one page per album with its sleeve and the songs kept from it), screen (a film or series poster) and books (covers in section C). Legacy `/photos`, `/photos/<slug>`, `/zh/photos`, and `/zh/photos/<slug>` URLs 302 to `/taste`. The public photography pages, admin/sign-in pages, and `/api/photos/*` routes are retired.
- Entries are code, not uploads: `apps/web/src/features/taste/data/works.ts` holds bilingual official synopses and catalogue introductions, album facts, tracks (title, track number, duration, optional lyric, preview clip), book facts (author, original title, publisher, pages), tags, and cast plates. Artwork lives in `apps/web/public/media/taste/<slug>/` and is referenced as `/media/taste/<slug>/<file>`; slugs own the URL and the cover, track clips sit beside the cover (`bu-wo-pei.m4a`, `jiang-nan.m4a`).
- Records: the detail page stages the album sleeve with the vinyl half exposed, then lists the tracks (`01 曲目`). Each track plays its 30-second audio clip; the active track drives the disc, the stage caption, and the elapsed/total counter, and playing spins the disc while pausing freezes it.
- Navigation is per section: `tasteNeighbors` cycles previous/next inside the same kind (albums among albums, screen among screen, books among books) and returns no navigation when a section holds a single work.
- Screen works: the detail page shows the poster first, the TMDB synopsis, then the cast plates chosen for that title. Each plate is a 4:5 portrait labelled with the actor's name and role; clicking a cast card opens the plate viewer (arrow keys flip plates inside that actor, Esc closes, and keys are ignored while typing in the comment box). Each plate carries its own comment thread at the bottom of the viewer. A work with no cast plates (an animated film, for example) skips the cast section; its poster veil shows genres and a detail cue instead.
- Books: the detail page stages the cover, author, original-language title, edition facts (published, publisher, pages), publisher's description and tags. Book covers carry no cast plates and no extra numbered section.
- Assets come from public catalogues and are credited on each work (`coverCredit`, per-photo `credit`): album covers and audio clips from the iTunes Search API (`country=tw`); screen posters and synopses from TMDB; cast portraits and book covers from Douban. Album introductions follow release notes and book descriptions follow the publisher editions. Extend the collection by editing `works.ts` and dropping files under `public/media/taste/`.
- Comments reuse the shared `Comment` table: `taste:<slug>` for a work's notes (selection quoting works on the `.ni-taste-quotable` column) and `taste:<slug>:cast:<memberId>` for each cast plate. The engagement service skips AI replies for the `taste:` prefix (`commentAllowsAiReplies`), so taste threads stay reader-to-reader; replies and quotes never call the AI.
- The Go storage service, `photos_data` volume, and Prisma photography models are no longer referenced by Web; they stay in the repo until a follow-up cleanup removes them.

## Round Table

- `/chat` is the Round Table. All 20 guests are seated from the start; there is no guest picker and no lobby. The reader only sends messages, and the host decides who answers.
- The 20 guest prompts live in `apps/services/chat/personas/*.md` and are adapted from public examples in [alchaincyf/nuwa-skill](https://github.com/alchaincyf/nuwa-skill) (MIT); licensing and disclaimers are in `apps/services/chat/THIRD_PARTY_NOTICES.md`.
- Every guest is an AI perspective distilled from public material, not the person, and not a statement of this site's views.
- The conversation is stored in `localStorage` under `maxzhang.roundtable.session`; daily credits use `maxzhang.roundtable.credits.<date>`. Old `maxzhang.banquet.*` keys are pruned on load.
- Orchestration runs inside the chat service. A non-streaming host call (JSON, 80 output tokens, temperature 0.2, 8-second timeout) picks at most one guest on the first round and at most two on later rounds. Named guests take priority, followed by keyword matching and a random guest that avoids the last two speakers. If the host fails or returns invalid JSON, the same local fallback runs without failing the turn. Each selected guest streams from DeepSeek (520 output tokens); a second guest sees the first reply and is told to add or disagree instead of repeating. Requests time out after 180 seconds.
- The stage is an orbital round table drawn with DOM, CSS, and SVG: a glass signal orb at the center of a hairline ellipse, twenty depth-scaled monogram tokens, and a focus readout inside the plate. Readers can drag the orbit with inertia and snap, or click/tap a token to bring that guest to the front; when a guest speaks, the orbit turns them forward and mint ripples and a dashed beam mark the speaker. Motion stops under `prefers-reduced-motion`, and the active speaker is repeated as text under the stage. See [docs/adr/0024-orbital-round-table-stage.md](docs/adr/0024-orbital-round-table-stage.md).
- The web app keeps only display data in `apps/web/src/features/chat/model/guests.ts`; prompts stay server-side. See [docs/adr/0022-round-table-host-routing.md](docs/adr/0022-round-table-host-routing.md).

### Quotas and Abuse Guards

- **Entry point**: only the Web server function is public; the Go chat service stays on the internal Docker network (`localhost:9000` in local dev). Requests must carry a real visited-browser fingerprint (`ViewLog`); anonymous requests are rejected.
- **Per client**: one active stream per fingerprint and up to three per IP; 30 requests per hour; every accepted round costs one credit regardless of how many guests reply, default 100 credits/day per fingerprint/IP. Limits live in `apps/web/src/features/chat/services/chat-stream.server.ts` and can be tuned with `CHAT_DAILY_CREDITS`.
- **Global budget**: the chat service estimates characters from the host prompt, history, worst-case guest prompts, and output caps, reserves before a request, and settles actual usage afterward. The service default is `CHAT_DAILY_BUDGET_CHARS=5,000,000`; Docker Compose sets 8,000,000 and `DEEPSEEK_DAILY_LIMIT=1,500`. Global concurrency defaults to 6 (`CHAT_MAX_CONCURRENCY`), and the service's own request cap defaults to 1000 (`DEEPSEEK_DAILY_LIMIT`).
- **Persistence**: daily budget state is written to `CHAT_STATE_FILE` and mounted on the `chat_data` Docker volume, so restarts do not reset spent quota.
- **Context limits**: user messages up to 2,000 characters, assistant messages up to 4,000 characters, at most 120 messages and 30,000 characters of history; output caps are 80 tokens for the host and 520 tokens per guest.
- **Error codes**: `BUSY` (an active stream exists for this fingerprint/IP), `SERVICE_BUSY` (global concurrency full), `DAILY_LIMIT` (client credits exhausted), `SERVICE_DAILY_LIMIT` (global budget or request cap exhausted). The UI shows `Quota used / 100` and one credit per round.
- **Comment moderation** uses a separate gate in the same service (see Comment Moderation above), so comment volume never spends chat credits. Detailed quota trade-offs remain in `docs/adr/0016-chat-quota-and-abuse-guards.md`; the seated format and host routing are in `docs/adr/0022-round-table-host-routing.md`. If sustained abuse appears, add a challenge at the Cloudflare/WAF layer first or temporarily lower the global budget/concurrency.

## Homepage and AI News

- The homepage renders five numbered blocks: the hero (slogan and contact entry on the left, personnel portrait card on the right), Selected notes, Latest news (the newest five items, omitted entirely when the news service has none), Collection (five mixed works linking to `/taste`), and a Round Table invite panel. The full AI news feed lives at `/news`, grouped into `models` / `tools` / `embodied` / `industry` with client-side filters.
- `apps/services/news` fetches public RSS/Atom sources once a day (OpenAI, Google DeepMind, Google AI, Hugging Face, TechCrunch AI, The Verge AI, MIT Technology Review, Ars Technica AI, TechCrunch Robotics, IEEE Spectrum Robotics, QbitAI), groups entries into categories by keywords in titles and summaries, deduplicates by link, sorts by publish time, and keeps up to 120 items (30 days).
- News stores only title, short summary, source, publish time, and original link; titles link to the original source. Failed fetches keep the previous successful data, sanitized errors go to logs and the state file, and `healthz` exposes only aggregate counts such as item count, update time, and untranslated count.
- After ingestion the news service uses `DEEPSEEK_API_KEY` (falling back to the chat key, model `deepseek-v4-flash`) to batch-translate titles and summaries into both languages and persists the result with state. Pages prefer the translation for their locale, fall back to the original on failure, and retry with exponential backoff from 15 minutes up to 6 hours.
- Service API: `GET /healthz`, `GET /api/news?limit=30&category=models`, `POST /api/news/refresh` (requires `NEWS_REFRESH_TOKEN` and `Authorization: Bearer <token>` or `X-Refresh-Token`; returns 401 when unconfigured; local debugging may set `NEWS_ALLOW_UNAUTHENTICATED_REFRESH=1`). Items include original `title`/`summary` plus translated `titleZh`/`titleEn`/`summaryZh`/`summaryEn`.
- Web reads the service server-side via `NEWS_BASE_URL` (default `http://localhost:9002`) with a 4.5-second timeout. When the news service is unavailable the page still renders and shows an unavailable notice.

## Deployment

`docker compose up -d` runs five long-running services, plus a one-shot `migrate` image (`prisma migrate deploy`, compose profile `migrate`):

- `app` (web): TanStack Start app (:3000, the only public service), SQLite data volume `sqlite_data`; serves the `photos_data` volume same-origin
- `tts`: Go narration service (internal only, :8001), cache volume `tts_data` (30 days / 1 GiB automatic cleanup)
- `chat`: Go Round Table, comment moderation, and AI comment reply service (internal only, :9000), requires `DEEPSEEK_API_KEY`, defaults to `deepseek-v4-flash`, quota state volume `chat_data`
- `storage`: Go photography storage service (internal only, :9001), display-copy volume `photos_data`, requires `STORAGE_API_KEY` (returns 503 when empty)
- `news`: Go AI news service (internal only, :9002), cache and crawl state volume `news_data`; fetches on first start and refreshes daily

Pushing to `main` (or a manual workflow dispatch) triggers GitHub Actions:

1. `verify` (Node 24, pnpm cache): `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm test`, `pnpm build`; plus a `go` matrix over chat, news, storage, and tts (Go 1.27): `go vet ./...`, `go test -race ./...`, `go build ./...`. Pull requests run only these checks.
2. `build-images`: Buildx builds multi-arch (`linux/amd64`, `linux/arm64`) images and pushes them to GHCR as `ghcr.io/zhangshichuan/maxzhang-site-{web,migrate,chat,news,storage,tts}`, tagged `sha-<full commit sha>` and `latest`, with provenance, SBOM, and GitHub Actions cache.
3. `deploy`: copies `docker-compose.yml` and `deploy/` to the server via SCP, applies host configuration (Nginx, journald, sshd, Docker defaults) with `deploy/server/apply-server-config.sh` (backing up to `/var/backups/maxzhang` and rolling back on failure), logs in to GHCR with the ephemeral `GITHUB_TOKEN` in a temporary `DOCKER_CONFIG` directory (logged out and removed via `trap`), writes `.env` (secrets plus `IMAGE_TAG=sha-<commit>`), prunes Docker build cache and unused images older than 7 days, runs `docker compose --profile migrate pull`, stops `app`, runs `docker compose run --rm migrate` (rolling back with `docker compose start app` on failure), verifies `prisma migrate status`, runs `docker compose up -d --remove-orphans`, and triggers IndexNow.

Host Nginx terminates TLS with HTTP/2, gzip, and the cache and security headers defined in `deploy/nginx/`, and proxies to `127.0.0.1:3000`. Compose binds `app` to loopback only, caps container logs at 10 MB x 3, and drops privileges. The full server configuration map, host-only settings, and rollback steps are in [docs/server-config.md](docs/server-config.md) and [docs/adr/0023-server-config-as-code.md](docs/adr/0023-server-config-as-code.md).

No source tarball is shipped to the server, and images are never built on the production host. Dependabot checks GitHub Actions, npm, Go modules per service, and Docker weekly. See [docs/adr/0019-ci-built-images-and-ghcr.md](docs/adr/0019-ci-built-images-and-ghcr.md).

## Related Documentation

- [AGENTS.md](AGENTS.md) — contributor and repository guidelines
- [DESIGN.md](DESIGN.md) — current design-system source of truth (Night Instrument, dark + light)
- [docs/article-style-guide.md](docs/article-style-guide.md) — article sentence-pattern and figure rules
- [docs/article-figures.md](docs/article-figures.md) — writing article-specific figures as React/MDX components
- [docs/mdx-components.md](docs/mdx-components.md) — shared MDX content component reference
- [docs/tech-stack.md](docs/tech-stack.md) — accepted tech stack and architecture standard (Go-only backend, TanStack Start web, service and CI/CD rules)
- [docs/adr/0018-tech-stack-standard.md](docs/adr/0018-tech-stack-standard.md) — tech stack standard decision record
- [docs/adr/0019-ci-built-images-and-ghcr.md](docs/adr/0019-ci-built-images-and-ghcr.md) — CI-built images and GHCR deployment decision record
- [docs/server-config.md](docs/server-config.md) — server configuration as code, host settings, and rollback
- [docs/adr/0023-server-config-as-code.md](docs/adr/0023-server-config-as-code.md) — server configuration as code decision record
- [apps/web/ARCHITECTURE.md](apps/web/ARCHITECTURE.md) — Web architecture
- [docs/adr](docs/adr) — architecture decision records (stack migration, i18n, MDX, TTS, Round Table, comment moderation, photography, quotas)
