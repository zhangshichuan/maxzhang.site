# Repository Guidelines

Contributor guide for the Max Zhang personal-site monorepo. Deeper references: `README.md`, `apps/web/ARCHITECTURE.md`, `docs/tech-stack.md` (accepted stack standard), `DESIGN.md`, `docs/adr/`, `docs/article-style-guide.md`, and the MDX authoring references in `docs/mdx-*.md`.

## Project Structure

- `apps/web/` — TanStack Start (Router + Vite + Nitro), React 19, Tailwind 4, Prisma/SQLite. It is not Next.js: `.next/` and `next-env.d.ts` are stale leftovers; build output is `.output/`.
- Routes: `src/routes/_en/` serves English at unprefixed URLs, `src/routes/zh/` serves Chinese under `/zh`; pages normally exist in both. `src/routeTree.gen.ts` is generated but tracked — don't hand-edit it; let dev/build regenerate it.
- i18n helpers live in `apps/web/i18n/routing.ts` (outside `src/`), strings in `apps/web/messages/{en,zh}.json`. The URL decides locale; a boot script redirects Chinese-language first visits to `/zh`, with a stored `mz-locale` choice winning.
- Feature code lives in `src/features/<domain>/{components,queries,services,server-functions,model}`. Routes only compose; reads go in `queries/`, writes/orchestration in `services/`, client-callable entrypoints in `server-functions/`. Shared code is in `src/shared`, server infrastructure in `src/server`.
- Pages and other features should import a feature through its `index.ts`, not deep paths. Server-only modules MUST end in `.server.ts`; importing one from client code fails the build. Public barrels must not re-export `.server.ts` modules.
- Alias `@/*` maps to `apps/web/*`: imports are `@/src/features/...`, `@/i18n/routing`, `@/messages/en.json`.
- Content: `apps/web/articles/{en,zh}/*.mdx`, paired by slug. Required frontmatter: `title`, `date`, `summary`, `tags`, `category` (`Frontend` | `Backend` | `DevOps` | `AI`), `author`. Optional: `updated`, `aiAssisted`. Writing is published immediately. MDX is compiled into gitignored `src/features/posts/generated/`.
- Shared article content components (`Callout`, `Takeaways`, `Compare`, `Details`, `Figure`, `Term`, …) are injected from `apps/web/src/shared/components/mdx/`; the authoring reference is `docs/mdx-components.md`. Diagrams and charts are not shared templates: every article owns bespoke React/MDX figure components in `apps/web/src/shared/components/mdx/article-figures/<slug>.tsx`, built on `FigureFrame`; see `docs/article-figures.md`. Reuse another article's figure only when it fits exactly. Do not reintroduce the retired generic figures (`Flow`, `Layers`, `Matrix`, `Tree`, instruments, Mermaid). Chinese article sentence-pattern rules live in `docs/article-style-guide.md` and are checked by `node scripts/check-ai-style.mjs`; figure rules are checked by `node scripts/check-article-figures.mjs`.
- Backends: all four services under `apps/services/` are Go 1.27 — `tts` (:8001, edge-tts-go streaming narration), `chat` (:9000, DeepSeek SSE relay, Long Table, global budget, AI comment replies), `storage` (:9001, image processing with imaging/webp/goexif and local/Qiniu providers), `news` (:9002, daily RSS/Atom AI news with DeepSeek translation). No Python, NestJS, or other backend languages.

## Commands

- Requires Node 24+, pnpm 10, Go 1.27+. Python and uv are not required.
- Setup: copy `apps/web/.env.example` to `apps/web/.env` before `pnpm install`; postinstall runs `prisma generate` and needs `DATABASE_URL`.
- First run: `pnpm db:migrate` creates `apps/web/prisma/dev.db`. `pnpm dev` warns but does not migrate.
- `pnpm dev` — `scripts/dev.mjs` starts Web (Vite :3000) plus four `go run .` services: TTS :8001, chat :9000, storage :9001, news :9002. It kills whatever already holds those ports; a missing `go` skips the Go services. Variants: `pnpm dev:web`, `pnpm dev:services`, `pnpm dev:otel`; use `pnpm dev:clean` when Vite/TanStack cache causes stale "Invalid server function ID" errors.
- `pnpm build` — generate MDX → Vite build → `tsc --noEmit`; `pnpm start` serves `.output/`. Quick typecheck: `pnpm lint:tsc` (also regenerates MDX).
- `pnpm lint` is check-only: tsc → eslint → prettier --check → prisma format --check. `pnpm format` applies fixes. Husky's pre-commit runs `lint-staged` on staged files only; it never runs `git add -u`.
- Tests: `pnpm test` / `pnpm test:watch`. Single file: `pnpm --filter web exec vitest run tests/features/posts/queries/posts.test.ts`. Go: `cd apps/services/<name> && go test ./...` for `chat`, `news`, `storage`, and `tts`; CI runs `go vet ./...`, `go test -race ./...`, and `go build ./...` for all four.

## Temporary Files

- Put any temporary or in-progress artifact — scratch scripts, logs, screenshots, one-off test fixtures, intermediate output, debugging dumps — in `./tmp/` at the repo root. It is gitignored; do not scatter such files elsewhere in the tree.

## Conventions & Gotchas

- Prettier: no semicolons, single quotes, 2 spaces, 120 columns, trailing commas.
- Vitest runs in node over `tests/**/*.test.ts`, mirroring `src/features/`. Use top-level `vi.mock()`, dynamic `import()` with `vi.resetModules()`, and mock `@/src/server/db`. Server functions are RPC stubs in tests — test the underlying query/service.
- `DESIGN.md` is the design-system source of truth (Night Instrument, light + dark). Design-change protocol: update `DESIGN.md` first (tokens, type scale, layout, components, motion, page templates), then implement in TSX with Tailwind utilities (CSS only inside the existing `apps/web/src/styles/*` files when Tailwind cannot express it), and include both in the same change. Older AI Native/dark-only notes in ADRs and some CSS headers are historical.
- Styling: use Tailwind CSS utilities in TSX (including arbitrary values and token-backed classes). Do NOT add new custom `.css` files — design tokens and global styles live in the existing `apps/web/src/styles/*` files (Tailwind v4 `@theme` tokens etc.). Only when Tailwind cannot express something (`@keyframes`, complex selectors, third-party overrides) may CSS be added, and it must go into those existing global stylesheets. No CSS-in-JS.
- CI (`.github/workflows/deploy.yml`): pull requests and pushes to `main` run `verify` (pnpm install --frozen-lockfile, lint, test, build) and the `go` matrix (vet, test -race, build for chat, news, storage, tts). Only pushes to `main` and manual dispatches run `build-images` (multi-arch images to GHCR tagged `sha-<commit>` and `latest`) and `deploy` (pulls the exact `sha-<commit>` tag, migrates with rollback, restarts the stack). See `docs/adr/0019-ci-built-images-and-ghcr.md`.
- Repository documentation is written in English (`README.md`, `DESIGN.md`, `AGENTS.md`, `docs/`). Keep new and edited docs English; do not add Chinese docs.
- Commit under the repository owner identity only (`MaxZhang <zsc.guru@gmail.com>`). Do not add `Co-Authored-By` AI/tool trailers; other identities and co-author trailers create extra contributors on GitHub.
- Long Table (Night Banquet) guest IDs must stay in sync across `apps/services/chat/personas.go` (map + `guestOrder`), `apps/services/chat/personas/*.md`, and `apps/web/src/features/chat/model/guests.ts`.
- Photo uploads: the Go storage service writes display copies to `apps/web/public/photos` in dev, and production mounts `photos_data` at `.output/public/photos`. Production serves them through the `/photos/photos/$id/$file` server route (`apps/web/src/routes/_en/photos/photos/$id/$file.ts` + `photo-files.server.ts`), because Nitro only serves build-time public assets; dev is served by Vite. Hotlink protection lives in `photo-files.server.ts` (prod) and the `vite.config.ts` dev plugin; change both.
- Never edit or commit `.output/`, `apps/web/src/features/posts/generated/`, or `apps/web/generated/` (Prisma client). Article audio is generated on demand; the repo stores no audio files. `src/routeTree.gen.ts` is generated by TanStack Router and excluded from Prettier; do not format it by hand.
- Local env lives in per-service gitignored `.env` files. For chat, `.env` overrides shell env; for the other services shell env wins. Production secrets come from GitHub Actions secrets via the deploy job (written to `.env` on the server), not from local `.env` files.
- Conventional Commits are enforced by husky + commitlint. Pushing `main` triggers CI verify and the Go matrix, then builds multi-arch images to GHCR and deploys by pulling the exact `sha-<commit>` tag (Prisma migrate with rollback, restart); validate locally before merging. PRs run the same verification without building or deploying.
