import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-frontier-capabilities-2026.
 *
 * 1. Frontier26ThresholdFigure — delegation threshold: total cost against error loss L at 20% and 30% failure (FIG. 2.1).
 * 2. Frontier26AcceptanceGapFigure — three acceptance mismatches, the capability–acceptance gap, and four product actions (FIG. 3.1).
 * 3. Frontier26AdoptionGatesFigure — adoption stages, three pre-rollout gates, the return path, counterexamples and monitoring (FIG. 8.1).
 */

const frontierTone = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
} as const

export function Frontier26ThresholdFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '委托阈值算例',
      title: '错误损失多大时，AI 方案反而更贵',
      label:
        '按 2.3 节假设算例绘制的成本图：横轴为单次错误损失 L（0 到 240 元），纵轴为方案总成本（元）；20% 失败率直线 32 + 0.2L 与 60 元人工基线交于 L = 140 元，30% 失败率直线 36 + 0.3L 与基线交于 L = 80 元',
      caption:
        '按 2.3 节的假设算例：人工 30 分钟，AI 执行 2 分钟，人工审查 10 分钟，失败后返工 20 分钟，内部成本 2 元/分钟，人工方案固定为 60 元。失败率 20% 时 AI 方案总成本为 32 + 0.2L，L = 140 元时与人工持平；失败率升到 30% 后为 36 + 0.3L，临界点左移到 L = 80 元，可承受的错误损失随失败率上升而下降。',
      yAxis: 'AI 方案总成本（元）',
      xAxis: '单次错误损失 L（元）',
      manual: '人工方案 60 元',
      line20: '失败率 20%：32 + 0.2L',
      line30: '失败率 30%：36 + 0.3L',
      cross80: 'L = 80 元',
      cross140: 'L = 140 元',
      cheaper: '60 元线以下：AI 方案更省',
      timeTag: '时间账（分钟）',
      timeManual: '纯人工：30 分钟',
      timeAi: 'AI 方案：2 + 10 + 0.2 × 20 = 16（分钟）',
      timeNote: '只算时间，会漏掉失败后的错误后果',
      costTag: '成本方程（元）',
      costManual: '人工方案：30 × 2 = 60',
      costAi: '20% 失败：24 + 0.2 × (40 + L) = 32 + 0.2L',
      costAi30: '30% 失败：24 + 0.3 × (40 + L) = 36 + 0.3L',
      costNote: '固定成本 24 元，返工人工成本 40 元',
      takeTag: '怎么读',
      takeTitle: '错误损失上升，委托层级应更浅',
      takeNote1: 'L = 0 时：AI 方案 32 元，省 28 元',
      takeNote2: '失败率 20%：L 超过 140 元后人工更省',
      takeNote3: '失败率 30%：临界点左移到 80 元',
      foot: '假设算例：参数与内部成本 2 元/分钟取自 2.3 节，不代表真实业务数据。',
    },
    {
      kicker: 'Delegation threshold',
      title: 'When error loss makes the AI option cost more',
      label:
        'Cost chart from the worked example in Section 2.3: x axis is single-error loss L from 0 to 240 CNY, y axis is total cost in CNY; the 20% failure line 32 + 0.2L crosses the 60 CNY manual baseline at L = 140 CNY, and the 30% failure line 36 + 0.3L crosses it at L = 80 CNY',
      caption:
        'Using the assumptions in Section 2.3: 30 minutes of manual work, 2 minutes of AI execution, 10 minutes of human review, 20 minutes of rework after failure, and an internal cost of 2 CNY per minute, so the manual baseline is fixed at 60 CNY. At a 20% failure rate the AI total is 32 + 0.2L and breaks even with manual work at L = 140 CNY; at 30% it becomes 36 + 0.3L and the crossing moves left to L = 80 CNY, so the tolerable error loss falls as the failure rate rises.',
      yAxis: 'AI total cost (CNY)',
      xAxis: 'Single-error loss L (CNY)',
      manual: 'Manual baseline: 60 CNY',
      line20: '20% failure: 32 + 0.2L',
      line30: '30% failure: 36 + 0.3L',
      cross80: 'L = 80 CNY',
      cross140: 'L = 140 CNY',
      cheaper: 'Below the 60 CNY line: AI is cheaper',
      timeTag: 'TIME ACCOUNT (MINUTES)',
      timeManual: 'Manual only: 30 minutes',
      timeAi: 'AI option: 2 + 10 + 0.2 × 20 = 16 min',
      timeNote: 'Time alone ignores the cost of a failure',
      costTag: 'COST EQUATIONS (CNY)',
      costManual: 'Manual: 30 × 2 = 60',
      costAi: '20% failure: 24 + 0.2 × (40 + L) = 32 + 0.2L',
      costAi30: '30% failure: 24 + 0.3 × (40 + L) = 36 + 0.3L',
      costNote: 'Fixed cost 24 CNY; rework labour 40 CNY',
      takeTag: 'HOW TO READ IT',
      takeTitle: 'Higher loss → shallower delegation',
      takeNote1: 'At L = 0: AI costs 32 CNY, saving 28',
      takeNote2: '20% failure: manual wins once L passes 140',
      takeNote3: '30% failure: the crossing moves left to 80',
      foot: 'Illustrative example: parameters and the 2 CNY/min internal cost come from Section 2.3, not real business data.',
    },
  )

  const xL = 68
  const xR = 548
  const yT = 52
  const yB = 336
  const xOf = (loss: number) => xL + (loss / 240) * (xR - xL)
  const yOf = (cost: number) => yB - (cost / 110) * (yB - yT)
  const yTicks = [0, 20, 40, 60, 80, 100]
  const xTicks = [0, 40, 80, 120, 160, 200, 240]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <ArrowDefs id="frontier26-threshold" />

      <text x={xL} y={36} fontSize={10.5} fill="var(--ni-muted)">
        {L.yAxis}
      </text>

      {yTicks.map((cost) => (
        <g key={`y-${cost}`}>
          <line x1={xL} y1={yOf(cost)} x2={xR} y2={yOf(cost)} stroke="var(--ni-line-2)" />
          <text
            x={xL - 8}
            y={yOf(cost) + 3.5}
            textAnchor="end"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {cost}
          </text>
        </g>
      ))}
      {xTicks.map((loss) => (
        <g key={`x-${loss}`}>
          <line x1={xOf(loss)} y1={yT} x2={xOf(loss)} y2={yB} stroke="var(--ni-line-2)" />
          <text
            x={xOf(loss)}
            y={yB + 18}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {loss}
          </text>
        </g>
      ))}

      <line x1={xL} y1={yT} x2={xL} y2={yB} stroke="var(--ni-line)" />
      <line x1={xL} y1={yB} x2={xR} y2={yB} stroke="var(--ni-line)" />

      <line
        x1={xL}
        y1={yOf(60)}
        x2={xR}
        y2={yOf(60)}
        stroke="var(--ni-ink)"
        strokeWidth={1.2}
        strokeDasharray="5 4"
        strokeOpacity={0.6}
      />
      <text x={xL + 8} y={yOf(60) - 9} fontSize={10} fill="var(--ni-ink)">
        {L.manual}
      </text>

      <line x1={xOf(80)} y1={yOf(60)} x2={xOf(80)} y2={yB} stroke="var(--ni-line)" strokeDasharray="3 4" />
      <line x1={xOf(140)} y1={yOf(60)} x2={xOf(140)} y2={yB} stroke="var(--ni-line)" strokeDasharray="3 4" />

      <line x1={xOf(0)} y1={yOf(32)} x2={xOf(240)} y2={yOf(80)} stroke="var(--ni-mint)" strokeWidth={2.2} />
      <line x1={xOf(0)} y1={yOf(36)} x2={xOf(240)} y2={yOf(108)} stroke="var(--ni-amber)" strokeWidth={2.2} />

      <text x={xR - 4} y={48} textAnchor="end" fontSize={10} fill="var(--ni-amber)">
        {L.line30}
      </text>
      <text x={xR - 4} y={122} textAnchor="end" fontSize={10} fill="var(--ni-mint)">
        {L.line20}
      </text>

      <circle cx={xOf(140)} cy={yOf(60)} r={4} fill="var(--ni-mint)" stroke="var(--ni-bg)" strokeWidth={1.2} />
      <circle cx={xOf(80)} cy={yOf(60)} r={4} fill="var(--ni-amber)" stroke="var(--ni-bg)" strokeWidth={1.2} />
      <text x={xOf(140) + 10} y={yOf(60) + 22} fontSize={10.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.cross140}
      </text>
      <text
        x={xOf(80) - 10}
        y={yOf(60) + 22}
        textAnchor="end"
        fontSize={10.2}
        fill="var(--ni-amber)"
        className="art-fig-mono"
      >
        {L.cross80}
      </text>

      <text x={xL + 16} y={yB - 18} fontSize={10} fill="var(--ni-muted)">
        {L.cheaper}
      </text>

      <text x={xR} y={370} textAnchor="end" fontSize={10.5} fill="var(--ni-muted)">
        {L.xAxis}
      </text>
      <text x={20} y={400} fontSize={9.6} fill="var(--ni-muted)">
        {L.foot}
      </text>

      <text x={588} y={62} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.timeTag}
      </text>
      <rect x={588} y={72} width={292} height={74} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={602} y={94} fontSize={10.4} fill="var(--ni-ink)">
        {L.timeManual}
      </text>
      <text x={602} y={112} fontSize={9.8} fill="var(--ni-ink)" className="art-fig-mono">
        {L.timeAi}
      </text>
      <text x={602} y={131} fontSize={9.6} fill="var(--ni-muted)">
        {L.timeNote}
      </text>

      <text x={588} y={164} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.costTag}
      </text>
      <rect x={588} y={174} width={292} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={602} y={195} fontSize={10} fill="var(--ni-ink)">
        {L.costManual}
      </text>
      <text x={602} y={215} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.costAi}
      </text>
      <text x={602} y={235} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
        {L.costAi30}
      </text>
      <text x={602} y={254} fontSize={9.6} fill="var(--ni-muted)">
        {L.costNote}
      </text>

      <text x={588} y={288} fontSize={9.6} fill="var(--ni-amber)" className="art-fig-mono">
        {L.takeTag}
      </text>
      <rect x={588} y={298} width={292} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={588} y={298} width={3} height={92} fill="var(--ni-amber)" />
      <text x={602} y={320} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.takeTitle}
      </text>
      <text x={602} y={340} fontSize={9.8} fill="var(--ni-ink)">
        {L.takeNote1}
      </text>
      <text x={602} y={356} fontSize={9.8} fill="var(--ni-muted)">
        {L.takeNote2}
      </text>
      <text x={602} y={372} fontSize={9.8} fill="var(--ni-muted)">
        {L.takeNote3}
      </text>
    </FigureFrame>
  )
}

export function Frontier26AcceptanceGapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '能力与验收能力',
      title: '能力超过验收能力时，产出为什么更难判断',
      label:
        '三类验收错配汇入能力与验收能力差距图：斜线上方为能力过剩区（能做但验不了），下方为验收能力富余区（验得了但做不好），并列出四个区域对应的产品动作',
      caption:
        '三类错配的共同后果是能力超过验收能力：模型能产出形式完整、措辞专业的报告、代码与回复，组织却缺少快速核对的人与手段。斜线上方的红色区域风险最高，合理动作是把委托层级降下来，先做建议、只读查询或沙箱，等验收能力跟上再考虑执行与代理；位置是相对排序，用于分类，不代表精确测量。',
      leftTag: '能力超过验收能力的三种来源',
      mismatches: [
        { title: '① 有验收权，缺判断信息', l1: '签字者看不懂技术细节', l2: '也看不懂模型的行为边界' },
        { title: '② 有判断信息，没有验收权', l1: '发现稳定出错，却无法', l2: '暂停上线或推动处理' },
        { title: '③ 没有明确的人承担验收', l1: '每个部门都参与过评审', l2: '没有人对最终结论负责' },
      ],
      outcome: '共同后果',
      yAxis: '↑ 任务能力（模型能否稳定做好）',
      xAxis: '验收能力 →',
      low: '低',
      high: '高',
      surplusTitle: '能力过剩区',
      surplusLine1: '能做但验不了',
      surplusLine2: '演示最好，风险最大',
      gapTitle: '验证 gap',
      gapLine1: '能力跑在前面',
      gapLine2: '验收跟不上',
      lackTitle: '能力不足',
      lackLine1: '验得了但做不好',
      plotNote: '位置是相对排序，用于分类，不代表精确测量。',
      rightTag: '按区域给动作',
      actions: [
        { title: '可放量', l1: '能做也能验', l2: '明确权限下逐步放量', tone: 'mint' as const },
        {
          title: '能力过剩',
          l1: '演示最好，上线风险最大',
          l2: '先退到建议、只读查询或沙箱',
          l3: '验收跟上再考虑执行与代理',
          tone: 'red' as const,
        },
        { title: '能力不足', l1: '验得了但做不好', l2: '换模型、拆任务、补工具', tone: 'amber' as const },
        { title: '过早', l1: '做不好也验不了', l2: '继续评估或缩减范围', tone: 'muted' as const },
      ],
      rightNote: '四个区域对应四种产品动作。',
    },
    {
      kicker: 'Capability vs acceptance',
      title: 'Why output gets harder to judge when capability outruns acceptance',
      label:
        'Three acceptance mismatches feed a capability–acceptance gap chart: above the diagonal is the capability surplus zone (can do it but cannot verify it), below it is the acceptance surplus zone (can verify it but cannot do it well), with four product actions listed for the four zones',
      caption:
        'The three mismatches share one consequence: capability exceeds acceptance capacity. The model can produce reports, code and replies that are complete in form and professional in wording, while the organization lacks the people and means to check them quickly. The red zone above the diagonal is the riskiest; the reasonable move is to lower the delegation level to suggestions, read-only queries or a sandbox, and consider execution and agency only once acceptance capacity catches up. Positions are relative rankings for classification, not precise measurements.',
      leftTag: 'THREE SOURCES OF CAPABILITY OUTRUNNING ACCEPTANCE',
      mismatches: [
        {
          title: '1 Acceptance authority, no information',
          l1: 'The signer cannot follow technical detail',
          l2: 'or the model’s behavioural boundaries',
        },
        {
          title: '2 Information, no acceptance authority',
          l1: 'A stable failure is observed, yet',
          l2: 'the launch cannot be paused',
        },
        {
          title: '3 No clear acceptance owner',
          l1: 'Every department joined the review',
          l2: 'no one owns the final conclusion',
        },
      ],
      outcome: 'Outcome',
      yAxis: '↑ Task capability (can the model do it well)',
      xAxis: 'Acceptance capacity →',
      low: 'low',
      high: 'high',
      surplusTitle: 'Capability surplus',
      surplusLine1: 'Can do it, cannot verify it',
      surplusLine2: 'Best demo, biggest launch risk',
      gapTitle: 'Verification gap',
      gapLine1: 'Capability ahead',
      gapLine2: 'Acceptance behind',
      lackTitle: 'Capability shortfall',
      lackLine1: 'Can verify it, cannot do it well',
      plotNote: 'Relative rankings, not precise measurements.',
      rightTag: 'ACTION BY ZONE',
      actions: [
        {
          title: 'Ready to scale',
          l1: 'Can do and can verify',
          l2: 'Scale under explicit permissions',
          tone: 'mint' as const,
        },
        {
          title: 'Capability surplus',
          l1: 'Best demo, greatest launch risk',
          l2: 'Suggestions, read-only or sandbox',
          l3: 'Execution and agency only later',
          tone: 'red' as const,
        },
        {
          title: 'Capability shortfall',
          l1: 'Can verify it, cannot do it well',
          l2: 'Swap model, split task, add tool',
          tone: 'amber' as const,
        },
        {
          title: 'Premature',
          l1: 'Neither do it well nor verify it',
          l2: 'Keep evaluating or narrow scope',
          tone: 'muted' as const,
        },
      ],
      rightNote: 'Four zones, four product actions.',
    },
  )

  const mismatchY = [52, 142, 232]
  const actionLayout = [
    { y: 52, h: 66 },
    { y: 126, h: 96 },
    { y: 230, h: 66 },
    { y: 304, h: 68 },
  ]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <ArrowDefs id="frontier26-gap" />

      <text x={20} y={36} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftTag}
      </text>
      {L.mismatches.map((item, index) => {
        const y = mismatchY[index]
        return (
          <g key={item.title}>
            <rect x={20} y={y} width={274} height={80} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={80} fill="var(--ni-red)" />
            <text x={34} y={y + 22} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {item.title}
            </text>
            <text x={34} y={y + 43} fontSize={9.8} fill="var(--ni-ink)">
              {item.l1}
            </text>
            <text x={34} y={y + 60} fontSize={9.8} fill="var(--ni-muted)">
              {item.l2}
            </text>
          </g>
        )
      })}

      <line x1={294} y1={92} x2={304} y2={92} stroke="var(--ni-line)" />
      <line x1={294} y1={182} x2={304} y2={182} stroke="var(--ni-line)" />
      <line x1={294} y1={272} x2={304} y2={272} stroke="var(--ni-line)" />
      <line x1={304} y1={92} x2={304} y2={272} stroke="var(--ni-line)" />
      <SvgArrow id="frontier26-gap" d="M 304 182 L 334 182" tone="red" width={1.3} />
      <text x={317} y={202} textAnchor="middle" fontSize={9.2} fill="var(--ni-red)">
        {L.outcome}
      </text>

      <rect x={340} y={78} width={280} height={274} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <polygon points="340,78 620,78 340,352" fill="var(--ni-red)" fillOpacity={0.12} />
      <line x1={340} y1={78} x2={340} y2={352} stroke="var(--ni-line)" />
      <line x1={340} y1={352} x2={620} y2={352} stroke="var(--ni-line)" />
      <line x1={340} y1={352} x2={620} y2={78} stroke="var(--ni-ink)" strokeDasharray="5 4" strokeOpacity={0.5} />

      <text x={340} y={46} fontSize={10.5} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <text x={480} y={370} textAnchor="middle" fontSize={10.5} fill="var(--ni-muted)">
        {L.xAxis}
      </text>
      <text x={340} y={368} fontSize={9.5} fill="var(--ni-muted)">
        {L.low}
      </text>
      <text x={620} y={368} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.high}
      </text>
      <text x={332} y={84} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.high}
      </text>
      <text x={332} y={350} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.low}
      </text>

      <text x={354} y={96} fontSize={11.5} fontWeight={500} fill="var(--ni-red)">
        {L.surplusTitle}
      </text>
      <text x={354} y={111} fontSize={10} fill="var(--ni-ink)">
        {L.surplusLine1}
      </text>
      <text x={354} y={126} fontSize={9.6} fill="var(--ni-muted)">
        {L.surplusLine2}
      </text>

      <circle cx={460} cy={116} r={4} fill="var(--ni-bg)" stroke="var(--ni-red)" strokeWidth={1.5} />
      <line x1={460} y1={122} x2={460} y2={230} stroke="var(--ni-red)" strokeOpacity={0.4} strokeDasharray="3 4" />
      <SvgArrow id="frontier26-gap" d="M 460 148 L 460 124" tone="red" width={1.4} />
      <SvgArrow id="frontier26-gap" d="M 460 204 L 460 228" tone="red" width={1.4} />
      <text x={448} y={152} textAnchor="end" fontSize={10.8} fontWeight={500} fill="var(--ni-red)">
        {L.gapTitle}
      </text>
      <text x={448} y={168} textAnchor="end" fontSize={9.8} fill="var(--ni-ink)">
        {L.gapLine1}
      </text>
      <text x={448} y={182} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.gapLine2}
      </text>

      <text x={608} y={316} textAnchor="end" fontSize={11.5} fontWeight={500} fill="var(--ni-amber)">
        {L.lackTitle}
      </text>
      <text x={608} y={331} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.lackLine1}
      </text>

      <text x={340} y={400} fontSize={9.8} fill="var(--ni-muted)">
        {L.plotNote}
      </text>

      <text x={664} y={36} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightTag}
      </text>
      {L.actions.map((item, index) => {
        const { y, h } = actionLayout[index]
        return (
          <g key={item.title}>
            <rect x={664} y={y} width={214} height={h} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={664} y={y} width={3} height={h} fill={frontierTone[item.tone]} />
            <text
              x={678}
              y={y + 20}
              fontSize={11.3}
              fontWeight={500}
              fill={item.tone === 'muted' ? 'var(--ni-ink)' : frontierTone[item.tone]}
            >
              {item.title}
            </text>
            <text x={678} y={y + 39} fontSize={9.5} fill="var(--ni-ink)">
              {item.l1}
            </text>
            {'l2' in item && item.l2 ? (
              <text x={678} y={y + 55} fontSize={9.5} fill="var(--ni-muted)">
                {item.l2}
              </text>
            ) : null}
            {'l3' in item && item.l3 ? (
              <text x={678} y={y + 71} fontSize={9.5} fill="var(--ni-muted)">
                {item.l3}
              </text>
            ) : null}
          </g>
        )
      })}
      <text x={664} y={388} fontSize={9.8} fill="var(--ni-muted)">
        {L.rightNote}
      </text>
    </FigureFrame>
  )
}

export function Frontier26AdoptionGatesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '采用闸门',
      title: '放量前依次过三关，放量后守住四项指标',
      label:
        '采用四阶段图：评估、试点、放量、复盘；试点与放量之间依次排列验证、验收、权限三道闸门，未通过时退回上一关；下方列出三类常见反例与放量后监测的使用率、失败率、验收时长、事故数量四项指标',
      caption:
        '评估、试点、放量、复盘四个阶段各有退出条件。放量前必须依次通过验证、验收、权限三道闸门，任一闸门或放量阶段出现新的失败模式，都要退回上一关补证据或缩小范围。三类反例分别指向样本覆盖、验收主体与成本口径；放量后把使用率、失败率、验收时长与事故数量放在一起看。',
      gatesTag: '放量前依次通过的三道闸门',
      stages: [
        { title: '01 评估', l1: '六个问题', l2: '退出标准' },
        { title: '02 试点', l1: '4–6 周', l2: '一组核心指标' },
        { title: '03 放量', l1: '成本 · 回滚', l2: '合规约束' },
        { title: '04 复盘', l1: '变更项 · 负责人', l2: '截止时间' },
      ],
      gates: [
        { title: '① 验证', l1: '能否稳定', l2: '判断对错', tone: 'mint' as const },
        { title: '② 验收', l1: '谁有权接受', l2: '并对结果负责', tone: 'muted' as const },
        { title: '③ 权限', l1: '能做什么', l2: '做多少', tone: 'amber' as const },
      ],
      returnNote: '任一闸门或放量阶段出现新失败模式：退回上一关补证据或缩小范围',
      counterTag: '常见反例（对照闸门）',
      counterexamples: [
        '演示很好，真实输入一脏就大量失败 → 演示样本没覆盖真实分布',
        '能力很强，却找不到能验收的人 → 只能长期依赖人工兜底',
        '单次价格很低，重试与错判吃光预算 → 核算停留在单价',
      ],
      monitorTag: '放量后持续监测四个指标',
      metrics: [
        { title: '使用率', note: '偏低：场景选择偏差' },
        { title: '失败率', note: '偏高：能力或验证不足' },
        { title: '验收时长', note: '变长：证据组织不充分' },
        { title: '事故数量', note: '上升：权限范围过大' },
      ],
      monitorNote: '四项一起看；只看使用率容易把推广压力误读为价值。',
    },
    {
      kicker: 'Adoption gates',
      title: 'Pass three gates before rollout, watch four metrics after',
      label:
        'Four adoption stages — evaluation, pilot, rollout, retrospective — with three gates (validation, acceptance, permissions) between pilot and rollout and a return path when a gate fails; below are three counterexamples and four post-rollout metrics: usage rate, failure rate, acceptance time and incident count',
      caption:
        'Evaluation, pilot, rollout and retrospective each have exit conditions. Before rollout, an adoption must pass validation, acceptance and permissions in order; a new failure mode at any gate or during rollout sends the work back to the previous stage to add evidence or narrow scope. The three counterexamples point to sample coverage, acceptance ownership and cost accounting; after rollout, read usage rate, failure rate, acceptance time and incident count together.',
      gatesTag: 'THREE GATES PASSED IN ORDER BEFORE ROLLOUT',
      stages: [
        { title: '01 Evaluate', l1: 'six questions', l2: 'exit criteria' },
        { title: '02 Pilot', l1: '4–6 weeks', l2: 'core metrics' },
        { title: '03 Rollout', l1: 'cost · rollback', l2: 'compliance' },
        { title: '04 Review', l1: 'changes · owner', l2: 'due date' },
      ],
      gates: [
        { title: '1 Validate', l1: 'Tell right', l2: 'from wrong?', tone: 'mint' as const },
        { title: '2 Accept', l1: 'Who accepts', l2: 'and owns it', tone: 'muted' as const },
        { title: '3 Permit', l1: 'What it does', l2: 'and how much', tone: 'amber' as const },
      ],
      returnNote: 'A new failure mode at any gate or during rollout: go back one stage, add evidence or narrow scope',
      counterTag: 'COMMON COUNTEREXAMPLES (BY GATE)',
      counterexamples: [
        'Great demo, dirty inputs fail → demo samples missed the real distribution',
        'Strong capability, yet nobody can accept it → long-term manual fallback',
        'Low unit price, yet retries and errors eat the budget → unit-price view',
      ],
      monitorTag: 'FOUR METRICS TO WATCH AFTER ROLLOUT',
      metrics: [
        { title: 'Usage rate', note: 'low: scenario bias' },
        { title: 'Failure rate', note: 'high: capability gap' },
        { title: 'Acceptance time', note: 'longer: weak evidence' },
        { title: 'Incident count', note: 'rising: scope too broad' },
      ],
      monitorNote: 'Read all four together; usage alone can mislead.',
    },
  )

  const stageLayout = [
    { x: 20, w: 104 },
    { x: 140, w: 108 },
    { x: 618, w: 124 },
    { x: 760, w: 124 },
  ]
  const gateLayout = [
    { x: 264, w: 104 },
    { x: 380, w: 104 },
    { x: 496, w: 104 },
  ]
  const metricLayout = [
    { x: 520, y: 278, w: 172 },
    { x: 702, y: 278, w: 176 },
    { x: 520, y: 334, w: 172 },
    { x: 702, y: 334, w: 176 },
  ]

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={428}>
      <ArrowDefs id="frontier26-adoption" />

      <text x={264} y={44} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.gatesTag}
      </text>

      {stageLayout.map((stage, index) => {
        const item = L.stages[index]
        return (
          <SvgBox
            key={item.title}
            x={stage.x}
            y={56}
            w={stage.w}
            h={76}
            fill="var(--ni-panel-2)"
            lines={[
              { text: item.title, size: 11.5 },
              { text: item.l1, size: 9.7, fill: 'var(--ni-muted)' },
              { text: item.l2, size: 9.7, fill: 'var(--ni-muted)' },
            ]}
          />
        )
      })}

      {gateLayout.map((gate, index) => {
        const item = L.gates[index]
        return (
          <SvgBox
            key={item.title}
            x={gate.x}
            y={56}
            w={gate.w}
            h={76}
            fill="var(--ni-bg)"
            stroke={frontierTone[item.tone]}
            strokeWidth={1.3}
            lines={[
              { text: item.title, size: 11.2, fill: frontierTone[item.tone] },
              { text: item.l1, size: 9.5, fill: 'var(--ni-ink)' },
              { text: item.l2, size: 9.5, fill: 'var(--ni-muted)' },
            ]}
          />
        )
      })}

      <SvgArrow id="frontier26-adoption" d="M 124 94 L 138 94" tone="muted" />
      <SvgArrow id="frontier26-adoption" d="M 248 94 L 262 94" tone="muted" />
      <SvgArrow id="frontier26-adoption" d="M 368 94 L 378 94" tone="muted" />
      <SvgArrow id="frontier26-adoption" d="M 484 94 L 494 94" tone="muted" />
      <SvgArrow id="frontier26-adoption" d="M 600 94 L 616 94" tone="mint" />
      <SvgArrow id="frontier26-adoption" d="M 742 94 L 758 94" tone="muted" />

      {[316, 432, 548, 680].map((x) => (
        <line
          key={x}
          x1={x}
          y1={132}
          x2={x}
          y2={188}
          stroke="var(--ni-amber)"
          strokeOpacity={0.45}
          strokeDasharray="3 4"
        />
      ))}
      <SvgArrow
        id="frontier26-adoption"
        d="M 680 188 L 194 188 L 194 134"
        tone="amber"
        width={1.2}
        dashed
        opacity={0.6}
      />
      <text x={214} y={208} fontSize={9.8} fill="var(--ni-muted)">
        {L.returnNote}
      </text>

      <text x={20} y={266} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.counterTag}
      </text>
      {L.counterexamples.map((text, index) => {
        const y = 278 + index * 44
        return (
          <g key={text}>
            <rect x={20} y={y} width={474} height={36} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={36} fill="var(--ni-amber)" />
            <text x={34} y={y + 22} fontSize={9.9} fill="var(--ni-ink)">
              {text}
            </text>
          </g>
        )
      })}

      <text x={520} y={266} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.monitorTag}
      </text>
      {metricLayout.map((metric, index) => {
        const item = L.metrics[index]
        return (
          <g key={item.title}>
            <rect
              x={metric.x}
              y={metric.y}
              width={metric.w}
              height={48}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-line)"
            />
            <text x={metric.x + 14} y={metric.y + 21} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {item.title}
            </text>
            <text x={metric.x + 14} y={metric.y + 38} fontSize={9.6} fill="var(--ni-muted)">
              {item.note}
            </text>
          </g>
        )
      })}
      <text x={520} y={404} fontSize={9.6} fill="var(--ni-muted)">
        {L.monitorNote}
      </text>
    </FigureFrame>
  )
}
