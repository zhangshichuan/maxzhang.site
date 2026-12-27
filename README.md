# Max Zhang — Personal Website

Max Zhang's personal site: bilingual technical writing, article annotations with AI replies, a records / screen / books collection, a daily AI news brief, and on-demand article narration.

Live site: <https://maxzhang.site>

## Stack

- **Web**: TanStack Start (TanStack Router + Vite + Nitro), React 19, TypeScript, Tailwind CSS 4, Prisma + SQLite.
- **Design**: Night Instrument (dark + light), defined in [DESIGN.md](DESIGN.md).
- **Services**: four Go 1.27 services under `apps/services/`: `chat` (:9000, DeepSeek comment replies and moderation), `tts` (:8001, edge-tts streaming), `storage` (:9001, legacy image processing), and `news` (:9002, RSS/Atom AI news with translation and a daily seven-day brief).
- **Content**: build-time MDX with per-article React/MDX figures; English unprefixed and Chinese under `/zh`.
- **Delivery**: Docker Compose stack behind host Nginx; GitHub Actions verifies, builds multi-arch images only for changed services, and deploys exact per-service commit tags (manual dispatch rebuilds and redeploys everything).

## Repository Layout

```text
apps/
  web/               TanStack Start site (routes, features, shared, server, styles, articles, messages)
  services/          Go 1.27 services: chat, tts, news, storage
docs/                normative guides: issue workflow, tech stack, article style, figures, MDX, server config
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
- **AI news**: `/news` opens on the day's AI daily brief. The news service fetches models, tools, embodied AI, industry, AI-builder, product/design, and insider sources, grounds each item in its linked article's main text when available (title and summary when fetching fails), translates items into Chinese and English, and turns every item of each Beijing-time day into one full bilingual report with a lead and thematic sections, following [docs/daily-brief-guide.md](docs/daily-brief-guide.md); it keeps the latest seven days and its footer shows only the source credits. The homepage still lists the latest five items; `/news` renders only the brief archive.

## Contributing Workflow

Every repository modification — feature work or any other change — starts with a GitHub issue tree: a parent tracking issue holding the user's verbatim request, goal, non-goals, acceptance criteria, and a checklist of real GitHub sub-issues, then one scoped child issue per unit of work. Questions, pure explanations, and scratch files in `tmp/` are exempt.

Work is claimed before editing (`node scripts/issue.mjs claim <N>`), delegated to one `task` worker per child issue when the claimed parent has two or more open children, independently verified, committed with `Closes #<N>`, pushed to `main`, and closed with evidence. Three layers enforce it: MiniMax Code hooks, the `.husky/commit-msg` git hook, and the CI `verify` job's issue-reference check.

The normative contract — roles, issue body schema, definition of ready and done, delegation protocol, workflow CLI, compaction recovery, and enforcement layers — is [docs/issue-workflow.md](docs/issue-workflow.md). Start new issues from [.github/ISSUE_TEMPLATE/tracking.md](.github/ISSUE_TEMPLATE/tracking.md) (parent) and [.github/ISSUE_TEMPLATE/task.md](.github/ISSUE_TEMPLATE/task.md) (child); the short hard-rule summary and commands live in [AGENTS.md](AGENTS.md#issue-driven-workflow).

## Documentation

- [AGENTS.md](AGENTS.md) — contributor rules, commands, conventions, issue workflow
- [docs/issue-workflow.md](docs/issue-workflow.md) — issue-first multi-agent workflow contract
- [DESIGN.md](DESIGN.md) — Night Instrument design system (dark + light)
- [docs/tech-stack.md](docs/tech-stack.md) — stack and architecture standard
- [docs/article-style-guide.md](docs/article-style-guide.md) — article sentence patterns and figure rules
- [docs/daily-brief-guide.md](docs/daily-brief-guide.md) — daily brief coverage, structure, and style rules
- [docs/article-figures.md](docs/article-figures.md) — article-specific React/MDX figures
- [docs/mdx-components.md](docs/mdx-components.md) — shared MDX content components
- [docs/server-config.md](docs/server-config.md) — server configuration as code, host settings, rollback
- [apps/web/ARCHITECTURE.md](apps/web/ARCHITECTURE.md) — Web architecture
