# Max Zhang — Personal Website

Max Zhang's personal site: bilingual technical writing, article annotations with AI replies, a records / screen / books collection, a daily AI news feed with one-click guest takes, and on-demand article narration.

Live site: <https://maxzhang.site>

## Stack

- **Web**: TanStack Start (TanStack Router + Vite + Nitro), React 19, TypeScript, Tailwind CSS 4, Prisma + SQLite.
- **Design**: Night Instrument (dark + light), defined in [DESIGN.md](DESIGN.md).
- **Services**: four Go 1.27 services under `apps/services/`: `chat` (:9000, DeepSeek SSE relay, comment replies and moderation), `tts` (:8001, edge-tts streaming), `storage` (:9001, legacy image processing), and `news` (:9002, RSS/Atom AI news with translation and on-demand guest takes).
- **Content**: build-time MDX with per-article React/MDX figures; English unprefixed and Chinese under `/zh`.
- **Delivery**: Docker Compose stack behind host Nginx; GitHub Actions verifies, builds multi-arch images only for changed services, and deploys exact per-service commit tags (manual dispatch rebuilds and redeploys everything).

## Repository Layout

```text
apps/
  web/               TanStack Start site (routes, features, shared, server, styles, articles, messages)
  services/          Go 1.27 services: chat, tts, news, storage
docs/                normative guides: tech stack, article style, figures, MDX, server config
deploy/              host configuration as code (Nginx, journald, sshd, Docker, apply script)
scripts/             dev launcher, article style/figure checkers, helpers
DESIGN.md            Night Instrument design system
AGENTS.md            contributor rules, commands, and issue-driven workflow
```

## Quick Start

Requires Node.js 24+, pnpm 10, and Go 1.27+.

```bash
cp apps/web/.env.example apps/web/.env
pnpm install
pnpm db:migrate
pnpm dev
```

`pnpm dev` starts Web at http://localhost:3000 plus chat (:9000), TTS (:8001), storage (:9001), and news (:9002). Service secrets stay in per-service gitignored `.env` files; the chat service reads `apps/services/chat/.env` (including `DEEPSEEK_API_KEY`). Full commands, environment details, and conventions are in [AGENTS.md](AGENTS.md#commands).

Common checks:

```bash
pnpm lint    # tsc, oxlint, oxfmt --check, prisma format --check
pnpm test    # Vitest
pnpm build   # MDX generation, production build, typecheck
node scripts/check-ai-style.mjs         # Chinese article sentence patterns
node scripts/check-article-figures.mjs  # article-specific figures
```

For Go services, run `go test ./...`, `go vet ./...`, and `go build ./...` inside `apps/services/<name>`.

## Features

- **Articles**: 64 MDX articles each in English and Chinese, shared content components, article-specific figures, and on-demand narration.
- **Collection**: `/taste` presents records, screen works with cast plates, and books, with per-work and per-cast comments.
- **Comments and moderation**: quoted article annotations trigger AI replies; all comments pass through the asynchronous moderation queue in the chat service.
- **AI news**: `/news` groups the daily feed into models, tools, embodied AI, and industry. Clicking `One-click takes` asks the news service to fetch and read the original article and have two guests from distinct fields each write a short take of 2–3 sentences (200–300 Chinese characters per guest); if the original article cannot be read, no take is generated. Results are cached per item.

## Contributing Workflow

Large or multi-part requests become GitHub issues before any editing, then each issue is completed, verified, and closed. The full contract (when to create issues, splitting and granularity, body template, commands, and closing rules) lives in [AGENTS.md](AGENTS.md#issue-driven-workflow). Use [.github/ISSUE_TEMPLATE/task.md](.github/ISSUE_TEMPLATE/task.md) as the starting body.

## Documentation

- [AGENTS.md](AGENTS.md) — contributor rules, commands, conventions, issue workflow
- [DESIGN.md](DESIGN.md) — Night Instrument design system (dark + light)
- [docs/tech-stack.md](docs/tech-stack.md) — stack and architecture standard
- [docs/article-style-guide.md](docs/article-style-guide.md) — article sentence patterns and figure rules
- [docs/article-figures.md](docs/article-figures.md) — article-specific React/MDX figures
- [docs/mdx-components.md](docs/mdx-components.md) — shared MDX content components
- [docs/server-config.md](docs/server-config.md) — server configuration as code, host settings, rollback
- [apps/web/ARCHITECTURE.md](apps/web/ARCHITECTURE.md) — Web architecture
