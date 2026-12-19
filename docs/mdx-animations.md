# MDX Animated Figures

Ten animated figures are injected into every compiled MDX module by
`apps/web/src/features/posts/components/post-mdx.tsx`. Authors use them as JSX
tags without imports, exactly like the static content components.

The set is a grammar of relationships, not decoration:

| Need                                    | Component     | Motion                                                     |
| --------------------------------------- | ------------- | ---------------------------------------------------------- |
| What happens in what order?             | `Flow`        | Connector draws, nodes settle, one pulse crosses           |
| What output returns to what input?      | `Loop`        | Ring draws, nodes settle, one point orbits                 |
| What is built on top of what?           | `Layers`      | Layers settle, one signal travels down the rail            |
| Which branch applies?                   | `Tree`        | Branches settle in reading order                           |
| Where does this sit relative to others? | `Matrix`      | Axes draw, items fade into position                        |
| What belongs to the center?             | `Orbit`       | Spokes draw, satellites settle, one point crosses the ring |
| What changed?                           | `BeforeAfter` | Switch sides or wipe a divider; no autoplay                |
| Which value is larger?                  | `Bars`        | Bars grow to their values                                  |
| When did each stage happen?             | `Sequence`    | Rail settles, active stage moves on click / arrow keys     |
| What is the trend?                      | `Curve`       | Axes draw, the line draws, points settle                   |

For AI-specific questions (context budget, sampling, evals, traces, cost,
retrieval), use the instruments in `docs/mdx-instruments.md` instead of adding
another diagram type.

Some early figures are kept for the gallery but are not recommended for new
articles: `Orbit` (use `Layers`), `BeforeAfter` switch mode (use `Compare`; keep
the wipe variant for images), `Sequence` (use `Timeline` unless the stage focus
panel is the point), and `Bars` / `Curve` replay (keep them as chart primitives;
a chart that does not change with input does not need motion).

## Preview

- Chinese: `/zh/mdx-animations`
- English: `/mdx-animations`

Both routes are `noindex` and are not linked from the site navigation. Add
`?theme=light` or `?theme=dark` to pin a theme while reviewing.

## Motion rules

- **One shot by default.** A figure plays when it enters the viewport, then
  settles into a readable final state. Only `Loop` / `Orbit` accept
  `autoLoop`; it is off by default and pauses when the figure is offscreen.
- **No ambient animation.** No gradient sweep, floating particles, parallax,
  scroll-jacking, or looping background motion.
- **No glow.** Emphasis uses `--ni-mint-dim` halos, 1px borders and color
  changes, never `filter: drop-shadow()` or large blur.
- **SSR renders the final state.** Figures that are already visible at mount
  stay static, so content never disappears and replays after hydration. A
  replay button can opt into motion later.
- **Reduced motion shows the final state.** Interactive figures remain usable;
  transitions become instantaneous.
- **Both themes share one set of tokens.** Every color comes from `--ni-*`.
- **Mobile is not a shrunken desktop.** `Flow`, `Sequence`, `Tree` and
  `Layers` reflow vertically; `Matrix` collapses to numbered markers with the
  legend carrying titles; `Bars` and `Curve` keep labels readable; controls are
  44×44px.

## Authoring API

All components require a `label` (an accessible description). `caption` is the
visible explanation. `kicker` and `title` are optional; the demo uses them as
`Fig. 01 / Flow` and a short title.

### Flow

```mdx
<Flow
  label="Request path from gateway to model to validation"
  caption="If any stage slows down, the user experiences the total latency."
>
  <FlowStep title="Gateway" note="Auth / rate limiting" />
  <FlowStep title="Service" note="Orchestration" tone="mint" />
  <FlowStep title="Model" note="Generation" />
  <FlowStep title="Guard" note="Validation / refusal" tone="amber" />
</Flow>
```

Up to 6 steps. `tone`: `neutral` | `mint` | `amber` | `danger`; `danger` is for
failure paths only. Desktop is horizontal; narrow screens become vertical.

### Loop

```mdx
<Loop label="Closed loop of retrieval, generation, evaluation, and feedback" center="Evaluation loop">
  <LoopNode title="Retrieval" note="Recall candidates" />
  <LoopNode title="Generation" note="Assemble the response" />
  <LoopNode title="Evaluation" note="Failure samples" tone="mint" />
  <LoopNode title="Feedback" note="Fix retrieval / fix context" tone="amber" />
</Loop>
```

Up to 6 nodes, evenly distributed. Set `autoLoop` to enable continuous motion
and play/pause controls. Keep SVG labels short; notes live in the HTML legend.

### Layers

```mdx
<Layers label="Four-layer structure from interface to infrastructure">
  <Layer title="Interface" note="Chat / forms / result pages" tone="mint" />
  <Layer title="Orchestration" note="Routing / tools / state" />
  <Layer title="Model" note="Generation / reasoning / retrieval" />
  <Layer title="Infrastructure" note="GPU / storage / observability" />
</Layers>
```

Up to 6 layers in reading order. Depth is expressed with indentation and
hairlines, never shadows.

### Tree

```mdx
<Tree root="Should we go straight to a large model?" label="Decision tree that branches by cost of error">
  <TreeNode title="Low cost of error" tone="mint">
    <TreeNode title="Build a POC first" note="Validate on a small share of traffic" />
    <TreeNode title="Measure the real failure rate" note="Look beyond the average score" />
  </TreeNode>
  <TreeNode title="High cost of error" tone="amber">
    <TreeNode title="Design the human fallback first" note="Who takes over / how work flows back" />
    <TreeNode title="Narrow the task scope" note="Limit it to a verifiable slice" />
  </TreeNode>
</Tree>
```

Recursive `TreeNode`, capped at four levels (root → branch → branch → leaf). Use
Mermaid for deeper or wider graphs. The tree is a visual diagram, not an
interactive ARIA tree.

### Matrix

```mdx
<Matrix label="Position of four AI scenarios on certainty and value" xLabel="Certainty →" yLabel="Value ↑">
  <MatrixItem x={0.82} y={0.86} title="Evaluation" note="High value, high certainty" tone="mint" />
  <MatrixItem x={0.3} y={0.78} title="Research" note="High value, low certainty" />
  <MatrixItem x={0.76} y={0.26} title="Customer support" note="Certain, but limited value" tone="amber" />
  <MatrixItem x={0.24} y={0.2} title="Experiments" note="Don't overinvest yet" />
</Matrix>
```

Up to 6 items. `x` / `y` are normalized to `0–1` and clamped. Notes are listed
in an accessible legend below the plot; the plot itself is `aria-hidden`.

### Orbit

```mdx
<Orbit label="An agent composed of a model, tools, memory, evaluation, and guardrails" center="Agent">
  <OrbitItem title="Model" note="Reasoning and generation" />
  <OrbitItem title="Tools" note="External actions" tone="mint" />
  <OrbitItem title="Memory" note="Context and state" />
  <OrbitItem title="Eval" note="Regressions and failure samples" tone="amber" />
  <OrbitItem title="Guard" note="Permissions and auditing" />
</Orbit>
```

Up to 6 satellites, evenly distributed. `autoLoop` works like `Loop`. Use this
for composition; use `Loop` when the edges have a direction or feedback.

### BeforeAfter

```mdx
<BeforeAfter label="Release process before and after introducing evaluation" beforeLabel="Before" afterLabel="After">
  <Before>

- Go by gut feeling
- Collect complaints after launch

      </Before>

  <After>

- Fixed evaluation set
- Failure samples flow back

      </After>

  </BeforeAfter>
```

`variant="switch"` is the default and is best for text: one full-width panel at
a time, with a `Before / After` segmented control. `variant="wipe"` overlays
both sides for image-like content and exposes a real range input (drag or arrow
keys; reset button in the header). No mode autoplays.

### Bars

```mdx
<Bars
  label="Context window comparison for three models"
  caption="Figures come from public documentation; values are in thousands of tokens."
  max={200}
>
  <Bar label="Model A" value={128} unit="k" />
  <Bar label="Model B" value={200} unit="k" tone="mint" />
  <Bar label="Model C" value={32} unit="k" tone="amber" />
</Bars>
```

Up to 8 rows. `max` defaults to the largest value plus 8% headroom. The visual
chart is `aria-hidden`; an equivalent hidden table carries the values for
screen readers.

### Sequence

```mdx
<Sequence label="Four stages from research to production scale" defaultActive={0}>
  <SequenceItem date="2024" title="Research" note="Define the task and failure criteria" />
  <SequenceItem date="2025" title="Pilot" note="Validate on a small share of traffic" tone="mint" />
  <SequenceItem date="2025" title="Human fallback" note="Design takeover and feedback paths" tone="amber" />
  <SequenceItem date="2026" title="Scaling" note="Cost, latency, and reliability" />
</Sequence>
```

Up to 6 stages. It never autoplays. Click a stage, use the previous/next
controls, or use ArrowLeft/ArrowRight/Home/End while the stage list has focus.
The active stage uses `aria-current="step"`; the note panel is `aria-live`.

### Curve

```mdx
<Curve label="Loss falls as scale increases, but marginal returns diminish" xLabel="Investment scale →" yLabel="Loss ↓">
  <CurvePoint x={0.08} y={0.86} label="Early" />
  <CurvePoint x={0.42} y={0.48} />
  <CurvePoint x={0.76} y={0.3} />
  <CurvePoint x={1} y={0.24} label="Late" tone="amber" />
</Curve>
```

2–8 points, normalized to `0–1`, sorted by `x`. The line uses monotone cubic
interpolation (Fritsch-Carlson) so it never overshoots between sparse points.
Exact values belong in a Markdown table; a hidden table carries the point data
for screen readers.

## Shared implementation

```text
apps/web/src/shared/components/mdx/motion/
  animated-figure.tsx    // frame: kicker / title / label / caption / toolbar
  use-scene-motion.ts    // SSR, in-view, reduced motion, below-fold gating
  playback-controls.tsx  // replay / reset / previous / next / play-pause
  geometry.ts            // clamp / polar / monotone cubic path
  tones.ts               // tone resolution, stagger CSS variables, helpers
```

- The entry motion is CSS, triggered by `data-motion` + `data-state`. This keeps
  SSR deterministic and avoids hydration flashes.
- `framer-motion` is only used for `useInView` and `useReducedMotion`; no new
  runtime dependency was added.
- Text-heavy figures (`Flow`, `Layers`, `Bars`, `Matrix`, `Tree`, `Sequence`,
  `BeforeAfter`) use HTML/CSS. Geometric figures (`Loop`, `Orbit`, `Curve`) use
  inline SVG.
- The old one-off article animations (`ArticleFlow`, `ArticleLayers`,
  `ArticleLoop`, `ScalingLawChart`, RAG scenes) still exist. The generic
  components are the replacement path; migrate article by article rather than
  deleting everything at once.

## Quality gates

- `pnpm lint` — tsc, ESLint, Prettier, Prisma format check.
- `pnpm test` — includes server-rendered markup tests for the animated figures.
- `pnpm build` — verifies SSR / prerender and production bundling.
- Visual review: both themes, desktop and mobile, plus reduced motion.
