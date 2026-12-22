# ADR-0020: Oxc (oxlint + oxfmt) for Linting and Formatting

Status: accepted

Date: 2026-12-22

## Context

The web app used ESLint 9 (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-better-tailwindcss`) for linting and Prettier 3 for formatting. That meant two toolchains, two configs, two ignore files, and two editor integrations to keep aligned across the pnpm workspace (one web app plus root docs and scripts).

The requirement is a single Rust-based toolchain that replaces both ESLint and Prettier, including formatting for MDX, Markdown, YAML, and Tailwind class sorting, without keeping Prettier as a fallback. Oxc fits: it is one Rust project that ships two CLIs — `oxlint` (an ESLint-compatible linter with native React/TypeScript rules and JS plugin support) and `oxfmt` (a Prettier-compatible formatter with native JS/TS/JSX/JSON/CSS/Markdown/MDX/YAML/TOML/HTML support, built-in import sorting, and built-in Tailwind class sorting). They are separate binaries but share one project, one release cadence, and one config style.

## Decision

1. **Replace ESLint and Prettier with Oxc.** `oxlint` is the linter; `oxfmt` is the formatter. Remove `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, and `prettier` from `apps/web`, and delete `.prettierrc`, `.prettierignore`, and `apps/web/eslint.config.mjs`.
2. **Root-level tooling and configs.** Install `oxlint`, `oxfmt`, and `eslint-plugin-better-tailwindcss` as root devDependencies. Commit `.oxlintrc.json` and `.oxfmtrc.json` at the repository root. `apps/web` keeps only app runtime/build dependencies (including `tailwindcss`, which the Tailwind plugin resolves through `settings["better-tailwindcss"].cwd = "./apps/web"`).
3. **Keep lint parity.** `.oxlintrc.json` is based on the official `@oxlint/migrate` output: `categories.correctness: "off"` with explicit rules for ESLint recommended, typescript-eslint recommended, `react/rules-of-hooks` (error), `react/exhaustive-deps` (warn), and the `eslint-plugin-better-tailwindcss` recommended rules (loaded as an Oxlint JS plugin). The Tailwind entry point is `apps/web/src/styles/design-system.css` (the old `src/globals.css` path did not exist). Type-aware linting is not enabled; `tsc --noEmit` still runs as part of `pnpm lint`.
4. **Keep formatting parity.** `.oxfmtrc.json` keeps the existing style: no semicolons, single quotes, 2 spaces, 120 columns, trailing commas, `arrowParens: always`, `bracketSpacing: true`, LF. `oxfmt` also sorts Tailwind classes against `apps/web/src/styles/design-system.css` for `cn`, `clsx`, and `twMerge`. `sortImports` stays off and `sortPackageJson` stays off to avoid unrelated churn. `schema.prisma` remains formatted by `prisma format`.
5. **Scripts and hooks.** Root `pnpm lint` runs `lint:tsc → lint:oxlint → lint:oxfmt → lint:prisma`; `pnpm format` runs `oxlint --fix → oxfmt → prisma format`. Husky's pre-commit runs `oxlint --fix` and `oxfmt` on staged files through `lint-staged`; `routeTree.gen.ts` and generated directories are ignored, and `generate-mdx` still runs after formatting MDX. `oxfmt` covers root docs/scripts, YAML, and `apps/web`, while `apps/web/public/**` (static assets, including the Baidu verification file) and `apps/services/**` (Go services) are ignored.
6. **CI and editors unchanged in shape.** CI still runs `pnpm lint` in the `verify` job. The VS Code workspace uses the Oxc extension (`oxc.oxc-vscode`) as the default formatter and `source.fixAll.oxc` on save.
7. **Scope.** Oxc is dev-time JavaScript tooling only. It does not adopt Rust for any backend service; ADR-0018's Go-only backend rule is unchanged.

## Consequences

- One toolchain replaces two: `pnpm lint` runs tsc, oxlint, oxfmt check, and prisma format check; `pnpm format` fixes everything.
- Faster local and CI runs: on the migration commit, `oxlint` checked the repository in about 3.5 s and `oxfmt` formatted 483 files in about 4.2 s (Apple Silicon, 8 threads).
- Existing formatting stays almost identical: only one Tailwind class-order fix in `button.tsx` and two YAML files changed. All MDX articles, TS/TSX, JSON, CSS, and Markdown files were already compatible.
- Tailwind class order is enforced by both `oxlint` (`better-tailwindcss/enforce-consistent-class-order`) and `oxfmt` (`sortTailwindcss`); both use Tailwind's generated class order and agree on the existing codebase.
- `oxfmt` is still pre-1.0 (0.x) and Oxlint JS plugins are marked alpha. Versions are pinned through the lockfile; upgrade deliberately and run `pnpm lint`. If `eslint-plugin-better-tailwindcss` ever breaks under Oxlint, `oxfmt`'s built-in Tailwind sorting still covers class ordering; the remaining Tailwind rules would need a follow-up decision.
- Prisma schema formatting stays on `prisma format` because Oxfmt does not support `.prisma` files.
- Documentation and commands that referenced `eslint`, `prettier`, or the old `lint:eslint` / `lint:prettier` / `lint:docs` scripts were updated to `oxlint` / `oxfmt`.

## Considered Options

- **Keep ESLint + Prettier:** rejected by the requirement to drop Prettier and use one toolchain.
- **Biome:** a single binary with a good formatter, but it does not format MDX (keeping Prettier would be required) and cannot run ESLint-API plugins such as `eslint-plugin-better-tailwindcss`. Rejected.
- **dprint:** plugin-based formatter without a full ESLint-compatible linter or React hooks rules. Rejected.
- **Vite+ (`vp`):** a single CLI that bundles Vite, Vitest, Oxlint, and Oxfmt, but it would also take over the build/test toolchain. Rejected for now; Oxlint and Oxfmt alone solve the lint/format requirement.
- **Oxc with type-aware linting (`--type-aware` via tsgolint/tsrs):** not enabled because the current rules are syntax-based and `tsc --noEmit` already runs in `pnpm lint`. Revisit if type-aware rules become necessary.
