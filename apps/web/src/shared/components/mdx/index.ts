/**
 * MDX content components.
 *
 * These are injected into every compiled article by `PostMdx`, so authors can
 * use them without imports. Authoring references: `docs/mdx-components.md` for
 * static blocks, `docs/mdx-animations.md` for animated figures, and
 * `docs/mdx-instruments.md` for the interactive instruments.
 */
export { Callout } from './callout'
export { CodeBlock } from './code-block'
export { Compare, CompareItem } from './compare'
export { Details } from './details'
export { HeadingAnchor } from './heading-anchor'
export { Figure } from './figure'
export { LinkCard } from './link-card'
export { Mermaid } from './mermaid-dynamic'
export { Stat, Stats } from './stats'
export { Steps } from './steps'
export { Tab, Tabs } from './tabs'
export { Takeaways } from './takeaways'
export { Term } from './term'
export { Timeline, TimelineItem } from './timeline'

// Animated figures. These are also injected into MDX, but kept in separate
// modules so the static gallery does not pull in the motion helpers.
export { Bar, Bars } from './bars'
export { After, Before, BeforeAfter } from './before-after'
export { Curve, CurvePoint } from './curve'
export { Flow, FlowStep } from './flow'
export { Layer, Layers } from './layers'
export { Loop, LoopNode } from './loop'
export { Matrix, MatrixItem } from './matrix'
export { Orbit, OrbitItem } from './orbit'
export { Sequence, SequenceItem } from './sequence'
export { Tree, TreeNode } from './tree'

// Interactive instruments. These answer a specific AI product or engineering
// question; they are not a generic diagram taxonomy.
export { AgentTrace } from './agent-trace'
export { Check } from './check'
export { ClaimAudit } from './claim-audit'
export { CostLatency } from './cost-latency'
export { EvalScorecard } from './eval-scorecard'
export { ModelFrontier } from './model-frontier'
export { Predict } from './predict'
export { PromptDiff } from './prompt-diff'
export { RAGInspector } from './rag-inspector'
export { Sampling } from './sampling'
export { Sketch } from './sketch'
export { TokenBudget } from './token-budget'
