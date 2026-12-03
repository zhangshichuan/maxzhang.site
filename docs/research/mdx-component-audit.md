# MDX Component Audit: Twenty Components, Zero Uses

Research note, 2026-12-03. Scope: the ten static MDX content components and the
ten animated MDX figures added in `a58c136`, plus the two published articles
that are supposed to use them.

Method: primary-source review of interactive-article practice, documentation
component systems, AI explainers, and the repo's own usage. Every external
claim has a source in [§9](#9-sources).

## 0. Verdict

> **Implementation update (2026-12-03):** the first batch is implemented. The
> two published guides now use the strong animated figures and eleven
> instruments; the new gallery is at `/zh/mdx-instruments` and
> `/mdx-instruments`. See `docs/mdx-instruments.md` for the API and the
> migration status. The verdict below is the research record that led to that
> batch; `Orbit`, `Sequence`, and `BeforeAfter` switch mode are kept for the
> existing gallery but are not recommended for new articles.

The craft is not the problem. The selection and the adoption are.

- **Static set:** competent, accessible, well-tested, and mostly table stakes.
  Five are standard documentation/universal components (`Callout`, `Steps`,
  `Tabs`, `Figure`, `Details`), `LinkCard` is a standard card, and four
  (`Takeaways`, `Compare`, `Timeline`, `Stats`) are genuinely essay-specific.
  It is not filler, but it is not a differentiator either.
- **Animated set:** technically solid, but chosen as a taxonomy of diagram
  types rather than as a response to this site's explanatory needs. Five have
  a clear job (`Flow`, `Loop`, `Layers`, `Tree`, `Matrix`); three are charts or
  comparisons that do not need motion (`Bars`, `Curve`, `BeforeAfter` switch);
  two overlap or duplicate (`Orbit`, `Sequence`). The generic grammar is useful;
  the claim that these are the ten figures this site needs is not yet supported.
- **The strongest evidence of "凑数":** none of the twenty components appears
  in either published article. The articles still use six one-off animations
  (`ArticleFlow`, `ArticleLoop`, `ScalingLawChart`, and the RAG scenes). A
  component library with zero production usage is a hypothesis, not a system.
- **The "10" is the tell.** The docs decide on ten before the content asks for
  them. The best interactive articles do not ship a fixed catalogue of diagram
  types; they ship a small frame/controls kit and build figures around concrete
  examples.
- **Recommendation:** for the animated set, keep six animated figures; merge,
  cut, or demote the other four to static primitives. Add five AI-native
  instruments and three learning/authoring patterns, and prove the whole set by
  migrating the two existing articles. Do not add more generic diagram types.

## 1. What the repo actually has

### 1.1 Inventory

| Component     | Kind     | Lines | Job                              | Tests | Used in articles |
| ------------- | -------- | ----: | -------------------------------- | ----- | ---------------- |
| `Callout`     | static   |    60 | caveat / judgment / failure      | yes   | 0                |
| `Takeaways`   | static   |    33 | conclusions up front or at end   | yes   | 0                |
| `Steps`       | static   |    17 | ordered procedure                | yes   | 0                |
| `Tabs`        | static   |   125 | equivalent options one at a time | yes   | 0                |
| `Figure`      | static   |   123 | image + caption + credit + zoom  | yes   | 0                |
| `Compare`     | static   |    59 | qualitative side-by-side         | yes   | 0                |
| `Timeline`    | static   |    45 | chronology                       | yes   | 0                |
| `Stats`       | static   |    57 | two to six key numbers           | yes   | 0                |
| `Details`     | static   |    33 | optional depth                   | yes   | 0                |
| `LinkCard`    | static   |    42 | substantial follow-up reading    | yes   | 0                |
| `Flow`        | animated |    84 | linear process / request path    | yes   | 0                |
| `Loop`        | animated |   132 | feedback cycle                   | yes   | 0                |
| `Layers`      | animated |    84 | stack / abstraction levels       | yes   | 0                |
| `Tree`        | animated |    94 | branching decisions              | yes   | 0                |
| `Matrix`      | animated |   108 | 2×2 positioning                  | yes   | 0                |
| `Orbit`       | animated |   144 | center + parts                   | yes   | 0                |
| `BeforeAfter` | animated |   171 | two-state comparison             | yes   | 0                |
| `Bars`        | animated |   114 | magnitude comparison             | yes   | 0                |
| `Sequence`    | animated |   156 | chronology with focus            | yes   | 0                |
| `Curve`       | animated |   181 | trend                            | yes   | 0                |

The usage column is reproducible:

```bash
for tag in Callout Takeaways Steps Tabs Figure Compare Timeline Stats Details \
  LinkCard Flow Loop Layers Tree Matrix Orbit BeforeAfter Bars Sequence Curve; do
  n=$(grep -ro "<$tag[ >]" apps/web/articles | wc -l)
  echo "$tag $n"
done
# all 0
```

The two articles were written in `7221fdb`; the components arrived in
`a58c136`. The order explains the zero usage, but it does not make the set a
system. The one-off animations in use are:

- `ai-large-model-fundamentals-guide.mdx`: `ScalingLawChart` (line 104),
  `ArticleLoop` (175), `ArticleFlow` (234).
- `ai-product-manager-role-guide.mdx`: `ArticleFlow` (134, 199, 439),
  `ArticleLoop` (248).

So the content already needs figures. The new components are a second,
unconnected vocabulary for the same need.

### 1.2 What is good

- Every component renders its final state on the server; motion is a
  post-hydration enhancement.
- `prefers-reduced-motion` is handled; interactive figures remain usable.
- Colors come from `--ni-*` tokens; no black shadows or one-off palettes.
- `Bars` and `Curve` expose hidden data tables; `Matrix`, `Loop` and `Orbit`
  expose HTML legends; `Sequence` uses `aria-current` and arrow keys;
  `BeforeAfter` uses a real range input in wipe mode.
- Controls are 44×44px on mobile; the frame has no radius, shadow, or ambient
  animation.
- There are 7 static tests and 8 motion tests. This is better than most
  personal-site component libraries.

The problem is not that these are badly built. The problem is that they are
built around diagram types, and the site's content is not organized by diagram
type.

### 1.3 The docs' own justification

`docs/mdx-components.md` says the static set was chosen "against established
documentation systems ... and against the actual shape of this site's writing."
That is the right test. But the actual writing uses none of it. The document
then says docs-only components such as file trees, badges, and icon sets were
"deliberately left out." In practice, `Tabs` and `Steps` are docs-only
components that were kept; they are table stakes, not essay-specific.

`docs/mdx-animations.md` says the set "is a grammar of relationships, not
decoration." That is true of the individual components. But a grammar is only
useful if it is used to say something. Right now the site has a grammar and no
sentences.

## 2. What the best interactive articles actually do

### 2.1 The explanatory unit is a concrete example, not a diagram type

Jay Alammar's _The Illustrated Transformer_ does not begin with a generic
"matrix" or "tree." It begins with a sentence:

> "The animal didn't cross the street because it was too tired."
>
> "What does 'it' in this sentence refer to? Is it referring to the street or
> to the animal? ... When the model is processing the word 'it', self-attention
> allows it to associate 'it' with 'animal'."

The attention diagram is powerful because the example is concrete and
surprising. A generic `Matrix` component with abstract x/y labels cannot do
that job. The component is not the explanation; the example is.

Transformer Explainer makes the same move with interaction:

- It runs GPT-2 in the browser so readers can enter their own text.
- It collapses intermediate operations by default and lets readers expand the
  derivation.
- It exposes the temperature slider so readers can see the probability
  distribution sharpen or flatten.

The paper's design principles are explicit: "Reducing Complexity via
Multi-Level Abstractions" and "Enhancing Understanding and Engagement via
Interactivity." The tool does not show every detail at once; it lets readers
drill down from the model overview to the attention calculation.

Bartosz Ciechanowski's GPS article is the purest version of the same idea:

> "We'll start by creating a positioning system that can tell us where we are.
> Our initial approach will be quite simple, but we'll step-by-step improve
> upon it to build an understanding of the positioning method used by GPS."

Every section adds one variable to a live model: move the figurine, drag the
landscape, change the clock bias, change the satellite altitude. The reader
manipulates the thing being explained, not a decorative animation of it. The
article also offers a global pause for all demonstrations, because motion is a
reader preference, not a requirement.

Distill's _Communicating with Interactive Articles_ synthesizes the research:
animation is effective "specifically for communicating state transitions,
uncertainty, causality, and constructing narratives." It is not effective just
because it is animation. The paper also warns:

> "It is also important to remember that not everything needs to be
> interactive. Authors should consider the audience and context of their work
> when deciding if use of interactivity would be valuable. In the worst case,
> interactivity may be distracting to readers or the functionality may go
> unused, the author having wasted their time implementing it."

That is the test the current animated set has not passed. The figures animate,
but they do not yet carry a specific explanatory burden.

### 2.2 The reusable unit is a frame and controls, not a catalogue

Josh Comeau, whose blog is one of the best examples of interactive MDX, says:

> "I built my own reusable `<Demo>` component which provides the shell and a
> suite of controls, and I compose it for each individual widget."

He does not ship a fixed set of ten diagram types. He ships a shell (frame,
controls, layout) and builds each widget around the concept. His blog has
roughly 150 components, but they are composed per article; the reusable part is
the interaction grammar, not the diagram taxonomy.

Reveriel's interactive knowledge system does the same at the component level:

| Component          | Teaching job                         |
| ------------------ | ------------------------------------ |
| `ShaderPlayground` | edit code, see the rendered result   |
| `CodeCell`         | run JS/Python in the browser         |
| `QuizChain`        | answer a question, unlock the next   |
| `ProofStep`        | expand a proof at your own pace      |
| `Simulation`       | drag a slider, see the system change |
| `WasmDemo`         | run a heavy computation on demand    |

Each component solves a _teaching need_, not a _drawing need_. None of them is
"a tree" or "a matrix."

Lapis's blog uses a different escape hatch: `<Sketch>` renders a per-article
HTML demo in a sandboxed iframe (`sandbox="allow-scripts"`, no
`allow-same-origin`), auto-sizes via `postMessage`, and keeps the demo's code
in the article directory. This is how a personal site supports a bespoke
visualization without turning every visualization into a global component.

The lesson for this repo: keep a small frame/controls kit, build semantic
instruments for recurring questions, and provide one escape hatch for flagship
one-offs. Do not grow the catalogue just because a new diagram shape exists.

### 2.3 Anti-patterns worth naming

- **Callout fatigue.** New Relic's style guide: "Callout fatigue is what
  happens when there are too many callouts on a doc." Splunk: "Too many
  callouts can distract readers and make topics hard to scan." The same applies
  to `Stats`, `Takeaways`, and animated figures: if every section has one,
  none of them signals importance.
- **Component proliferation.** Greg Sargent: "Proliferation is when the system
  grows by addition rather than by abstraction." "Every component added to the
  library creates a permanent maintenance obligation." The admission question
  is not "can we build this?" but "does an existing component cover this case,
  could it be extended, and if not, what gap in the system's model does this
  reveal?"
- **Scroll-jacking and mobile hostility.** The Pudding: "Do not confuse this
  with scrolljacking." "The most important reason to preserve the scroll is if
  the transitions are truly meaningful, and not just something to make it pop."
  On mobile, remove hover-only interactions and keep pacing short.
- **Animation as decoration.** Distill's paper again: animation helps with
  state transitions, uncertainty, causality, and narrative. A bar that grows
  once on entry is usually decoration; a bar that lets you change the input and
  see the cost change is an explanation.

## 3. Audit: the ten static components

| Component   | What it really is    | Standard in docs systems        | Distinctive here | Verdict                                  |
| ----------- | -------------------- | ------------------------------- | ---------------- | ---------------------------------------- |
| `Callout`   | admonition           | Docusaurus, Starlight, Fumadocs | low              | Keep, cap 1–2 per article                |
| `Takeaways` | summary block        | rare                            | medium           | Keep; use at the top of long essays      |
| `Steps`     | procedure            | Starlight, Docusaurus, Fumadocs | low              | Keep for procedures only                 |
| `Tabs`      | equivalent options   | universal                       | low              | Keep narrow; prefer `Compare` for essays |
| `Figure`    | image + context      | universal                       | medium           | Keep; essential                          |
| `Compare`   | qualitative contrast | rare                            | medium           | Keep; better than a table for prose      |
| `Timeline`  | chronology           | rare                            | medium           | Keep; overlaps with `Sequence`           |
| `Stats`     | key numbers          | rare                            | medium           | Keep; require source and sample size     |
| `Details`   | disclosure           | universal                       | low              | Keep; accessible fallback for depth      |
| `LinkCard`  | follow-up reading    | Starlight                       | low–medium       | Keep; use sparingly                      |

**Verdict:** not filler, but mostly table stakes. The differentiated static
components are `Takeaways`, `Compare`, `Timeline`, `Stats`, and `Figure`.
`Tabs` and `Steps` are docs components that happen to be useful in essays;
they should not be used to hide information the reader must compare.

What is missing is more important than what is present:

- **`Term` / `Annotated`** — an inline glossary popover for "token", "context
  window", "RLHF", "embedding", "eval". The current `Details` is block-level and
  interrupts the sentence; `Callout` is too heavy for a term. This is the
  highest-value static addition for AI writing.
- **`Formula`** — KaTeX or a small annotated equation block. The site has no
  math support, and the scaling-law section already needs `N`, `D`, `C` and a
  power law. A formula with annotated terms is more useful than another card.
- **`CodeDiff`** — a before/after code block with line highlights. Prompt and
  pipeline changes are central to AI engineering; `Tabs` shows alternatives but
  not the edit.
- **`AnnotatedFigure`** — numbered hotspots on a screenshot or diagram. The
  current `Figure` only zooms; it cannot point at parts of the image.

These are content-driven gaps, not a desire to reach a round number.

## 4. Audit: the ten animated components

| Component     | Explanatory job                            | Distinct from                              | Overlap / weakness                             | Verdict                                             |
| ------------- | ------------------------------------------ | ------------------------------------------ | ---------------------------------------------- | --------------------------------------------------- |
| `Flow`        | linear process, request path, causal chain | `Steps` (procedure), `Sequence` (time)     | none significant                               | **Keep**; strongest                                 |
| `Loop`        | feedback cycle, flywheel                   | `Orbit` (composition)                      | none significant                               | **Keep**; opt-in loop is right                      |
| `Layers`      | stack, abstraction levels                  | `Tree` (branching), `Flow` (sequence)      | could be a styled list                         | **Keep**                                            |
| `Tree`        | branching decisions                        | `Flow` (linear), `Matrix` (position)       | static nested list could do it                 | **Keep**, but add path choice                       |
| `Matrix`      | 2×2 positioning                            | `Bars` (magnitude), `Curve` (trend)        | often a table in disguise                      | **Keep**, add real units                            |
| `Orbit`       | center + parts                             | `Loop` (feedback), `Layers` (stack)        | weakest; composition is usually a list         | **Cut / merge into `Layers`**                       |
| `BeforeAfter` | change over time                           | `Compare` (side-by-side), `Tabs` (options) | switch mode is just tabs; wipe is image-only   | **Keep wipe; drop switch**                          |
| `Bars`        | magnitude comparison                       | `Stats` (key numbers), `Curve` (trend)     | animation adds little to a static bar          | **Keep as chart**, drop replay                      |
| `Sequence`    | chronology with focus                      | `Timeline` (static), `Steps` (procedure)   | overlaps `Timeline`                            | **Merge into `Timeline`** or keep for roadmaps only |
| `Curve`       | trend, diminishing returns                 | `Bars` (magnitude)                         | animation adds little; annotation matters more | **Keep as chart**, drop replay                      |

**The four that clearly pass the "state transition" test:** `Flow` (a path is
traversed), `Loop` (a signal returns to the start), `Layers` (a signal travels
through a stack), `Tree` (a branch is chosen). `Matrix` is borderline: its
motion is mostly a fade into position, which is weaker than the other four.

**The three that are really static charts or comparisons:** `Bars`, `Curve`,
and `BeforeAfter` switch mode. They are useful, but they do not need a replay
button. A well-designed static SVG with annotations is often better, and it
prints, exports, and reads without JavaScript.

**The three that should be merged or cut:** `Orbit` (composition is better
shown as a labeled layer list or a hub-and-spoke diagram only when the spokes
have direction), `Sequence` (merge into `Timeline` unless a roadmap needs the
focus panel), and `BeforeAfter`'s switch mode (it duplicates `Tabs`/`Compare`
without adding a new explanatory capability). The wipe mode is legitimate for
image comparisons; keep that variant.

**What is missing:** the site's actual subject matter. None of the ten encodes
a token, a context window, an attention weight, a probability distribution, a
failure taxonomy, a tool call, or a cost. That is the gap the next section
addresses.

## 5. Better ideas, ranked

The following ideas are chosen because they answer questions the two published
articles already ask. Each one is more specific than a generic diagram type, and
each one can be built with the existing stack (React, CSS, SVG, no new runtime
dependency).

### Tier A — build next (five instruments)

#### 5.1 `TokenBudget` — the context window is a budget, not a bucket

**Question:** What actually fits in the context window, and what gets evicted
when it doesn't?

**Interaction:** a stacked bar with system prompt, tool schemas, retrieved
chunks, conversation history, and output reserve. Sliders add turns and
retrieved chunks; a hard limit marks the window. When the total exceeds the
limit, the component shows the eviction policy (oldest turns first, then
lowest-ranked chunks) and a "context rot" warning.

**Why it beats `Bars`:** `Bars` shows magnitude. This shows a constraint, a
trade-off, and a decision. It makes the abstract "context window" concrete.

**Reference:** Anthropic's context-window docs define the window as everything
the model can reference, including system prompt, messages, tool results,
images, documents, tool definitions, and output; they also document "context
rot" as token count grows.

**Effort:** S. Pure HTML/CSS + range inputs.

**Where:** LLM guide §5.3–5.4; AI PM guide §6.5.

#### 5.2 `Sampling` — what temperature actually does

**Question:** How do temperature, top-k, and top-p change the next-token
distribution?

**Interaction:** six to eight candidate tokens with probabilities; a
temperature slider (0–2); top-k/top-p controls; a "sample" button. The
distribution sharpens or flattens; the surviving candidates highlight.

**Why it beats `Bars`:** it is a distribution, not a magnitude comparison, and
the parameter's effect is the point. This is the canonical Transformer Explainer
interaction.

**Reference:** Transformer Explainer's temperature slider; its paper shows the
distribution before and after.

**Effort:** S. Static illustrative probabilities + CSS/SVG.

**Where:** LLM guide §5.2 and §7.2; AI PM guide §6.4.

#### 5.3 `EvalScorecard` — the average hides the failures

**Question:** Is the average score hiding the failure modes that matter?

**Interaction:** a small failure-category × severity grid with counts; toggle
"average score" vs "failure distribution"; click a cell to see a sample failing
case; a ship/no-ship threshold.

**Why it beats `Stats`:** `Stats` shows one number; this shows the shape of
failure, sample sizes, and severity. The AI PM guide's rule is
**离线看分布，线上看行为**; this component should embody it.

**Reference:** IBM CLEAR's error-analysis dashboard: aggregate visualizations,
dynamic filters, drill-down into failure cases.

**Effort:** M. CSS grid + filter state.

**Where:** AI PM guide §3.5 and §7.2; LLM guide §8.2.

#### 5.4 `AgentTrace` — what the agent actually did

**Question:** What did the agent do, in what order, and where did it go wrong?

**Interaction:** a vertical trace: plan → tool call → observation → retry →
answer. Toggle "tool fails" to create a retry branch; toggle "human takeover"
to show the escalation path. Each step shows duration and tokens.

**Why it beats `Flow`/`Sequence`:** `Flow` is linear and `Sequence` is
chronological; neither shows branching, retries, or state. The trace is the
core debugging artifact for agents.

**Reference:** Langfuse's trace UI captures "the exact prompt sent, the model's
response, token usage, latency, and any tools or retrieval steps"; IBM CLEAR
has an agentic dashboard with path and temporal analysis.

**Effort:** M. Nested list/tree + CSS; no chart library.

**Where:** AI PM guide §3.4 and §6.3; LLM guide §4.4.

#### 5.5 `CostLatency` — where the money and milliseconds go

**Question:** Which part of the request dominates cost and latency, and what
changes when the model or context changes?

**Interaction:** a stacked horizontal bar: network, retrieval, prefill, decode,
guard. Toggle model size, context length, and output length; show $/request and
P95. A waterfall view shows the sequence.

**Why it beats `Bars`:** `Bars` compares totals; this shows composition and
trade-offs. It makes the unit-economics section concrete.

**Reference:** prefill/decode latency explainers (TTFT is dominated by prefill;
decode dominates long outputs); Artificial Analysis reports cost per task, not
just cost per token.

**Effort:** S–M. CSS stacked bars.

**Where:** AI PM guide §3.7 and §6.5; LLM guide §5.2.

### Tier B — replace weak generic components

#### 5.6 `PromptDiff` — what changed, exactly

**Question:** What changed between these two prompts, and what did it cost?

**Interaction:** side-by-side or unified diff; token/word/line toggle;
added/removed highlights; token delta and cost delta.

**Why it beats `Compare`:** `Compare` shows two blocks; it does not show the
edit. Prompt engineering is editing, so the component should make the edit
legible.

**Reference:** prompt-diff tools expose line/word/character/token granularity
and token deltas.

**Effort:** S. Precomputed diff or a small diff function.

**Where:** AI PM guide §3.3 and §7.3.

#### 5.7 `ClaimAudit` — hallucination is claim-level

**Question:** Which claims in this answer are supported, and by what?

**Interaction:** an answer with claim spans; click a claim to see the evidence
span and status: supported / unsupported / contradicted; filter by status.

**Why it beats `Callout`:** a callout can warn about hallucination; this lets
the reader inspect it. It turns a vague risk into a concrete audit.

**Reference:** Vectara's hallucination leaderboard evaluates grounded
summarization and hallucination rates. A claim-level audit is the explanatory
counterpart: it shows _where_ the answer stops being supported, not just that
the whole answer scored badly.

**Effort:** M. HTML/CSS; no NLP required if the data is authored.

**Where:** LLM guide §7.3–7.4.

#### 5.8 `ModelFrontier` — quality vs cost, with a routing decision

**Question:** Which model should handle this request, given my quality bar and
budget?

**Interaction:** a scatter of models (quality vs cost); a quality-threshold
slider; a "route easy queries to the cheap model" toggle; blended cost and
quality; a Pareto line.

**Why it beats `Matrix`:** `Matrix` is a 2×2 without units. This has real axes
and a decision.

**Reference:** Artificial Analysis plots intelligence vs cost per task with a
"most attractive quadrant" and Pareto line; RouteLLM routes between strong and
weak models to reduce cost while maintaining quality.

**Effort:** S–M. SVG scatter + range input.

**Where:** AI PM guide §5.4 and §6.5.

#### 5.9 `RAGInspector` — retrieval quality changes the answer

**Question:** How does the quality of retrieved context change the answer?

**Interaction:** query → chunks with scores → selected context → answer.
Toggle good / bad / no retrieval; show which chunks are used, which claims are
unsupported, and how the answer changes.

**Why it beats `Flow`:** `Flow` shows the stages; this links retrieval quality
to output quality. The site already has one-off RAG animations; this
generalizes them.

**Reference:** Langfuse and LlamaIndex traces show retrieval steps alongside
generation; the site's existing `RagPipelineAnimation` is the one-off version.

**Effort:** M. HTML/CSS.

**Where:** AI PM guide §6.3; LLM guide §8.2.

### Tier C — learning and authoring patterns

#### 5.10 `Predict` — ask before you reveal

**Question:** What do you think happens next?

**Interaction:** the reader draws a line or drags points; then the actual series
is revealed and compared. Keyboard alternative: arrow keys move the point.

**Why it beats `Curve`:** `Curve` is passive. `Predict` uses self-explanation:
committing to a guess before seeing the data improves recall. This is the NYT
"You Draw It" pattern, and Distill's paper cites it as an effective
self-reflection technique.

**Effort:** M. Pointer events + SVG; must have a keyboard path.

**Where:** LLM guide §2.2 (scaling law); AI PM guide §6.5 (unit economics).

#### 5.11 `Check` — low-stakes retrieval practice

**Question:** Can you explain this back?

**Interaction:** multiple choice or short answer; feedback with an explanation;
no score storage.

**Why it beats `Details`:** `Details` reveals; `Check` asks the reader to
retrieve. The testing effect is one of the most robust findings in learning
science, and Distill's paper recommends low-stakes quizzes with feedback.

**Reference:** Reveriel's `QuizChain`; Distill's "Prompting Self-Reflection."

**Effort:** S. HTML/CSS.

**Where:** LLM guide §9 (interview questions); AI PM guide §8.4 (self-check).

#### 5.12 `Explore` + `Sketch` — a kit and an escape hatch

**`Explore`** is an internal kit, not another public MDX tag: a frame + a
control panel (range, toggle, select, step, play) + a render-prop for the
figure. It lets the site build `TokenBudget`, `Sampling`, `CostLatency`, and
future instruments without duplicating the same shell ten times. This is Josh
Comeau's `<Demo>` pattern and Reveriel's `Simulation` pattern.

**`Sketch`** is the author-facing escape hatch for a flagship one-off: a
sandboxed iframe with `srcdoc`, auto-height via `postMessage`, and
`sandbox="allow-scripts"` without `allow-same-origin`. It keeps a bespoke
visualization out of the global component API and out of the main bundle. This
is Lapis's pattern.

**Why both:** a fixed catalogue cannot cover every concept, and a completely
bespoke figure per article is too expensive. The kit handles the recurring
interaction grammar; the escape hatch handles the exceptions.

### Optional ideas, not in the first batch

- **`AttentionMap`** — the canonical "it → animal" sentence, with hover/click
  attention weights. It would be excellent in LLM guide §3.1, but the weights
  must be labeled illustrative unless they come from a real model run.
- **`EmbeddingMap`** — a 2D projection with semantic neighbors. Useful for
  embeddings, but easy to mislead with hand-authored data.
- **`CodeStepper`** — code with highlighted lines and variable state. Useful
  for the RAG/agent sections, but higher effort.
- **`ScrollScene`** — a sticky figure with prose steps. Powerful for a flagship
  article, but mobile-sensitive and easy to overuse. The Pudding's rule applies:
  only preserve the scroll if the transitions are truly meaningful.

## 6. Architecture: from a catalogue to a kit

The current `AnimatedFigure` + `useSceneMotion` + `PlaybackControls` +
`geometry` + `tones` is already a good kit. The mistake is that ten components
stop at the kit and hard-code a diagram type. The refactor is conceptual, not a
mandatory file move:

```text
Layer 1  static content primitives   Callout, Takeaways, Steps, Compare,
                                     Timeline, Stats, Figure, Details,
                                     LinkCard, Term, Formula, CodeDiff

Layer 2  figure frame + motion kit   AnimatedFigure, useSceneMotion,
                                     PlaybackControls, Reveal, Draw, Pulse,
                                     Count, Spotlight

Layer 3  relationship figures        Flow, Loop, Layers, Tree, Matrix,
                                     Bars, Curve

Layer 4  domain instruments          TokenBudget, Sampling, EvalScorecard,
                                     AgentTrace, CostLatency, PromptDiff,
                                     ClaimAudit, ModelFrontier, RAGInspector

Layer 5  learning patterns           Predict, Check

Layer 6  escape hatch                Sketch (sandboxed per-article demo)
```

Rules:

- Layer 3 components use Layer 2; they do not each reimplement the frame,
  replay, motion state, and tones.
- Layer 4 components encode a question and a data shape, not a drawing type.
- Layer 5 components change the reader's role from passive to active.
- Layer 6 is rare, article-specific, and isolated.
- No layer introduces a new color, radius, or shadow. Everything uses
  `--ni-*` tokens.

## 7. Adoption plan

### Phase 0 — make usage visible

Add a small script (`scripts/audit-mdx-components.mjs`) that counts component
tags in `apps/web/articles/**/*.mdx` and prints a table. Run it in CI as a
warning, not a hard failure, until the migration is done. A component with zero
uses is a hypothesis; the table makes that visible.

### Phase 1 — migrate the two articles (the real test)

Do this before building anything new. Replace the one-off animations with the
generic figures, then add the first domain instruments where the prose already
asks for them.

| Article     | Section                  | Change                                                     |
| ----------- | ------------------------ | ---------------------------------------------------------- |
| LLM guide   | §2.2 Scaling Law         | `ScalingLawChart` → `Curve`; add a `Predict` variant later |
| LLM guide   | §3.1 Attention           | add `AttentionMap` (illustrative)                          |
| LLM guide   | §3.5 Flywheel            | `ArticleLoop` → `Loop`                                     |
| LLM guide   | §4.4 Training pipeline   | `ArticleFlow` → `Flow`                                     |
| LLM guide   | §5.2 Inference           | add `Sampling`                                             |
| LLM guide   | §5.4 Context window      | add `TokenBudget`                                          |
| LLM guide   | §7.3 Hallucination types | add `ClaimAudit`                                           |
| AI PM guide | §3.1 / §3.4 / §6.3       | `ArticleFlow` → `Flow`                                     |
| AI PM guide | §3.5 Eval                | add `EvalScorecard`                                        |
| AI PM guide | §3.6 Flywheel            | `ArticleLoop` → `Loop`                                     |
| AI PM guide | §3.7 Unit economics      | add `CostLatency`                                          |
| AI PM guide | §5.4 Model landscape     | add `ModelFrontier`                                        |
| AI PM guide | §6.3 Task chain          | add `AgentTrace` or `RAGInspector`                         |
| AI PM guide | §7.3 Teardown template   | add `PromptDiff`                                           |

This is the point where the components stop being a demo and become part of the
writing. If a component cannot earn a place in this table, it should not exist.

### Phase 2 — build the Explore kit and the five Tier A instruments

Order by dependency and reuse:

1. `Explore` kit (internal) — needed by 5.1, 5.2, 5.5.
2. `TokenBudget` — highest explanatory value; directly maps to the context
   section.
3. `Sampling` — second-highest; canonical AI explainer interaction.
4. `EvalScorecard` — maps to the AI PM guide's core argument.
5. `AgentTrace` — maps to the agent/RAG sections.
6. `CostLatency` — maps to unit economics.

### Phase 3 — prune

After the migration, apply the admission policy:

- `Orbit`: cut or merge into `Layers`. Composition is a list unless the spokes
  have direction.
- `BeforeAfter`: keep the wipe variant for images; remove the switch variant
  (it duplicates `Tabs`/`Compare`).
- `Sequence`: merge into `Timeline` unless a roadmap needs the focus panel; if
  kept, use it only where the stage-by-stage note is the point.
- `Bars` / `Curve`: keep as chart primitives, but remove the replay control
  from static charts; a chart that does not change with input does not need
  motion.
- `Tabs`: keep narrow; do not use it to hide information the reader must
  compare.
- `Callout`: cap at 1–2 per article; if everything is important, nothing is.

### Phase 4 — measure

- Authoring time per figure (before/after the kit).
- Interaction rate, if analytics are available; otherwise, qualitative
  feedback from readers.
- No-JS / reduced-motion / mobile fallback checks.
- A quarterly usage audit; delete any component unused after three articles.

### Admission policy (put this in `docs/mdx-components.md`)

1. Name the article section and the question the component answers.
2. Show why a table, list, or static SVG cannot answer it.
3. Define the interaction and the no-JS / reduced-motion fallback.
4. Declare data provenance: real, illustrative, or user-provided.
5. Add keyboard and screen-reader paths; charts need an equivalent table.
6. Use it in at least one article before adding another component.
7. Delete it if it is unused after three articles.

## 8. What I would not build

- More generic diagram types (Venn, Sankey, Gantt, funnel, radar, heatmap) just
  to reach a number. Each one is a maintenance obligation.
- Decorative components: emoji backgrounds, art text, blur reveals, hover
  effects that do not explain anything. Some Chinese personal blogs ship very
  large decorative component sets (see MmzMing in §9); this site's restraint is
  an advantage.
- A 3D LLM visualization or live model inference. Transformer Explainer and
  LLM Visualization are excellent, but they are full applications, not MDX
  components. The essays do not need that cost.
- Scroll-jacking, autoplay loops, or ambient motion. One-shot, settle, and stop
  is the right default.
- Fake data without a label. If the numbers are illustrative, say so in the
  caption and the accessible description.

## 9. Sources

### Interactive articles and explainers

- Distill, _Communicating with Interactive Articles_ (2020):
  https://distill.pub/2020/communicating-with-interactive-articles — five
  affordances; "not everything needs to be interactive"; animation is effective
  for state transitions, uncertainty, causality, narrative.
- Distill, _Attention and Augmented Recurrent Neural Networks_ (2016):
  https://distill.pub/2016/augmented-rnns — attention diagrams tied to actual
  sequences.
- Distill, _Why Momentum Really Works_ (2017): https://distill.pub/2017/momentum
  — sliders and linked representations; the widget is the argument.
- Bartosz Ciechanowski, _GPS_: https://ciechanow.ski/gps/ — progressive model
  building, direct manipulation, global pause.
- Georgia Tech POLOCLUB, _Transformer Explainer_:
  https://poloclub.github.io/transformer-explainer — live GPT-2, temperature
  slider, multi-level abstraction.
- Transformer Explainer paper: https://arxiv.org/html/2408.04619v1 — design
  principles and implementation.
- Jay Alammar, _The Illustrated Transformer_:
  https://jalammar.github.io/illustrated-transformer/ — the "it → animal"
  example; static diagrams can be excellent.
- Brendan Bycroft, _LLM Visualization_: https://bbycroft.net/llm — 3D
  walkthrough; an application, not a component.
- Explorable Explanations: https://explorabl.es/ — play as a learning mode.
- The Parametric Press, _Unraveling the JPEG_:
  https://parametric.press/issue-01/unraveling-the-jpeg/ — direct manipulation
  of the actual bytes.
- Setosa, _Markov Chains_: https://setosa.io/ev/markov-chains/ — editable
  transition matrix, live simulation.
- Seeing Theory: https://seeing-theory.brown.edu/ — interactive probability
  and statistics.

### Scrollytelling and motion

- The Pudding, _Responsive scrollytelling best practices_:
  https://pudding.cool/process/responsive-scrollytelling — mobile first; only
  preserve scroll if transitions are meaningful; remove hover on mobile.
- The Pudding, _How to implement scrollytelling with six different libraries_:
  https://pudding.cool/process/how-to-implement-scrollytelling — scroll-to-
  trigger, sticky graphic; do not scrolljack.
- MDN, _CSS scroll-driven animations_:
  https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations
  — `animation-timeline`, `scroll()`, `view()`; Baseline 2026.
- Motion Canvas: https://motioncanvas.io/ — programmatic video; a different
  medium from interactive MDX.

### Component systems and authoring

- Docusaurus admonitions:
  https://docusaurus.io/docs/markdown-features/admonitions — note/tip/info/
  warning/danger, titles, nesting.
- Astro Starlight components:
  https://starlight.astro.build/components/using-components/ — asides, steps,
  tabs, cards, link cards, badges, file tree.
- Fumadocs UI components: https://fumadocs.dev/docs/ui/components — accordion,
  banner, code block, files, graph view, steps, tabs, type table.
- Josh Comeau, _How I Built My Blog_:
  https://joshwcomeau.com/blog/how-i-built-my-blog-v2/ — reusable `<Demo>` shell
  plus per-widget composition.
- Reveriel, _一个交互式知识系统的设计_:
  https://reveriel.com/posts/hello-interactive-world — ShaderPlayground,
  CodeCell, QuizChain, ProofStep, Simulation.
- Lapis, _在文章里嵌入交互演示：Sketch 组件使用说明_:
  https://lapis.cafe/posts/technicaltutorials/sketch-demo — sandboxed iframe,
  `?raw` import, auto-height.
- MmzMing, _本站 MDX 组件介绍与使用方法_:
  https://tblog.mmzhiku.xyz/posts/others-blog-mdx-components — an example of a
  very large component set, including decorative components; useful as a
  contrast, not a model.

### Anti-patterns and governance

- New Relic style guide, _Callouts_:
  https://docs.newrelic.com/docs/style-guide/structure/callouts — callout
  fatigue.
- Splunk style guide, _Admonitions and text callouts_:
  https://help.splunk.com/en/splunk-style-guide/admonitions-and-text-callouts —
  too many callouts make topics hard to scan.
- Greg Sargent, _What happens when your design system has too many components_:
  https://gregsargent.com/articles/too-many-components — proliferation,
  maintenance cost, admission questions.

### AI-specific instruments

- Anthropic, _Context windows_:
  https://platform.claude.com/docs/en/build-with-claude/context-windows —
  everything counts; context rot; 1M-token windows and 128k output.
- IBM CLEAR: https://github.com/IBM/CLEAR — error taxonomy, aggregate
  visualizations, drill-down, agentic trace dashboard.
- Langfuse tracing: https://langfuse.com/docs/tracing — nested observations,
  prompts, responses, tokens, latency, tools, retrieval.
- RouteLLM: https://lmsys.org/blog/2024-07-01-routellm/ — quality vs cost
  routing; Pareto trade-off.
- Artificial Analysis: https://artificialanalysis.ai/ — intelligence vs cost
  per task; Pareto line; model recommender.
- Vectara hallucination leaderboard:
  https://github.com/vectara/hallucination-leaderboard — grounded
  summarization; claim-level hallucination evaluation.
- NYT, _You Draw It_:
  https://www.nytimes.com/interactive/2015/05/28/upshot/you-draw-it-how-family-income-affects-childrens-college-chances.html
  — predict before reveal.
- Anthropic, _Building effective agents_:
  https://www.anthropic.com/engineering/building-effective-agents — prompt
  chaining, routing, parallelization, orchestrator-workers,
  evaluator-optimizer, autonomous agent.
- Prompt diff tools: https://astound.tools/tools/prompt-diff — token/word/
  line/character granularity and token deltas.
