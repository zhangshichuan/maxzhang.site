# Max Zhang — Personal Website

Max Zhang's personal site: bilingual technical writing (English and Chinese), article annotations with AI replies, photography, the Long Table AI roundtable, a daily AI news feed, and on-demand article narration generated with edge-tts.

Live site: <https://maxzhang.site>

## Tech Stack

- **Web**: TanStack Start (TanStack Router + Vite + Nitro), React 19, TypeScript
- **Styling**: Tailwind CSS 4; the Night Instrument design system is defined in [DESIGN.md](DESIGN.md)
- **Data**: Prisma + SQLite (Better-SQLite3 driver adapter)
- **Content**: MDX compiled at build time, 64 articles each in English and Chinese; remark-gfm, bespoke article figures, and shared MDX content components
- **i18n**: thin self-hosted layer. English is the default with no URL prefix; Chinese lives under `/zh`. The URL is authoritative; a boot script redirects first visits to `/zh` when the device language or a stored `mz-locale` choice is Chinese, while explicit `/zh` URLs always stay Chinese.
- **TTS**: `apps/services/tts` (FastAPI + edge-tts, managed with uv); content-hash caching and streaming MP3 responses
- **Long Table (Night Banquet)**: `apps/services/chat` (Go standard library + DeepSeek, stateless streaming relay); prompts for 14 distilled personas live in `apps/services/chat/personas/`
- **Photography storage**: `apps/services/storage` (NestJS + sharp, provider abstraction); v1 uses a server-local disk adapter, and a Qiniu adapter is ready for later use
- **AI news**: `apps/services/news` (Go standard library) periodically fetches public RSS/Atom feeds and groups them into models, tools, embodied AI, and industry
- **Deployment**: Docker Compose multi-service stack; GitHub Actions builds and deploys on every push to `main`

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
  services/
    tts/             # FastAPI + edge-tts streaming narration service (uv)
    chat/            # Go service for Long Table (DeepSeek streaming relay, port 9000)
    storage/         # NestJS photo processing and storage service (port 9001)
    news/            # Go AI news crawler and translation service (port 9002)
docs/
  adr/               # architecture decision records
  article-style-guide.md
  article-figures.md # per-article React/MDX figure guide
  mdx-components.md  # MDX authoring reference
scripts/             # dev launcher, article style/figure checkers, IndexNow helper
DESIGN.md            # current design-system source of truth
AGENTS.md            # repository guidelines for contributors
```

## Local Development

Prerequisites: Node.js 22+, pnpm 10, Python 3.12+, uv, and Go 1.22+.

```bash
cp apps/web/.env.example apps/web/.env
pnpm install        # install dependencies (postinstall runs prisma generate)
pnpm db:migrate     # create apps/web/prisma/dev.db on first run
pnpm dev            # start Web + TTS + chat + storage + news together
```

`pnpm dev` starts five processes through `scripts/dev.mjs`:

- **Web**: Vite + TanStack Start dev server at http://localhost:3000 with hot reload.
- **TTS**: `uv run uvicorn app.main:app --port 8001 --reload`.
- **Chat**: `go run .` on port 9000. Requires `DEEPSEEK_API_KEY`; put it in `apps/services/chat/.env` (the file takes precedence over shell environment variables).
- **Storage**: `pnpm --filter storage dev` on port 9001. Set `STORAGE_API_KEY` and `PHOTOS_DIR` in `apps/services/storage/.env`.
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
- `apps/services/tts/.env`: optional settings such as `TTS_CACHE_DIR`, injected by `scripts/dev.mjs`.
- `apps/services/storage/.env`: `STORAGE_API_KEY`, `STORAGE_PROVIDER=local`, `PHOTOS_DIR`, injected by `scripts/dev.mjs`.
- `apps/services/news/.env`: optional `NEWS_REFRESH_HOURS`, `NEWS_MAX_ITEMS`, `NEWS_DATA_FILE`, `NEWS_REFRESH_TOKEN`, `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`; local `scripts/dev.mjs` falls back to `apps/services/chat/.env` for DeepSeek credentials.

Web defaults to TTS on `http://localhost:8001`, chat on `http://localhost:9000`, storage on `http://localhost:9001`, and news on `http://localhost:9002`. Production does not read `.env`; secrets are injected by CI/deployment.

## Common Commands

| Command                                  | Description                                                       |
| ---------------------------------------- | ----------------------------------------------------------------- |
| `pnpm dev`                               | Start Web + TTS + chat + storage + news                           |
| `pnpm dev:web`                           | Start Web only (:3000)                                            |
| `pnpm dev:services`                      | Start TTS (:8001) + chat (:9000) + storage (:9001) + news (:9002) |
| `pnpm dev:otel` / `pnpm dev:otel:stop`   | Start / stop the observability stack                              |
| `pnpm build`                             | Generate MDX, build `.output`, and run `tsc --noEmit`             |
| `pnpm start`                             | Run the production server (`node .output/server/index.mjs`)       |
| `pnpm lint`                              | Check-only: tsc, eslint, prettier check, prisma format check      |
| `pnpm format`                            | Fix: eslint --fix, prettier --write, prisma format                |
| `pnpm test` / `pnpm test:watch`          | Vitest single run / watch mode                                    |
| `pnpm db:migrate` / `pnpm db:studio`     | Prisma migrations / database UI                                   |
| `cd apps/services/chat && go test ./...` | Go chat service tests                                             |
| `cd apps/services/news && go test ./...` | Go news service tests                                             |

Husky's pre-commit hook runs ESLint/Prettier only on staged files through `lint-staged`; it never formats or stages unrelated working-tree changes.

## Content Maintenance

- Articles live in `apps/web/articles/{zh,en}/`; the filename is the slug.
- Required frontmatter: `title`, `date`, `summary`, `tags`, `category`, `author`.
- `category` must be one of `Frontend`, `Backend`, `DevOps`, or `AI`; tags are free-form.
- Articles follow the rules in [docs/article-style-guide.md](docs/article-style-guide.md): `node scripts/check-ai-style.mjs` (Chinese sentence patterns) and `node scripts/check-article-figures.mjs` (article-specific figures) before committing.
- Article narration is generated on demand: the text SHA-256 is the cache key, content updates trigger regeneration, and no audio files are stored in the repository.
- Internationalization and SEO: public pages emit canonical, hreflang (en / zh-CN / x-default), Open Graph, Twitter Card, and JSON-LD metadata; `/sitemap.xml`, `/rss.xml`, `/zh/rss.xml`, `/llms.txt`, and `/robots.txt` are generated by the site.
- Analytics: GA4 property `G-9N7CP87XXG` is initialized in `apps/web/src/routes/__root.tsx` and loads only on `maxzhang.site` and `www.maxzhang.site`.

## Article Annotations and AI Replies

- Selecting prose opens an inline quote composer; quoted text is highlighted with a wavy underline, expands into the thread on hover, and supports further replies in a dialog.
- Quote discussions trigger AI: a new quoted root comment and any reply inside a quoted thread (replying to AI or another reader). Ordinary comment threads without a quoted root do not trigger AI.
- AI replies are capped at 300 characters, can discuss the article and add public examples or product categories, and reject code generation, long-form writing, or full-article translation. The server verifies that the quote actually appears in the article and sanitizes code blocks and Markdown.
- Quotas are hard gates in SQLite: 500/day site-wide (`AI_COMMENT_DAILY_LIMIT`), 30/day per fingerprint (`AI_COMMENT_PER_USER_DAILY_LIMIT`), and 100 per article per 24 hours (`AI_COMMENT_PER_ARTICLE_DAILY_LIMIT`). Concurrent requests reserve atomically and release on failure. User comments have separate limits: 30 per article per 24 hours per fingerprint and 50 per 24 hours site-wide per fingerprint. AI annotations and Long Table share the chat service's daily character budget, call cap, and concurrency gate (Compose sets `CHAT_DAILY_BUDGET_CHARS=8,000,000`, `DEEPSEEK_DAILY_LIMIT=1,500`, `CHAT_MAX_CONCURRENCY=6`). When a reply refuses because the article does not cover a topic, the system retries once; the retry counts as one Web-level reply but both chat calls are billed against the chat budget. See `apps/web/src/features/engagement/services/ai-reply.server.ts` and `apps/services/chat/main.go`.
- Prose anchoring uses the UTF-16 offset saved when the comment was created and falls back to quote text matching after edits. Highlighting uses the CSS Custom Highlight API without mutating the React-managed article DOM.

## Photography Module

- Works are the unit of the photography archive: one work can contain 1–10 photos (carousel), bilingual captions, and reader comments.
- Admin entry: `/login` is a standalone sign-in page that leads to `/admin` (work list, upload, delete, sign out). The passphrase is `ADMIN_PASSWORD`; the cookie is HttpOnly and SameSite=Strict, plus Secure in production.
- Brute-force protection is persisted in SQLite: 5 failures / 15 minutes locks for 15 minutes, 10 / 1 hour locks for 1 hour, and 20 / 24 hours locks for 24 hours. Optional `ADMIN_ALLOWED_IPS` supports IPv4/CIDR allowlists.
- Upload path: browser → Web server function → internal storage service → local disk. The storage service uses sharp to create visually lossless display copies (WebP q95/3000px large and q85/800px thumbnail), strips EXIF, and extracts capture settings and GPS into SQLite.
- Originals remain only on the owner's machine; the server never keeps original files. Display copies are served by Web: dev writes to `apps/web/public/photos` (served directly by Vite at `/photos/*`), and production mounts the `photos_data` volume at `.output/public/photos`.
- Storage is pluggable: currently `STORAGE_PROVIDER=local`, with a Qiniu adapter ready once ICP filing is available.

## Long Table (formerly Night Banquet)

- `/chat` is the Long Table: pick one guest for a 1:1 conversation or two to three guests for a table. Group chats speak in selection order, and each guest sees what earlier guests said.
- The 14 guest prompts live in `apps/services/chat/personas/*.md` and are adapted from public examples in [alchaincyf/nuwa-skill](https://github.com/alchaincyf/nuwa-skill) (MIT); licensing and disclaimers are in `apps/services/chat/THIRD_PARTY_NOTICES.md`.
- Every guest is an AI perspective distilled from public material—not the person, and not a statement of this site's views.
- Each table (guest combination) is stored independently in browser localStorage by date and kept for the last 3 days.
- Chat orchestration runs inside the chat service: one DeepSeek call per guest, up to 3 guests, with a 180-second total timeout per request.

### Quotas and Abuse Guards

- **Entry point**: only the Web server function is public; the Go chat service stays on the internal Docker network (`localhost:9000` in local dev). Requests must carry a real visited-browser fingerprint (`ViewLog`); anonymous requests are rejected.
- **Per client**: one active stream per fingerprint and up to three per IP; 30 requests per hour; daily credits depend on guest count (1 credit for a 1:1 chat, 3 for a three-person table), default 100 credits/day per fingerprint/IP. Limits live in `apps/web/src/features/chat/services/chat-stream.server.ts` and can be tuned with `CHAT_DAILY_CREDITS`.
- **Global budget**: the chat service estimates characters from persona prompt + history + output cap, reserves before a request, and settles actual usage afterward. The service default is `CHAT_DAILY_BUDGET_CHARS=5,000,000` (about 60 single chats or 20 three-person tables); Docker Compose sets 8,000,000 and `DEEPSEEK_DAILY_LIMIT=1,500`. Global concurrency defaults to 6 (`CHAT_MAX_CONCURRENCY`), and the service's own request cap defaults to 1000 (`DEEPSEEK_DAILY_LIMIT`).
- **Persistence**: daily budget state is written to `CHAT_STATE_FILE` and mounted on the `chat_data` Docker volume, so restarts do not reset spent quota.
- **Context limits**: user messages up to 2,000 characters, assistant messages up to 20,000 characters, total history up to 60,000 characters, at most 3 guests per table; output caps are 900 tokens per guest in group chats and 1,400 tokens in 1:1 chats.
- **Error codes**: `BUSY` (an active stream exists for this fingerprint/IP), `SERVICE_BUSY` (global concurrency full), `DAILY_LIMIT` (client credits exhausted), `SERVICE_DAILY_LIMIT` (global budget or request cap exhausted). The UI shows `Quota used / 100` and the credit cost per round.
- Detailed design and trade-offs: `docs/adr/0016-chat-quota-and-abuse-guards.md`. If sustained abuse appears, add a challenge at the Cloudflare/WAF layer first or temporarily lower the global budget/concurrency.

## Homepage and AI News

- The homepage is the hero (slogan and contact entry on the left, personnel portrait card on the right) followed by Selected notes. The AI news feed moved to its own page at `/news`, grouped into `models` / `tools` / `embodied` / `industry` with client-side filters.
- `apps/services/news` fetches public RSS/Atom sources once a day (OpenAI, Google DeepMind, Google AI, Hugging Face, TechCrunch AI, The Verge AI, MIT Technology Review, Ars Technica AI, TechCrunch Robotics, IEEE Spectrum Robotics, QbitAI), groups entries into categories by keywords in titles and summaries, deduplicates by link, sorts by publish time, and keeps up to 120 items (30 days).
- News stores only title, short summary, source, publish time, and original link; titles link to the original source. Failed fetches keep the previous successful data, sanitized errors go to logs and the state file, and `healthz` exposes only aggregate counts such as item count, update time, and untranslated count.
- After ingestion the news service uses `DEEPSEEK_API_KEY` (falling back to the chat key, model `deepseek-v4-flash`) to batch-translate titles and summaries into both languages and persists the result with state. Pages prefer the translation for their locale, fall back to the original on failure, and retry with exponential backoff from 15 minutes up to 6 hours.
- Service API: `GET /healthz`, `GET /api/news?limit=30&category=models`, `POST /api/news/refresh` (requires `NEWS_REFRESH_TOKEN` and `Authorization: Bearer <token>` or `X-Refresh-Token`; returns 401 when unconfigured; local debugging may set `NEWS_ALLOW_UNAUTHENTICATED_REFRESH=1`). Items include original `title`/`summary` plus translated `titleZh`/`titleEn`/`summaryZh`/`summaryEn`.
- Web reads the service server-side via `NEWS_BASE_URL` (default `http://localhost:9002`) with a 4.5-second timeout. When the news service is unavailable the page still renders and shows an unavailable notice.

## Deployment

`docker compose up -d` orchestrates five services:

- `app`: TanStack Start app (:3000), SQLite data volume `sqlite_data`
- `tts`: narration service (internal only), cache volume `tts_data` (30 days / 1GB automatic cleanup)
- `chat`: Long Table chat service (internal only, :9000), requires `DEEPSEEK_API_KEY`, defaults to `deepseek-v4-flash`
- `storage`: photography storage service (internal only, :9001), display-copy volume `photos_data`, requires `STORAGE_API_KEY` and `ADMIN_PASSWORD`
- `news`: AI news service (internal only, :9002), cache and crawl state volume `news_data`; fetches on first start and refreshes daily

Pushing to `main` triggers GitHub Actions: build → package source → SCP to server → `docker compose build` → migrate → restart. IndexNow submissions run after deployment.

## Related Documentation

- [AGENTS.md](AGENTS.md) — contributor and repository guidelines
- [DESIGN.md](DESIGN.md) — current design-system source of truth (Night Instrument, dark + light)
- [docs/article-style-guide.md](docs/article-style-guide.md) — article sentence-pattern and figure rules
- [docs/article-figures.md](docs/article-figures.md) — writing article-specific figures as React/MDX components
- [docs/mdx-components.md](docs/mdx-components.md) — shared MDX content component reference
- [apps/web/ARCHITECTURE.md](apps/web/ARCHITECTURE.md) — Web architecture
- [docs/adr](docs/adr) — architecture decision records (stack migration, i18n, MDX, TTS, Long Table, photography, quotas)
