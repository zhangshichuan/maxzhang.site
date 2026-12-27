# Repository Guidelines

Contributor guide for the Max Zhang personal-site monorepo. Deeper references: `README.md`, `apps/web/ARCHITECTURE.md`, `docs/tech-stack.md` (stack standard), `DESIGN.md`, `docs/article-style-guide.md`, and the MDX authoring references in `docs/mdx-*.md`.

## Issue-Driven Workflow

GitHub Issues are the durable task queue. Do not keep a multi-part plan only in chat or model memory: when the user sends one long request with several independent changes, split it into issues before editing, then finish and close them one by one.

### When to create issues

- Create issues for a multi-part request, work spanning more than one commit or session, or work that needs research first.
- A single quick fix, a question, or an explanation needs no issue.

### Splitting and granularity

- Create one parent tracking issue for the request batch. Its body lists the goal and a checklist of the child issues; close it when every child is closed.
- Each child issue is one vertical slice sized by INVEST: one observable outcome, independently verifiable, shippable in one commit or a narrow PR. If the title needs "and", or the change cannot be verified on its own, split it.
- Put the boundary in the body: context/goal, scope (in and out), acceptance criteria as testable checkboxes, and verification commands or visual checks. Use the default labels (`enhancement`, `documentation`, `bug`) and keep the issue updated when scope or decisions change.
- Order children by dependency. Research spikes must state a timebox and the decision or document they deliver.

### Creating and running issues

Use the GitHub CLI (already authenticated) with a body file in gitignored `tmp/`, or start from `.github/ISSUE_TEMPLATE/task.md`:

```bash
gh issue create --title "..." --body-file tmp/issue-parent.md --label enhancement
gh issue create --title "..." --body-file tmp/issue-child.md --label documentation --parent <parent-number>
gh issue list --state open
gh issue view <number>
gh issue comment <number> --body "Decision or blocker"
```

Workflow per issue:

1. Create the parent and children before changing code. Mirror them in the session todo if useful, but the issue is the source of truth.
2. Work in dependency order; disjoint issues may proceed in parallel, but never edit the same files concurrently. Record decisions, blockers, and scope changes on the issue.
3. Verify against the acceptance criteria before committing: `pnpm lint`, `pnpm test`, `pnpm build`, `node scripts/check-ai-style.mjs`, relevant Go `go test ./...` / `go vet ./...`, and desktop/mobile, dark/light screenshots for visual work. Update `DESIGN.md` before visual code.
4. Commit under the repository identity with a Conventional Commit. Add `Closes #<number>` in the commit body when the commit fully resolves the issue, or `Refs #<number>` for partial work. Keep body lines at 100 characters or less and never add AI co-author trailers.
5. Push `main`, watch CI and deploy, then close any issue that was not auto-closed: `gh issue close <number> --comment "Verified in <sha> (CI <run-id>)."` Reopen or fix if verification fails. Close the parent issue once all children are closed.

## Project Structure

- `apps/web/` — TanStack Start (Router + Vite + Nitro), React 19, Tailwind 4, Prisma/SQLite. It is not Next.js: `.next/` and `next-env.d.ts` are stale leftovers; build output is `.output/`.
- Routes: `src/routes/_en/` serves English at unprefixed URLs, `src/routes/zh/` serves Chinese under `/zh`; pages normally exist in both. `src/routeTree.gen.ts` is generated but tracked — don't hand-edit it; let dev/build regenerate it.
- i18n helpers live in `apps/web/i18n/routing.ts` (outside `src/`), strings in `apps/web/messages/{en,zh}.json`. The URL decides locale; a boot script redirects Chinese-language first visits to `/zh`, with a stored `mz-locale` choice winning.
- Feature code lives in `src/features/<domain>/{components,queries,services,server-functions,model}`. Routes only compose; reads go in `queries/`, writes/orchestration in `services/`, client-callable entrypoints in `server-functions/`. Shared code is in `src/shared`, server infrastructure in `src/server`.
- Pages and other features should import a feature through its `index.ts`, not deep paths. Server-only modules MUST end in `.server.ts`; importing one from client code fails the build. Public barrels must not re-export `.server.ts` modules.
- Alias `@/*` maps to `apps/web/*`: imports are `@/src/features/...`, `@/i18n/routing`, `@/messages/en.json`.
- Content: `apps/web/articles/{en,zh}/*.mdx`, paired by slug. Required frontmatter: `title`, `date`, `summary`, `tags`, `category` (`Frontend` | `Backend` | `DevOps` | `AI`), `author`. Optional: `updated`, `aiAssisted`. Writing is published immediately. MDX is compiled into gitignored `src/features/posts/generated/`.
- Shared article content components (`Callout`, `Takeaways`, `Compare`, `Details`, `Figure`, `Term`, …) are injected from `apps/web/src/shared/components/mdx/`; the authoring reference is `docs/mdx-components.md`. Diagrams and charts are not shared templates: every article owns bespoke React/MDX figure components in `apps/web/src/shared/components/mdx/article-figures/<slug>.tsx`, built on `FigureFrame`; see `docs/article-figures.md`. Reuse another article's figure only when it fits exactly. Do not reintroduce the retired generic figures (`Flow`, `Layers`, `Matrix`, `Tree`, instruments, Mermaid). Chinese article sentence-pattern rules live in `docs/article-style-guide.md` and are checked by `node scripts/check-ai-style.mjs`; figure rules are checked by `node scripts/check-article-figures.mjs`.
- Backends: all four services under `apps/services/` are Go 1.27 — `tts` (:8001, edge-tts-go streaming narration), `chat` (:9000, DeepSeek SSE relay, global budget, AI comment replies and comment moderation), `storage` (:9001, legacy image processing with imaging/webp/goexif and local/Qiniu providers; no longer called by Web), `news` (:9002, daily RSS/Atom AI news with DeepSeek translation and guest perspectives). No Python, NestJS, or other backend languages.
- Host configuration as code lives under `deploy/`: `nginx/` (server config, site, security headers), `systemd/` (journald drop-in), `ssh/` (key-only sshd drop-in), `docker/` (daemon defaults), `server/apply-server-config.sh`, and `server/deploy-release.sh`. The `deploy` workflow job SCPs `docker-compose.yml` plus `deploy/` when a deploy is needed, applies host config with backup and rollback only when host config files change, and runs `deploy-release.sh` to update changed services; see `docs/server-config.md`. Change Nginx and host policy in the repository, not only on the server.

## Commands

- Requires Node 24+, pnpm 10, Go 1.27+. Python and uv are not required.
- Setup: copy `apps/web/.env.example` to `apps/web/.env` before `pnpm install`; postinstall runs `prisma generate` and needs `DATABASE_URL`.
- First run: `pnpm db:migrate` creates `apps/web/prisma/dev.db`. `pnpm dev` warns but does not migrate.
- `pnpm dev` — `scripts/dev.mjs` starts Web (Vite :3000) plus four `go run .` services: TTS :8001, chat :9000, storage :9001, news :9002. It kills whatever already holds those ports; a missing `go` skips the Go services. Variants: `pnpm dev:web`, `pnpm dev:services`, `pnpm dev:otel`; use `pnpm dev:clean` when Vite/TanStack cache causes stale "Invalid server function ID" errors.
- `pnpm build` — generate MDX → Vite build → `tsc --noEmit`; `pnpm start` serves `.output/`. Quick typecheck: `pnpm lint:tsc` (also regenerates MDX).
- `pnpm lint` is check-only: tsc → oxlint → oxfmt --check → prisma format --check. `pnpm format` applies fixes (oxlint --fix → oxfmt → prisma format). Husky's pre-commit runs `lint-staged` on staged files only; it never runs `git add -u`.
- Tests: `pnpm test` / `pnpm test:watch`. Single file: `pnpm --filter web exec vitest run tests/features/posts/queries/posts.test.ts`. CI helper and deploy script tests: `node --test scripts/ci-changes.test.mjs scripts/deploy-release.test.mjs`. Go: `cd apps/services/<name> && go test ./...` for `chat`, `news`, `storage`, and `tts`; CI runs `go vet ./...`, `go test -race ./...`, and `go build ./...` for all four.

## Temporary Files

- Put any temporary or in-progress artifact — scratch scripts, logs, screenshots, one-off test fixtures, intermediate output, debugging dumps — in `./tmp/` at the repo root. It is gitignored; do not scatter such files elsewhere in the tree.

## Conventions & Gotchas

- Formatting and linting: Oxc (`oxfmt` + `oxlint`), configured at the repository root in `.oxfmtrc.json` and `.oxlintrc.json`. Oxfmt: no semicolons, single quotes, 2 spaces, 120 columns, trailing commas, Tailwind class sorting. Oxlint: ESLint/TypeScript/React hooks rules plus `eslint-plugin-better-tailwindcss` (resolved with `settings.cwd` → `apps/web`). Do not add ESLint or Prettier configs or dependencies.
- Vitest runs in node over `tests/**/*.test.ts`, mirroring `src/features/`. Use top-level `vi.mock()`, dynamic `import()` with `vi.resetModules()`, and mock `@/src/server/db`. Server functions are RPC stubs in tests — test the underlying query/service.
- `DESIGN.md` is the design-system source of truth (Night Instrument, light + dark). Design-change protocol: update `DESIGN.md` first (tokens, type scale, layout, components, motion, page templates), then implement in TSX with Tailwind utilities (CSS only inside the existing `apps/web/src/styles/*` files when Tailwind cannot express it), and include both in the same change. Older AI Native/dark-only notes in some CSS headers are historical.
- Styling: use Tailwind CSS utilities in TSX (including arbitrary values and token-backed classes). Do NOT add new custom `.css` files — design tokens and global styles live in the existing `apps/web/src/styles/*` files (Tailwind v4 `@theme` tokens etc.). Only when Tailwind cannot express something (`@keyframes`, complex selectors, third-party overrides) may CSS be added, and it must go into those existing global stylesheets. No CSS-in-JS.
- CI (`.github/workflows/deploy.yml`): pull requests and pushes to `main` run `verify` (change detection with `scripts/ci-changes.mjs`, CI helper and deploy script tests, `bash -n` validation of both deploy scripts and Docker JSON, `pnpm install --frozen-lockfile`, lint, test, build) and the `go` matrix (vet, test -race, build for chat, news, storage, tts). Change detection maps changed paths to images and deploy work: `apps/web` (except tests, Vitest config, `Dockerfile.prisma`, and `.dockerignore`) plus root `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.dockerignore` -> `web`/`app`; `apps/web/prisma`, `prisma.config.ts`, `apps/web/package.json`, `apps/web/Dockerfile.prisma`, `apps/web/.dockerignore` -> `migrate` (and `web` when also a web input); each `apps/services/<name>/` -> that Go service; `docker-compose.yml` -> stack reconcile; `deploy/nginx`, `deploy/systemd`, `deploy/ssh`, `deploy/docker`, `deploy/server/apply-server-config.sh` -> host-config apply; other `deploy/server/` scripts -> sync only. Docs, `AGENTS.md`, `DESIGN.md`, `README.md`, `.github/`, root `scripts/`, and `deploy/observability/` only run verification. Only pushes to `main` and manual dispatches run `build-images` for the changed images only (dynamic matrix, multi-arch to GHCR tagged `sha-<commit>` and `latest`) and `deploy` when images, Compose, host config, or deploy server scripts changed. `deploy-release.sh` merges `.env` with per-service tags (preserving unaffected tags, falling back to legacy `IMAGE_TAG`, preserving unrelated keys), applies host config only when changed, pulls only changed images, runs migrations only when the migrate image changed (stop `app`, migrate, status check, rollback), reconciles Compose on compose changes, and otherwise restarts only changed services backends-first via `docker compose up -d --no-deps`; unchanged services are not rebuilt, pulled, or restarted. Manual dispatch and missing/unknown diff context fall back to a full rebuild and deploy. See `docs/tech-stack.md` and `docs/server-config.md`.
- Repository documentation is written in English (`README.md`, `DESIGN.md`, `AGENTS.md`, `docs/`). Keep new and edited docs English; do not add Chinese docs.
- Commit under the repository owner identity only (`MaxZhang <zsc.guru@gmail.com>`). Do not add `Co-Authored-By` AI/tool trailers; other identities and co-author trailers create extra contributors on GitHub.
- Guest IDs must stay in sync across `apps/services/chat/personas.go` (map + `guestOrder`), `apps/services/chat/personas/*.md` (20 guests), `apps/services/news/takes.go` (`takeGuests` + `takeGuestOrder`), and `apps/web/src/shared/guests.ts`. Persona files are short voice-first briefs; the shared rules in `personas.go` allow natural profanity while banning AI-style phrasing and customer-service politeness. News takes are generated on demand when the reader clicks the one-click trigger: the news service must fetch and read the original article (if it cannot, the request fails with an explicit article error and no model call) and asks two guests from distinct fields for a short 2–3 sentence take each (200–300 Chinese characters per guest); summaries are never sent as a substitute. Refresh and scheduler never pre-generate takes; the web UI never asks the reader to pick guests.
- Comment moderation: new comments enqueue a `CommentModeration` row in the same transaction and are judged asynchronously by `apps/services/chat/moderation.go`; a block verdict hard-deletes the whole comment subtree. Posting must stay independent of the worker, AI comments skip the queue, and failed jobs keep the comment.
- Images: do not ship multi-megabyte originals. Keep static artwork and portraits web-sized (avatar 800×800 JPEG q80 around 100 KB; other covers and photos under 300 KB) because the Korea-hosted server serves files directly without a CDN.
- Taste archive: entries are code in `apps/web/src/features/taste/data/works.ts` (one entry per album, film, series, or book; albums carry tracks) with assets under `apps/web/public/media/taste/<slug>/`; the public page is `/taste` (zh `/zh/taste`). Previous/next navigation cycles only inside the same kind (albums among albums, screen among screen, books among books). Comments use the shared Comment table as `taste:<slug>` and `taste:<slug>:cast:<memberId>` for cast plates; the engagement service skips AI replies for that prefix. Legacy `/photos` routes 302 to `/taste`, and the old photo admin, `/login`, `/admin`, and `/api/photos/*` are retired. The Go storage service, `photos_data` volume, and Prisma photography models are legacy and unused by Web until a later cleanup.
- Mobile app shell: `NightShell` switches to the app shell at `(max-width: 1120px), (hover: none) and (pointer: coarse)`; the CSS overrides live at the end of `apps/web/src/styles/instrument-pages.css` and must stay in sync with the media query in `night-shell.tsx`. The desktop rail keeps five rows (`nav.ts`); the app shell uses four fixed bottom tabs plus the About avatar in the sticky top bar. PWA assets live in `apps/web/public/`; keep theme-color and iOS status-bar meta updates aligned across `theme.ts`, `THEME_BOOT_SCRIPT`, and `__root.tsx`. Desktop and touch are separate interaction models: gate hover-only reveals in `@media (hover: hover) and (pointer: fine)`, give touch explicit pressed states, and keep button alternatives for any touch gesture (the cast viewer hides its arrows on touch in favour of swipe + thumbnails, and drags its phone sheet by the header).
- Never edit or commit `.output/`, `apps/web/src/features/posts/generated/`, or `apps/web/generated/` (Prisma client). Article audio is generated on demand; the repo stores no audio files. `src/routeTree.gen.ts` is generated by TanStack Router and ignored by Oxfmt/Oxlint; do not format it by hand.
- Local env lives in per-service gitignored `.env` files. For chat, `.env` overrides shell env; for the other services shell env wins. Production secrets come from GitHub Actions secrets via the deploy job (written to `.env` on the server), not from local `.env` files.
- Conventional Commits are enforced by husky + commitlint. Pushing `main` triggers CI verify and the Go matrix, then builds images only for changed services, applies `deploy/` host config only when it changed (Nginx, journald, sshd, Docker defaults with rollback), and deploys changed services with exact `sha-<commit>` tags (Prisma migrate with rollback when the migrate image changed); manual dispatch rebuilds and deploys everything. PRs run the same verification without building or deploying. Validate locally before merging.
