import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-six-field-capabilities.
 *
 * 1. FdeCapSixAbilityFigure — the six field capabilities as one evidence chain, with a feedback arrow from evaluation to framing and an export arrow to the next engagement (FIG. 1.1).
 * 2. FdeCapPracticeLadderFigure — a six-month practice ladder: focus, capability pair, evidence artifact, and a self-review gate per stage (FIG. 8.1).
 */

export function FdeCapSixAbilityFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '六项能力地图',
      title: '六项现场能力连成一条证据链，评测与复用把它闭合',
      label:
        '六项能力链示意图：访谈定义、方案设计、开发集成、端到端交付、评测迭代、资产复用依次相连，每项能力标注产出与证据工件；评测迭代有一条反馈箭头回到访谈定义，资产复用有一条输出箭头指向下一个项目；右上角标注 L1 协助、L2 独立、L3 被他人复用三级证据',
      caption:
        '六项能力首尾相接：前一项的证据工件成为后一项的输入，例如问题陈述与范围备忘进入方案设计，评测集与失败分类进入资产复用。评测迭代的失败样本回到问题界定重新确认范围；资产复用的模板与组件交给下一个项目，用配置替代定制。每项能力按 L1 协助、L2 独立、L3 被他人复用三级取证。',
      chainNote: '证据链：每项能力的证据工件，是下一项能力的输入',
      levels: 'L1 协助 · L2 独立 · L3 被他人复用',
      feedback: '反馈：失败样本回到界定',
      nextTitle: '下一个项目',
      nextSub: '配置替代定制',
      bottomNote: '反馈回路：评测中暴露的失败样本与新边界，回到问题界定重新确认范围',
      steps: [
        { n: '01', name: '访谈定义', out: '产出：问题陈述与范围', ev: '证据：访谈笔记、范围备忘' },
        { n: '02', name: '方案设计', out: '产出：方案与数据流', ev: '证据：方案文档、取舍表' },
        { n: '03', name: '开发集成', out: '产出：可运行切片', ev: '证据：仓库、接口与权限清单' },
        { n: '04', name: '端到端交付', out: '产出：生产系统与运维', ev: '证据：部署清单、运行手册' },
        { n: '05', name: '评测迭代', out: '产出：评测报告与阈值', ev: '证据：评测集、失败分类' },
        { n: '06', name: '资产复用', out: '产出：模板与组件', ev: '证据：采用记录、案例' },
      ],
    },
    {
      kicker: 'Six-capability map',
      title: 'Six field capabilities form one evidence chain, closed by evaluation and reuse',
      label:
        'Six-capability chain: interviews and framing, solution design, AI build and integration, end-to-end delivery, evaluation and iteration, and asset reuse connected in order, each block listing its output and evidence artifact. A feedback arrow runs from evaluation and iteration back to interviews and framing, and an export arrow runs from asset reuse to the next engagement. The top right lists three evidence levels: L1 assisted, L2 independent, L3 reused by others',
      caption:
        "The six capabilities connect end to end: each capability's evidence artifact becomes the next one's input. The problem statement and scope memo feed solution design; the eval set and failure taxonomy feed asset reuse. Failed samples from evaluation reopen problem framing, and templates and components from asset reuse go to the next engagement, replacing custom builds with configuration. Each capability is evidenced at one of three levels: L1 assisted, L2 independent, L3 reused by others.",
      chainNote: "Evidence chain: each capability's artifact is the next capability's input",
      levels: 'L1 assisted · L2 independent · L3 reused by others',
      feedback: 'Feedback: failures reopen scope',
      nextTitle: 'Next engagement',
      nextSub: 'configuration replaces custom build',
      bottomNote: 'Feedback loop: failures and new edge cases found in evaluation reopen problem framing',
      steps: [
        {
          n: '01',
          name: 'Interview & frame',
          out: 'Output: problem statement, scope',
          ev: 'Evidence: interview notes, scope memo',
        },
        {
          n: '02',
          name: 'Solution design',
          out: 'Output: design and data flow',
          ev: 'Evidence: design doc, trade-off table',
        },
        {
          n: '03',
          name: 'Build & integrate',
          out: 'Output: working slice',
          ev: 'Evidence: repo, API and permission list',
        },
        {
          n: '04',
          name: 'End-to-end delivery',
          out: 'Output: production system & ops',
          ev: 'Evidence: deploy checklist, runbook',
        },
        {
          n: '05',
          name: 'Evaluate & iterate',
          out: 'Output: eval report, thresholds',
          ev: 'Evidence: eval set, failure taxonomy',
        },
        {
          n: '06',
          name: 'Reuse assets',
          out: 'Output: templates, components',
          ev: 'Evidence: adoption log, case study',
        },
      ],
    },
  )

  const positions = [
    { x: 16, y: 44 },
    { x: 316, y: 44 },
    { x: 616, y: 44 },
    { x: 616, y: 208 },
    { x: 316, y: 208 },
    { x: 16, y: 208 },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={430}>
      <ArrowDefs id="fde-cap-six" />
      <text x={16} y={28} fontSize={10} fill="var(--ni-muted)">
        {L.chainNote}
      </text>
      <text x={884} y={28} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)" className="art-fig-mono">
        {L.levels}
      </text>
      {L.steps.map((step, i) => {
        const { x, y } = positions[i]
        return (
          <g key={step.n}>
            <rect x={x} y={y} width={268} height={120} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 14} y={y + 24} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
              {step.n}
            </text>
            <text x={x + 14} y={y + 47} fontSize={13} fill="var(--ni-ink)">
              {step.name}
            </text>
            <text x={x + 14} y={y + 68} fontSize={10} fill="var(--ni-muted)">
              {step.out}
            </text>
            <rect
              x={x + 8}
              y={y + 82}
              width={252}
              height={30}
              fill="var(--ni-mint)"
              fillOpacity={0.12}
              stroke="var(--ni-mint)"
              strokeOpacity={0.45}
            />
            <text x={x + 134} y={y + 101} fontSize={9.5} textAnchor="middle" fill="var(--ni-ink)">
              {step.ev}
            </text>
          </g>
        )
      })}
      <SvgArrow id="fde-cap-six" d="M 284 104 L 312 104" tone="mint" width={1.4} />
      <SvgArrow id="fde-cap-six" d="M 584 104 L 612 104" tone="mint" width={1.4} />
      <SvgArrow id="fde-cap-six" d="M 750 164 L 750 204" tone="mint" width={1.4} />
      <SvgArrow id="fde-cap-six" d="M 616 268 L 588 268" tone="mint" width={1.4} />
      <SvgArrow id="fde-cap-six" d="M 316 268 L 288 268" tone="mint" width={1.4} />
      <SvgArrow
        id="fde-cap-six"
        d="M 450 208 L 450 192 L 150 192 L 150 168"
        tone="amber"
        width={1.3}
        dashed
        opacity={0.65}
      />
      <text x={300} y={184} fontSize={9.5} textAnchor="middle" fill="var(--ni-amber)">
        {L.feedback}
      </text>
      <SvgArrow id="fde-cap-six" d="M 150 328 L 150 350" tone="mint" width={1.4} />
      <rect
        x={16}
        y={352}
        width={268}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={150} y={371} fontSize={11.5} textAnchor="middle" fill="var(--ni-ink)">
        {L.nextTitle}
      </text>
      <text x={150} y={388} fontSize={9.5} textAnchor="middle" fill="var(--ni-muted)">
        {L.nextSub}
      </text>
      <text x={16} y={418} fontSize={9.5} fill="var(--ni-muted)">
        {L.bottomNote}
      </text>
    </FigureFrame>
  )
}

export function FdeCapPracticeLadderFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '六个月训练节奏',
      title: '六个月三级台阶：每阶段一组能力、一份证据、一道自检门',
      label:
        '六个月训练阶梯：三列分别为第 1–2 月、第 3–4 月、第 5–6 月，四行分别为练习重点、能力组合、产出证据与自检门。顶部标注假设示例：每周投入 6–8 小时，共 26 周；每列末尾有一道自检门 G1、G2、G3',
      caption:
        '每个阶段两个月，覆盖两项能力并产出一组可检查的证据，阶段结束通过一道自检门才进入下一阶段。第 1–2 月练访谈定义与方案设计，第 3–4 月练开发集成与端到端交付，第 5–6 月练评测迭代与资产复用。顶部的时间预算为假设示例，可按个人可支配时间同比例缩放。',
      assumption: '假设示例：每周投入 6–8 小时，共 26 周',
      lanes: {
        focus: '练习重点',
        pair: '能力组合',
        evidence: '产出证据',
        gate: '自检门',
      },
      stages: [
        {
          header: '阶段一 · 第 1–2 月',
          focus: ['完成 3 次模拟访谈，整理问题陈述', '写 1 份范围备忘与方案取舍表'],
          pair: ['能力一 访谈定义', '能力二 方案设计'],
          evidence: ['访谈笔记、问题陈述、范围备忘'],
          gate: ['自检门 G1：问题陈述有证据', '范围有边界'],
        },
        {
          header: '阶段二 · 第 3–4 月',
          focus: ['在模拟或开源数据上开发 RAG/工作流切片', '部署到私有化环境并演练回滚与交接'],
          pair: ['能力三 开发集成', '能力四 端到端交付'],
          evidence: ['可运行仓库、部署清单、运行手册'],
          gate: ['自检门 G2：切片在真实环境跑通', '可回滚'],
        },
        {
          header: '阶段三 · 第 5–6 月',
          focus: ['建立评测集与失败分类，完成 2 轮迭代', '把一项资产交给同伴使用并记录采用'],
          pair: ['能力五 评测迭代', '能力六 资产复用'],
          evidence: ['评测报告、失败分类、采用记录'],
          gate: ['自检门 G3：阈值达标', '资产被他人独立复用'],
        },
      ],
      bottomNote: '每个阶段结束做一次自检；未通过就延长该阶段，不进入下一阶段',
    },
    {
      kicker: 'Six-month rhythm',
      title: 'A six-month ladder: one capability pair, one evidence set, one gate per stage',
      label:
        'Six-month practice ladder: three columns for months 1–2, 3–4, and 5–6, and four rows for practice focus, capability pair, evidence artifact, and self-review gate. A top label marks the time budget as a hypothetical example of 6–8 hours per week over 26 weeks; each stage ends with a gate labelled G1, G2, or G3',
      caption:
        'Each two-month stage covers two capabilities and produces one set of checkable evidence; a self-review gate must pass before the next stage starts. Months 1–2 cover problem framing and solution design, months 3–4 cover AI build and delivery, and months 5–6 cover evaluation and asset reuse. The weekly time budget at the top is a hypothetical example and can be scaled to the time a reader has.',
      assumption: 'Hypothetical example: 6–8 hours per week, 26 weeks',
      lanes: {
        focus: 'Practice focus',
        pair: 'Capability pair',
        evidence: 'Evidence artifact',
        gate: 'Self-review gate',
      },
      stages: [
        {
          header: 'Stage 1 · Months 1–2',
          focus: ['Run 3 mock interviews; write a', 'problem statement and scope memo'],
          pair: ['Capability 1: Problem framing', 'Capability 2: Solution design'],
          evidence: ['Interview notes, problem statement,', 'scope memo'],
          gate: ['Gate G1: evidence for the problem,', 'scope has a boundary'],
        },
        {
          header: 'Stage 2 · Months 3–4',
          focus: ['Build a RAG or workflow slice on', 'open data; deploy and test rollback'],
          pair: ['Capability 3: AI build & integration', 'Capability 4: End-to-end delivery'],
          evidence: ['Working repo, deploy checklist,', 'runbook'],
          gate: ['Gate G2: slice runs in a real', 'environment; rollback verified'],
        },
        {
          header: 'Stage 3 · Months 5–6',
          focus: ['Build an eval set and failure taxonomy,', "run 2 iterations; log a peer's reuse"],
          pair: ['Capability 5: Evaluate & iterate', 'Capability 6: Reuse assets'],
          evidence: ['Eval report, failure taxonomy,', 'adoption log'],
          gate: ['Gate G3: thresholds met; asset', 'reused without the author'],
        },
      ],
      bottomNote: 'Run a self-review at the end of each stage; if a gate fails, extend the stage before moving on',
    },
  )

  const colX = [134, 386, 638]
  const colW = 242
  const rows = [
    { key: 'focus' as const, y: 96, h: 74, font: 9.8, gap: 20 },
    { key: 'pair' as const, y: 180, h: 52, font: 9.5, gap: 19 },
    { key: 'evidence' as const, y: 242, h: 52, font: 9.5, gap: 19 },
    { key: 'gate' as const, y: 310, h: 56, font: 9.5, gap: 19 },
  ]

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={406}>
      <ArrowDefs id="fde-cap-ladder" />
      <rect
        x={16}
        y={14}
        width={344}
        height={26}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={188} y={31} fontSize={9.8} textAnchor="middle" fill="var(--ni-amber)">
        {L.assumption}
      </text>
      {L.stages.map((stage, i) => (
        <g key={stage.header}>
          <rect x={colX[i]} y={50} width={colW} height={36} fill="var(--ni-panel)" stroke="var(--ni-line)" />
          <text x={colX[i] + 12} y={73} fontSize={11.5} fill="var(--ni-ink)">
            {stage.header}
          </text>
        </g>
      ))}
      {rows.map((row) => {
        const isGate = row.key === 'gate'
        return (
          <g key={row.key}>
            <rect
              x={16}
              y={row.y}
              width={110}
              height={row.h}
              fill={isGate ? 'var(--ni-amber)' : 'var(--ni-panel)'}
              fillOpacity={isGate ? 0.12 : undefined}
              stroke={isGate ? 'var(--ni-amber)' : 'var(--ni-line)'}
              strokeOpacity={isGate ? 0.45 : undefined}
            />
            <text
              x={71}
              y={row.y + row.h / 2 + 3.5}
              fontSize={10.5}
              textAnchor="middle"
              fill={isGate ? 'var(--ni-amber)' : 'var(--ni-muted)'}
            >
              {L.lanes[row.key]}
            </text>
            {L.stages.map((stage, i) => {
              const lines = stage[row.key]
              const first = row.y + row.h / 2 + 3 - ((lines.length - 1) * row.gap) / 2
              return (
                <g key={stage.header}>
                  <rect
                    x={colX[i]}
                    y={row.y}
                    width={colW}
                    height={row.h}
                    fill={isGate ? 'var(--ni-amber)' : 'var(--ni-bg)'}
                    fillOpacity={isGate ? 0.12 : undefined}
                    stroke={isGate ? 'var(--ni-amber)' : 'var(--ni-line)'}
                    strokeOpacity={isGate ? 0.45 : undefined}
                  />
                  {lines.map((line, li) => (
                    <text key={line} x={colX[i] + 12} y={first + li * row.gap} fontSize={row.font} fill="var(--ni-ink)">
                      {line}
                    </text>
                  ))}
                </g>
              )
            })}
          </g>
        )
      })}
      {colX.map((x) => (
        <SvgArrow key={x} id="fde-cap-ladder" d={`M ${x + 121} 294 L ${x + 121} 308`} tone="amber" width={1.2} />
      ))}
      <text x={16} y={390} fontSize={9.5} fill="var(--ni-muted)">
        {L.bottomNote}
      </text>
    </FigureFrame>
  )
}
