'use client'

import { useLocale } from '@/src/i18n/client'
import {
  After,
  Bar,
  Bars,
  Before,
  BeforeAfter,
  Callout,
  Curve,
  CurvePoint,
  Flow,
  FlowStep,
  Layer,
  Layers,
  Loop,
  LoopNode,
  Matrix,
  MatrixItem,
  Orbit,
  OrbitItem,
  Sequence,
  SequenceItem,
  Tree,
  TreeNode,
} from '@/src/shared/components/mdx'

const zh = {
  kicker: '实验室 / 动画组件',
  title: '让关系动起来',
  intro:
    '十个动画组件，分别对应顺序、反馈、层级、分支、取舍、归属、前后、大小、时间和趋势。动画只在进入视口时播一次，然后停在可读的最终状态。',
  meta: ['2026.12', '10 figures', 'Night Instrument'],
  indexLabel: '本页组件',
  note: '开启系统“减少动态效果”后，动画会直接呈现最终状态。所有图仍然可读，交互仍然可用。',
  flow: {
    heading: 'Flow',
    lead: '把请求路径、处理管线或因果链拆成可扫描的顺序。',
    kicker: 'Fig. 01 / Flow',
    title: '一次请求的路径',
    label: '请求从网关到服务、模型和校验的四步路径',
    caption: '任何一段变慢，用户看到的都是整体延迟。',
    steps: [
      { title: 'Gateway', note: '鉴权 / 限流' },
      { title: 'Service', note: '编排', tone: 'mint' },
      { title: 'Model', note: '生成' },
      { title: 'Guard', note: '校验 / 拒答', tone: 'amber' },
    ],
  },
  loop: {
    heading: 'Loop',
    lead: '反馈回路：结果如何回到输入。默认只绕行一次，持续循环需要显式开启。',
    kicker: 'Fig. 02 / Loop',
    title: '评估不是最后一步',
    center: '评估闭环',
    label: '检索、生成、评估和回流组成的反馈闭环',
    caption: '评估结果要回到检索和上下文组装，系统才会自己变好。',
    nodes: [
      { title: '检索', note: '召回候选' },
      { title: '生成', note: '组织回答' },
      { title: '评估', note: '失败样本', tone: 'mint' },
      { title: '回流', note: '修检索 / 修上下文', tone: 'amber' },
    ],
  },
  layers: {
    heading: 'Layers',
    lead: '分层架构和抽象层级。越往下越稳定，越往上越接近用户。',
    kicker: 'Fig. 03 / Layers',
    title: '从界面到基础设施',
    label: '从界面、编排、模型到基础设施的四层结构',
    caption: '层级用缩进和细线表达，不用阴影制造立体感。',
    layers: [
      { title: 'Interface', note: '对话 / 表单 / 结果页', tone: 'mint' },
      { title: 'Orchestration', note: '路由 / 工具 / 状态' },
      { title: 'Model', note: '生成 / 推理 / 检索' },
      { title: 'Infrastructure', note: 'GPU / 存储 / 观测' },
    ],
  },
  tree: {
    heading: 'Tree',
    lead: '条件分支和排查路径。根节点在上，叶子依次展开。',
    kicker: 'Fig. 04 / Tree',
    title: '按错误代价分流',
    label: '按错误代价分流的决策树',
    caption: '先看错误代价，再看任务是否能被验证和兜底。',
    root: '适合直接上大模型吗？',
    branches: [
      {
        title: '错误代价低',
        tone: 'mint',
        leaves: [
          { title: '先做 POC', note: '小流量验证' },
          { title: '测真实失败率', note: '不只看平均分' },
        ],
      },
      {
        title: '错误代价高',
        tone: 'amber',
        leaves: [
          { title: '先设计人工兜底', note: '谁接管 / 如何回流' },
          { title: '缩小任务范围', note: '只做可验证的一段' },
        ],
      },
    ],
  },
  matrix: {
    heading: 'Matrix',
    lead: '2×2 取舍与定位。坐标是相对的，重点是项目之间的关系。',
    kicker: 'Fig. 05 / Matrix',
    title: '先做确定性和价值都高的事',
    label: '四个 AI 场景在确定性和价值两个维度上的位置',
    caption: '同一个项目可以随证据增加从右下移动到左上。',
    xLabel: '确定性 →',
    yLabel: '价值 ↑',
    items: [
      { x: 0.82, y: 0.86, title: '评测', note: '价值高，确定性也高', tone: 'mint' },
      { x: 0.3, y: 0.78, title: '研究', note: '价值高，确定性低' },
      { x: 0.76, y: 0.26, title: '客服', note: '确定但价值有限', tone: 'amber' },
      { x: 0.24, y: 0.2, title: '实验', note: '先别投入太多' },
    ],
  },
  orbit: {
    heading: 'Orbit',
    lead: '中心概念与周边能力。它不是回路，回答的是“什么属于这个系统”。',
    kicker: 'Fig. 06 / Orbit',
    title: 'Agent 的五个组成部分',
    center: 'Agent',
    label: 'Agent 由模型、工具、记忆、评估和护栏组成',
    caption: '中心放定义，卫星放组成部分；每个卫星只放一个职责。',
    items: [
      { title: 'Model', note: '推理与生成' },
      { title: 'Tools', note: '外部动作', tone: 'mint' },
      { title: 'Memory', note: '上下文与状态' },
      { title: 'Eval', note: '回归与失败样本', tone: 'amber' },
      { title: 'Guard', note: '权限与审计' },
    ],
  },
  beforeAfter: {
    heading: 'BeforeAfter',
    lead: '改动前后的流程对比。点击 Before / After 切换两侧，两侧内容都保留在 DOM 中。',
    kicker: 'Fig. 07 / Before after',
    title: '引入评测前后的发布流程',
    label: '引入评测前后的发布流程对比',
    caption: '两侧内容都保留在 DOM 中；切换只改变可见侧，不会因为视觉裁剪漏掉内容。',
    beforeLabel: 'Before',
    afterLabel: 'After',
    before: ['凭感觉判断', '上线后收集抱怨', '问题难以复现'],
    after: ['固定评测集', '失败样本回流', '每次发布都有回归'],
  },
  bars: {
    heading: 'Bars',
    lead: '规模、成本或延迟的横向比较。精确数字同时输出到隐藏表格。',
    kicker: 'Fig. 08 / Bars',
    title: '上下文窗口对比',
    label: '三家模型的上下文窗口对比，单位为千 token',
    caption: '数字来自公开文档；条形只负责比较，不替代表格。',
    max: 200,
    items: [
      { label: 'Model A', value: 128, unit: 'k', note: '公开文档' },
      { label: 'Model B', value: 200, unit: 'k', tone: 'mint', note: '公开文档' },
      { label: 'Model C', value: 32, unit: 'k', tone: 'amber', note: '公开文档' },
    ],
  },
  sequence: {
    heading: 'Sequence',
    lead: '时间线或路线图。点击阶段查看说明，也可以用方向键切换。',
    kicker: 'Fig. 09 / Sequence',
    title: '从研究到规模化',
    label: '从研究、试点到规模化上线的四个阶段',
    caption: 'Sequence 一次聚焦一个阶段；需要全部展开时用静态 Timeline。',
    items: [
      { date: '2024', title: '研究', note: '定义任务和失败标准' },
      { date: '2025', title: '试点', note: '小流量验证，收集失败样本', tone: 'mint' },
      { date: '2025', title: '人工兜底', note: '设计接管和回流路径', tone: 'amber' },
      { date: '2026', title: '规模化', note: '成本、延迟和稳定性' },
    ],
  },
  curve: {
    heading: 'Curve',
    lead: '趋势和边际收益。曲线只表达形状，精确数值用表格。',
    kicker: 'Fig. 10 / Curve',
    title: '规模越大，收益越平',
    label: '投入规模增加时损失下降，但边际收益递减',
    caption: '曲线用单调插值，不会在稀疏数据点之间过冲。',
    xLabel: '投入规模 →',
    yLabel: '损失 ↓',
    points: [
      { x: 0.08, y: 0.86, label: '早期' },
      { x: 0.42, y: 0.48 },
      { x: 0.76, y: 0.3 },
      { x: 1, y: 0.24, label: '后期', tone: 'amber' },
    ],
  },
}

const en: typeof zh = {
  kicker: 'Lab / Motion components',
  title: 'Make relationships move',
  intro:
    'Ten animated figures for sequence, feedback, hierarchy, branching, trade-offs, composition, before/after, magnitude, time and trend. Each one plays once when it enters view, then settles into a readable final state.',
  meta: ['2026.12', '10 figures', 'Night Instrument'],
  indexLabel: 'On this page',
  note: 'With reduced motion enabled, every figure shows its final state immediately. All content and interactions remain available.',
  flow: {
    heading: 'Flow',
    lead: 'Turn a request path, processing pipeline or causal chain into a scan-able sequence.',
    kicker: 'Fig. 01 / Flow',
    title: 'A request path',
    label: 'A four-step path from gateway to service, model and guard',
    caption: 'If any segment slows down, the user experiences the whole request as slow.',
    steps: [
      { title: 'Gateway', note: 'Auth / rate limit' },
      { title: 'Service', note: 'Orchestration', tone: 'mint' },
      { title: 'Model', note: 'Generation' },
      { title: 'Guard', note: 'Validate / refuse', tone: 'amber' },
    ],
  },
  loop: {
    heading: 'Loop',
    lead: 'A feedback cycle: how output returns to input. One revolution by default; continuous motion is opt-in.',
    kicker: 'Fig. 02 / Loop',
    title: 'Evaluation is not the last step',
    center: 'Eval loop',
    label: 'A feedback loop made of retrieval, generation, evaluation and return',
    caption: 'Evaluation has to feed retrieval and context assembly for the system to improve.',
    nodes: [
      { title: 'Retrieve', note: 'Recall candidates' },
      { title: 'Generate', note: 'Shape the answer' },
      { title: 'Evaluate', note: 'Failure samples', tone: 'mint' },
      { title: 'Return', note: 'Fix retrieval / context', tone: 'amber' },
    ],
  },
  layers: {
    heading: 'Layers',
    lead: 'Architecture and abstraction layers. More stable at the bottom; closer to the user at the top.',
    kicker: 'Fig. 03 / Layers',
    title: 'From interface to infrastructure',
    label: 'A four-layer stack from interface and orchestration to model and infrastructure',
    caption: 'Depth comes from indentation and hairlines, not from shadows.',
    layers: [
      { title: 'Interface', note: 'Chat / forms / results', tone: 'mint' },
      { title: 'Orchestration', note: 'Routing / tools / state' },
      { title: 'Model', note: 'Generation / inference / retrieval' },
      { title: 'Infrastructure', note: 'GPU / storage / observability' },
    ],
  },
  tree: {
    heading: 'Tree',
    lead: 'Conditions, branches and troubleshooting paths. The root sits above the leaves.',
    kicker: 'Fig. 04 / Tree',
    title: 'Branch by cost of error',
    label: 'A decision tree that branches by cost of error',
    caption: 'Check the cost of error first, then whether the task can be verified and backstopped.',
    root: 'Is an LLM a good fit?',
    branches: [
      {
        title: 'Low error cost',
        tone: 'mint',
        leaves: [
          { title: 'Start with a POC', note: 'Small traffic' },
          { title: 'Measure real failures', note: 'Not just the average' },
        ],
      },
      {
        title: 'High error cost',
        tone: 'amber',
        leaves: [
          { title: 'Design human fallback', note: 'Who takes over' },
          { title: 'Narrow the task', note: 'Only the verifiable part' },
        ],
      },
    ],
  },
  matrix: {
    heading: 'Matrix',
    lead: 'A 2x2 map for trade-offs and positioning. Coordinates are relative; the relationships are the point.',
    kicker: 'Fig. 05 / Matrix',
    title: 'Start where certainty and value are both high',
    label: 'Four AI scenarios positioned by certainty and value',
    caption: 'A project can move from the lower right to the upper left as evidence accumulates.',
    xLabel: 'Certainty →',
    yLabel: 'Value ↑',
    items: [
      { x: 0.82, y: 0.86, title: 'Eval', note: 'High value, high certainty', tone: 'mint' },
      { x: 0.3, y: 0.78, title: 'Research', note: 'High value, low certainty' },
      { x: 0.76, y: 0.26, title: 'Support', note: 'Certain but limited value', tone: 'amber' },
      { x: 0.24, y: 0.2, title: 'Experiment', note: 'Do not overinvest yet' },
    ],
  },
  orbit: {
    heading: 'Orbit',
    lead: 'A center and its surrounding parts. This is composition, not a feedback loop.',
    kicker: 'Fig. 06 / Orbit',
    title: 'The five parts of an agent',
    center: 'Agent',
    label: 'An agent made of model, tools, memory, evaluation and guardrails',
    caption: 'Put the definition at the center and one responsibility in each satellite.',
    items: [
      { title: 'Model', note: 'Reasoning and generation' },
      { title: 'Tools', note: 'External actions', tone: 'mint' },
      { title: 'Memory', note: 'Context and state' },
      { title: 'Eval', note: 'Regression and failures', tone: 'amber' },
      { title: 'Guard', note: 'Permissions and audit' },
    ],
  },
  beforeAfter: {
    heading: 'BeforeAfter',
    lead: 'Compare two states. Click Before / After to switch sides; both sides stay in the DOM.',
    kicker: 'Fig. 07 / Before after',
    title: 'Shipping with and without an eval loop',
    label: 'A comparison of the release process before and after adding evaluation',
    caption: 'Both sides stay in the DOM; switching only changes the visible side.',
    beforeLabel: 'Before',
    afterLabel: 'After',
    before: ['Judge by feel', 'Collect complaints after launch', 'Failures are hard to reproduce'],
    after: ['Fixed evaluation set', 'Failure samples return to the team', 'Every release has a regression'],
  },
  bars: {
    heading: 'Bars',
    lead: 'Compare magnitude, cost or latency. Exact values also go into a hidden table.',
    kicker: 'Fig. 08 / Bars',
    title: 'Context window comparison',
    label: 'Context windows of three models in thousands of tokens',
    caption: 'Numbers come from public docs; bars are for comparison, not a replacement for a table.',
    max: 200,
    items: [
      { label: 'Model A', value: 128, unit: 'k', note: 'Public docs' },
      { label: 'Model B', value: 200, unit: 'k', tone: 'mint', note: 'Public docs' },
      { label: 'Model C', value: 32, unit: 'k', tone: 'amber', note: 'Public docs' },
    ],
  },
  sequence: {
    heading: 'Sequence',
    lead: 'A timeline or roadmap. Click a stage to read its note; arrow keys also work.',
    kicker: 'Fig. 09 / Sequence',
    title: 'From research to scale',
    label: 'Four stages from research and pilot to scale',
    caption: 'Sequence focuses one stage at a time; use the static Timeline when everything should stay open.',
    items: [
      { date: '2024', title: 'Research', note: 'Define the task and failure criteria' },
      { date: '2025', title: 'Pilot', note: 'Small traffic, collect failures', tone: 'mint' },
      { date: '2025', title: 'Fallback', note: 'Design takeover and return paths', tone: 'amber' },
      { date: '2026', title: 'Scale', note: 'Cost, latency and stability' },
    ],
  },
  curve: {
    heading: 'Curve',
    lead: 'Trend and diminishing returns. The curve shows shape; exact values belong in a table.',
    kicker: 'Fig. 10 / Curve',
    title: 'More scale, flatter returns',
    label: 'Loss falls as scale increases, but marginal returns diminish',
    caption: 'Monotone interpolation keeps the curve from overshooting between sparse points.',
    xLabel: 'Scale →',
    yLabel: 'Loss ↓',
    points: [
      { x: 0.08, y: 0.86, label: 'Early' },
      { x: 0.42, y: 0.48 },
      { x: 0.76, y: 0.3 },
      { x: 1, y: 0.24, label: 'Late', tone: 'amber' },
    ],
  },
}

const sections = [
  { id: 'flow', label: 'Flow' },
  { id: 'loop', label: 'Loop' },
  { id: 'layers', label: 'Layers' },
  { id: 'tree', label: 'Tree' },
  { id: 'matrix', label: 'Matrix' },
  { id: 'orbit', label: 'Orbit' },
  { id: 'before-after', label: 'BeforeAfter' },
  { id: 'bars', label: 'Bars' },
  { id: 'sequence', label: 'Sequence' },
  { id: 'curve', label: 'Curve' },
] as const

/**
 * A single-page gallery for the ten animated MDX components.
 *
 * Not linked from the site navigation; `noindex` routes point at it so the
 * figures can be reviewed in both themes without publishing a demo article.
 */
export function MdxAnimationsPage() {
  const locale = useLocale()
  const t = locale === 'zh' ? zh : en

  return (
    <div className="ni-page ni-article">
      <article>
        <header className="ni-article-head">
          <div className="ni-article-kicker">
            <span>{t.kicker}</span>
            <span>10 figures</span>
          </div>
          <h1 className="ni-article-title">{t.title}</h1>
          <div className="ni-article-meta-row">
            <div className="ni-article-meta">
              {t.meta.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </header>

        <div className="ni-prose">
          <p>{t.intro}</p>
          <nav aria-label={t.indexLabel}>
            <strong>{t.indexLabel}:</strong>{' '}
            {sections.map((section, index) => (
              <span key={section.id}>
                {index > 0 ? ' / ' : null}
                <a href={`#${section.id}`}>{section.label}</a>
              </span>
            ))}
          </nav>

          <Callout type="tip">
            <p>{t.note}</p>
          </Callout>

          <h2 id="flow">{t.flow.heading}</h2>
          <p>{t.flow.lead}</p>
          <Flow label={t.flow.label} caption={t.flow.caption} kicker={t.flow.kicker} title={t.flow.title}>
            {t.flow.steps.map((step, index) => (
              <FlowStep key={index} title={step.title} note={step.note} tone={step.tone} />
            ))}
          </Flow>

          <h2 id="loop">{t.loop.heading}</h2>
          <p>{t.loop.lead}</p>
          <Loop
            label={t.loop.label}
            caption={t.loop.caption}
            kicker={t.loop.kicker}
            title={t.loop.title}
            center={t.loop.center}
          >
            {t.loop.nodes.map((node, index) => (
              <LoopNode key={index} title={node.title} note={node.note} tone={node.tone} />
            ))}
          </Loop>

          <h2 id="layers">{t.layers.heading}</h2>
          <p>{t.layers.lead}</p>
          <Layers label={t.layers.label} caption={t.layers.caption} kicker={t.layers.kicker} title={t.layers.title}>
            {t.layers.layers.map((layer, index) => (
              <Layer key={index} title={layer.title} note={layer.note} tone={layer.tone} />
            ))}
          </Layers>

          <h2 id="tree">{t.tree.heading}</h2>
          <p>{t.tree.lead}</p>
          <Tree
            label={t.tree.label}
            root={t.tree.root}
            caption={t.tree.caption}
            kicker={t.tree.kicker}
            title={t.tree.title}
          >
            {t.tree.branches.map((branch, index) => (
              <TreeNode key={index} title={branch.title} tone={branch.tone}>
                {branch.leaves.map((leaf, leafIndex) => (
                  <TreeNode key={leafIndex} title={leaf.title} note={leaf.note} />
                ))}
              </TreeNode>
            ))}
          </Tree>

          <h2 id="matrix">{t.matrix.heading}</h2>
          <p>{t.matrix.lead}</p>
          <Matrix
            label={t.matrix.label}
            xLabel={t.matrix.xLabel}
            yLabel={t.matrix.yLabel}
            caption={t.matrix.caption}
            kicker={t.matrix.kicker}
            title={t.matrix.title}
          >
            {t.matrix.items.map((item, index) => (
              <MatrixItem key={index} x={item.x} y={item.y} title={item.title} note={item.note} tone={item.tone} />
            ))}
          </Matrix>

          <h2 id="orbit">{t.orbit.heading}</h2>
          <p>{t.orbit.lead}</p>
          <Orbit
            label={t.orbit.label}
            caption={t.orbit.caption}
            kicker={t.orbit.kicker}
            title={t.orbit.title}
            center={t.orbit.center}
          >
            {t.orbit.items.map((item, index) => (
              <OrbitItem key={index} title={item.title} note={item.note} tone={item.tone} />
            ))}
          </Orbit>

          <h2 id="before-after">{t.beforeAfter.heading}</h2>
          <p>{t.beforeAfter.lead}</p>
          <BeforeAfter
            label={t.beforeAfter.label}
            caption={t.beforeAfter.caption}
            kicker={t.beforeAfter.kicker}
            title={t.beforeAfter.title}
            beforeLabel={t.beforeAfter.beforeLabel}
            afterLabel={t.beforeAfter.afterLabel}
            variant="switch"
          >
            <Before>
              <ul>
                {t.beforeAfter.before.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Before>
            <After>
              <ul>
                {t.beforeAfter.after.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </After>
          </BeforeAfter>

          <h2 id="bars">{t.bars.heading}</h2>
          <p>{t.bars.lead}</p>
          <Bars
            label={t.bars.label}
            caption={t.bars.caption}
            kicker={t.bars.kicker}
            title={t.bars.title}
            max={t.bars.max}
          >
            {t.bars.items.map((item, index) => (
              <Bar
                key={index}
                label={item.label}
                value={item.value}
                unit={item.unit}
                note={item.note}
                tone={item.tone}
              />
            ))}
          </Bars>

          <h2 id="sequence">{t.sequence.heading}</h2>
          <p>{t.sequence.lead}</p>
          <Sequence
            label={t.sequence.label}
            caption={t.sequence.caption}
            kicker={t.sequence.kicker}
            title={t.sequence.title}
          >
            {t.sequence.items.map((item, index) => (
              <SequenceItem key={index} date={item.date} title={item.title} note={item.note} tone={item.tone} />
            ))}
          </Sequence>

          <h2 id="curve">{t.curve.heading}</h2>
          <p>{t.curve.lead}</p>
          <Curve
            label={t.curve.label}
            xLabel={t.curve.xLabel}
            yLabel={t.curve.yLabel}
            caption={t.curve.caption}
            kicker={t.curve.kicker}
            title={t.curve.title}
          >
            {t.curve.points.map((point, index) => (
              <CurvePoint key={index} x={point.x} y={point.y} label={point.label} tone={point.tone} />
            ))}
          </Curve>
        </div>
      </article>
    </div>
  )
}
