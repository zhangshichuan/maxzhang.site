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
<Flow label="一次请求从网关到模型再到校验的路径" caption="任何一段变慢，用户看到的都是整体延迟。">
  <FlowStep title="Gateway" note="鉴权 / 限流" />
  <FlowStep title="Service" note="编排" tone="mint" />
  <FlowStep title="Model" note="生成" />
  <FlowStep title="Guard" note="校验 / 拒答" tone="amber" />
</Flow>
```

Up to 6 steps. `tone`: `neutral` | `mint` | `amber` | `danger`; `danger` is for
failure paths only. Desktop is horizontal; narrow screens become vertical.

### Loop

```mdx
<Loop label="检索、生成、评估和回流组成的反馈闭环" center="评估闭环">
  <LoopNode title="检索" note="召回候选" />
  <LoopNode title="生成" note="组织回答" />
  <LoopNode title="评估" note="失败样本" tone="mint" />
  <LoopNode title="回流" note="修检索 / 修上下文" tone="amber" />
</Loop>
```

Up to 6 nodes, evenly distributed. Set `autoLoop` to enable continuous motion
and play/pause controls. Keep SVG labels short; notes live in the HTML legend.

### Layers

```mdx
<Layers label="从界面到基础设施的四层结构">
  <Layer title="Interface" note="对话 / 表单 / 结果页" tone="mint" />
  <Layer title="Orchestration" note="路由 / 工具 / 状态" />
  <Layer title="Model" note="生成 / 推理 / 检索" />
  <Layer title="Infrastructure" note="GPU / 存储 / 观测" />
</Layers>
```

Up to 6 layers in reading order. Depth is expressed with indentation and
hairlines, never shadows.

### Tree

```mdx
<Tree root="适合直接上大模型吗？" label="按错误代价分流的决策树">
  <TreeNode title="错误代价低" tone="mint">
    <TreeNode title="先做 POC" note="小流量验证" />
    <TreeNode title="测真实失败率" note="不只看平均分" />
  </TreeNode>
  <TreeNode title="错误代价高" tone="amber">
    <TreeNode title="先设计人工兜底" note="谁接管 / 如何回流" />
    <TreeNode title="缩小任务范围" note="只做可验证的一段" />
  </TreeNode>
</Tree>
```

Recursive `TreeNode`, capped at four levels (root → branch → branch → leaf). Use
Mermaid for deeper or wider graphs. The tree is a visual diagram, not an
interactive ARIA tree.

### Matrix

```mdx
<Matrix label="四个 AI 场景在确定性和价值上的位置" xLabel="确定性 →" yLabel="价值 ↑">
  <MatrixItem x={0.82} y={0.86} title="评测" note="价值高，确定性也高" tone="mint" />
  <MatrixItem x={0.3} y={0.78} title="研究" note="价值高，确定性低" />
  <MatrixItem x={0.76} y={0.26} title="客服" note="确定但价值有限" tone="amber" />
  <MatrixItem x={0.24} y={0.2} title="实验" note="先别投入太多" />
</Matrix>
```

Up to 6 items. `x` / `y` are normalized to `0–1` and clamped. Notes are listed
in an accessible legend below the plot; the plot itself is `aria-hidden`.

### Orbit

```mdx
<Orbit label="Agent 由模型、工具、记忆、评估和护栏组成" center="Agent">
  <OrbitItem title="Model" note="推理与生成" />
  <OrbitItem title="Tools" note="外部动作" tone="mint" />
  <OrbitItem title="Memory" note="上下文与状态" />
  <OrbitItem title="Eval" note="回归与失败样本" tone="amber" />
  <OrbitItem title="Guard" note="权限与审计" />
</Orbit>
```

Up to 6 satellites, evenly distributed. `autoLoop` works like `Loop`. Use this
for composition; use `Loop` when the edges have a direction or feedback.

### BeforeAfter

```mdx
<BeforeAfter label="引入评测前后的发布流程对比" beforeLabel="Before" afterLabel="After">
  <Before>

- 凭感觉判断
- 上线后收集抱怨

      </Before>

  <After>

- 固定评测集
- 失败样本回流

      </After>

  </BeforeAfter>
```

`variant="switch"` is the default and is best for text: one full-width panel at
a time, with a `Before / After` segmented control. `variant="wipe"` overlays
both sides for image-like content and exposes a real range input (drag or arrow
keys; reset button in the header). No mode autoplays.

### Bars

```mdx
<Bars label="三家模型的上下文窗口对比" caption="数字来自公开文档，单位为千 token。" max={200}>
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
<Sequence label="从研究到规模化上线的四个阶段" defaultActive={0}>
  <SequenceItem date="2024" title="研究" note="定义任务和失败标准" />
  <SequenceItem date="2025" title="试点" note="小流量验证" tone="mint" />
  <SequenceItem date="2025" title="人工兜底" note="设计接管和回流路径" tone="amber" />
  <SequenceItem date="2026" title="规模化" note="成本、延迟和稳定性" />
</Sequence>
```

Up to 6 stages. It never autoplays. Click a stage, use the previous/next
controls, or use ArrowLeft/ArrowRight/Home/End while the stage list has focus.
The active stage uses `aria-current="step"`; the note panel is `aria-live`.

### Curve

```mdx
<Curve label="规模增加时损失下降，但边际收益递减" xLabel="投入规模 →" yLabel="损失 ↓">
  <CurvePoint x={0.08} y={0.86} label="早期" />
  <CurvePoint x={0.42} y={0.48} />
  <CurvePoint x={0.76} y={0.3} />
  <CurvePoint x={1} y={0.24} label="后期" tone="amber" />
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
