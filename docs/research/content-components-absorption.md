# Content Component Research: What We Adopted

Research note, 2026-12-04. Source:
[`content-components-research.md`](./content-components-research.md), an external
survey of publishing, documentation, and editorial sites. This note is the
repo-specific reconciliation: what the survey gets right here, what is already
true, and what we deliberately did not copy.

## 0. Verdict

The survey's main lesson is not its P0 list. It is the selection rule:

> **frequency × reader value ÷ maintenance cost**

Applied to this site, the rule says: the essay set already has enough component
families. The missing value is in the reading frame around the prose, not in
more diagram types. We adopted three low-risk items and deferred the page-level
navigation work until it can be designed against the current article layout.

## 1. What the survey gets right

- **Narrative infrastructure beats interaction.** The pieces readers use on
  every article are captions, code, tables, callouts, and links. The site
  already has those; the 36 long articles use 3–4 visuals each, which is
  already at the upper bound of what an essay needs.
- **A component should solve a task, not complete a taxonomy.** The survey's
  "reader task" table (decide, navigate, follow, see, trust) is a better test
  than "does platform X have it?"
- **The component map must be stable.** Recreating the MDX component object on
  every render gives React a new component identity and remounts the subtree.
  That is a real bug, not a style preference.
- **Code blocks are infrastructure.** Ten articles contain fenced code. A copy
  button is cheap and removes a manual step; language labels and filename
  chrome are not worth the visual noise here.
- **Heading links matter for long articles.** The corpus has 409 H2 headings.
  Stable ids already exist; exposing a copyable link is the missing half.
- **Every component must survive without JS, in print, and at 390px.** The
  existing components already render final state on the server. New work should
  keep that property.

## 2. What is stale or wrong for this repo

| Survey claim                  | Actual state                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| "标题没有 id"                 | False. `apps/web/scripts/remark-toc-links.mjs` assigns a stable id to every H2 at build time.                              |
| "你现在的 INDEX 是空的"       | There is no article-level index/TOC at all. The left rail is site navigation, not an in-page TOC.                          |
| "`post-mdx.tsx` 里的内联映射" | True at the time of the survey. It is now a module-level registry in `mdx-components.tsx`.                                 |
| "Tabs 需要 forceMount"        | Already satisfied: every panel is SSR-rendered and inactive panels use `hidden`.                                           |
| "重组件继续 lazy"             | Already true for Mermaid (`mermaid-dynamic.tsx`).                                                                          |
| "你的应用没有启用 RSC"        | Correct. TanStack Start uses conventional SSR + hydration here.                                                            |
| "先做 8 个正文组件"           | The site already has 11 static families plus 10 animated figures and 12 instruments. Adding more is the risk, not the fix. |

## 3. Decision table

| Research item                                                                   | Repo state                 | Decision                                                              |
| ------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------- |
| Callout, Steps, Tabs, Figure, Details, Compare, Timeline, Stats, Term, LinkCard | Present                    | Keep                                                                  |
| Code block with copy                                                            | Missing                    | **Adopted**                                                           |
| Heading anchors                                                                 | IDs present, links missing | **Adopted**                                                           |
| Module-level component registry                                                 | Inline per render          | **Adopted**                                                           |
| Article TOC + scrollspy                                                         | Missing                    | Deferred: needs a slot in the reading layout, not a new component     |
| Series metadata + series nav                                                    | Missing                    | Deferred: the 36 articles are standalone and the index is date-sorted |
| Previous / next article                                                         | Missing                    | Deferred: a reading-order decision, not a component gap               |
| FileTree, Kbd, Badge                                                            | Deliberately absent        | Rejected: documentation-site primitives, not essay structure          |
| Math (KaTeX)                                                                    | No plugin                  | Rejected until an article actually needs display math                 |
| Paywall, poll, columns, database, synced block                                  | Absent                     | Rejected: no product need                                             |
| RSS / email rendering                                                           | No feed pipeline           | Out of scope for this absorption                                      |
| Print stylesheet                                                                | Absent                     | Deferred: the component contract is right, the page frame is the work |

## 4. What changed

### 4.1 Stable component registry

`apps/web/src/features/posts/components/mdx-components.tsx` now owns the map
that used to be rebuilt inside `PostMdx`. This removes a remount hazard for
every stateful child: copy buttons, tabs, instruments, and Mermaid.

### 4.2 Code copy

`apps/web/src/shared/components/mdx/code-block.tsx` wraps the Shiki output with
one button. It uses the Clipboard API when available and a hidden-textarea
fallback for local HTTP. Mermaid blocks bypass it. The button is visible on
hover/focus and always visible on touch devices.

### 4.3 Section links

`apps/web/src/shared/components/mdx/heading-anchor.tsx` renders an H2 with a
small `#` link. It works without JS because the id and href are in static HTML.
Headings without an id render unchanged.

## 5. What this means for writing

- Choose a visual by the relationship it explains, not by the component
  catalogue. One strong figure is better than three that restate the prose.
- Do not add a component because another platform has it. The admission test
  stays: at least three articles, Markdown cannot express it, and it survives
  RSS/print/no-JS.
- The article's `summary` is the TLDR. Do not add a separate TLDR block.
- Tables, footnotes, task lists, and blockquotes are Markdown features; keep
  them as Markdown.
- If a future article genuinely needs a TOC, series, or previous/next link,
  design it as part of the reading frame first. Do not smuggle it in as an MDX
  component.
