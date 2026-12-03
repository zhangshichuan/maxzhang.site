# MDX Instruments

The instruments are the interactive layer above the animated figures. Each one
answers a specific AI product or engineering question; none is a generic diagram
type. They are injected into every compiled MDX module by `PostMdx`, so authors
use them without imports.

## Preview

- Chinese: `/zh/mdx-instruments`
- English: `/mdx-instruments`

Both routes are `noindex` and are not linked from the site navigation. Add
`?theme=light` or `?theme=dark` to pin a theme while reviewing.

The gallery uses illustrative data. Any article that uses an instrument with
real numbers must name the source and the sample in the caption.

## Inventory

| Instrument      | Question it answers                                           | Replaces / extends              |
| --------------- | ------------------------------------------------------------- | ------------------------------- |
| `TokenBudget`   | What fits in the context window, and what gets evicted first? | `Bars`, a token table           |
| `Sampling`      | What do temperature, top-k and top-p actually change?         | `Bars`, a static distribution   |
| `EvalScorecard` | Is the average hiding high-severity failures?                 | `Stats`, a pass-rate table      |
| `AgentTrace`    | What did the agent do, in what order, and where did it retry? | `Flow`, `Sequence`              |
| `CostLatency`   | Where do the money and milliseconds go?                       | `Bars`, a cost table            |
| `PromptDiff`    | What changed between two prompts?                             | `Compare`, a side-by-side block |
| `ClaimAudit`    | Which claims are supported, unsupported or contradicted?      | `Callout`, a footnote           |
| `ModelFrontier` | Which model is the cheapest one that clears the quality bar?  | `Matrix`, a model table         |
| `RAGInspector`  | How does retrieval quality change the answer?                 | `Flow`, the one-off RAG scenes  |
| `Predict`       | Can the reader guess the trend before seeing it?              | `Curve` (passive)               |
| `Check`         | Can the reader retrieve the idea?                             | `Details` (reveal only)         |
| `Term`          | What does this inline term mean?                              | a parenthetical aside           |
| `Sketch`        | Does this one article need a bespoke interactive?             | a new global component          |

## Authoring API

All block instruments accept `label` (accessible description), `caption`
(visible explanation), and optional `kicker` / `title`. They render inside the
same `AnimatedFigure` frame as the animated figures, but without entry motion.

### TokenBudget

```mdx
<TokenBudget
  label="上下文窗口的预算分配与溢出淘汰"
  caption="示意窗口。拖动保留轮次和前 K 个片段，观察哪些内容被优先淘汰。"
  limit={30000}
  system={1200}
  tools={800}
  outputReserve={4000}
  history={[
    { label: '第 1 轮', tokens: 900 },
    { label: '第 2 轮', tokens: 1200 },
  ]}
  retrieval={[
    { label: '退款政策 v3 / 4.2', tokens: 3200, score: 0.94 },
    { label: '旧版政策 v2', tokens: 1500, score: 0.42 },
  ]}
/>
```

`history` is kept from the most recent turn backwards. `retrieval` is ranked by
`score` (descending) and kept from the top. The output reserve is protected; the
eviction list names the oldest turns and the lowest-ranked chunks. The component
shows an over-window state and a hidden table with every segment.

### Sampling

```mdx
<Sampling
  label="退款处理场景下，下一个动作的概率分布"
  candidates={[
    { token: '通知用户', logit: 3.2 },
    { token: '联系仓库', logit: 2.1 },
    { token: '关闭工单', logit: 1.4 },
  ]}
  defaultTemperature={0.8}
  defaultTopP={0.92}
/>
```

Probabilities are computed from the supplied logits with softmax, then top-k and
top-p filtering, then renormalization. The numbers are illustrative unless the
logits come from a real model run; say so in the caption. The hidden table
carries the per-token probability and the kept flag.

### EvalScorecard

```mdx
<EvalScorecard
  label="一个平均 86 分、但包含高严重度失败的评测结果"
  average={86}
  threshold={80}
  cases={[
    { category: '检索', severity: 'high', count: 4, example: '引用了过期政策。' },
    { category: '格式', severity: 'low', count: 12 },
  ]}
/>
```

`defaultView` is `average` or `distribution`. The average view shows the score,
the threshold status, and a warning when a passing average still hides
high-severity failures. The distribution view is a category × severity grid;
each cell opens its example. The hidden table carries the raw counts.

### AgentTrace

```mdx
<AgentTrace
  label="一次客服 Agent 任务的逐步轨迹"
  steps={[
    { type: '计划', title: '拆解退款请求', duration: '320ms', tokens: 480 },
    { type: '工具', title: 'lookup_order', tokens: 120 },
    { type: '工具', title: 'check_refund_policy', status: 'retry', tokens: 90 },
    { type: '回答', title: '提供退款并引用政策', tokens: 320 },
  ]}
/>
```

`status`: `ok` | `retry` | `fail` | `human`. The list supports ArrowUp/Down,
ArrowLeft/Right, Home and End; the active step uses `aria-current="step"` and a
live note. Use this for an actual run, not for a generic six-stage pipeline; a
pipeline is a `Flow`.

### CostLatency

```mdx
<CostLatency
  label="小模型和大模型处理同一次请求的成本与延迟"
  scenarios={[
    {
      name: '小模型',
      p95: 1.62,
      segments: [
        { label: '网络', cost: 0.00002, latency: 0.08 },
        { label: '解码', cost: 0.00018, latency: 0.9, tone: 'amber' },
      ],
    },
  ]}
/>
```

Cost and latency share a legend but not a scale. The bars are compositions, not
absolutes: each segment's width is its share of the scenario total. Use exact
values from a load test or invoice, not invented prices.

### PromptDiff

```mdx
<PromptDiff
  label="两版客服 Prompt 的词级差异"
  caption="词级 diff；token 数是估算。"
  before="你是一个乐于助人的助手。……"
  after="你是一个客服助手。只能依据退款政策回答。……"
  beforeTokens={38}
  afterTokens={48}
/>
```

The diff is two columns: the before column marks removed tokens with `<del>`,
the after column marks added tokens with `<ins>`. Chinese text is split by Han
character, Latin text by word; whitespace is preserved. If exact token counts
are not supplied, the component labels them as estimates.

### ClaimAudit

```mdx
<ClaimAudit
  label="一段关于大模型的回答的 claim 审计"
  claims={[
    { text: 'Transformer 论文发表于 2017 年。', status: 'supported', evidence: '论文 / 2017' },
    { text: 'GPT-4 的训练数据统一截止到 2024 年。', status: 'unsupported', evidence: '公开资料没有统一口径。' },
    { text: 'RLHF 一定比 DPO 更安全。', status: 'contradicted', evidence: '安全性取决于数据、评测和护栏。' },
  ]}
/>
```

`status`: `supported` | `unsupported` | `contradicted`. The first claim with
evidence is open by default; each claim is a real button with `aria-expanded`.
The evidence should come from a retrieval chunk, a tool result, or a human
label, not from the model's own confidence.

### ModelFrontier

```mdx
<ModelFrontier
  label="六个候选模型在质量和成本上的分布"
  defaultThreshold={80}
  models={[
    { name: 'Small', quality: 72, cost: 0.15 },
    { name: 'Fast', quality: 80, cost: 0.35, tone: 'mint' },
    { name: 'Large', quality: 92, cost: 3, tone: 'amber' },
  ]}
/>
```

`quality` is 0–100; `cost` is USD per 1M tokens. The quality domain zooms to the
supplied range so the points are readable. The threshold slider changes the
qualified set and the cheapest qualified model. The scatter is `aria-hidden`;
the legend and hidden table carry the values.

### RAGInspector

```mdx
<RAGInspector
  label="同一个退款问题在三种检索结果下的回答"
  scenarios={[
    {
      name: '良好检索',
      query: '数字礼品卡可以退款吗？',
      chunks: [{ label: '退款政策 v3 / 4.4', score: 0.94, used: true, text: '数字礼品卡在未使用的情况下不可退款。' }],
      answer: '不可以。……',
    },
    {
      name: '错误检索',
      query: '数字礼品卡可以退款吗？',
      chunks: [{ label: '旧版政策 v2', score: 0.68, used: true, text: '交付后 14 天内可以申请退款。' }],
      answer: '可以，14 天内申请退款即可。',
      note: '旧版政策 + 无关片段。',
    },
  ]}
/>
```

Chunks are sorted by score; `used` controls the used / not-used state; clicking a
chunk opens its text. Use this when the interesting failure is retrieval, not
generation.

### Predict

```mdx
<Predict
  label="先猜规模扩大后的损失曲线"
  xLabel="规模 →"
  yLabel="损失 ↓"
  points={[
    { x: 0.1, y: 0.85, label: '10M' },
    { x: 0.35, y: 0.55 },
    { x: 0.6, y: 0.38 },
    { x: 0.85, y: 0.3 },
    { x: 1, y: 0.24, label: '1B' },
  ]}
/>
```

The reader drags the handles or focuses one and uses ArrowUp/Down, Home/End. The
actual series is hidden until “Reveal actual”; the mean error is shown after the
reveal. The hidden table with actual values is only rendered after the reveal.

### Check

```mdx
<Check
  label="平均准确率自检"
  question="一个团队报告 92% 平均准确率。上线前最应该先问什么？"
  options={[
    { text: '测试集有多大？' },
    { text: '8% 的失败长什么样，有没有高严重度错误？', correct: true, explanation: '平均分掩盖失败分布。' },
  ]}
/>
```

One correct option. The reader selects, checks, and can retry. No score is
stored. Use at most one or two per long article; it is a retrieval prompt, not a
quiz game.

### Term

```mdx
<Term note="模型一次请求里能引用的全部文本，包括系统提示、工具定义、历史和输出预留。">上下文窗口</Term>
```

Pure CSS: the note is always available to screen readers; hover/focus reveals
the visual popover. Use it for a term that would otherwise become a parenthetical
aside, not for every noun.

### Sketch

```mdx
<Sketch src="/sketches/tokenizer.html" title="Tokenizer sketch" label="A sandboxed tokenizer sketch" height={360} />
```

The escape hatch for a one-off. The iframe uses `sandbox="allow-scripts"` and no
`allow-same-origin`, so it cannot read the site's cookies, storage or DOM. Keep
the demo's assets inline or load them from an absolute URL. Use it rarely; a
global component should earn its place in at least one article first.

## Internal kit

```text
apps/web/src/shared/components/mdx/instruments/
  controls.tsx   // range, segmented, toggle, step, action
  format.ts      // numbers, currency, seconds, token estimate
  math.ts        // sampling softmax / top-k / top-p, word diff
```

The instruments share `AnimatedFigure`, `tones`, and `geometry` from the motion
kit. They do not add a chart library or a second design system.

## Motion and accessibility

- Instruments have no entry animation. State changes are CSS transitions; under
  `prefers-reduced-motion: reduce` transitions are disabled.
- Every range input has a label and an `aria-valuetext`; every segmented button
  uses `aria-pressed`; every trace step uses `aria-current="step"`; every chart
  has a hidden table or a visible legend.
- Controls are at least 44px on mobile. The trace and sequence lists support
  arrow keys, Home and End.
- No autoplay. `Predict` and `Check` wait for the reader; `Sampling` samples only
  when the reader presses the button.

## Admission policy

1. Name the article section and the question the instrument answers.
2. Show why a table, list, or static SVG cannot answer it.
3. Define the interaction and the no-JS / reduced-motion fallback.
4. Declare data provenance: real, illustrative, or user-provided.
5. Add keyboard and screen-reader paths; charts need an equivalent table.
6. Use it in at least one article before adding another instrument.
7. Delete it if it is unused after three articles.

## What not to add

- More generic diagram types (Venn, Sankey, Gantt, funnel, radar) to reach a
  number.
- Decorative components: emoji backgrounds, art text, blur reveals, hover
  effects that do not explain anything.
- A live model or 3D visualization in the main bundle. `Sketch` is the place for
  a one-off; the essay does not need a model download.
- Scroll-jacking or autoplay loops.
- Fake data without a label.

## Migration status

The first batch is used in the two published guides:

- LLM guide: `Flow`, `Loop`, `Sampling`, `TokenBudget`, `ClaimAudit`,
  `RAGInspector`, `Matrix`, `Check`.
- AI PM guide: `Flow`, `Loop`, `Tree`, `Timeline`, `PromptDiff`,
  `EvalScorecard`, `CostLatency`, `Layers`, `ModelFrontier`, `AgentTrace`,
  `Check`.

`Orbit`, `Sequence`, and `BeforeAfter`'s switch mode are kept for the existing
gallery but are not recommended for new articles. `Bars` and `Curve` remain
chart primitives; do not add a replay control to a chart that does not change
with input.
