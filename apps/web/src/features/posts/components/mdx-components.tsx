import {
  ArticleFlow,
  ArticleLayers,
  ArticleLoop,
  ScalingLawChart,
  SignalFusionAnimation,
} from '@/src/shared/components/mdx/article-animations'
import {
  AttnArchitectureFigure,
  AttnBlockFigure,
  AttnComplexityFigure,
  AttnFlywheelFigure,
  AttnMaskFigure,
  AttnMultiHeadFigure,
  AttnPositionFigure,
  AttnQkvFigure,
  AttnRoutesFigure,
  AttnSequenceFigure,
  AttnTimelineFigure,
  AttnTrainInferFigure,
} from '@/src/shared/components/mdx/attention-figures'
import {
  After,
  AgentTrace,
  Bar,
  Bars,
  Before,
  BeforeAfter,
  Callout,
  Check,
  ClaimAudit,
  CodeBlock,
  Compare,
  CompareItem,
  CostLatency,
  Curve,
  CurvePoint,
  Details,
  EvalScorecard,
  Figure,
  Flow,
  FlowStep,
  HeadingAnchor,
  Layer,
  Layers,
  LinkCard,
  Loop,
  LoopNode,
  Matrix,
  MatrixItem,
  Mermaid,
  ModelFrontier,
  Orbit,
  OrbitItem,
  Predict,
  PromptDiff,
  RAGInspector,
  Sampling,
  Sequence,
  SequenceItem,
  Sketch,
  Stat,
  Stats,
  Steps,
  Tab,
  Tabs,
  Takeaways,
  Term,
  Timeline,
  TimelineItem,
  TokenBudget,
  Tree,
  TreeNode,
} from '@/src/shared/components/mdx'
import {
  RagEvaluationLoopAnimation,
  RagFailureModesAnimation,
  RagPipelineAnimation,
} from '@/src/shared/components/mdx/rag-animations'
import * as React from 'react'

/**
 * Collect text from a React subtree.
 *
 * `rehype-pretty-code` splits code into styled spans, so `String(children)`
 * returns `[object Object]`. Mermaid needs the text nodes joined back together.
 */
function collectText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(collectText).join('')
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return collectText(node.props.children)
  }
  return ''
}

function MdxPre({ children, ...props }: React.ComponentPropsWithoutRef<'pre'>) {
  const codeProps =
    React.isValidElement(children) && typeof children.props === 'object' && children.props !== null
      ? (children.props as Record<string, unknown>)
      : null
  const preProps = props as Record<string, unknown>
  const language = preProps['data-language'] ?? codeProps?.['data-language'] ?? codeProps?.className

  if (language === 'mermaid' || language === 'language-mermaid') {
    const chart = codeProps ? collectText(codeProps.children as React.ReactNode).replace(/\n$/, '') : ''
    return <Mermaid chart={chart} />
  }

  return <CodeBlock {...props}>{children}</CodeBlock>
}

function MdxLink({ href, children, ...props }: React.ComponentPropsWithoutRef<'a'>) {
  if (typeof href === 'string' && /^https?:\/\//i.test(href)) {
    return (
      <a href={href} {...props} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  }

  return (
    <a href={href} {...props}>
      {children}
    </a>
  )
}

function ScrollTable(props: React.ComponentPropsWithoutRef<'table'>) {
  return (
    <div className="table-scroll">
      <table {...props} />
    </div>
  )
}

/**
 * Module-level registry.
 *
 * Keeping this object outside `PostMdx` matters: a new component identity on
 * every render makes React unmount and remount the whole MDX subtree, which
 * resets copy buttons, tabs, and instrument state.
 */
export const mdxComponents = {
  ArticleFlow,
  AttnArchitectureFigure,
  AttnBlockFigure,
  AttnComplexityFigure,
  AttnFlywheelFigure,
  AttnMaskFigure,
  AttnMultiHeadFigure,
  AttnPositionFigure,
  AttnQkvFigure,
  AttnRoutesFigure,
  AttnSequenceFigure,
  AttnTimelineFigure,
  AttnTrainInferFigure,
  ArticleLayers,
  ArticleLoop,
  After,
  AgentTrace,
  Bar,
  Bars,
  Before,
  BeforeAfter,
  Callout,
  Check,
  ClaimAudit,
  Compare,
  CompareItem,
  CostLatency,
  Curve,
  CurvePoint,
  Details,
  EvalScorecard,
  Figure,
  Flow,
  FlowStep,
  HeadingAnchor,
  Layer,
  Layers,
  LinkCard,
  Loop,
  LoopNode,
  Matrix,
  MatrixItem,
  ModelFrontier,
  Orbit,
  OrbitItem,
  Predict,
  PromptDiff,
  RAGInspector,
  Sampling,
  ScalingLawChart,
  Sequence,
  SequenceItem,
  Sketch,
  Stat,
  Stats,
  Steps,
  Tab,
  Tabs,
  Takeaways,
  Term,
  Timeline,
  TimelineItem,
  TokenBudget,
  Tree,
  TreeNode,
  RagPipelineAnimation,
  RagFailureModesAnimation,
  RagEvaluationLoopAnimation,
  SignalFusionAnimation,
  a: MdxLink,
  h2: HeadingAnchor,
  pre: MdxPre,
  table: ScrollTable,
}
