import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-product-manager-role-guide.
 *
 * 1. PmRoleStageGateMapFigure — nine delivery stages in order with five numbered gates and their pass criteria.
 * 2. PmRoleFeedbackLoopFigure — the five-step data loop with its weekly backlog bars and the handoff-rate break-even plot.
 */

export function PmRoleStageGateMapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '九阶段五门禁',
      title: '九个阶段排成一线，五个门禁卡在证据节点',
      label:
        'AI 产品交付的九个阶段与五个门禁：机会识别、场景选择、可行性验证、产品定义、原型 MVP、评测、上线、运营迭代、规模化退役依次排列，门禁 1 至 5 分别落在场景选择、可行性验证、产品定义、评测与运营迭代之后',
      caption:
        '阶段自上而下依次为机会识别、场景选择、可行性验证、产品定义、原型/MVP、评测、上线、运营迭代、规模化/退役。门禁 1 至 5 分别落在场景选择、可行性验证、产品定义、评测与运营迭代之后；任一门禁未通过，退回上游节点或停止投入。',
      headLeft: '阶段 · 交付物 · 关键动作',
      headRight: '门禁未通过 → 退回上游或停止投入',
      gateWord: '门禁',
      stages: [
        { n: '01', name: '机会识别', deliverable: '机会地图', action: '用户访谈、数据分析、技术扫描' },
        { n: '02', name: '场景选择', deliverable: '场景清单', action: '价值与可行性评估、任务拆解' },
        { n: '03', name: '可行性验证', deliverable: 'POC 报告', action: '真实样本测试、基线对比、成本估算' },
        { n: '04', name: '产品定义', deliverable: 'PRD 与评测方案', action: 'PRD、交互稿、行为契约、评测方案' },
        { n: '05', name: '原型/MVP', deliverable: '可演示原型', action: 'Prompt、RAG、工具调用、Agent 流程' },
        { n: '06', name: '评测', deliverable: '上线清单', action: '离线评测、轨迹评分、红队、灰度' },
        { n: '07', name: '上线', deliverable: '发布计划', action: '灰度、监控、告警、客服与接管' },
        { n: '08', name: '运营迭代', deliverable: '迭代计划', action: '轨迹归类、困难样本、模型与策略升级' },
        { n: '09', name: '规模化/退役', deliverable: '决策备忘录', action: '单位经济模型、合规、平台化' },
      ],
      gates: [
        '任务明确、可评测、数据可得',
        '指标达标，成本与失败处理可接受',
        '边界、降级、审批与评测明确',
        '关键指标达标，风险与回滚可控',
        '质量、成本与运营容量可持续',
      ],
    },
    {
      kicker: 'Nine stages, five gates',
      title: 'Nine stages in line, five gates at the evidence checkpoints',
      label:
        'Nine stages and five gates of AI product delivery: opportunity identification, scenario selection, feasibility validation, product definition, prototype MVP, evaluation, launch, operations iteration, and scaling or retirement, with gates 1 to 5 after scenario selection, feasibility validation, product definition, evaluation and operations iteration',
      caption:
        'From top to bottom the stages are opportunity identification, scenario selection, feasibility validation, product definition, prototype/MVP, evaluation, launch, operations iteration, and scaling/retirement. Gates 1 through 5 fall after scenario selection, feasibility validation, product definition, evaluation, and operations iteration; when a gate fails, the work returns to an upstream stage or investment stops.',
      headLeft: 'STAGE · DELIVERABLE · KEY ACTIONS',
      headRight: 'GATE FAILED → RETURN UPSTREAM OR STOP',
      gateWord: 'GATE',
      stages: [
        {
          n: '01',
          name: 'Opportunity Identification',
          deliverable: 'Opportunity map',
          action: 'User interviews, data analysis, tech scan',
        },
        {
          n: '02',
          name: 'Scenario Selection',
          deliverable: 'Scenario list',
          action: 'Value and feasibility assessment, decomposition',
        },
        {
          n: '03',
          name: 'Feasibility Validation',
          deliverable: 'POC report',
          action: 'Real-sample tests, baseline comparison, cost estimate',
        },
        {
          n: '04',
          name: 'Product Definition',
          deliverable: 'PRD and eval plan',
          action: 'PRD, mockups, behavior contract, eval plan',
        },
        {
          n: '05',
          name: 'Prototype/MVP',
          deliverable: 'Demo prototype',
          action: 'Prompt, RAG, tool calling, Agent flow',
        },
        {
          n: '06',
          name: 'Evaluation',
          deliverable: 'Launch checklist',
          action: 'Offline eval, trajectory scoring, red teaming, canary',
        },
        {
          n: '07',
          name: 'Launch',
          deliverable: 'Release plan',
          action: 'Canary, monitoring, alerting, support and handoff',
        },
        {
          n: '08',
          name: 'Operations Iteration',
          deliverable: 'Iteration plan',
          action: 'Trajectory categories, hard samples, upgrades',
        },
        {
          n: '09',
          name: 'Scaling/Retirement',
          deliverable: 'Decision memo',
          action: 'Unit economics, compliance, platformization',
        },
      ],
      gates: [
        'task clear, evaluable, data available',
        'metrics meet the bar; cost and failure handling acceptable',
        'boundaries, degradation, approval, and evaluation clear',
        'key metrics met; risk and rollback controllable',
        'quality, cost, and operational capacity sustainable',
      ],
    },
  )

  const layout: Array<{ type: 'stage' | 'gate'; index: number; y: number }> = [
    { type: 'stage', index: 0, y: 46 },
    { type: 'stage', index: 1, y: 84 },
    { type: 'gate', index: 0, y: 122 },
    { type: 'stage', index: 2, y: 154 },
    { type: 'gate', index: 1, y: 192 },
    { type: 'stage', index: 3, y: 224 },
    { type: 'gate', index: 2, y: 262 },
    { type: 'stage', index: 4, y: 294 },
    { type: 'stage', index: 5, y: 332 },
    { type: 'gate', index: 3, y: 370 },
    { type: 'stage', index: 6, y: 402 },
    { type: 'stage', index: 7, y: 440 },
    { type: 'gate', index: 4, y: 478 },
    { type: 'stage', index: 8, y: 510 },
  ]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={566}>
      <ArrowDefs id="pmrole-stage-gate" />
      <text x={16} y={26} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.headLeft}
      </text>
      <text x={884} y={26} textAnchor="end" fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
        {L.headRight}
      </text>

      {layout.map((item) => {
        if (item.type === 'stage') {
          const stage = L.stages[item.index]
          const y = item.y
          return (
            <g key={stage.n}>
              <rect x={16} y={y} width={270} height={34} fill="var(--ni-bg)" stroke="var(--ni-line)" />
              <text x={30} y={y + 21} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
                {stage.n}
              </text>
              <text x={54} y={y + 21} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
                {stage.name}
              </text>
              <SvgArrow
                id="pmrole-stage-gate"
                d={`M 286 ${y + 17} L 304 ${y + 17}`}
                tone="muted"
                width={1.1}
                opacity={0.5}
              />
              <rect x={306} y={y} width={170} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
              <text x={391} y={y + 20.5} textAnchor="middle" fontSize={10.5} fill="var(--ni-ink)">
                {stage.deliverable}
              </text>
              <text x={490} y={y + 21} fontSize={10.5} fill="var(--ni-muted)">
                {stage.action}
              </text>
            </g>
          )
        }
        const y = item.y
        return (
          <g key={`gate-${item.index}`}>
            <rect
              x={286}
              y={y}
              width={598}
              height={28}
              fill="var(--ni-amber)"
              fillOpacity={0.12}
              stroke="var(--ni-amber)"
              strokeOpacity={0.45}
            />
            <polygon points={`298,${y + 7} 305,${y + 14} 298,${y + 21} 291,${y + 14}`} fill="var(--ni-amber)" />
            <text x={314} y={y + 18} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
              {`${L.gateWord} ${item.index + 1}`}
            </text>
            <text x={372} y={y + 18} fontSize={10.5} fill="var(--ni-ink)">
              {L.gates[item.index]}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function PmRoleFeedbackLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '数据回路与单位经济',
      title: '每周净积压 30 条，接管率 12.5% 才打平',
      label:
        '数据回路与单位经济：左侧五个环节为使用、轨迹、归类、回归、调整，每周收 50 条失败样本、处理 20 条，净积压 30 条，12 周累计 360 条验证债；右侧显示单任务毛利随人工接管率变化，接管率 10% 时毛利 0.05 元，盈亏平衡 12.5%，20% 时亏 0.15 元',
      caption:
        '左侧五个环节构成数据回路；每周收 50 条失败样本、只能处理 20 条，净积压 30 条，12 周累计 360 条验证债。右侧按 0.5 − 0.08 − 0.15 − 0.02 × 1 − 0.1 × 2 = 0.05 元计算单任务毛利，接管率升到 12.5% 时毛利归零，20% 时为 −0.15 元。',
      panelLTitle: '数据回路 · 每周节奏',
      panelRTitle: '规模化前的单位经济',
      nodes: [
        { name: '使用', sub: '真实流量' },
        { name: '轨迹', sub: '工具 / 参数 / 停止' },
        { name: '归类', sub: '样本 / 规则 / 不处理' },
        { name: '回归', sub: '可重跑比较' },
        { name: '调整', sub: '策略 / 提示' },
      ],
      regIn1: '登记来源',
      regIn2: '期望行为 · 责任人',
      regOut: '回归验证通过',
      adjustBack: '调整进入下一轮',
      weekly: '每周收 50 条失败样本，只能处理 20 条 → 净积压 30 条 / 周',
      debt: '12 周累计：30 × 12 = 360 条验证债',
      w1: '第 1 周',
      w12: '第 12 周',
      formula1: '0.5 − 0.08 − 0.15 − 0.02 × 1 − 0.1 × 2 = 0.05',
      formula2: '= 0.05 元 / 任务（接管率 10%）',
      tickTop: '+0.10 元',
      tickZero: '0',
      tickBe: '−0.15 元',
      tickBot: '−0.20 元',
      tickR: ['0', '10%', '15%', '20%', '25%'],
      point10: '10%：+0.05 元',
      breakEven: '盈亏平衡 12.5%',
      point20: '20%：−0.15 元',
      axisX: '人工接管率',
      summary1: '接管率 10%：毛利 +0.05 元',
      summary2: '接管率 20%：毛利 −0.15 元，规模越大亏损越快',
    },
    {
      kicker: 'Data loop and unit economics',
      title: '30 net backlog a week, break-even at 12.5% handoff',
      label:
        'Data loop and unit economics: the five steps on the left are usage, trajectories, categorization, regression and adjustment; 50 failure samples collected weekly and 20 handled leave 30 net backlog, or 360 samples of validation debt over 12 weeks; the right side plots per-task gross margin against human handoff rate, +0.05 CNY at 10%, break-even at 12.5%, and -0.15 CNY at 20%',
      caption:
        'The five steps on the left form the data loop: 50 failure samples arrive each week, only 20 can be handled, leaving 30 net backlog and 360 samples of validation debt after 12 weeks. The right side computes per-task gross margin as 0.5 − 0.08 − 0.15 − 0.02 × 1 − 0.1 × 2 = 0.05 CNY; margin reaches zero at a 12.5% handoff rate and falls to −0.15 CNY at 20%.',
      panelLTitle: 'DATA LOOP · WEEKLY CADENCE',
      panelRTitle: 'UNIT ECONOMICS BEFORE SCALE',
      nodes: [
        { name: 'Usage', sub: 'real traffic' },
        { name: 'Trajectories', sub: 'tool · arg · stop' },
        { name: 'Categorize', sub: 'sample / rule / drop' },
        { name: 'Regression', sub: 'rerunnable compare' },
        { name: 'Adjust', sub: 'policy / prompt' },
      ],
      regIn1: 'log source,',
      regIn2: 'expected behavior, owner',
      regOut: 'validated by regression',
      adjustBack: 'adjusts next round',
      weekly: '50 failures collected weekly, 20 handled → 30 net backlog / week',
      debt: 'Over 12 weeks: 30 × 12 = 360 samples of validation debt',
      w1: 'W1',
      w12: 'W12',
      formula1: '0.5 − 0.08 − 0.15 − 0.02 × 1 − 0.1 × 2 = 0.05',
      formula2: '= 0.05 CNY per task (10% handoff)',
      tickTop: '+0.10',
      tickZero: '0',
      tickBe: '−0.15',
      tickBot: '−0.20',
      tickR: ['0', '10%', '15%', '20%', '25%'],
      point10: '10%: +0.05 CNY',
      breakEven: 'break-even 12.5%',
      point20: '20%: −0.15 CNY',
      axisX: 'handoff rate',
      summary1: 'At 10% handoff: +0.05 CNY margin',
      summary2: 'At 20% handoff: −0.15 CNY; scale accelerates losses',
    },
  )

  const nodeLayout = [
    { index: 0, x: 28, y: 76 },
    { index: 1, x: 216, y: 76 },
    { index: 2, x: 404, y: 76 },
    { index: 4, x: 216, y: 200 },
    { index: 3, x: 404, y: 200 },
  ]

  const X0 = 632
  const X1 = 860
  const xr = (r: number) => X0 + (r / 0.25) * (X1 - X0)
  const Y0 = 186.67

  return (
    <FigureFrame fig="FIG. 3.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={450}>
      <ArrowDefs id="pmrole-loop" />

      <rect x={16} y={28} width={540} height={402} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={32} y={48} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.panelLTitle}
      </text>

      {nodeLayout.map((item) => {
        const node = L.nodes[item.index]
        const cx = item.x + 68
        return (
          <g key={node.name}>
            <rect x={item.x} y={item.y} width={136} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={cx} y={item.y + 21} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {node.name}
            </text>
            <text x={cx} y={item.y + 39} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
              {node.sub}
            </text>
          </g>
        )
      })}

      <SvgArrow id="pmrole-loop" d="M 164 102 L 212 102" tone="mint" width={1.3} />
      <SvgArrow id="pmrole-loop" d="M 352 102 L 400 102" tone="mint" width={1.3} />
      <SvgArrow id="pmrole-loop" d="M 472 128 L 472 196" tone="mint" width={1.3} />
      <SvgArrow id="pmrole-loop" d="M 404 226 L 356 226" tone="mint" width={1.3} />
      <SvgArrow id="pmrole-loop" d="M 216 226 L 96 226 L 96 132" tone="mint" width={1.3} />

      <text x={462} y={150} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.regIn1}
      </text>
      <text x={462} y={166} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.regIn2}
      </text>
      <text x={380} y={190} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.regOut}
      </text>
      <text x={104} y={244} fontSize={9.5} fill="var(--ni-muted)">
        {L.adjustBack}
      </text>

      <text x={32} y={284} fontSize={10.5} fill="var(--ni-ink)">
        {L.weekly}
      </text>
      <text x={32} y={302} fontSize={10.5} fill="var(--ni-amber)">
        {L.debt}
      </text>

      <line x1={44} y1={388} x2={516} y2={388} stroke="var(--ni-line-2)" />
      {Array.from({ length: 12 }, (_, index) => {
        const value = 30 * (index + 1)
        const height = value * 0.1722
        const x = 48 + index * 40
        const isLast = index === 11
        return (
          <rect
            key={`bar-${index}`}
            x={x}
            y={388 - height}
            width={22}
            height={height}
            fill={isLast ? 'var(--ni-red)' : 'var(--ni-amber)'}
            fillOpacity={isLast ? 0.28 : 0.22}
            stroke={isLast ? 'var(--ni-red)' : 'var(--ni-amber)'}
            strokeOpacity={0.5}
          />
        )
      })}
      <text x={259} y={350} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        180
      </text>
      <text x={499} y={320} textAnchor="middle" fontSize={10} fill="var(--ni-red)">
        360
      </text>
      <text x={40} y={392} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        0
      </text>
      <text x={59} y={404} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.w1}
      </text>
      <text x={499} y={404} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.w12}
      </text>

      <rect x={568} y={28} width={316} height={402} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={582} y={48} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.panelRTitle}
      </text>
      <text x={582} y={68} fontSize={9.5} fill="var(--ni-ink)">
        {L.formula1}
      </text>
      <text x={582} y={84} fontSize={9.5} fill="var(--ni-muted)">
        {L.formula2}
      </text>

      <line x1={X0} y1={116} x2={X0} y2={336} stroke="var(--ni-line)" />
      <line x1={X0} y1={336} x2={X1} y2={336} stroke="var(--ni-line)" />
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--ni-line-2)" strokeDasharray="4 4" />

      <text x={626} y={124} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.tickTop}
      </text>
      <text x={626} y={190} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.tickZero}
      </text>
      <text x={626} y={291} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.tickBe}
      </text>
      <text x={626} y={324} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.tickBot}
      </text>

      {[0, 0.1, 0.15, 0.2, 0.25].map((rate, index) => {
        const x = xr(rate)
        return (
          <g key={`tick-${rate}`}>
            <line x1={x} y1={336} x2={x} y2={341} stroke="var(--ni-line-2)" />
            <text x={x} y={353} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
              {L.tickR[index]}
            </text>
          </g>
        )
      })}

      <line x1={746} y1={190} x2={746} y2={336} stroke="var(--ni-muted)" strokeDasharray="3 4" strokeOpacity={0.6} />
      <line x1={700.4} y1={120} x2={746} y2={Y0} stroke="var(--ni-mint)" strokeWidth={2.1} />
      <line x1={746} y1={Y0} x2={837.2} y2={320} stroke="var(--ni-red)" strokeWidth={2.1} />
      <circle cx={723.2} cy={153.33} r={3.4} fill="var(--ni-mint)" />
      <circle cx={746} cy={Y0} r={3.8} fill="var(--ni-amber)" />
      <circle cx={814.4} cy={286.67} r={3.4} fill="var(--ni-red)" />

      <text x={733} y={148} fontSize={9.5} fill="var(--ni-mint)">
        {L.point10}
      </text>
      <text x={738} y={204} textAnchor="end" fontSize={9.5} fill="var(--ni-amber)">
        {L.breakEven}
      </text>
      <text x={650} y={314} fontSize={9.5} fill="var(--ni-red)">
        {L.point20}
      </text>
      <text x={746} y={372} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.axisX}
      </text>
      <text x={582} y={396} fontSize={10} fill="var(--ni-ink)">
        {L.summary1}
      </text>
      <text x={582} y={414} fontSize={10} fill="var(--ni-muted)">
        {L.summary2}
      </text>
    </FigureFrame>
  )
}
