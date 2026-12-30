# Article Style Guide: Sentence Patterns and Figures

This guide defines the rules for articles under `apps/web/articles/{zh,en}/*.mdx`.
Sections 1–6 are the sentence-pattern rules for Chinese articles under
`apps/web/articles/zh/*.mdx`. They apply to Chinese articles only; English
articles under `apps/web/articles/en/` are unchanged by those rules. All
Chinese articles must have zero hits; body text added or rewritten must not
reintroduce the patterns listed below.

Section 7 is the figure rule set and applies to every article in both
languages.

## 1. Scope

- Applies to: the body text and headings of all Chinese articles under `apps/web/articles/zh/`.
- Does not apply to: frontmatter, code blocks (triple-backtick or `~~~` fences) and inline code, and English articles under `apps/web/articles/en/`.
- Headings are checked too: if a section heading itself matches a rule, rename it. A renamed heading should simply keep the article's heading structure consistent; no baseline file is used.
- Manual checks (not covered by the script): mechanical enumeration at the start of a sentence, such as `其一，……其二，……其三，……` or `第一，……第二，……第三，……`. Rewrite it as `一是` / `二是` / `三是`, or use a natural transition. Ordinal narration such as `位列第一` is not affected.

## 2. Target Sentence Patterns (Must Be Cleared)

| ID  | Pattern                                                                                     | Typical phrasing                | Rewrite direction                                                                                                              |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| R01 | `而是`                                                                                      | `不是 A，而是 B`                | State B directly; if needed, add that A does not ... (`A 并不……`)                                                              |
| R02 | `而非`                                                                                      | `用 A，而非 B`                  | Say “use A, replacing or not using B”, or split into two sentences                                                             |
| R03 | `而不是`                                                                                    | `A，而不是 B`                   | State directly what should be done, then add a sentence noting that B is not suitable                                          |
| R04 | `不在…而在` / `不在于…而在于`                                                               | `难点不在 A，而在 B`            | The difficulty is B; A itself is not difficult                                                                                 |
| R05 | `与其…不如`                                                                                 | `与其写 A，不如写 B`            | Ask directly for B and point out the problem with A                                                                            |
| R06 | `不只是` / `不仅仅是` / `不仅是` / `不光` … `而是` / `更是` / `还是` / `也是` / `更` / `也` | `不只是 A，更是 B`              | Replace with a parallel or progressive statement of fact                                                                       |
| R07 | `不仅…还` / `也` / `更` / `而且` / `并且`                                                   | `不仅 A，还 B`                  | State the two facts directly                                                                                                   |
| R08 | `真正的`                                                                                    | `真正的价值` / `真正的竞争对手` | Remove `真正的`, or replace it with `实际` (“actual”) or `主要` (“main”)                                                       |
| R09 | `真正…的是` / `真正是`                                                                      | `真正决定结论的是 A`            | What mainly decides the conclusion is A; state A directly                                                                      |
| R10 | `这才是` / `这正是` / `恰恰是` / `恰恰相反`                                                 | `这正是…的前提`                 | Use direct wording such as `这为…提供了前提` (“this provides the precondition for ...”)                                        |
| R11 | `核心` / `关键` / `问题` / `答案` / `要点在于`                                              | `关键在于 A`                    | Rewrite as `A 需要……` (“A needs ...”) or `难点是 A` (“the difficulty is A”)                                                    |
| R12 | `这意味着` / `这说明` / `这解释了` / `这表明`                                               | `这意味着 A`                    | Use “therefore” / “so”, or state the result directly                                                                           |
| R13 | `也就是说` / `换句话说` / `简单来说` / `简而言之`                                           | `也就是说，A`                   | Remove the lead-in and state A directly                                                                                        |
| R14 | `值得注意的是` / `值得一提的是` / `需要指出的是` / `需要注意的是` / `不难看出` / `由此可见` | `值得注意的是 A`                | Remove the lead-in and go straight to the content                                                                              |
| R15 | `更重要的是` / `更关键的是` / `更值得关注的是`                                              | `更重要的是 A`                  | Coordinate A directly or add it as a supplement                                                                                |
| R16 | `所谓` / `所谓的`                                                                           | `出现所谓 A`                    | Rewrite as `被称为 A 的……` (“what is called A ...”) or `这条 A` (“this A”)                                                     |
| R17 | `本质上`                                                                                    | `A 本质上是 B`                  | Rewrite as `A 的实质是 B` (“the substance of A is B”) or `A 就是 B` (“A is B”)                                                 |
| R18 | Em dash `——`                                                                                | `A——例子——B`                    | Split the sentence, or use commas, colons, or parentheses                                                                      |
| R19 | `原因在于`                                                                                  | `原因在于 A`                    | Rewrite as `这是因为 A` (“this is because A”) or explain the mechanism directly                                                |
| R20 | `更是`                                                                                      | `A 更是如此`                    | Rewrite as `A 也一样` / `同样如此` (“A is the same” / “likewise”)                                                              |
| R21 | Heading `先…，再…` slogan pair (Markdown headings only)                                     | `先量现状，再谈方案`            | Rewrite as a descriptive heading naming the section's subject and scope, e.g. `测量现状与确认边界`; procedural body steps stay |

The sole implementation of the patterns and regular expressions is `scripts/check-ai-style.mjs`; when you change the list, update that script and this table together.

## 3. Rewrite Principles

1. **Minimal edits:** change only the sentence or clause that matches a pattern; leave all other text unchanged.
2. **Preserve facts:** technical meaning, numbers, units, citation numbers `[n]`, Markdown links, table structure, MDX components and props, and frontmatter must not change.
3. **Do not introduce new boilerplate:** after removing one banned pattern, do not replace it with another banned pattern (for example, replacing `而是` with `而非` or `真正的`).
4. **Prefer direct statements:** say what to do or what the conclusion is first, then add the conditions and boundaries; avoid slogans, punchlines, and closing aphorisms.
5. **Control density:** density limits for expressions such as `不要` and `不等于` are covered by editorial review and the article checks. Rewrite them while cleaning up sentence patterns to avoid local clustering.
6. **Chinese and English need not stay in sync:** these edits affect Chinese expression style only and do not change facts, so English articles under `apps/web/articles/en/` can remain unchanged.

## 4. Normal Expressions to Keep

The following expressions are not AI-style sentence patterns; do not delete them by mistake:

- Standalone ordinary negation: `不是`, `并非`, `并不` (when not part of the `不是 A 而是 B` or `并非 A 而是 B` construction).
- Natural Chinese connectives: `前者/后者`, `越…越`, `无论…都/还是`, `本章/下一章/下一节`.
- Technical terms: `闭环` (e.g., closed-loop stress-test models and feedback loops), `协调遗漏` (coordinated omission), and similar domain terms.
- Procedural order in body text: `先……，再……` / `先……，然后……` (for example `先过滤权限，再进入召回`). Rule R21 applies to Markdown headings only; body steps are normal Chinese and must not be rewritten.
- Text inside code blocks, inline code, and frontmatter.

## 5. Examples

- **R01**
  - Before: `这张表不是要求把所有字段写进同一条日志，而是要求不同存储之间能通过任务 ID 与追踪号关联。`
  - After: `这张表的要求是不同存储之间能通过任务 ID 与追踪号关联，并不要求把所有字段写进同一条日志。`
- **R03**
  - Before: `脱敏在写入日志前完成，而不是在展示层补救。`
  - After: `脱敏要在写入日志前完成，不能留到展示层补救。`
- **R04**
  - Before: `难点不在读取新值，而在让注册表、本地连接对象、缓存与任务视图在同一版本上切换。`
  - After: `难点是让注册表、本地连接对象、缓存与任务视图在同一版本上切换；读取新值本身并不困难。`
- **R06**
  - Before: `schema 不只是给模型看的说明，也是运行时校验的依据。`
  - After: `同一份 schema 既给模型看，也作为运行时校验的依据。`
- **R11**
  - Before: `关键在于调用树、错误标记与 trace_id 能支持这条核对路径。`
  - After: `调用树、错误标记与 trace_id 需要能支持这条核对路径。`
- **R18**
  - Before: `需要单独设置暴露上限——例如允许暴露多少天——超过上限就触发处理。`
  - After: `需要单独设置暴露上限，例如允许暴露多少天，超过上限就触发处理。`
- **R21**
  - Before: `### 3.2 界定：先量现状，再谈方案`
  - After: `### 3.2 界定：测量现状与确认边界`

## 6. Checking Workflow

```bash
# Full check (exit code 0 when there are zero hits)
node scripts/check-ai-style.mjs

# Check specific articles only
node scripts/check-ai-style.mjs ai-validation-debt why-vue-doesnt-need-react-fiber
```

After editing an article, run the following in order:

1. `node scripts/check-ai-style.mjs` (the primary check for these rules; must report 0 hits)
2. `node scripts/check-article-figures.mjs <slug>` (figure structure, numbering, bilingual pairing; see Section 7)
3. `pnpm exec oxfmt apps/web/articles/zh/<slug>.mdx` (format the edited article)
4. `pnpm lint` (run lint)

## 7. Article Figures

Figures are part of the article, not a decoration layer. Each article's
figures follow that article's own subject and argument, the same way
`attention-is-all-you-need` has twelve figures built for its own content.
Implementation details and examples live in
[`article-figures.md`](./article-figures.md).

### 7.1 The figure is written for this article first

- **Every article carries at least one bespoke figure**, normally two to four
  for a long essay. A flagship explainer can carry more when its sections each
  need one (the Transformer article has twelve). No article ships with zero
  figures, and no article is padded with figures that repeat each other.
- **First priority: author a React/MDX component from this article's content.**
  The figure uses the article's own objects, numbers, names, stages, failure
  modes, counterexamples, and worked examples. Its geometry comes from the
  idea (a token-budget bar, a refresh-token timeline, a retention chain, a
  cost curve, a protocol exchange), not from a house diagram template.
- **Reuse comes second, and only when it fits exactly.** A figure component
  written for another article may be reused only if it already depicts the new
  article's content accurately without relabelling or bending the argument.
  Never pick a component first and then look for a place to put it. Never
  reshape a section so a reusable diagram has something to show. If in doubt,
  write a new figure.
- **No generic figure kit.** Do not maintain or reintroduce stock
  flow / layers / matrix / tree / loop / curve / timeline diagram templates to
  fill figure slots. A new component that copies one of those layouts with
  different labels is still a stock template.
- **A figure must add what prose cannot show as efficiently**: structure,
  scale, state change, spatial or causal relationship, comparison, ordering
  constraints, or a worked calculation. A figure that merely restates a list
  or a paragraph, or exists only to decorate the page, is deleted.
- **Every figure is referenced from the prose at least once by number**,
  with a sentence saying what to look at. Orphan figures and dangling figure
  references both fail review.

### 7.2 Numbering, language and truthfulness

- Figure numbers follow the nearest preceding `## N.` heading: the first
  figure in section 4 is `FIG. 4.1`, the second `FIG. 4.2`; an unnumbered
  intro uses `FIG. 0.1`. The label generates the anchor (`#fig-4-1`).
- Prose refers to figures as `图 4.1` in Chinese and `Figure 4.1` in English.
  Both language versions carry the same figures in the same order, and every
  figure is referenced in both.
- Numbers, units, names, ordering and claims in a figure come from the article
  and its cited sources. Illustrative values must be labelled as illustrative.
  Do not invent statistics or give a figure more precision than the text has.
- Every figure component takes `lang: 'zh' | 'en'` and localizes the title,
  labels, caption, and accessible description. No hard-coded Chinese in the
  English article, and no leftover English-only diagram labels in Chinese.
- A figure is static and readable without JavaScript. If it contains motion,
  it must be minimal, non-essential, and disabled under
  `prefers-reduced-motion`.

### 7.3 Implementation rules

- Put the component in
  `apps/web/src/shared/components/mdx/article-figures/<slug>.tsx`, built on
  the shared `FigureFrame` and helpers from `./frame`. Export it from
  `article-figures/index.ts`; `mdxComponents` injects the barrel into every
  MDX module.
- Use the article's own module and a unique `<Prefix><Subject>Figure` name
  (prefixes are assigned per article; the Transformer article keeps `Attn`).
- Draw with inline SVG on a `900 × height` viewBox, using only Night
  Instrument tokens (`--ni-ink`, `--ni-muted`, `--ni-line`, `--ni-panel`,
  `--ni-mint`, `--ni-amber`, `--ni-red`, and their `-dim` variants). No raw
  hex or rgb colors. Tinted fills use the opacity values listed in
  `article-figures.md` so the light-theme contrast overrides apply.
- Keep text legible: 9.5px recommended floor (never below 9px) in viewBox units, no overlapping text boxes,
  no label crossing a line or spilling out of its box, no element outside the
  viewBox. The wide canvas scrolls horizontally inside the frame on narrow
  screens; the page itself must never overflow.
- Both themes are designed: check light (pure white) and dark (pure black)
  rendering. Light mode strengthens figure tokens inside
  `html[data-theme='light'] .ni-prose .art-fig`; do not add separate
  light-only markup.

### 7.4 Retired components

The old generic figures (`Flow`, `Layers`, `Loop`, `Matrix`, `Orbit`,
`Sequence`, `Curve`, `Bars`, `Tree`, `BeforeAfter`, `Sketch`), the interactive
instruments (`TokenBudget`, `Sampling`, `EvalScorecard`, `AgentTrace`,
`CostLatency`, `PromptDiff`, `ClaimAudit`, `ModelFrontier`,
`RAGInspector`, `Predict`, `Check`), the animated scenes, and Mermaid blocks
are retired. Do not use or reintroduce them, or equivalents under new names.

### 7.5 Figure review

`node scripts/check-article-figures.mjs` enforces the mechanical parts:
paired articles, at least one figure per article, identical figure sets in
both languages, registered components, retired component names,
`FIG. <section>.<index>` numbering, unique anchors, and prose references that
exist. Review still has to check what a script cannot:

- whether the figure suits the article's theme and content at all;
- whether the geometry makes the argument easier to see, rather than
  restating a list;
- whether a reused figure bends the new article's meaning;
- whether labels collide, clip, or turn unreadable in either theme.

```bash
node scripts/check-article-figures.mjs            # all articles
node scripts/check-article-figures.mjs <slug> ... # selected articles
```
