# Article Figures

Every article on this site explains a topic with figures written for that
article. There is no catalogue of reusable flow / layers / matrix templates:
the figure's form comes from the article's subject, not from a component
library. The twelve figures in `attention-is-all-you-need` are the reference
for the level of specificity expected.

The normative rules are in [`article-style-guide.md`](./article-style-guide.md).
This document is the implementation guide.

## 1. Why article-specific figures

A generic diagram template makes unrelated articles look the same: a request
path, a memory design, a pricing model, and a billing retry all collapse into
"five boxes connected by arrows". The template survives while the argument
disappears. A figure written for one article can use the article's own objects
and numbers:

- a token-budget bar that actually adds up to the context window;
- a refresh-token timeline with rotation, reuse detection and revocation;
- a heap-retention chain from `globalThis` to a closure that keeps a socket
  alive;
- a cost curve with the article's own numbers and a break-even point;
- a protocol stack with the exact JSON-RPC methods and lifecycle states.

Reuse is allowed when an existing figure component already says exactly what
the new article needs. It is never a reason to reshape the new article's idea
to fit the component. A new article with a new subject gets a new component.

## 2. Where figures live

| Concern                      | Location                                                        |
| ---------------------------- | --------------------------------------------------------------- |
| Shared frame and SVG helpers | `apps/web/src/shared/components/mdx/article-figures/frame.tsx`  |
| One module per article       | `apps/web/src/shared/components/mdx/article-figures/<slug>.tsx` |
| Transformer article (12)     | `apps/web/src/shared/components/mdx/article-figures/attention/` |
| Public barrel (generated)    | `apps/web/src/shared/components/mdx/article-figures/index.ts`   |
| Barrel generator             | `scripts/build-article-figures-index.mjs`                       |
| Injection into MDX           | `apps/web/src/features/posts/components/mdx-components.tsx`     |
| Styles                       | `apps/web/src/styles/article-figures.css`                       |
| Render test                  | `apps/web/tests/shared/components/mdx/content.test.ts`          |
| Structure checker            | `scripts/check-article-figures.mjs`                             |

`mdxComponents` spreads the barrel, so any component exported from
`article-figures/index.ts` is available in MDX without an import.

### Naming

Component names are `<Prefix><Subject>Figure`, PascalCase, globally unique.
The prefix is assigned to the article in the figure plan (for example
`ValDebt` for `ai-validation-debt`, `JwtAuth` for
`nextjs-jwt-auth-guide`). The Transformer article keeps the `Attn` prefix.

`<Prefix>Figure` names a concept, not a layout: `JwtRefreshRotationFigure`,
`NodeMemoryRetainerChainFigure`, `ValDebtStockFigure`. Avoid names such as
`XxxFlowFigure` or `XxxLayersFigure` that describe a retired template.

## 3. Component contract

Every figure component:

- is a server-renderable React component with the signature
  `({ lang = 'zh' }: { lang?: FigureLang })`;
- reads its copy from a `const L = tr(lang, { ...zh }, { ...en })` object
  holding every visible string in both languages;
- returns a single `<FigureFrame>` with ASCII `fig="FIG. <section>.<index>"`,
  short `kicker`, `title`, `caption`, accessible `label`, and `height`;
- draws inside a 900-unit-wide SVG canvas (the viewBox width is fixed at 900);
- uses only Night Instrument tokens for color and `art-fig-mono` for mono
  labels;
- renders no interactive controls, no animation requirement, and no dependency
  on browser state.

Minimal module:

```tsx
import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

export function ExampleRetentionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '保留链',
      title: '一个全局监听器怎样留住整棵对象图',
      label: '从全局事件监听器到闭包、请求上下文与缓冲区的保留链',
      caption: '沿箭头从根对象向下读：每一段都只需要一个被引用的对象，整条链就无法回收。',
      root: '全局监听器',
      closure: '闭包',
      buffer: '缓冲区',
    },
    {
      kicker: 'Retention chain',
      title: 'How one global listener keeps an object graph alive',
      label: 'Retention chain from a global event listener through a closure and request context to a buffer',
      caption: 'Read down from the GC root: one live reference per step is enough to keep the whole chain.',
      root: 'Global listener',
      closure: 'Closure',
      buffer: 'Buffer',
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={300}>
      <ArrowDefs id="example-retention" />
      <SvgBox x={40} y={40} w={190} h={56} lines={[{ text: L.root, size: 12 }]} />
      <SvgBox x={355} y={40} w={190} h={56} lines={[{ text: L.closure, size: 12 }]} />
      <SvgBox x={670} y={40} w={190} h={56} lines={[{ text: L.buffer, size: 12 }]} />
      <SvgArrow id="example-retention" d="M 230 68 L 355 68" tone="mint" />
      <SvgArrow id="example-retention" d="M 545 68 L 670 68" tone="mint" />
    </FigureFrame>
  )
}
```

Regenerate the barrel so the new module is exported (the file is generated
from every module's `export function` declarations; do not edit it by hand):

```bash
node scripts/build-article-figures-index.mjs
```

Use it in both articles:

```mdx
<!-- apps/web/articles/zh/<slug>.mdx -->

<ExampleRetentionFigure lang="zh" />

<!-- apps/web/articles/en/<slug>.mdx -->

<ExampleRetentionFigure lang="en" />
```

## 4. Frame and helpers

`frame.tsx` exports:

| Export                             | Use                                                                     |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `FigureFrame`                      | Figure shell: header, scrollable SVG canvas, hint, caption, anchor      |
| `tr(lang, zh, en)`                 | Pick the Chinese or English copy                                        |
| `FigureLang`, `FigureTone`         | Types                                                                   |
| `SvgBox`                           | Square-cornered panel with centred lines (`{ text, size, fill, mono }`) |
| `SvgArrow`                         | Connector path with optional arrowhead, tone, width, dashed, opacity    |
| `ArrowDefs` + `arrowUrl(id, tone)` | Markers for the five tones; `id` must be unique per figure              |
| `FIGURE_COLOR`                     | Tone-to-token map for fills and strokes                                 |

`FigureFrame` produces:

- `<figure class="art-fig" id="fig-2-1">`, so the anchor matches the label
  and can be linked from the prose or the table of contents;
- a header with `FIG. 2.1 / kicker` on the left and the title on the right;
- a `role="group"` scroll region with `aria-label` that becomes focusable on
  narrow screens; the SVG itself is `aria-hidden`;
- a mobile hint (`← 左右滑动查看完整图例 →`) shown by container query when the
  figure is narrower than 800px;
- a `<figcaption>` carrying the caption.

All existing colors are CSS variables. Do not hard-code hex values, rgb
values, or new colors. Tones: `ink` for primary text and structure,
`muted` for secondary text, `mint` for the main path or positive state,
`amber` for cost, caution or secondary quantity, `red` for failure or
danger only.

## 5. Layout cookbook

Start from the idea, then choose geometry. Common forms that match the article
content:

| What the section argues                        | Geometry to draw                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| A budget or fixed capacity split into parts    | Stacked horizontal bar with unit totals and an overflow marker          |
| A request / job traverses components over time | Sequence lanes with ordered messages, retries, and time annotations     |
| State changes and guards                       | State boxes with labelled transitions, forbidden edges, terminal states |
| A retention or dependency chain                | Object boxes connected by references, with the GC root marked           |
| A pipeline with parallel branches              | Fork/join diagram with queues, dropped work, and backpressure markers   |
| Trade-off between two variables                | X/Y axes with quadrants and labelled examples from the article          |
| Hierarchy or containment                       | Nested boxes or a tree with scope boundaries and ownership labels       |
| A protocol exchange                            | Two or three vertical lifelines with numbered frames and payload fields |
| A cost or capacity curve                       | Axes with one or two lines, break-even point, and worked numbers        |
| A comparison of routes over time               | Horizontal timeline with phases and before/after markers                |
| Memory or data layout                          | Contiguous regions with sizes, pointers, and copy/move arrows           |
| Failure or decision path                       | Branches with conditions at the fork and outcomes at the leaves         |

A figure that is just a vertical list of five steps with arrows is the old
template in disguise. If a list is genuinely the clearest form, add the
structure that prose cannot: quantities, ordering constraints, failure
branches, ownership, or a worked example.

### Drawing rules

- Canvas: `viewBox="0 0 900 H"`, content in `x = 16…884`. Keep 16px side
  margins and 20px top/bottom margins.
- Type: title-like labels 13–15px, body 11–12.5px, mono annotations 9.5–11px.
  Use 9.5px as the working floor and never go below 9px in viewBox units.
- Measure before placing. CJK glyphs are about `fontSize` wide; Latin glyphs
  about `0.55 × fontSize`. A 12px Chinese label of 10 characters needs about
  120px. Split long labels across lines or widen the box; never let text spill
  out of its box or collide with a neighbour.
- Boxes: `SvgBox` with 2–3 short lines works for 52–72px tall boxes. For a
  one-line chip use a `rect` plus a `text` placed by hand.
- Arrows: use `SvgArrow` with a unique `ArrowDefs` id per figure. Anchor
  paths on box edges, not on their centres, so arrowheads stay visible.
- Opacity: for tinted fills use `fill-opacity` of 0.12, 0.16, 0.2, 0.22, 0.24,
  0.28, 0.36, 0.42 or 0.45. For lines use `stroke-opacity` of 0.4, 0.45, 0.5,
  0.6 or 0.65, or pass `opacity` to `SvgArrow`. The light theme strengthens
  these exact values; other values stay too faint on white.
- Light theme: `article-figures.css` overrides the tokens inside
  `html[data-theme='light'] .ni-prose .art-fig`. Do not add separate
  light-mode markup; keep using tokens.
- Do not place a text element on top of another text element. Labels may sit
  on a filled rect, and axis ticks may sit next to grid lines, but two text
  boxes must not overlap.
- Keep the SVG static. If a single transition is necessary, add it under
  `@media (prefers-reduced-motion: no-preference)` and make the static state
  complete.

### HTML inside the frame?

Use SVG for the figure canvas. The frame expects one `<svg>` child; richer
text-heavy layouts still fit because SVG text and `foreignObject` are not
needed for anything in the current set. If a figure truly needs HTML, keep it
outside `FigureFrame` only after updating this document and the checker.

## 6. MDX integration and prose

- Remove the old figure block completely; do not leave its wrapper or props.
- Insert the new figure on its own line with blank lines around it:
  `<JwtRefreshRotationFigure lang="zh" />` or `lang="en"`.
- Add or rewrite the surrounding prose in both languages so that:
  - a sentence before the figure introduces it as `图 2.1` / `Figure 2.1`;
  - a sentence after (or before) explains what to read from it and what
    conclusion it supports;
  - every other mention of a figure number in the article matches a figure
    that exists, with no old hyphen numbers left;
  - the Chinese and English versions carry the same set of figures in the same
    order.
- Update the figure count if the old block was an extra duplicate; two figures
  that say the same thing should become one.
- Figure numbering follows the nearest preceding `## N.` heading. The first
  figure in section 4 is `FIG. 4.1`, the second `FIG. 4.2`. A figure in an
  unnumbered intro uses `FIG. 0.1`.
- Keep frontmatter, headings, citations, tables, and the rest of the prose
  unchanged unless a sentence directly references the removed figure.

## 7. What is retired

The following were removed on 2026-12-21 and must not be reintroduced:

- generic animated figures: `Flow`, `Layers`, `Loop`, `Matrix`, `Orbit`,
  `Sequence`, `Curve`, `Bars`, `Tree`, `BeforeAfter`, `Sketch`;
- interactive instruments: `TokenBudget`, `Sampling`, `EvalScorecard`,
  `AgentTrace`, `CostLatency`, `PromptDiff`, `ClaimAudit`,
  `ModelFrontier`, `RAGInspector`, `Predict`, `Check`;
- `ArticleFlow`, `ArticleLayers`, `ArticleLoop`, `ScalingLawChart`,
  `SignalFusionAnimation`, and the RAG scene animations;
- Mermaid code blocks and the `/mdx-animations` and `/mdx-instruments`
  galleries, with their styles, tests, and docs.

An equivalent component under a new name is still a generic template. If a
figure is genuinely reusable across two articles, it must still depict both
articles' actual content; otherwise write a second figure.

## 8. Verification

Run these after editing an article and its figure module:

```bash
# 1. Structure, numbering, bilingual pairing, legacy tags, dangling references
node scripts/check-article-figures.mjs <slug>

# 2. Render every figure in both languages (no NaN, undefined, missing caption)
pnpm --filter web exec vitest run tests/shared/components/mdx/content.test.ts

# 3. Types, formatting, lint, Chinese style
pnpm --filter web exec prettier --write src/shared/components/mdx/article-figures/<slug>.tsx articles/zh/<slug>.mdx articles/en/<slug>.mdx
pnpm --filter web exec tsc --noEmit
pnpm --filter web exec eslint src/shared/components/mdx/article-figures/<slug>.tsx
node scripts/check-ai-style.mjs <slug>

# 4. Regenerate MDX so the dev server picks up article changes
node apps/web/scripts/generate-mdx.mjs
```

For visual review, open both locales in the dev server and check dark and
light themes at desktop and mobile widths. The figure must stay inside the
prose column, scroll inside its own canvas on narrow screens, and never widen
the page.

### Author checklist

- [ ] The figure explains this article's own subject, with its own labels,
      numbers and sequence.
- [ ] The geometry matches the idea, and is not a retired template with new
      labels.
- [ ] At least two concrete details come from the article text.
- [ ] Every visible string exists in both Chinese and English.
- [ ] `fig` follows `FIG. <section>.<index>`, anchors are unique, and the
      prose refers to the figure by the same number in both languages.
- [ ] No text overlaps another text, spills outside its box, or drops below
      9.5px; no element lies outside the viewBox.
- [ ] Colors are tokens only; tinted fills use the supported opacity values.
- [ ] The barrel was regenerated with `node scripts/build-article-figures-index.mjs`, so the component is exported from `article-figures/index.ts`.
- [ ] `check-article-figures`, Vitest, Prettier, ESLint and tsc pass.
- [ ] Both themes and a 390px viewport were checked.
