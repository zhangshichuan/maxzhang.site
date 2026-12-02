/**
 * Staged-only lint/format pipeline used by `.husky/pre-commit`.
 *
 * Only files that are part of the commit are touched. lint-staged hides
 * unstaged hunks, formats the staged version, and re-stages exactly those
 * files, so committing one change never sweeps unrelated working-tree edits
 * into the commit.
 *
 * Commands run from the repository root. `pnpm --filter web exec ...` changes
 * the working directory to `apps/web`, which is why web paths and the ignore
 * file are relative to that package.
 */
export default {
  'apps/web/**/*.{ts,tsx,js,jsx,mjs,cjs}': [
    'pnpm --filter web exec eslint --fix',
    'pnpm --filter web exec prettier --write --ignore-path ../../.prettierignore',
  ],

  'apps/web/**/*.{json,css,md}': ['pnpm --filter web exec prettier --write --ignore-path ../../.prettierignore'],

  // Run Prettier first, then compile the articles. The generator rejects a
  // Markdown list that Prettier would collapse into a single paragraph.
  'apps/web/articles/**/*.mdx': [
    'pnpm --filter web exec prettier --write --ignore-path ../../.prettierignore',
    () => 'pnpm --filter web exec node scripts/generate-mdx.mjs',
  ],

  'apps/web/prisma/schema.prisma': () => 'pnpm --filter web exec prisma format',

  '{AGENTS.md,DESIGN.md,README.md,CONTEXT.md,docs/**/*.md,scripts/**/*.mjs,lint-staged.config.mjs,package.json,pnpm-workspace.yaml}':
    ['pnpm --filter web exec prettier --write --ignore-path ../../.prettierignore'],
}
