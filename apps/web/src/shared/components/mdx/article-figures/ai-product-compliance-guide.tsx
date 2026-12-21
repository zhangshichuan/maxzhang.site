import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-product-compliance-guide.
 *
 * 1. ComplianceRefundAnchorsFigure — the four architectural anchor points on a refund Agent.
 * 2. ComplianceLocalizationBreakEvenFigure — API vs local inference cost break-even with the deployment grid.
 * 3. ComplianceLaunchGatesFigure — six launch gates with the fail lane and pass criteria.
 */

export function ComplianceRefundAnchorsFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '架构落点',
      title: '退款 Agent 的四个落点：标识、权限、日志与人工接管',
      label:
        '用户提出退款后，退款 Agent 给出建议并在建议旁显示标识，执行前经过权限校验，超限或争议转入人工接管，日志贯穿全链路记录模型版本、政策版本与审批人；下方四张卡片列出每个落点的控制内容与缺失后果',
      caption:
        '以退款 Agent 为例：标识出现在用户看到的建议旁，权限挡在执行之前，超限退款与用户争议转入人工接管，日志贯穿全程记录模型版本、政策版本与审批人。四者相互依赖：缺少权限，标识与日志挡不住错误执行；缺少日志，事后分不清模型错误、政策过期与人工误判；缺少人工接管，异常只能流向投诉渠道；没有标识，用户会把生成内容当成人写。',
      steps: [
        { title: '用户提出退款', sub: '订单与金额', x: 20, w: 170, tone: 'muted' as const },
        { title: 'Agent 给出退款建议', sub: '模型版本 · 政策版本', x: 234, w: 204, tone: 'mint' as const },
        { title: '权限校验', sub: '单笔额度 · 可退范围', x: 482, w: 176, tone: 'amber' as const },
        { title: '执行退款', sub: '对账与可撤销', x: 706, w: 174, tone: 'muted' as const },
      ],
      labelNote: '标识：AI 生成或 AI 辅助',
      branchNote: '超限 / 争议 → 人工接管',
      controlLabel: '控制内容',
      missingLabel: '缺失时',
      cards: [
        {
          title: '标识',
          tag: '展示处',
          tone: 'mint' as const,
          control: ['告诉用户这是 AI 生成或', 'AI 辅助的建议'],
          missing: ['用户把生成内容当成人写'],
        },
        {
          title: '权限',
          tag: '执行前',
          tone: 'amber' as const,
          control: ['限制单笔额度与可退范围', '约束 AI 能执行的动作'],
          missing: ['标识与日志挡不住错误执行'],
        },
        {
          title: '日志',
          tag: '全链路',
          tone: 'ink' as const,
          control: ['记录模型版本、政策版本与审批人', '事后可重建决定'],
          missing: ['分不清模型错误、政策过期', '与人工误判'],
        },
        {
          title: '人工接管',
          tag: '超限 / 争议',
          tone: 'red' as const,
          control: ['处理超限退款、异常与争议', '给异常一条人工出口'],
          missing: ['异常只能流向投诉渠道'],
        },
      ],
    },
    {
      kicker: 'Anchor points',
      title: 'Four anchor points for a refund Agent: labeling, permission, logs and handoff',
      label:
        'A user asks for a refund; the refund Agent proposes an answer with a label beside it, a permission check runs before execution, over-limit cases or disputes branch to human handoff, and logs record model version, policy version and approver across the flow; four cards below list each anchor’s control and what breaks without it',
      caption:
        'Taking the refund Agent as the example: the label sits beside the suggestion the user sees, permission gates execution, over-limit refunds and user disputes branch to human handoff, and logs run through the whole flow recording model version, policy version and approver. The four depend on one another: without permission, labels and logs cannot stop a wrong execution; without logs, a model error, an expired policy and human misjudgment cannot be told apart afterward; without handoff, anomalies can only flow to complaint channels; without a label, users take generated content for human-written text.',
      steps: [
        { title: 'User requests a refund', sub: 'Order and amount', x: 20, w: 170, tone: 'muted' as const },
        {
          title: 'Agent proposes a refund',
          sub: 'Model version · policy version',
          x: 234,
          w: 204,
          tone: 'mint' as const,
        },
        { title: 'Permission check', sub: 'Amount limit · refund scope', x: 482, w: 176, tone: 'amber' as const },
        { title: 'Execute the refund', sub: 'Reconcile · reversible', x: 706, w: 174, tone: 'muted' as const },
      ],
      labelNote: 'Label: AI-generated or AI-assisted',
      branchNote: 'over limit / dispute → handoff',
      controlLabel: 'CONTROL',
      missingLabel: 'IF MISSING',
      cards: [
        {
          title: 'Labeling',
          tag: 'at display',
          tone: 'mint' as const,
          control: ['Tell users this is an AI-generated', 'or AI-assisted suggestion'],
          missing: ['Users take generated content as', 'human-written'],
        },
        {
          title: 'Permission',
          tag: 'pre-execution',
          tone: 'amber' as const,
          control: ['Limit per-transaction amount and', 'refundable scope; limit actions'],
          missing: ['Labels and logs cannot stop a', 'wrong execution'],
        },
        {
          title: 'Logging',
          tag: 'end-to-end',
          tone: 'ink' as const,
          control: ['Log model version, policy version', 'and approver; rebuild afterward'],
          missing: ['Cannot tell a model error, an', 'expired policy or human', 'misjudgment apart'],
        },
        {
          title: 'Human handoff',
          tag: 'over-limit',
          tone: 'red' as const,
          control: ['Handle over-limit refunds,', 'anomalies and user disputes'],
          missing: ['Anomalies can only flow to', 'complaint channels'],
        },
      ],
    },
  )

  const steps = L.steps
  const cards = L.cards
  const cardXs = [20, 238, 456, 674]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <ArrowDefs id="comp-anchors" />

      <text x={336} y={28} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)">
        {L.labelNote}
      </text>

      {steps.map((step) => (
        <g key={step.title}>
          <rect
            x={step.x}
            y={42}
            width={step.w}
            height={64}
            fill="var(--ni-panel-2)"
            stroke={step.tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-line)'}
          />
          <text
            x={step.x + step.w / 2}
            y={69}
            textAnchor="middle"
            fontSize={11.2}
            fontWeight={500}
            fill="var(--ni-ink)"
          >
            {step.title}
          </text>
          <text x={step.x + step.w / 2} y={88} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)">
            {step.sub}
          </text>
        </g>
      ))}

      <SvgArrow id="comp-anchors" d="M 191 74 L 231 74" tone="muted" width={1.15} />
      <SvgArrow id="comp-anchors" d="M 439 74 L 479 74" tone="muted" width={1.15} />
      <SvgArrow id="comp-anchors" d="M 659 74 L 703 74" tone="amber" width={1.15} />

      <path
        d="M 570 106 L 570 138 L 667 138"
        fill="none"
        stroke="var(--ni-amber)"
        strokeWidth={1.15}
        strokeLinecap="round"
        markerEnd="url(#comp-anchors-amber)"
      />
      <rect x={672} y={124} width={208} height={28} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={776} y={142} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.branchNote}
      </text>
      <line x1={776} y1={152} x2={776} y2={196} stroke="var(--ni-amber)" strokeWidth={1.1} />

      {cards.map((card, index) => {
        const x = cardXs[index]
        const tone = FIGURE_COLOR[card.tone]
        return (
          <g key={card.title}>
            <rect x={x} y={196} width={206} height={204} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={196} width={206} height={3} fill={tone} />
            <text x={x + 14} y={222} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={x + 192} y={222} textAnchor="end" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
              {card.tag}
            </text>
            <line x1={x + 14} y1={234} x2={x + 192} y2={234} stroke="var(--ni-line-2)" />

            <text x={x + 14} y={252} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
              {L.controlLabel}
            </text>
            {card.control.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={271 + lineIndex * 16} fontSize={9.4} fill="var(--ni-ink)">
                {line}
              </text>
            ))}

            <text
              x={x + 14}
              y={card.control.length > 2 ? 318 : 312}
              fontSize={9.1}
              fill="var(--ni-red)"
              className="art-fig-mono"
            >
              {L.missingLabel}
            </text>
            {card.missing.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 14}
                y={(card.control.length > 2 ? 336 : 330) + lineIndex * 16}
                fontSize={9.4}
                fill="var(--ni-ink)"
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function ComplianceLocalizationBreakEvenFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '跨境与本地化',
      title: '本地化的盈亏平衡，以及敏感度 × 调用量的四种选择',
      label:
        '左图按本地固定成本 30,000 元/月与 API 单价 0.02 元/次画出两条成本线，盈亏平衡点在 150 万次/月：50 万次时 API 1 万元低于本地 3 万元，500 万次时 API 10 万元高于本地 3 万元；右侧按敏感度与调用量列出公有 API、区域 API、区域锁定与本地化四种选择',
      caption:
        '本地推理月固定成本 30,000 元，API 按 0.02 元/次计费，两条线在 150 万次/月相交，成本同为 3 万元。月调用 50 万次时 API 只需 1 万元，本地固定成本摊不薄；500 万次时 API 升到 10 万元，本地化才开始有成本空间。右侧把敏感度与调用量放在一起：低敏感低量先用公有 API 验证需求，低敏感高量用区域 API，高敏感低量先做区域锁定与脱敏，高敏感高量再评估本地化。参数只用于比较数量级，还要核对出境限制、能力、延迟与运维。',
      yTitle: '月成本（万元）',
      xTitle: '月调用量 Q（万次）',
      ticksY: ['10', '3', '0'],
      ticksX: ['0', '150', '500'],
      apiLabel: 'API：0.02 元/次 × Q',
      localLabel: '本地：固定 30,000 元/月',
      localLine: '本地方案：固定 3 万元/月',
      beTitle: 'Q* = 150 万次/月',
      beLine: '本地固定成本 = API 成本 = 3 万元/月',
      p50Title: 'Q = 50 万次',
      p50Line: 'API 1 万元',
      p500Title: 'Q = 500 万次',
      p500Line: 'API 10 万元 > 本地 3 万元',
      gridTitle: '部署选择：敏感度 × 调用量',
      cells: [
        {
          title: '公有 API',
          lines: ['低敏感 · 低调用量', '先验证需求', '50 万次：API 1 万元'],
          tone: 'mint' as const,
        },
        {
          title: '区域 API',
          lines: ['低敏感 · 高调用量', '区域 API 降低延迟', '与运维负担'],
          tone: 'ink' as const,
        },
        {
          title: '区域锁定',
          lines: ['高敏感 · 低调用量', '先做区域锁定、脱敏', '与合同控制'],
          tone: 'amber' as const,
        },
        {
          title: '本地化',
          lines: ['高敏感 · 高调用量', '调用量摊薄固定成本后', '再评估本地化'],
          tone: 'red' as const,
        },
      ],
      notes: [
        '盈亏平衡 Q* = 150 万次/月：低于它，本地固定',
        '成本 3 万元/月摊不薄；越过它才有成本空间。',
        '部署前还要核对出境限制、能力、延迟与运维；',
        '参数只用于比较数量级。',
      ],
    },
    {
      kicker: 'Cross-border & localization',
      title: 'Localization break-even and four choices by sensitivity and call volume',
      label:
        'Left: two cost lines from a 30,000 CNY monthly local fixed cost and a 0.02 CNY per-call API price, breaking even at 1.5 million calls per month; at 500k calls the API costs 10,000 CNY below the 30,000 CNY local option, at 5 million calls it costs 100,000 CNY above it. Right: public API, regional API, region locking and localization by data sensitivity and call volume',
      caption:
        'Local inference costs a fixed 30,000 CNY per month while the API charges 0.02 CNY per call; the two lines cross at 1.5 million calls per month, both at 30,000 CNY. At 500k calls the API costs only 10,000 CNY and the local fixed cost is not amortized; at 5 million calls the API reaches 100,000 CNY and localization starts to have cost headroom. On the right, sensitivity and call volume combine: low sensitivity and low volume start with a public API, low sensitivity and high volume use a regional API, high sensitivity and low volume start with region locking and de-identification, and high sensitivity with high volume evaluates localization. Parameters only compare orders of magnitude; also check export limits, capability, latency and operations.',
      yTitle: 'Monthly cost (10k CNY)',
      xTitle: 'Monthly calls Q (10k)',
      ticksY: ['10', '3', '0'],
      ticksX: ['0', '150', '500'],
      apiLabel: 'API: 0.02 CNY/call × Q',
      localLabel: 'Local: fixed 30,000 CNY/mo',
      localLine: 'Local option: fixed 30,000 CNY/mo',
      beTitle: 'Q* = 1.5M calls/month',
      beLine: 'Local fixed = API cost = 30,000 CNY/mo',
      p50Title: 'Q = 500k calls',
      p50Line: 'API 10,000 CNY',
      p500Title: 'Q = 5M calls',
      p500Line: 'API 100,000 > local 30,000',
      gridTitle: 'Deployment: sensitivity × call volume',
      cells: [
        {
          title: 'Public API',
          lines: ['low sensitivity', 'low call volume', 'Validate demand first', 'at 500k calls: 10,000 CNY'],
          tone: 'mint' as const,
        },
        {
          title: 'Regional API',
          lines: ['low sensitivity', 'high call volume', 'Regional API cuts latency', 'and ops load'],
          tone: 'ink' as const,
        },
        {
          title: 'Region locking',
          lines: ['high sensitivity', 'low call volume', 'Region locking +', 'de-identification', 'contract controls'],
          tone: 'amber' as const,
        },
        {
          title: 'Localization',
          lines: ['high sensitivity', 'high call volume', 'Evaluate localization;', 'past 1.5M calls/month'],
          tone: 'red' as const,
        },
      ],
      notes: [
        'Break-even Q* = 1,500,000 calls/month: below it, the',
        '30,000 CNY fixed cost is not amortized; above it,',
        'localization gains room. Also check export limits,',
        'capability, latency and ops; figures compare orders.',
      ],
    },
  )

  const cellPos = [
    { x: 552, y: 42 },
    { x: 716, y: 42 },
    { x: 552, y: 180 },
    { x: 716, y: 180 },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <ArrowDefs id="comp-loc" />

      <text x={80} y={44} fontSize={9.8} fill="var(--ni-muted)">
        {L.yTitle}
      </text>
      <text x={520} y={374} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.xTitle}
      </text>

      <line x1={80} y1={56} x2={80} y2={340} stroke="var(--ni-line-2)" />
      <line x1={80} y1={340} x2={520} y2={340} stroke="var(--ni-line-2)" />
      <line x1={212} y1={254.8} x2={212} y2={340} stroke="var(--ni-line-2)" strokeDasharray="4 5" />

      <text x={72} y={60} textAnchor="end" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ticksY[0]}
      </text>
      <text x={72} y={258} textAnchor="end" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ticksY[1]}
      </text>
      <text x={72} y={343} textAnchor="end" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ticksY[2]}
      </text>
      <text x={80} y={356} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ticksX[0]}
      </text>
      <text x={212} y={356} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ticksX[1]}
      </text>
      <text x={520} y={356} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ticksX[2]}
      </text>

      <line x1={80} y1={340} x2={520} y2={56} stroke="var(--ni-mint)" strokeWidth={1.6} />
      <line x1={80} y1={254.8} x2={520} y2={254.8} stroke="var(--ni-amber)" strokeWidth={1.6} />

      <text x={88} y={244} fontSize={9.4} fill="var(--ni-amber)">
        {L.localLine}
      </text>

      <circle cx={212} cy={254.8} r={4.5} fill="var(--ni-ink)" />
      <text x={228} y={292} fontSize={9.8} fontWeight={500} fill="var(--ni-ink)">
        {L.beTitle}
      </text>
      <text x={228} y={307} fontSize={9.2} fill="var(--ni-muted)">
        {L.beLine}
      </text>

      <circle cx={124} cy={311.6} r={4} fill="var(--ni-mint)" />
      <text x={138} y={319} fontSize={9.3} fill="var(--ni-ink)">
        {L.p50Title}
      </text>
      <text x={138} y={332} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.p50Line}
      </text>

      <circle cx={520} cy={56} r={4} fill="var(--ni-mint)" />
      <text x={446} y={68} textAnchor="end" fontSize={9.3} fill="var(--ni-ink)">
        {L.p500Title}
      </text>
      <text x={446} y={82} textAnchor="end" fontSize={9.2} fill="var(--ni-amber)">
        {L.p500Line}
      </text>

      <line x1={86} y1={388} x2={110} y2={388} stroke="var(--ni-mint)" strokeWidth={1.6} />
      <text x={116} y={392} fontSize={9.3} fill="var(--ni-ink)">
        {L.apiLabel}
      </text>
      <line x1={270} y1={388} x2={294} y2={388} stroke="var(--ni-amber)" strokeWidth={1.6} />
      <text x={300} y={392} fontSize={9.3} fill="var(--ni-ink)">
        {L.localLabel}
      </text>

      <text x={552} y={30} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.gridTitle}
      </text>

      {L.cells.map((cell, index) => {
        const pos = cellPos[index]
        const tone = FIGURE_COLOR[cell.tone]
        return (
          <g key={cell.title}>
            <rect
              x={pos.x}
              y={pos.y}
              width={164}
              height={138}
              fill={
                cell.tone === 'mint' ? 'var(--ni-mint)' : cell.tone === 'red' ? 'var(--ni-red)' : 'var(--ni-panel-2)'
              }
              fillOpacity={cell.tone === 'mint' || cell.tone === 'red' ? 0.12 : undefined}
              stroke="var(--ni-line)"
            />
            <text
              x={pos.x + 14}
              y={pos.y + 26}
              fontSize={11.2}
              fontWeight={500}
              fill={tone === 'ink' ? 'var(--ni-ink)' : tone}
            >
              {cell.title}
            </text>
            {cell.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={pos.x + 14}
                y={pos.y + 46 + lineIndex * 16}
                fontSize={9.2}
                fill={lineIndex === 0 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      {L.notes.map((line, index) => (
        <text
          key={line}
          x={552}
          y={342 + index * 16}
          fontSize={9.3}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function ComplianceLaunchGatesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '上线闸门',
      title: '上线前的五道闸门与上线后的监测',
      label:
        '六道上线闸门沿一条轨道排列：范围与角色、数据映射、披露与标识、记录与复核、供应商与备案决定是否具备上线条件，上线后的监测决定能否维持；每道闸门列出要核对的内容，底部标出不通过时停在原地补齐，以及义务、控制、证据与负责人的通过标准',
      caption:
        '前五道闸门决定是否具备上线条件，上线后的第六道决定能否维持。每道闸门都要有负责人、通过标准与证据，准备可以并行推进多个闸门，但通过条件要单独满足；任何一关不通过，就停在原地补齐，不带着风险进入下一关。没有证据不算通过，法务签字不能替代证据，应用分发平台的上架审核材料也可以纳入证据包。',
      before: '上线前 · 五道闸门',
      after: '上线后 · 决定能否维持',
      launchZh: '上线',
      launchEn: ['GO', 'LIVE'],
      gates: [
        {
          no: '01',
          name: ['范围与角色'],
          tone: 'mint' as const,
          checks: ['产品角色', '适用地区', '风险等级', '禁用边界'],
        },
        {
          no: '02',
          name: ['数据映射'],
          tone: 'mint' as const,
          checks: ['映射 · 目的', '留存 · 删除', '跨境路径'],
        },
        {
          no: '03',
          name: ['披露与标识'],
          tone: 'muted' as const,
          checks: ['交互告知', '显式与隐式标识', '导出保留标识', '平台提示'],
        },
        {
          no: '04',
          name: ['记录与复核'],
          tone: 'muted' as const,
          checks: ['日志 · 决策记录', '证据包', '人工复核容量'],
        },
        {
          no: '05',
          name: ['供应商与备案'],
          tone: 'amber' as const,
          checks: ['合同', '子处理者清单', '变更通知', '安全评估', '算法备案', '标识材料'],
        },
        {
          no: '06',
          name: ['上线后监测'],
          tone: 'amber' as const,
          checks: ['线上指标 · 告警', '回滚方案', '事件预案'],
        },
      ],
      failTitle: '不通过：停在原地补齐，不带着风险进入下一关。',
      failLine: '准备可以并行推进多个闸门，但每道闸门的通过条件要单独满足。',
      passTitle: '通过条件 = 义务 ↔ 控制 ↔ 证据 ↔ 负责人 + 完成日期',
      passLine: '没有证据不算通过；签字不能替代证据，应用分发平台的上架审核材料也可计入证据包。',
    },
    {
      kicker: 'Launch gates',
      title: 'Five gates before launch and monitoring after',
      label:
        'Six launch gates on one rail: scope and roles, data mapping, disclosure and labeling, records and review, suppliers and filings decide readiness, and post-launch monitoring decides whether it can be sustained; each gate lists its checks, with a bottom bar for stopping to fill gaps and the obligation, control, evidence and owner pass criteria',
      caption:
        'The first five gates decide whether the product is ready to launch; the sixth, after launch, decides whether it can be sustained. Every gate needs an owner, pass criteria and evidence; preparation can run in parallel, but each pass condition is met separately. If any gate fails, stop and fill the gap rather than carry the risk into the next gate. No evidence means no pass; a signature is not evidence, and platform listing review can count as gate evidence.',
      before: 'Before launch: 5 gates',
      after: 'After launch: sustain',
      launchZh: '上线',
      launchEn: ['GO', 'LIVE'],
      gates: [
        {
          no: '01',
          name: ['Scope & roles'],
          tone: 'mint' as const,
          checks: ['Product role', 'Regions', 'Risk tier', 'Prohibited limits'],
        },
        {
          no: '02',
          name: ['Data mapping'],
          tone: 'mint' as const,
          checks: ['Mapping · purpose', 'Retention · delete', 'Cross-border paths'],
        },
        {
          no: '03',
          name: ['Disclosure &', 'labeling'],
          tone: 'muted' as const,
          checks: ['Chat notice', 'Explicit labels', 'Implicit labels', 'Kept on export', 'Platform prompts'],
        },
        {
          no: '04',
          name: ['Records &', 'review'],
          tone: 'muted' as const,
          checks: ['Logs', 'Decision records', 'Evidence package', 'Review capacity'],
        },
        {
          no: '05',
          name: ['Suppliers &', 'filings'],
          tone: 'amber' as const,
          checks: [
            'Contracts',
            'Sub-processor list',
            'Change notice',
            'Security review',
            'Algorithm filing',
            'Label materials',
          ],
        },
        {
          no: '06',
          name: ['Post-launch', 'monitoring'],
          tone: 'amber' as const,
          checks: ['Live metrics', 'Alerting', 'Rollback plan', 'Incident playbook'],
        },
      ],
      failTitle: 'Fail: stop and fill the gap; never carry the risk into the next gate.',
      failLine: 'Preparation can run in parallel, but each gate’s pass condition is met on its own.',
      passTitle: 'Pass = obligation ↔ control ↔ evidence ↔ owner + completion date',
      passLine:
        'No evidence, no pass; a signature is not evidence. Platform listing review can also count as gate evidence.',
    },
  )

  const xs = [16, 152, 288, 424, 560, 756]
  const isEn = lang === 'en'

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <ArrowDefs id="comp-gates" />

      <line x1={16} y1={40} x2={884} y2={40} stroke="var(--ni-line-2)" />
      <text x={16} y={28} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.before}
      </text>
      <text x={756} y={28} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
        {L.after}
      </text>

      {L.gates.map((gate, index) => {
        const x = xs[index]
        const tone = FIGURE_COLOR[gate.tone]
        return (
          <g key={gate.no}>
            <line x1={x + 64} y1={40} x2={x + 64} y2={54} stroke="var(--ni-line-2)" />
            <rect x={x} y={54} width={128} height={204} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={x} y={54} width={128} height={3} fill={tone} />
            <text x={x + 14} y={74} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
              {gate.no}
            </text>
            {gate.name.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={92 + lineIndex * 15} fontSize={11.1} fontWeight={500} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            <line x1={x + 14} y1={116} x2={x + 114} y2={116} stroke="var(--ni-line-2)" />
            {gate.checks.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={136 + lineIndex * 17} fontSize={9.2} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect x={697} y={54} width={50} height={64} fill="var(--ni-mint-dim)" stroke="var(--ni-mint)" />
      {isEn ? (
        <>
          <text x={722} y={82} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)" className="art-fig-mono">
            {L.launchEn[0]}
          </text>
          <text x={722} y={99} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)" className="art-fig-mono">
            {L.launchEn[1]}
          </text>
        </>
      ) : (
        <text x={722} y={91} textAnchor="middle" fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
          {L.launchZh}
        </text>
      )}

      <rect x={16} y={276} width={868} height={50} fill="var(--ni-red-dim)" stroke="var(--ni-red)" />
      <text x={30} y={298} fontSize={9.8} fill="var(--ni-ink)">
        {L.failTitle}
      </text>
      <text x={30} y={315} fontSize={9.3} fill="var(--ni-muted)">
        {L.failLine}
      </text>

      <rect x={16} y={338} width={868} height={54} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={16} y={338} width={3} height={54} fill="var(--ni-mint)" />
      <text x={30} y={357} fontSize={9.8} fill="var(--ni-ink)">
        {L.passTitle}
      </text>
      <text x={30} y={375} fontSize={9.3} fill="var(--ni-muted)">
        {L.passLine}
      </text>
    </FigureFrame>
  )
}
