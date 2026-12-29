import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-delivery-toolkit.
 *
 * 1. FdeKitArtifactChainFigure — the eight delivery artifacts in hand-off order with owner/sign-off roles and three acceptance gates (FIG. 1.1).
 * 2. FdeKitNinetyDayFigure — a 90-day swimlane across three phases for artifacts, gates, and the hypothetical customer's involvement (FIG. 10.1).
 */

interface ChainStep {
  n: string
  name: string[]
  sign: string[]
}

function centeredLines(
  x: number,
  y: number,
  w: number,
  h: number,
  lines: string[],
  size: number,
  fill: string,
  gap = 3,
) {
  const total = lines.length * size + (lines.length - 1) * gap
  let cursor = y + h / 2 - total / 2
  return lines.map((line, index) => {
    cursor += size
    const baseline = cursor - size * 0.24
    cursor += gap
    return (
      <text key={`${index}-${line}`} x={x + w / 2} y={baseline} textAnchor="middle" fontSize={size} fill={fill}>
        {line}
      </text>
    )
  })
}

function gateDiamond(cx: number, cy: number, label: string, size = 13) {
  return (
    <g key={`${cx}-${cy}`}>
      <polygon
        points={`${cx},${cy - size} ${cx + size},${cy} ${cx},${cy + size} ${cx - size},${cy}`}
        fill="var(--ni-bg)"
        stroke="var(--ni-amber)"
        strokeWidth={1.2}
      />
      <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {label}
      </text>
    </g>
  )
}

export function FdeKitArtifactChainFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '八份交付物链路',
      title: '八份交付物首尾相接，三道验收门把关',
      label:
        '八份交付物链路图：访谈提纲与场景清单、优先级与 ROI 打分表、范围与验收备忘、POC 方案与验收标准、集成与权限清单、评测集与测试报告、部署运维手册、培训交接与复盘依次相连，每张卡片标注主责与签字角色；POC 方案之后、评测报告之后与培训交接之后各有一道菱形验收门 G1、G2、G3；复盘回流更新模板与产品提案',
      caption:
        '八份交付物都是活文档：上一份的输出是下一份的输入，变更保留版本记录并通知下游。G1（第 30 天）在 POC 方案之后决定继续、调整或停止；G2（第 60 天）在评测报告之后评审试点；G3（第 90 天）在培训交接之后完成验收与移交。复盘回流再更新模板与产品提案。',
      topNote: '每份交付物都是活文档：上一份的输出是下一份的输入，变更保留版本记录',
      owner: '主责：FDE',
      gates: ['G1', 'G2', 'G3'],
      feedback: '复盘回流：更新模板与产品提案',
      legend: '◆ G1 第 30 天：界定与 POC 决策 · ◆ G2 第 60 天：试点评审 · ◆ G3 第 90 天：验收与移交',
      steps: [
        { n: '01', name: ['访谈提纲与场景清单'], sign: ['确认：业务负责人与一线主管'] },
        { n: '02', name: ['优先级与 ROI 打分表'], sign: ['签字：业务负责人'] },
        { n: '03', name: ['范围与验收备忘'], sign: ['签字：业务负责人、客户 IT'] },
        { n: '04', name: ['POC 方案与验收标准'], sign: ['签字：业务负责人、客户 IT'] },
        { n: '05', name: ['集成与权限清单'], sign: ['签字：客户 IT 与安全负责人'] },
        { n: '06', name: ['评测集与测试报告'], sign: ['评审：业务负责人'] },
        { n: '07', name: ['部署运维手册'], sign: ['签字：客户运维负责人'] },
        { n: '08', name: ['培训交接与复盘'], sign: ['确认：客户运维与业务负责人'] },
      ] as ChainStep[],
    },
    {
      kicker: 'Eight-artifact chain',
      title: 'Eight living artifacts hand off in order through three acceptance gates',
      label:
        'Eight-artifact chain: interview outline and scenario inventory, priority and ROI scorecard, scope and acceptance memo, POC plan and acceptance criteria, integration and permission checklist, eval set and test report, deployment and operations runbook, and training handover and retrospective connected in order, each card naming its owner and sign-off role; three diamond gates G1, G2, and G3 sit after the POC plan, after the eval report, and after the training handover; a retrospective loop updates templates and product feedback',
      caption:
        "All eight artifacts are living documents: each output becomes the next artifact's input, and changes keep a version record and notify downstream owners. G1 (Day 30) follows the POC plan and decides go, iterate, or stop; G2 (Day 60) follows the eval report and reviews the pilot; G3 (Day 90) follows the training handover and closes acceptance and handover. The retrospective then updates templates and product feedback.",
      topNote: 'Every artifact is a living document: each output feeds the next, and changes keep a version record',
      owner: 'Owner: FDE',
      gates: ['G1', 'G2', 'G3'],
      feedback: 'Retrospective: update templates and product brief',
      legend:
        '◆ G1 Day 30: framing and POC decision · ◆ G2 Day 60: pilot review · ◆ G3 Day 90: acceptance and handover',
      steps: [
        {
          n: '01',
          name: ['Interview outline', '& scenario inventory'],
          sign: ['Confirm: business lead,', 'and frontline supervisor'],
        },
        { n: '02', name: ['Priority & ROI scorecard'], sign: ['Sign-off: business lead'] },
        { n: '03', name: ['Scope and', 'acceptance memo'], sign: ['Sign-off: business lead,', 'client IT'] },
        { n: '04', name: ['POC plan and', 'acceptance criteria'], sign: ['Sign-off: business lead,', 'client IT'] },
        { n: '05', name: ['Integration and', 'permission list'], sign: ['Sign-off: client IT', 'and security'] },
        { n: '06', name: ['Eval set and', 'test report'], sign: ['Review: business lead'] },
        { n: '07', name: ['Deployment and', 'operations runbook'], sign: ['Sign-off: client ops'] },
        { n: '08', name: ['Training handover', 'and retrospective'], sign: ['Confirm: client ops,', 'business lead'] },
      ] as ChainStep[],
    },
  )

  const positions = [
    { x: 32, y: 46 },
    { x: 252, y: 46 },
    { x: 472, y: 46 },
    { x: 692, y: 46 },
    { x: 692, y: 246 },
    { x: 472, y: 246 },
    { x: 252, y: 246 },
    { x: 32, y: 246 },
  ]
  const cardW = 176
  const cardH = 136

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={484}>
      <ArrowDefs id="fde-kit-chain" />
      <text x={16} y={26} fontSize={10} fill="var(--ni-muted)">
        {L.topNote}
      </text>
      {L.steps.map((step, i) => {
        const { x, y } = positions[i]
        const signTotal = step.sign.length * 10 + (step.sign.length - 1) * 3
        let signCursor = y + 96 + 16 - signTotal / 2
        return (
          <g key={step.n}>
            <rect x={x} y={y} width={cardW} height={cardH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 12} y={y + 22} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
              {step.n}
            </text>
            {step.name.map((line, li) => (
              <text key={line} x={x + 12} y={y + 44 + li * 17} fontSize={12} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            <line
              x1={x + 12}
              y1={y + 73}
              x2={x + cardW - 12}
              y2={y + 73}
              stroke="var(--ni-line)"
              strokeOpacity={0.45}
            />
            <text x={x + 12} y={y + 88} fontSize={10} fill="var(--ni-muted)">
              {L.owner}
            </text>
            <rect
              x={x + 8}
              y={y + 96}
              width={cardW - 16}
              height={32}
              fill="var(--ni-mint)"
              fillOpacity={0.12}
              stroke="var(--ni-mint)"
              strokeOpacity={0.45}
            />
            {step.sign.map((line) => {
              signCursor += 10
              const baseline = signCursor - 10 * 0.24
              signCursor += 3
              return (
                <text key={line} x={x + cardW / 2} y={baseline} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
                  {line}
                </text>
              )
            })}
          </g>
        )
      })}
      <SvgArrow id="fde-kit-chain" d="M 208 114 L 252 114" tone="mint" width={1.4} />
      <SvgArrow id="fde-kit-chain" d="M 428 114 L 472 114" tone="mint" width={1.4} />
      <SvgArrow id="fde-kit-chain" d="M 648 114 L 692 114" tone="mint" width={1.4} />
      <SvgArrow id="fde-kit-chain" d="M 780 182 L 780 246" tone="mint" width={1.4} />
      <SvgArrow id="fde-kit-chain" d="M 692 314 L 648 314" tone="mint" width={1.4} />
      <SvgArrow id="fde-kit-chain" d="M 472 314 L 428 314" tone="mint" width={1.4} />
      <SvgArrow id="fde-kit-chain" d="M 252 314 L 208 314" tone="mint" width={1.4} />
      <SvgArrow id="fde-kit-chain" d="M 120 382 L 120 408" tone="mint" width={1.4} />
      {gateDiamond(780, 214, L.gates[0])}
      {gateDiamond(450, 314, L.gates[1])}
      {gateDiamond(120, 421, L.gates[2])}
      <SvgArrow id="fde-kit-chain" d="M 133 421 L 146 421" tone="mint" width={1.2} dashed opacity={0.65} />
      <rect
        x={146}
        y={407}
        width={300}
        height={28}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={156} y={425} fontSize={10} fill="var(--ni-ink)">
        {L.feedback}
      </text>
      <text x={16} y={462} fontSize={10} fill="var(--ni-muted)">
        {L.legend}
      </text>
    </FigureFrame>
  )
}

export function FdeKitNinetyDayFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '90 天三阶段',
      title: '90 天三阶段：交付物、验收门与客户参与三条泳道',
      label:
        '90 天泳道图：三列分别为第 1–30 天界定与 POC 方案、第 31–60 天搭建与试点、第 61–90 天验收、培训与移交；三条泳道分别为产出交付物、验收门与客户参与。第 1–30 天产出访谈提纲、打分表、范围与验收备忘与 POC 方案，第 30 天过 G1 界定与 POC 决策；第 31–60 天产出集成与权限清单与评测报告，第 60 天过 G2 试点评审；第 61–90 天产出部署运维手册与培训交接与复盘，第 90 天过 G3 验收与移交；顶部标注为假设示例',
      caption:
        '三阶段各约 30 天，每阶段结束过一道验收门：G1 决定继续、调整或停止，G2 评审试点指标，G3 签署验收与移交。客户参与按阶段推进：业务负责人与一线主管参加访谈并确认范围，IT 开通权限与测试环境，业务骨干参加试点，运维参加部署与回滚演练并接收手册。顶部标注为假设示例，日期与时长可按项目调整。',
      assumption: '假设示例：90 天节奏与日期可按项目调整',
      lanes: {
        artifacts: '产出交付物',
        gate: '验收门',
        customer: ['客户参与'],
      },
      phases: [
        {
          header: '阶段一 · 第 1–30 天',
          sub: '界定与 POC 方案',
          artifacts: [
            { n: '01', name: '访谈提纲与场景清单' },
            { n: '02', name: '优先级与 ROI 打分表' },
            { n: '03', name: '范围与验收备忘' },
            { n: '04', name: 'POC 方案与验收标准' },
          ],
          gate: { id: 'G1', day: 'G1 · 第 30 天', rule: '界定与 POC 决策' },
          customer: ['业务负责人与一线主管参加访谈', '确认场景清单、范围与验收口径', '签字确认 POC 方案'],
        },
        {
          header: '阶段二 · 第 31–60 天',
          sub: '搭建与试点',
          artifacts: [
            { n: '05', name: '集成与权限清单' },
            { n: '06', name: '评测集与测试报告' },
          ],
          gate: { id: 'G2', day: 'G2 · 第 60 天', rule: '试点评审' },
          customer: ['IT 开通账号、权限与测试环境', '业务骨干参加试点并每周反馈'],
        },
        {
          header: '阶段三 · 第 61–90 天',
          sub: '验收、培训与移交',
          artifacts: [
            { n: '07', name: '部署运维手册' },
            { n: '08', name: '培训交接与复盘' },
          ],
          gate: { id: 'G3', day: 'G3 · 第 90 天', rule: '验收、培训与移交' },
          customer: ['运维参加部署与回滚演练', '业务与一线人员参加培训', '签字验收并接收运维手册'],
        },
      ],
      bottomNote: '任一门未通过：延长当前阶段或缩小范围，不进入下一阶段',
    },
    {
      kicker: '90-day phases',
      title: '90 days in three phases: artifacts, gates, and customer involvement',
      label:
        '90-day swimlane: three columns for Days 1–30 framing and POC plan, Days 31–60 build and pilot, and Days 61–90 acceptance, training, and handover; three lanes for artifacts produced, gates, and customer involvement. Days 1–30 produce the interview outline, scorecard, scope and acceptance memo, and POC plan, passing gate G1 on Day 30; Days 31–60 produce the integration and permission checklist and the eval report, passing gate G2 on Day 60; Days 61–90 produce the deployment and operations runbook and the training handover and retrospective, passing gate G3 on Day 90. A top label marks the timeline as a hypothetical example',
      caption:
        'Each phase lasts about 30 days and ends with an acceptance gate: G1 decides go, iterate, or stop; G2 reviews the pilot metrics; G3 signs acceptance and handover. Customer involvement moves phase by phase: the business lead and frontline supervisors join interviews and confirm scope, IT opens accounts and a test environment, pilot users join weekly reviews, and ops joins deployment and rollback drills and receives the runbook. The top label marks the timeline as a hypothetical example whose dates and durations adapt to the project.',
      assumption: 'Hypothetical example: 90-day rhythm, dates adapt to the project',
      lanes: {
        artifacts: 'Artifacts',
        gate: 'Gate',
        customer: ['Customer', 'involvement'],
      },
      phases: [
        {
          header: 'Phase 1 · Days 1–30',
          sub: 'Framing and POC plan',
          artifacts: [
            { n: '01', name: 'Interview outline & scenarios' },
            { n: '02', name: 'Priority & ROI scorecard' },
            { n: '03', name: 'Scope & acceptance memo' },
            { n: '04', name: 'POC plan & acceptance criteria' },
          ],
          gate: { id: 'G1', day: 'G1 · Day 30', rule: 'Framing and POC decision' },
          customer: [
            'Business lead and frontline staff',
            'join interviews; confirm scope,',
            'acceptance criteria and POC plan',
          ],
        },
        {
          header: 'Phase 2 · Days 31–60',
          sub: 'Build and pilot',
          artifacts: [
            { n: '05', name: 'Integration & permissions' },
            { n: '06', name: 'Eval set & test report' },
          ],
          gate: { id: 'G2', day: 'G2 · Day 60', rule: 'Pilot review' },
          customer: ['IT opens accounts, permissions', 'and a test environment; pilot', 'users join weekly reviews'],
        },
        {
          header: 'Phase 3 · Days 61–90',
          sub: 'Acceptance and handover',
          artifacts: [
            { n: '07', name: 'Deployment & ops runbook' },
            { n: '08', name: 'Handover & retrospective' },
          ],
          gate: { id: 'G3', day: 'G3 · Day 90', rule: 'Acceptance and handover' },
          customer: ['Ops joins deploy and rollback', 'drills; business and frontline', 'staff train; sign acceptance'],
        },
      ],
      bottomNote: 'If a gate fails, extend the phase or narrow scope before moving on',
    },
  )

  const colX = [156, 404, 652]
  const colW = 232
  const artifactY = 106
  const artifactH = 118
  const gateY = 232
  const gateH = 66
  const customerY = 306
  const customerH = 88

  return (
    <FigureFrame fig="FIG. 10.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={440}>
      <ArrowDefs id="fde-kit-ninety" />
      <rect
        x={16}
        y={12}
        width={420}
        height={26}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={226} y={29} fontSize={10} textAnchor="middle" fill="var(--ni-amber)">
        {L.assumption}
      </text>
      {L.phases.map((phase, i) => (
        <g key={phase.header}>
          <rect x={colX[i]} y={50} width={colW} height={46} fill="var(--ni-panel)" stroke="var(--ni-line)" />
          <text x={colX[i] + 12} y={71} fontSize={11.5} fill="var(--ni-ink)">
            {phase.header}
          </text>
          <text x={colX[i] + 12} y={87} fontSize={10} fill="var(--ni-muted)">
            {phase.sub}
          </text>
        </g>
      ))}
      <SvgArrow id="fde-kit-ninety" d="M 389 73 L 402 73" tone="mint" width={1.3} />
      <SvgArrow id="fde-kit-ninety" d="M 637 73 L 650 73" tone="mint" width={1.3} />
      <rect x={16} y={artifactY} width={130} height={artifactH} fill="var(--ni-panel)" stroke="var(--ni-line)" />
      {centeredLines(16, artifactY, 130, artifactH, [L.lanes.artifacts], 10.5, 'var(--ni-muted)')}
      <rect
        x={16}
        y={gateY}
        width={130}
        height={gateH}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      {centeredLines(16, gateY, 130, gateH, [L.lanes.gate], 10.5, 'var(--ni-amber)')}
      <rect x={16} y={customerY} width={130} height={customerH} fill="var(--ni-panel)" stroke="var(--ni-line)" />
      {centeredLines(16, customerY, 130, customerH, L.lanes.customer, 10.5, 'var(--ni-muted)')}
      {L.phases.map((phase, i) => {
        const x = colX[i]
        const step = artifactH / phase.artifacts.length
        return (
          <g key={phase.header}>
            <rect x={x} y={artifactY} width={colW} height={artifactH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            {phase.artifacts.map((item, k) => {
              const baseline = artifactY + step * (k + 0.5) + 3.5
              return (
                <g key={item.n}>
                  <text x={x + 12} y={baseline} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
                    {item.n}
                  </text>
                  <text x={x + 32} y={baseline} fontSize={10} fill="var(--ni-ink)">
                    {item.name}
                  </text>
                </g>
              )
            })}
            <rect
              x={x}
              y={gateY}
              width={colW}
              height={gateH}
              fill="var(--ni-amber)"
              fillOpacity={0.12}
              stroke="var(--ni-amber)"
              strokeOpacity={0.45}
            />
            {gateDiamond(x + 28, gateY + 33, phase.gate.id)}
            <text x={x + 50} y={gateY + 28} fontSize={11} fill="var(--ni-ink)">
              {phase.gate.day}
            </text>
            <text x={x + 50} y={gateY + 45} fontSize={10} fill="var(--ni-muted)">
              {phase.gate.rule}
            </text>
            <rect x={x} y={customerY} width={colW} height={customerH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            {centeredLines(x, customerY, colW, customerH, phase.customer, 10, 'var(--ni-ink)', 10)}
          </g>
        )
      })}
      <text x={16} y={418} fontSize={10} fill="var(--ni-muted)">
        {L.bottomNote}
      </text>
    </FigureFrame>
  )
}
