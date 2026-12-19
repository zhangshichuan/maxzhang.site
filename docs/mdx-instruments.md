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
  label="Context window budget allocation and eviction on overflow"
  caption="Illustrative window. Drag to adjust the retained turns and top-K chunks and see what gets evicted first."
  limit={30000}
  system={1200}
  tools={800}
  outputReserve={4000}
  history={[
    { label: 'Turn 1', tokens: 900 },
    { label: 'Turn 2', tokens: 1200 },
  ]}
  retrieval={[
    { label: 'Refund policy v3 / 4.2', tokens: 3200, score: 0.94 },
    { label: 'Legacy policy v2', tokens: 1500, score: 0.42 },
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
  label="Probability distribution of the next action in a refund-handling scenario"
  candidates={[
    { token: 'Notify the user', logit: 3.2 },
    { token: 'Contact the warehouse', logit: 2.1 },
    { token: 'Close the ticket', logit: 1.4 },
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
  label="An evaluation result with an average score of 86 that includes high-severity failures"
  average={86}
  threshold={80}
  cases={[
    { category: 'Retrieval', severity: 'high', count: 4, example: 'Cited an outdated policy.' },
    { category: 'Formatting', severity: 'low', count: 12 },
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
  label="Step-by-step trace of a customer-support agent task"
  steps={[
    { type: 'Plan', title: 'Break down the refund request', duration: '320ms', tokens: 480 },
    { type: 'Tool', title: 'lookup_order', tokens: 120 },
    { type: 'Tool', title: 'check_refund_policy', status: 'retry', tokens: 90 },
    { type: 'Answer', title: 'Offer the refund and cite the policy', tokens: 320 },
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
  label="Cost and latency for a small model and a large model handling the same request"
  scenarios={[
    {
      name: 'Small model',
      p95: 1.62,
      segments: [
        { label: 'Network', cost: 0.00002, latency: 0.08 },
        { label: 'Decoding', cost: 0.00018, latency: 0.9, tone: 'amber' },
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
  label="Word-level differences between two versions of a customer-support prompt"
  caption="Word-level diff; token counts are estimates."
  before="You are a helpful assistant..."
  after="You are a customer-support assistant. Answer only based on the refund policy..."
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
  label="Claim audit of a response about large language models"
  claims={[
    { text: 'The Transformer paper was published in 2017.', status: 'supported', evidence: 'Paper / 2017' },
    {
      text: 'GPT-4 training data has a single cutoff in 2024.',
      status: 'unsupported',
      evidence: 'Public sources do not give a consistent cutoff.',
    },
    {
      text: 'RLHF is always safer than DPO.',
      status: 'contradicted',
      evidence: 'Safety depends on data, evaluation, and guardrails.',
    },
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
  label="Distribution of six candidate models across quality and cost"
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
  label="Answers to the same refund question with three retrieval results"
  scenarios={[
    {
      name: 'Good retrieval',
      query: 'Can a digital gift card be refunded?',
      chunks: [
        {
          label: 'Refund policy v3 / 4.4',
          score: 0.94,
          used: true,
          text: 'Digital gift cards are non-refundable when unused.',
        },
      ],
      answer: 'No, it cannot...',
    },
    {
      name: 'Incorrect retrieval',
      query: 'Can a digital gift card be refunded?',
      chunks: [
        {
          label: 'Legacy policy v2',
          score: 0.68,
          used: true,
          text: 'A refund can be requested within 14 days of delivery.',
        },
      ],
      answer: 'Yes, simply request a refund within 14 days.',
      note: 'Legacy policy + irrelevant chunk.',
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
  label="Guess the loss curve as scale increases"
  xLabel="Scale →"
  yLabel="Loss ↓"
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
  label="Average accuracy self-check"
  question="A team reports 92% average accuracy. What is the most important question to ask before launch?"
  options={[
    { text: 'How large is the test set?' },
    {
      text: 'What do the 8% failures look like, and are there high-severity errors?',
      correct: true,
      explanation: 'An average score hides the failure distribution.',
    },
  ]}
/>
```

One correct option. The reader selects, checks, and can retry. No score is
stored. Use at most one or two per long article; it is a retrieval prompt, not a
quiz game.

### Term

```mdx
<Term note="All the text a model can reference in one request, including the system prompt, tool definitions, history, and output reserve.">
  context window
</Term>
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
