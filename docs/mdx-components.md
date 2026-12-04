# MDX Content Components

Article components are injected into every compiled MDX module by
`apps/web/src/features/posts/components/post-mdx.tsx`. Authors use them as JSX
tags without imports:

```mdx
<Callout type="warning" title="Demo 不是验证">
  真实分布上的失败率，才是上线判断的依据。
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
<Callout type="warning" title="不要把 Demo 当验证">
  可行性验证的目标不是证明模型能做，而是证明它在真实分布上稳定做到可接受的水平。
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

- 大模型的能力来自规模，但产品价值来自场景。
- 幻觉是生成机制的副产物，只能管理，不能消灭。
- 训练决定上限，推理决定体验，评测决定能否上线。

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

1. **先定义基线**：不用 AI 时，用户如何完成这个任务？
2. **收集真实样本**：抽取 30–100 条覆盖常见、边界和异常的输入。
3. **定义成功标准**：任务完成率、事实准确率、格式合规率。
4. **估算成本与延迟**：单次 Token、峰值并发、P95 延迟。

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
  alt="评测面板显示任务成功率和失败分类"
  caption="离线评测按失败类型分组，避免只看一个总分。"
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
<Compare label="传统 AI 与大模型" caption="对比的是默认工作方式，不是绝对边界。">
  <CompareItem label="Traditional AI" title="单一任务">

    - 任务专用，输入输出稳定。
    - 换场景通常需要重新训练。

  </CompareItem>
  <CompareItem label="Large language model" title="通用任务" tone="mint">

    - 通过自然语言指令切换任务。
    - 输出是概率性的，需要评测和兜底。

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
<Timeline caption="时间线只保留对当前能力有解释力的事件。">
  <TimelineItem date="2017" title="Transformer">
    自注意力让大规模并行训练成为可能。
  </TimelineItem>
  <TimelineItem date="2022" title="ChatGPT">
    对话界面把模型能力翻译成普通人可直接使用的产品。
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
<Stats caption="按公开价格估算，仅用于说明成本结构。">
  <Stat value="0.004" unit="USD" label="单次请求成本" note="2,000 输入 + 500 输出 Token" />
  <Stat value="92" unit="%" label="任务成功率" note="内部评测集，n=120" tone="neutral" />
  <Stat value="1.8" unit="s" label="P95 延迟" note="峰值时段" tone="amber" />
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
<Details title="如何估算一次请求的成本？">
  单次成本 = 输入 Token × 输入单价 + 输出 Token × 输出单价。按百万 Token 计价时，先把 Token 数除以 1,000,000。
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
  title="AI 产品经理岗位指南：职责、工作流与能力模型"
  description="从岗位起源到能力模型，给出可执行的拆解方法与入门路径。"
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
<Term note="模型一次请求里能引用的全部文本，包括系统提示、工具定义、历史和输出预留。">上下文窗口</Term>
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

The broader survey of publishing and documentation component systems, plus the
repo-specific adoption decisions, is in
[`docs/research/content-components-research.md`](research/content-components-research.md)
and
[`docs/research/content-components-absorption.md`](research/content-components-absorption.md).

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
