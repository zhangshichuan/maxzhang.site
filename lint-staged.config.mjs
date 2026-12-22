/**
 * Staged-only lint/format pipeline used by `.husky/pre-commit`.
 *
 * Only files that are part of the commit are touched. lint-staged hides
 * unstaged hunks, formats the staged version, and re-stages exactly those
 * files, so committing one change never sweeps unrelated working-tree edits
 * into the commit.
 *
 * Commands run from the repository root. Oxlint and Oxfmt are root
 * devDependencies configured by `.oxlintrc.json` and `.oxfmtrc.json`.
 */
export default {
  // routeTree.gen.ts is generated and ignored by Oxlint/Oxfmt. Passing an
  // ignored file explicitly makes both CLIs exit non-zero, so skip it here.
  'apps/web/**/!(*.gen).{ts,tsx,js,jsx,mjs,cjs}': ['oxlint --fix', 'oxfmt'],

  'scripts/**/*.mjs': ['oxlint --fix', 'oxfmt'],

  'lint-staged.config.mjs': ['oxlint --fix', 'oxfmt'],

  'apps/web/**/*.{json,css,md}': ['oxfmt'],

  // Run Oxfmt first, then compile the articles. The generator rejects a
  // Markdown list that the formatter would collapse into a single paragraph.
  'apps/web/articles/**/*.mdx': ['oxfmt', () => 'pnpm --filter web exec node scripts/generate-mdx.mjs'],

  'apps/web/prisma/schema.prisma': () => 'pnpm --filter web exec prisma format',

  '{AGENTS.md,DESIGN.md,README.md,docs/**/*.md,packages/**/*.md,package.json,pnpm-workspace.yaml,.oxfmtrc.json,.oxlintrc.json,.vscode/settings.json,.vscode/extensions.json,.github/**/*.yml,*.yml,deploy/**/*.yaml}':
    ['oxfmt'],
}
