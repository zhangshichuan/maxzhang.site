# MDX Content Components

Article components are injected into every compiled MDX module by
`apps/web/src/features/posts/components/post-mdx.tsx`. Authors use them as JSX
tags without imports:

```mdx
<Callout type="warning" title="A demo is not validation">
  The failure rate on the real distribution is the basis for deciding whether to ship.
</Callout>
```

The visual rules come from `DESIGN.md`: hairline borders, square corners, mono
labels, and the mint/amber/red role system. Components never introduce a new
color, radius, or shadow.

## Preview

A live gallery renders every component in both themes and both locales:

- Chinese: `/zh/mdx-demo`
- English: `/mdx-demo`

The gallery is marked `noindex` and is not linked from the site navigation. Use
`?theme=light` or `?theme=dark` to pin a theme while reviewing it.

The animated figures have their own gallery at `/zh/mdx-animations` and
`/mdx-animations`. See `docs/mdx-animations.md` for their API and motion rules.

The interactive instruments have their own gallery at `/zh/mdx-instruments` and
`/mdx-instruments`. See `docs/mdx-instruments.md` for their API and data rules.

## Why these components

The set was chosen against established documentation systems (Docusaurus
admonitions/tabs/details, Starlight asides/steps/tabs/cards/file tree/badges)
and against the actual shape of this site's writing: long technical and
product essays in Chinese and English, heavy on tables, lists, caveats,
procedures, and numeric examples.

| Need                                         | Component   | Why not Markdown alone                                                                    |
| -------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------- |
| Mark a caveat without breaking the argument  | `Callout`   | Blockquotes cannot express note/tip/warning/danger or a type label                        |
| State the conclusions up front or at the end | `Takeaways` | A normal list has no visual boundary or summary semantics                                 |
| Walk through a procedure                     | `Steps`     | Ordered lists work, but a rail and numbered markers make the sequence scannable           |
| Show equivalent options one at a time        | `Tabs`      | Tabs keep equivalent code variants compact; use `Compare` when both sides must be visible |
| Show alternatives side by side               | `Compare`   | Tables flatten prose, code, and nested lists                                              |
| Show a chronology                            | `Timeline`  | Tables hide the sense of progression                                                      |
| Highlight a few numbers                      | `Stats`     | A table is too heavy for two or three values                                              |
| Present an image with context                | `Figure`    | Markdown images have no caption, credit, or full-size view                                |
| Offer optional depth                         | `Details`   | Hidden content needs an accessible disclosure control                                     |
| Recommend substantial follow-up reading      | `LinkCard`  | Inline links disappear inside a paragraph                                                 |
| Explain a term without breaking the sentence | `Term`      | A parenthetical or footnote interrupts the sentence                                       |

Docs-only components such as file trees, badges, and icon sets were deliberately
left out. If an article needs a causal process diagram, use `Flow` / `Layers` /
`Loop` or a Mermaid block. For an AI-specific question, use an instrument from
`docs/mdx-instruments.md` rather than adding another diagram type.

## Authoring rules

- Prefer the smallest component that solves a readability problem. A page where
  every other block is a callout has no hierarchy left.
- Components render inside `.ni-prose`, so normal Markdown works inside them:
  links, emphasis, lists, code, tables, and nested components.
- Do not wrap a component in a paragraph. Leave a blank line around block
  components, as with a normal Markdown block.
- **Leave a blank line before and after a Markdown list inside JSX.** Prettier
  collapses a list that directly touches an opening tag into one paragraph.
  The build rejects that collapsed shape with a fix hint, but the blank lines
  are what keep the list valid in the first place.

  ```mdx
  <Takeaways>

  - first point
  - second point

  </Takeaways>
  ```

- Custom titles should be written in the article's language. Built-in labels
  (callout type, default takeaways title, figure controls, external-link hint)
  come from the `Mdx` namespace in `apps/web/messages/{en,zh}.json`.
- Avoid nesting interactive components: no `Tabs` inside `Details`, no `Figure`
  inside a `Callout`. Static content inside a callout or details body is fine.
- Use Markdown tables for row-level comparison of four or more items. Use
  `Compare` when the contrast is qualitative and each side needs prose.

## Reading affordances

Two small renderer-level affordances are applied to every article without
author markup:

- **H2 section links.** `scripts/remark-toc-links.mjs` assigns stable ids to
  every H2 at build time. `HeadingAnchor` adds a hover/focus `#` link to that
  id, so a section can be linked from the address bar or copied without JS.
- **Code copy.** Fenced code blocks keep `rehype-pretty-code` highlighting and
  gain a copy button (`CodeBlock`). Mermaid blocks still render through
  `Mermaid`; the copy button is not shown for diagrams. File names and line
  emphasis stay in the fence meta, for example `title="src/app.ts"` and
  `{2,5-6}` after the language.

Both are registered in the module-level `mdxComponents` map in
`apps/web/src/features/posts/components/mdx-components.tsx`. Keep that map
outside the component body: a new object on every render remounts the MDX
subtree and resets copy buttons, tabs, and instruments.

## 1. Callout

A short note that supplements the main argument: a caveat, a product judgment,
or a failure mode.

```mdx
<Callout type="warning" title="Don't mistake a demo for validation">
  The goal of feasibility validation is not to prove that the model can do something, but to prove that it consistently
  performs at an acceptable level on the real distribution.
</Callout>
```

| Prop       | Type                                     | Default  | Notes                                    |
| ---------- | ---------------------------------------- | -------- | ---------------------------------------- |
| `type`     | `note` \| `tip` \| `warning` \| `danger` | `note`   | Unknown values fall back to `note`       |
| `title`    | `ReactNode`                              | none     | Optional; the type label is always shown |
| `children` | `ReactNode`                              | required | Markdown content                         |

Use `warning` for a real risk and `danger` for something that can cause harm or
data loss. Red is not decoration.

## 2. Takeaways

The few conclusions a reader should keep. Put it after the introduction or at
the end, not both.

```mdx
<Takeaways>

- Large models derive their capability from scale, but product value comes from the use case.
- Hallucination is a byproduct of the generative mechanism; it can be managed, not eliminated.
- Training sets the ceiling, inference shapes the experience, and evaluation determines whether you can ship.

</Takeaways>
```

| Prop       | Type        | Default                   | Notes                                 |
| ---------- | ----------- | ------------------------- | ------------------------------------- |
| `title`    | `ReactNode` | localized `Key takeaways` | Optional                              |
| `children` | `ReactNode` | required                  | Usually one unordered or ordered list |

List items are numbered by CSS. Nested lists keep normal markers.

## 3. Steps

A procedure the reader should follow in order. Wrap one ordered list; keep one
action per item.

```mdx
<Steps>

1. **Define the baseline first**: How do users complete this task without AI?
2. **Collect real samples**: Draw 30–100 inputs covering common, edge, and anomalous cases.
3. **Define success criteria**: Task completion rate, factual accuracy, and format compliance.
4. **Estimate cost and latency**: Tokens per request, peak concurrency, and P95 latency.

</Steps>
```

No props. For a chronology rather than a procedure, use `Timeline`.

## 4. Tabs

Equivalent options where the reader only needs one at a time.

````mdx
<Tabs defaultTab="pnpm">
  <Tab label="pnpm">

```bash
pnpm add lucide-react
```

  </Tab>
  <Tab label="npm">

```bash
npm install lucide-react
```

  </Tab>
</Tabs>
````

| `Tabs` prop  | Type           | Default                  | Notes                            |
| ------------ | -------------- | ------------------------ | -------------------------------- |
| `defaultTab` | `string`       | first tab                | Matches a `Tab` label            |
| `label`      | `string`       | localized `Content tabs` | Accessible name for the tab list |
| `children`   | `Tab` elements | required                 | No other direct children         |

`Tab` requires `label: string`. Tabs support arrow keys, Home, and End. Do not
hide information readers must compare; use `Compare` instead.

## 5. Figure

An image with a caption, credit, and full-size dialog.

```mdx
<Figure
  src="/photos/eval-dashboard.png"
  alt="Evaluation dashboard showing task success rates and failure categories"
  caption="Offline evaluation grouped by failure type, so you do not rely on a single overall score."
  credit="Source: internal evaluation set, 2026"
  width={1600}
  height={900}
/>
```

| Prop              | Type        | Default  | Notes                                          |
| ----------------- | ----------- | -------- | ---------------------------------------------- |
| `src`             | `string`    | required | Public path or absolute URL                    |
| `alt`             | `string`    | required | Describe the information, not "image"          |
| `caption`         | `ReactNode` | none     | Can also be passed as children                 |
| `credit`          | `ReactNode` | none     | Source or license line                         |
| `width`, `height` | `number`    | none     | Recommended to prevent layout shift            |
| `priority`        | `boolean`   | `false`  | Set for the first image above the fold         |
| `zoomable`        | `boolean`   | `true`   | Disable for decorative or already-large images |

Clicking the image opens a native `<dialog>`; Escape closes it. Keep `alt`
meaningful in both languages.

## 6. Compare

Two or three alternatives where the contrast itself is the point.

```mdx
<Compare label="Traditional AI vs. large language models" caption="This compares default ways of working, not absolute boundaries.">
  <CompareItem label="Traditional AI" title="Single-task">

    - Task-specific, with stable inputs and outputs.
    - Changing use cases usually requires retraining.

  </CompareItem>
  <CompareItem label="Large language model" title="General-purpose" tone="mint">

    - Switch tasks with natural-language instructions.
    - Output is probabilistic and needs evaluation and fallbacks.

  </CompareItem>
</Compare>
```

| `CompareItem` prop | Type                           | Default   | Notes                         |
| ------------------ | ------------------------------ | --------- | ----------------------------- |
| `title`            | `ReactNode`                    | none      | Main heading                  |
| `label`            | `ReactNode`                    | none      | Mono kicker above the title   |
| `tone`             | `neutral` \| `mint` \| `amber` | `neutral` | Colors the top rule and label |
| `children`         | `ReactNode`                    | required  | Prose, lists, code            |

`Compare` accepts `children`, optional `caption`, and an optional accessible
`label`. On narrow screens the columns stack.

## 7. Timeline

A dated sequence where order carries meaning.

```mdx
<Timeline caption="The timeline keeps only events that explain current capabilities.">
  <TimelineItem date="2017" title="Transformer">
    Self-attention made large-scale parallel training possible.
  </TimelineItem>
  <TimelineItem date="2022" title="ChatGPT">
    The chat interface turned model capabilities into a product ordinary people can use directly.
  </TimelineItem>
</Timeline>
```

| `TimelineItem` prop | Type        | Default  | Notes                 |
| ------------------- | ----------- | -------- | --------------------- |
| `date`              | `ReactNode` | required | Year, date, or period |
| `title`             | `ReactNode` | none     | Short event name      |
| `children`          | `ReactNode` | none     | Detail                |

## 8. Stats

A small set of numbers that support the argument.

```mdx
<Stats caption="Estimated from public pricing and intended only to illustrate the cost structure.">
  <Stat value="0.004" unit="USD" label="Cost per request" note="2,000 input + 500 output tokens" />
  <Stat value="92" unit="%" label="Task success rate" note="Internal evaluation set, n=120" tone="neutral" />
  <Stat value="1.8" unit="s" label="P95 latency" note="Peak periods" tone="amber" />
</Stats>
```

| `Stat` prop | Type                           | Default  | Notes                           |
| ----------- | ------------------------------ | -------- | ------------------------------- |
| `value`     | `ReactNode`                    | required | Keep it short; tabular numerals |
| `label`     | `ReactNode`                    | required | What the number measures        |
| `unit`      | `ReactNode`                    | none     | Rendered beside the value       |
| `note`      | `ReactNode`                    | none     | Scope, sample, or source        |
| `tone`      | `mint` \| `amber` \| `neutral` | `mint`   | `amber` for cost or attention   |

Use two to six stats. For more, use a table with a source column.

## 9. Details

Optional depth that would interrupt the main argument if expanded.

```mdx
<Details title="How do I estimate the cost of a request?">
  Cost per request = input tokens × input unit price + output tokens × output unit price. When pricing is per million
  tokens, divide the token count by 1,000,000 first.
</Details>
```

| Prop          | Type        | Default  | Notes                 |
| ------------- | ----------- | -------- | --------------------- |
| `title`       | `ReactNode` | required | Visible summary       |
| `defaultOpen` | `boolean`   | `false`  | Expand on first paint |
| `children`    | `ReactNode` | required | Markdown content      |

Never hide the only explanation of a core claim here. Details is for exact
calculations, edge cases, and FAQ-style follow-ups.

## 10. LinkCard

A substantial reading recommendation or reference.

```mdx
<LinkCard
  href="/zh/posts/ai-product-manager-role-guide"
  meta="Related"
  title="AI Product Manager Role Guide: Responsibilities, Workflows, and Competency Model"
  description="From the origins of the role to a competency model, with actionable breakdowns and a path to get started."
/>
```

| Prop          | Type        | Default               | Notes                                     |
| ------------- | ----------- | --------------------- | ----------------------------------------- |
| `href`        | `string`    | required              | Use the full localized path in articles   |
| `title`       | `ReactNode` | required              | Link text                                 |
| `description` | `ReactNode` | none                  | One or two lines                          |
| `meta`        | `ReactNode` | none                  | Mono kicker, e.g. `Related` / `Reference` |
| `external`    | `boolean`   | auto-detect `http(s)` | External links open in a new tab          |
| `children`    | `ReactNode` | none                  | Fallback description                      |

Ordinary inline links should stay inline. Link cards are for follow-up reading
that deserves its own block.

## 11. Term

An inline glossary term. Use it instead of a parenthetical aside when the term
will recur in the article.

```mdx
<Term note="All the text a model can reference in one request, including the system prompt, tool definitions, history, and output reserve.">
  context window
</Term>
```

| Prop       | Type        | Default  | Notes                                      |
| ---------- | ----------- | -------- | ------------------------------------------ |
| `children` | `ReactNode` | required | The visible term                           |
| `note`     | `ReactNode` | required | The definition, available on hover / focus |

The note is always available to screen readers; the visual popover is CSS-only.
At 700px and below it becomes a fixed bottom sheet, so a term near the right
edge cannot push the page sideways. Use it for vocabulary, not for every noun.
If the explanation needs more than two sentences, use `Details` or a `Callout`.

## Selection cheat sheet

| Situation                       | Use                                                       |
| ------------------------------- | --------------------------------------------------------- |
| One caveat or judgment          | `Callout`                                                 |
| Three conclusions               | `Takeaways`                                               |
| A procedure                     | `Steps`                                                   |
| Package-manager commands        | `Tabs`                                                    |
| Before/after or A/B             | `Compare`                                                 |
| A prompt edit                   | `PromptDiff` (see `docs/mdx-instruments.md`)              |
| A chronology                    | `Timeline`                                                |
| Two to six key numbers          | `Stats`                                                   |
| A failure distribution          | `EvalScorecard` (see `docs/mdx-instruments.md`)           |
| An image with context           | `Figure`                                                  |
| Optional calculation or FAQ     | `Details`                                                 |
| A term or acronym               | `Term`                                                    |
| Follow-up reading               | `LinkCard`                                                |
| Four or more comparable rows    | Markdown table                                            |
| A causal process                | `Flow` / `Layers` / `Loop` / Mermaid                      |
| A cost, token or trace question | `TokenBudget` / `Sampling` / `CostLatency` / `AgentTrace` |

## Research notes

The selection drew on conventions that have survived in large documentation
systems, then removed components that only make sense for API docs:

- Docusaurus: admonitions, tabs, details, and code blocks.
- Starlight: asides, steps, tabs, cards, file trees, and badges.
- MDX: JSX children as first-class content, which is why every component keeps
  normal Markdown inside its body.

File trees, badges, icon sets, and link buttons were left out because this is an
essay site, not a product manual. The essay-specific additions are `Takeaways`,
`Compare`, `Timeline`, `Stats`, `Figure`, `LinkCard`, and `Term`. The
AI-specific instruments are in `docs/mdx-instruments.md`.

The final component set reflects that survey; one-off research notes are not
kept in the repository.

## Implementation map

| Concern                   | File                                                        |
| ------------------------- | ----------------------------------------------------------- |
| Component implementations | `apps/web/src/shared/components/mdx/*.tsx`                  |
| Public exports            | `apps/web/src/shared/components/mdx/index.ts`               |
| Injection into MDX        | `apps/web/src/features/posts/components/mdx-components.tsx` |
| Styles                    | `apps/web/src/styles/mdx.css`                               |
| Instruments               | `docs/mdx-instruments.md`                                   |
| Instrument styles         | `apps/web/src/styles/mdx-instruments.css`                   |
| UI labels                 | `apps/web/messages/{en,zh}.json` → `Mdx`                    |
| Design rules              | `DESIGN.md` → MDX article components                        |

When adding a component, update all five places plus this document. Components
must remain usable in both locales, pass the keyboard/alt-text checks above,
and respect `prefers-reduced-motion`. Before adding an instrument, apply the
admission policy in `docs/mdx-instruments.md`: name the article section, the
question, the fallback, and the data provenance, and use it in at least one
article before adding another.
