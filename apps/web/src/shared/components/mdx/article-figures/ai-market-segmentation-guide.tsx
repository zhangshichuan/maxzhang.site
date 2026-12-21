import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-market-segmentation-guide.
 *
 * 1. MarketSegFourBusinessesFigure — task frequency × cost of error plane with the four business types, their economics and two migration paths (FIG. 3.1).
 * 2. MarketSegContractReviewCutFigure — three ordered cuts on contract review plus the two worked segments (FIG. 7.1).
 * 3. MarketSegWedgeExpansionFigure — the wedge definition, four-stage task-chain staircase and the one-off-tool failure exit (FIG. 8.1).
 */

export function MarketSegFourBusinessesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '四种生意',
      title: '任务频率 × 错误代价：四种生意与两条迁移路径',
      label:
        '任务频率与错误代价的二维坐标：左上自助工具（客服回复润色）、右上工作流产品（企业工单质检）、左下功能或内容、右下专家服务（年度申报、审计、重大合同复核），每格列出获客方式、关键指标与常见死法，并标出合并步骤使频率上升、从建议扩到代为执行使错误代价上升两条迁移路径',
      caption:
        '横轴是错误代价，纵轴是任务频率；四个格子分别给出例子、获客方式、关键指标与常见死法，与 3.9 节的对照表一一对应。边界随产品形态移动：把三个步骤合并成一个，频率可能上升；从给建议扩到代为执行，错误代价上升，自助工具也可能迁移成工作流产品。分类用于先定获客、指标与交付方式，再讨论功能列表。',
      axisTop: '纵轴：任务频率（向上升高）',
      axisNote: '边界随产品形态移动',
      high: '高频',
      low: '低频',
      costLow: '低代价',
      costMid: '错误代价',
      costHigh: '高代价',
      migrateX1: '给建议 → 代为执行',
      migrateX2: '错误代价上升',
      migrateY: '合并步骤 → 频率上升',
      cards: [
        {
          tag: '01 · 高频 · 低代价',
          title: '自助工具',
          style: '拼体验与分发',
          example: '例：客服回复润色（个人）',
          rows: ['获客 · 内容、搜索、社区', '指标 · 激活率、次日留存', '死法 · 获客贵、留存低'],
          tone: 'mint' as const,
        },
        {
          tag: '02 · 高频 · 高代价',
          title: '工作流产品',
          style: '拼权限与审计',
          example: '例：企业工单质检、合同条款检查、财务对账',
          rows: ['获客 · 销售、集成、试点', '指标 · 复核覆盖率、人均处理量', '死法 · 交付重、周期长'],
          tone: 'mint' as const,
        },
        {
          tag: '03 · 低频 · 低代价',
          title: '功能或内容',
          style: '依附主产品',
          example: '例：挂在主产品里的功能、内容栏目',
          rows: ['获客 · 依附主产品', '指标 · 使用渗透率', '死法 · 无法独立收费'],
          tone: 'amber' as const,
        },
        {
          tag: '04 · 低频 · 高代价',
          title: '专家服务',
          style: '卖的是负责',
          example: '例：年度申报、审计、重大合同复核',
          rows: ['获客 · 口碑、渠道、投标', '指标 · 项目毛利、复购', '死法 · 规模不经济'],
          tone: 'amber' as const,
        },
      ],
    },
    {
      kicker: 'Four businesses',
      title: 'Task frequency × cost of error: four businesses and two migrations',
      label:
        'A two-axis plane of task frequency and cost of error: top-left self-serve tool (reply polishing for individuals), top-right workflow product (enterprise ticket QA), bottom-left feature or content, bottom-right expert service (annual filings, audits, major contract review); each cell lists acquisition, key metrics and common failure, plus two migration arrows for merging steps and moving from advice to execution',
      caption:
        'The horizontal axis is cost of error and the vertical axis is task frequency; each cell gives an example, acquisition approach, key metrics and common failure, mirroring the comparison table in Section 3.9. The borders move with the product: merging three steps into one can raise frequency, while expanding from advice to execution raises cost of error and can turn a self-serve tool into a workflow product. Use the classification to settle acquisition, metrics and delivery first, then discuss features.',
      axisTop: 'Vertical: task frequency (higher upward)',
      axisNote: 'Borders move with product form',
      high: 'High',
      low: 'Low',
      costLow: 'Low cost',
      costMid: 'Cost of error',
      costHigh: 'High cost',
      migrateX1: 'Advice → execution',
      migrateX2: 'Error cost rises',
      migrateY: 'Merging steps → higher frequency',
      cards: [
        {
          tag: '01 · HIGH FREQ · LOW COST',
          title: 'Self-serve tool',
          style: 'Experience + distribution',
          example: 'Ex: reply polishing for individuals',
          rows: [
            'Acquire · content, search, community',
            'Metrics · activation, next-day retention',
            'Failure · costly acquisition, low retention',
          ],
          tone: 'mint' as const,
        },
        {
          tag: '02 · HIGH FREQ · HIGH COST',
          title: 'Workflow product',
          style: 'Permissions + audit',
          example: 'Ex: ticket QA, clause checks, reconciliation',
          rows: [
            'Acquire · sales, integration, pilots',
            'Metrics · review coverage, throughput per person',
            'Failure · heavy delivery, long cycles',
          ],
          tone: 'mint' as const,
        },
        {
          tag: '03 · LOW FREQ · LOW COST',
          title: 'Feature or content',
          style: 'Attach to a main product',
          example: 'Ex: feature or content in a main product',
          rows: ['Acquire · ride a main product', 'Metrics · usage penetration', 'Failure · cannot charge on its own'],
          tone: 'amber' as const,
        },
        {
          tag: '04 · LOW FREQ · HIGH COST',
          title: 'Expert service',
          style: 'Accountability',
          example: 'Ex: annual filings, audits, major contract review',
          rows: [
            'Acquire · referrals, channels, bids',
            'Metrics · project margin, repeat revenue',
            'Failure · diseconomies of scale',
          ],
          tone: 'amber' as const,
        },
      ],
    },
  )

  const cards: Array<[number, number, number, number]> = [
    [70, 72, 322, 172],
    [500, 72, 362, 172],
    [70, 292, 322, 172],
    [500, 292, 362, 172],
  ]
  const toneColor = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)' } as const

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={532}>
      <ArrowDefs id="market-seg-four" />
      <text x={70} y={34} fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.axisTop}
      </text>
      <text x={862} y={34} textAnchor="end" fontSize={9.6} fill="var(--ni-muted)">
        {L.axisNote}
      </text>

      <SvgArrow id="market-seg-four" d="M 48 464 L 48 62" tone="muted" opacity={0.6} />
      <text x={16} y={162} fontSize={9.8} fill="var(--ni-muted)">
        {L.high}
      </text>
      <text x={16} y={382} fontSize={9.8} fill="var(--ni-muted)">
        {L.low}
      </text>

      {L.cards.map((card, index) => {
        const [x, y, w, h] = cards[index]
        return (
          <g key={card.title}>
            <rect x={x} y={y} width={w} height={h} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={4} height={h} fill={toneColor[card.tone]} />
            <text x={x + 18} y={y + 24} fontSize={9.4} fill={toneColor[card.tone]} className="art-fig-mono">
              {card.tag}
            </text>
            <text x={x + w - 16} y={y + 24} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
              {card.style}
            </text>
            <text x={x + 18} y={y + 50} fontSize={14} fontWeight={600} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={x + 18} y={y + 74} fontSize={10} fill="var(--ni-ink)">
              {card.example}
            </text>
            <line x1={x + 18} y1={y + 86} x2={x + w - 16} y2={y + 86} stroke="var(--ni-line-2)" />
            {card.rows.map((row, rowIndex) => (
              <text
                key={row}
                x={x + 18}
                y={y + 110 + rowIndex * 20}
                fontSize={10}
                fill={rowIndex === 2 ? 'var(--ni-amber)' : 'var(--ni-ink)'}
              >
                {row}
              </text>
            ))}
          </g>
        )
      })}

      <SvgArrow id="market-seg-four" d="M 394 170 L 498 170" tone="amber" />
      <text x={446} y={144} textAnchor="middle" fontSize={9.5} fill="var(--ni-amber)">
        {L.migrateX1}
      </text>
      <text x={446} y={158} textAnchor="middle" fontSize={9.5} fill="var(--ni-amber)">
        {L.migrateX2}
      </text>

      <SvgArrow id="market-seg-four" d="M 112 290 L 112 246" tone="mint" />
      <text x={126} y={274} fontSize={9.5} fill="var(--ni-mint)">
        {L.migrateY}
      </text>

      <SvgArrow id="market-seg-four" d="M 70 486 L 870 486" tone="muted" opacity={0.6} />
      <text x={70} y={508} fontSize={9.8} fill="var(--ni-muted)">
        {L.costLow}
      </text>
      <text x={466} y={508} textAnchor="middle" fontSize={9.8} fill="var(--ni-muted)">
        {L.costMid}
      </text>
      <text x={862} y={508} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.costHigh}
      </text>
    </FigureFrame>
  )
}

export function MarketSegContractReviewCutFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '细分切法',
      title: '合同审查的三层切法：三个切法组合出两种生意',
      label:
        '合同审查按顺序三次切分：先按合同类型分为采购、销售、劳动合同，再按错误代价分为内部参考与对外签署前，最后按当前做法分为法务人工审（替换）、业务自审（补足）、没人审（创造习惯）；切分顺序反转会被谁在审限制视野。下方对照两个细分：中小企业销售合同的首轮条款检查与中大型企业采购合同的签署前复核，分别列出产品形态、定价方式与证据要求',
      caption:
        '合同审查先按合同类型切开，再按错误代价分层，最后看当前做法决定产品是在替换、补足还是创造习惯；顺序反过来，容易被“谁在审”限制视野，忽略合同本身的风险结构。三条切法组合出若干具体细分，下方两个对照里，中小企业销售合同首轮检查拼速度与价格，中大型企业采购合同签署前复核拼可追溯与责任，证据要求与收费单位相差很远。',
      orderNote: '切分顺序：① 合同类型 → ② 错误代价 → ③ 当前做法；反过来会被“谁在审”限制视野',
      columns: [
        {
          step: '01',
          title: '先切合同类型',
          note: '决定条款结构与发生频率',
          items: [
            { name: '采购合同', detail: '条款复杂、金额大' },
            { name: '销售合同', detail: '模板多、频次高' },
            { name: '劳动合同', detail: '标准化、低频' },
          ],
        },
        {
          step: '02',
          title: '再切错误代价',
          note: '决定是否需要留痕与复核',
          items: [
            { name: '内部参考', detail: '轻，可改' },
            { name: '对外签署前', detail: '重，需留痕' },
          ],
        },
        {
          step: '03',
          title: '最后看当前做法',
          note: '替换、补足，还是创造习惯',
          items: [
            { name: '法务人工审', detail: '替换' },
            { name: '业务自审', detail: '补足' },
            { name: '没人审', detail: '创造新习惯' },
          ],
        },
      ],
      combine: '三个切法组合出具体细分；每个组合对应不同的产品形态、证据要求与定价方式',
      entryNote: '进入方式：先选一个细分做到可复制，再考虑第二个',
      segments: [
        {
          tag: '细分 A · 拼速度与价格',
          title: '中小企业销售合同的首轮条款检查',
          rows: ['产品形态 · 模板化检查清单、快速标注', '定价方式 · 按次或按席位', '证据要求 · 常见条款库、误报可撤回'],
          tone: 'mint' as const,
        },
        {
          tag: '细分 B · 拼可追溯与责任',
          title: '中大型企业采购合同的签署前复核',
          rows: ['产品形态 · 审批流、版本管理、审计包', '定价方式 · 按项目或按年', '证据要求 · 权限、留痕、复核人签字'],
          tone: 'amber' as const,
        },
      ],
    },
    {
      kicker: 'Segmentation cuts',
      title: 'Three cuts on contract review, combined into two businesses',
      label:
        'Contract review cut three times in order: first by contract type (procurement, sales, employment), then by cost of error (internal reference, before external signing), and finally by current approach (manual legal review replaces, business self-review supplements, no one reviews creates a habit); reversing the order traps the view in who reviews. Below, two segments are contrasted: first-round clause check for SME sales contracts and pre-signing review for mid-to-large procurement contracts, each with product form, pricing and evidence requirement',
      caption:
        'Contract review is cut first by contract type, then by cost of error, and finally by current approach, which decides whether the product replaces, supplements or creates a habit; reversing the order tends to trap the view in “who reviews” and hides the risk structure of the contract itself. Combining the three cuts yields concrete segments: the SME sales-contract card below competes on speed and price, while the mid-to-large procurement card competes on traceability and accountability, with very different evidence requirements and billing units.',
      orderNote:
        'Cut in order: ① contract type → ② cost of error → ③ current approach; reversing it traps the view in “who reviews”',
      columns: [
        {
          step: '01',
          title: 'First: contract type',
          note: 'Sets clause structure and frequency',
          items: [
            { name: 'Procurement', detail: 'Complex clauses, large amounts' },
            { name: 'Sales', detail: 'Many templates, high frequency' },
            { name: 'Employment', detail: 'Standardized, low frequency' },
          ],
        },
        {
          step: '02',
          title: 'Then: cost of error',
          note: 'Needs an audit trail and human review?',
          items: [
            { name: 'Internal reference', detail: 'Light, editable' },
            { name: 'Before external signing', detail: 'Heavy, needs audit trail' },
          ],
        },
        {
          step: '03',
          title: 'Last: current approach',
          note: 'Replace, supplement, or create a habit',
          items: [
            { name: 'Manual legal review', detail: 'Replace' },
            { name: 'Business self-review', detail: 'Supplement' },
            { name: 'No one reviews', detail: 'Create a habit' },
          ],
        },
      ],
      combine: 'Combining the cuts yields concrete segments, each with its own form, evidence and pricing',
      entryNote: 'Entry: make one segment repeatable before adding a second',
      segments: [
        {
          tag: 'SEGMENT A · SPEED AND PRICE',
          title: 'First-round clause check for SME sales contracts',
          rows: [
            'Product form · templated checklist, fast annotation',
            'Pricing · per use or per seat',
            'Evidence · common clause library, retractable false positives',
          ],
          tone: 'mint' as const,
        },
        {
          tag: 'SEGMENT B · TRACEABILITY AND LIABILITY',
          title: 'Pre-signing review for mid-to-large procurement contracts',
          rows: [
            'Product form · approval flow, versioning, audit package',
            'Pricing · per project or per year',
            'Evidence · permissions, audit trail, reviewer sign-off',
          ],
          tone: 'amber' as const,
        },
      ],
    },
  )

  const columnX = [28, 316, 604]
  const toneColor = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)' } as const

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={496}>
      <ArrowDefs id="market-seg-cut" />
      <text x={28} y={28} fontSize={9.6} fill="var(--ni-muted)">
        {L.orderNote}
      </text>

      {L.columns.map((column, index) => {
        const x = columnX[index]
        return (
          <g key={column.step}>
            <rect x={x} y={42} width={264} height={212} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={66} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
              {column.step}
            </text>
            <text x={x + 14} y={86} fontSize={12} fontWeight={600} fill="var(--ni-ink)">
              {column.title}
            </text>
            <text x={x + 14} y={104} fontSize={9.6} fill="var(--ni-muted)">
              {column.note}
            </text>
            {column.items.map((item, itemIndex) => {
              const chipY = 112 + itemIndex * 46
              return (
                <g key={item.name}>
                  <rect x={x + 14} y={chipY} width={236} height={40} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
                  <text x={x + 26} y={chipY + 17} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
                    {item.name}
                  </text>
                  <text x={x + 26} y={chipY + 32} fontSize={9.4} fill="var(--ni-muted)">
                    {item.detail}
                  </text>
                </g>
              )
            })}
            {index < 2 ? (
              <SvgArrow id="market-seg-cut" d={`M ${x + 266} 145 L ${x + 286} 145`} tone="mint" width={1.4} />
            ) : null}
          </g>
        )
      })}

      <SvgArrow id="market-seg-cut" d="M 160 256 L 160 292" tone="muted" />
      <SvgArrow id="market-seg-cut" d="M 740 256 L 740 292" tone="muted" />
      <text x={450} y={277} textAnchor="middle" fontSize={9.7} fill="var(--ni-ink)">
        {L.combine}
      </text>

      {L.segments.map((segment, index) => {
        const x = index === 0 ? 28 : 460
        const y = 296
        const w = 412
        return (
          <g key={segment.title}>
            <rect
              x={x}
              y={y}
              width={w}
              height={176}
              fill={toneColor[segment.tone]}
              fillOpacity={0.12}
              stroke={toneColor[segment.tone]}
              strokeOpacity={0.6}
            />
            <text x={x + 16} y={y + 24} fontSize={9.4} fill={toneColor[segment.tone]} className="art-fig-mono">
              {segment.tag}
            </text>
            <text x={x + 16} y={y + 50} fontSize={11.6} fontWeight={600} fill="var(--ni-ink)">
              {segment.title}
            </text>
            <line x1={x + 16} y1={y + 62} x2={x + w - 16} y2={y + 62} stroke="var(--ni-line-2)" />
            {segment.rows.map((row, rowIndex) => (
              <text key={row} x={x + 16} y={y + 84 + rowIndex * 20} fontSize={10.1} fill="var(--ni-ink)">
                {row}
              </text>
            ))}
            <text x={x + 16} y={y + 150} fontSize={9.6} fill="var(--ni-muted)">
              {L.entryNote}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function MarketSegWedgeExpansionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '楔子与扩张',
      title: '楔子与扩张：从付款条款首轮检查到团队工作台',
      label:
        '楔子定义与四阶段扩张阶梯：从销售合同付款条款首轮检查出发，沿任务链扩到交付条款检查、跨角色协作，再到团队工作台；每一步标出验证重点，顶部说明每向后一步任务复杂度与组织嵌入深度上升、错误代价与复核成本上升，右下角标出失败出口：用户下一步仍回到原流程则更接近一次性工具',
      caption:
        '楔子要小到一周左右能被验证，又要深到能长成下一层：第一次交付就埋好扩张路径，以销售合同的付款条款首轮检查为起点，做完后可沿任务链扩到交付条款与违约责任，再进入跨角色协作与团队工作台。每向后一步，任务复杂度与组织嵌入深度上升，错误代价与复核成本都可能上升，原先适用的定价与责任边界需要重新计算；如果用户的下一步仍回到原来的流程，它更接近一次性工具。',
      defTitle: '楔子 = 高频、低切换成本、价值可见的子任务',
      defLine1: '要小到能在约一周内被验证，又要深到能长成下一层；把它当成缩小版全产品，会立刻失去验证价值。',
      defLine2:
        '第一次交付就埋好扩张路径：字段、权限、记录格式尽量能被下一环节复用，例如从付款条款扩到交付条款与违约责任。',
      defLine3: '验收口径：用户完成一次使用后，拿到一个可转发、可交差的结果，不用回到原流程从头处理。',
      stepNote: '每向后一步，任务复杂度与组织嵌入深度上升；错误代价与复核成本都可能上升，定价与责任边界需要重新计算。',
      stages: [
        {
          tag: '01 单点任务',
          example: '付款条款首轮检查',
          line1: '验证：频率与价值感知',
          line2: '交付可转发、可交差的结果',
          tone: 'mint' as const,
        },
        {
          tag: '02 相邻任务',
          example: '交付条款检查',
          line1: '验证：复用与协同',
          line2: '字段、权限可被下一环复用',
          tone: 'mint' as const,
        },
        {
          tag: '03 完整流程',
          example: '跨角色协作',
          line1: '验证：跨角色协作',
          line2: '跨角色交接与复核',
          tone: 'amber' as const,
        },
        {
          tag: '04 团队工作台',
          example: '权限、留痕与审计',
          line1: '验证：权限与审计',
          line2: '权限、留痕与审计能力',
          tone: 'amber' as const,
        },
      ],
      exitTag: '失败出口',
      exitLines: [
        '楔子做完后，用户的',
        '下一步仍回到原流程，',
        '它更接近一次性工具，',
        '难以承担进入市场、',
        '继续扩张的任务。',
      ],
    },
    {
      kicker: 'Wedge and expansion',
      title: 'Wedge and expansion: from a payment-term check to a team workspace',
      label:
        'Wedge definition and a four-stage expansion staircase: starting from a first-round check of payment terms in sales contracts, expanding along the task chain to delivery terms, cross-role work and a team workspace; each stage names what it validates, the top note explains rising task complexity, organizational depth, error cost and review cost, and the bottom-right failure exit marks a one-off tool when users return to the old process',
      caption:
        'A wedge must be small enough to validate in about a week yet deep enough to grow into the next layer: embed the expansion path at first delivery, starting from a first-round check of sales-contract payment terms, then expanding along the task chain to delivery terms and liability for breach, and on to cross-role collaboration and a team workspace. With each step, task complexity and organizational embedding rise, and cost of error and review cost may rise too, so pricing and liability boundaries need recalculating; if the user’s next step still returns to the original process, it is closer to a one-off tool.',
      defTitle: 'Wedge = high-frequency, low-switching-cost subtask with visible value',
      defLine1: 'Small enough to validate in about a week, deep enough to grow into the next layer.',
      defLine2:
        'Embed the expansion path at first delivery: fields, permissions and record formats reusable by the next stage.',
      defLine3:
        'Done test: after one use, the user gets a result to forward and hand off, without returning to the old process.',
      stepNote:
        'Each step raises task complexity and organizational depth; error cost and review cost may rise, so pricing and liability boundaries need recalculating.',
      stages: [
        {
          tag: '01 SINGLE TASK',
          example: 'Payment-term first check',
          line1: 'Checks: frequency & value',
          line2: 'Forwardable, hand-off result',
          tone: 'mint' as const,
        },
        {
          tag: '02 ADJACENT TASK',
          example: 'Delivery-term check',
          line1: 'Checks: reuse & coordination',
          line2: 'Fields and permissions reused',
          tone: 'mint' as const,
        },
        {
          tag: '03 FULL WORKFLOW',
          example: 'Cross-role workflow',
          line1: 'Checks: cross-role work',
          line2: 'Cross-role handoff & review',
          tone: 'amber' as const,
        },
        {
          tag: '04 TEAM WORKSPACE',
          example: 'Team workspace',
          line1: 'Checks: permissions & audit',
          line2: 'Permissions, audit, retention',
          tone: 'amber' as const,
        },
      ],
      exitTag: 'FAIL EXIT',
      exitLines: [
        'If the user’s next step',
        'still returns to the old',
        'process, the wedge is closer',
        'to a one-off tool and cannot',
        'carry market entry.',
      ],
    },
  )

  const cardX = [24, 244, 464, 684]
  const cardY = [340, 288, 236, 184]
  const toneColor = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)' } as const

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={484}>
      <ArrowDefs id="market-seg-wedge" />
      <rect x={24} y={20} width={856} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={24} y={20} width={4} height={92} fill="var(--ni-mint)" />
      <text x={42} y={44} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.defTitle}
      </text>
      <text x={42} y={64} fontSize={9.8} fill="var(--ni-muted)">
        {L.defLine1}
      </text>
      <text x={42} y={81} fontSize={9.8} fill="var(--ni-muted)">
        {L.defLine2}
      </text>
      <text x={42} y={98} fontSize={9.6} fill="var(--ni-mint)">
        {L.defLine3}
      </text>

      <text x={24} y={138} fontSize={9.8} fill="var(--ni-ink)">
        {L.stepNote}
      </text>

      {L.stages.map((stage, index) => {
        const x = cardX[index]
        const y = cardY[index]
        return (
          <g key={stage.tag}>
            <rect
              x={x}
              y={y}
              width={196}
              height={120}
              fill={toneColor[stage.tone]}
              fillOpacity={0.12}
              stroke={toneColor[stage.tone]}
              strokeOpacity={0.6}
            />
            <text x={x + 14} y={y + 22} fontSize={9.4} fill={toneColor[stage.tone]} className="art-fig-mono">
              {stage.tag}
            </text>
            <text x={x + 14} y={y + 48} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
              {stage.example}
            </text>
            <text x={x + 14} y={y + 74} fontSize={9.7} fill="var(--ni-muted)">
              {stage.line1}
            </text>
            <text x={x + 14} y={y + 93} fontSize={9.7} fill="var(--ni-ink)">
              {stage.line2}
            </text>
            {index < 3 ? (
              <SvgArrow
                id="market-seg-wedge"
                d={`M ${x + 197} ${y + 60} L ${x + 219} ${cardY[index + 1] + 60}`}
                tone={index < 2 ? 'mint' : 'amber'}
                width={1.3}
              />
            ) : null}
          </g>
        )
      })}

      <rect
        x={684}
        y={316}
        width={196}
        height={144}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <text x={698} y={340} fontSize={9.4} fill="var(--ni-red)" className="art-fig-mono">
        {L.exitTag}
      </text>
      {L.exitLines.map((line, index) => (
        <text key={line} x={698} y={366 + index * 18} fontSize={9.6} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
