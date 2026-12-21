import { ArrowDefs, FigureFrame, arrowUrl, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-validation-debt.
 *
 * 1. ValDebtStockFigure — the stock/flow gap: 20 changes in, 12 repaid, +8 a month, +24 a quarter.
 * 2. ValDebtRolesFigure — debtor, verification owner and acceptor: what each signs off.
 * 3. ValDebtInterestFigure — interest per working day ranks debt B ahead of debt A under a one-week capacity.
 */

const toneColor = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
} as const

export function ValDebtStockFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '存量与流量',
      title: '每月进 20 笔、还 12 笔，一个季度累积 24 笔缺口',
      label:
        '验证债存量按 B(t+1) = B(t) + A(t) − R(t) 线性增长的算例：每月新增 20 笔改动、偿还 12 笔，净增 8 笔，M1 至 M3 的存量为 8、16、24 笔；下方对比生成侧小时级与验证侧天或周的时钟周期',
      caption:
        '把每月新增且未验证的改动记作 A、偿还关闭的记作 R，存量 B 按 B(t+1) = B(t) + A(t) − R(t) 变化。按文中参数算例，A 为 20 笔/月、R 为 12 笔/月，每月净增 8 笔，一个季度后未覆盖存量为 24 笔；下方两条时间轴对比两侧的时钟周期，生成侧以小时计，验证侧以天或周计。',
      equation: 'B(t+1) = B(t) + A(t) − R(t)',
      chartTitle: '未覆盖存量 B（笔）',
      quarterNote: '一个季度 +24 笔',
      monthLabels: ['M0', 'M1', 'M2', 'M3'],
      pointLabels: ['', '8', '16', '24 笔'],
      flowTitle: '每月流量与净增',
      flowA: '每月新增 A',
      flowR: '每月偿还 R',
      flowB: '每月净增 B',
      valA: '20 笔',
      valR: '12 笔',
      valB: '+8 笔',
      axisUnit: '20 笔/月',
      note1: 'A 与 R 不变时，B 按线性趋势增长',
      note2: 'A 波动大时，峰值期间照样排队',
      clocksLabel: '两条流水线的时钟周期',
      genTitle: '生成侧',
      genSub: '小时级',
      genBlocks: ['改提示词', '调检索配置', '切模型快照'],
      genNote: '数小时内完成',
      verTitle: '验证侧',
      verSub: '天或周',
      verBlocks: ['收集样本', '标注期望行为', '运行回归', '等待观察窗口'],
    },
    {
      kicker: 'Stock and flow',
      title: '20 changes in, 12 repaid: a quarter adds 24 to the gap',
      label:
        'Worked example of verification debt stock growing linearly as B(t+1) = B(t) + A(t) − R(t): 20 new changes and 12 repaid per month, a net gain of 8, with stock at 8, 16 and 24 at M1–M3; two clock cycles below contrast generation in hours with verification in days or weeks',
      caption:
        'Let A be new changes not yet covered by verification each month and R the changes repaid and closed; the stock B follows B(t+1) = B(t) + A(t) − R(t). With the article’s parameters, A is 20 per month and R is 12 per month, a net gain of 8 and an uncovered stock of 24 after one quarter. The two lanes below contrast the clock cycles: generation runs in hours, verification in days or weeks.',
      equation: 'B(t+1) = B(t) + A(t) − R(t)',
      chartTitle: 'Uncovered stock B (changes)',
      quarterNote: 'One quarter: +24',
      monthLabels: ['M0', 'M1', 'M2', 'M3'],
      pointLabels: ['', '8', '16', '24'],
      flowTitle: 'Monthly flow and net gain',
      flowA: 'New changes A',
      flowR: 'Repaid R',
      flowB: 'Net gain B',
      valA: '20',
      valR: '12',
      valB: '+8',
      axisUnit: '20 changes / month',
      note1: 'With A and R fixed, B grows linearly',
      note2: 'When A spikes, changes still queue at the peak',
      clocksLabel: 'TWO PIPELINE CLOCKS',
      genTitle: 'Generation',
      genSub: 'hours',
      genBlocks: ['edit prompt', 'tune retrieval', 'swap snapshot'],
      genNote: 'deployed within hours',
      verTitle: 'Verification',
      verSub: 'days or weeks',
      verBlocks: ['collect samples', 'label behavior', 'run regression', 'wait: days–weeks'],
    },
  )

  const mx = [64, 192, 320, 448]
  const my = [226, 184, 142, 100]
  const bars = [
    { y: 68, w: 160, tone: 'amber' as const, opacity: 0.16, label: L.flowA, value: L.valA },
    { y: 100, w: 96, tone: 'mint' as const, opacity: 0.2, label: L.flowR, value: L.valR },
    { y: 132, w: 64, tone: 'amber' as const, opacity: 0.28, label: L.flowB, value: L.valB },
  ]
  const laneX = [128, 316, 504, 692]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={402}>
      <text x={20} y={30} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.equation}
      </text>

      <text x={20} y={52} fontSize={10.4} fill="var(--ni-muted)">
        {L.chartTitle}
      </text>
      <line x1={64} y1={94} x2={64} y2={230} stroke="var(--ni-line)" />
      {[
        { y: 184, label: '8' },
        { y: 142, label: '16' },
        { y: 100, label: '24' },
      ].map((tick) => (
        <g key={tick.label}>
          <line x1={64} y1={tick.y} x2={454} y2={tick.y} stroke="var(--ni-line-2)" />
          <text x={54} y={tick.y + 3.4} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {tick.label}
          </text>
        </g>
      ))}
      <text x={54} y={229} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        0
      </text>
      <line x1={58} y1={226} x2={458} y2={226} stroke="var(--ni-line)" />

      <polygon
        points={`${mx[0]},${my[0]} ${mx[1]},${my[1]} ${mx[2]},${my[2]} ${mx[3]},${my[3]} ${mx[3]},${my[0]}`}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
      />
      <polyline
        points={mx.map((x, index) => `${x},${my[index]}`).join(' ')}
        fill="none"
        stroke="var(--ni-amber)"
        strokeWidth={1.6}
        strokeOpacity={0.65}
      />
      {mx.map((x, index) => (
        <circle key={x} cx={x} cy={my[index]} r={3.4} fill="var(--ni-bg)" stroke="var(--ni-amber)" strokeWidth={1.4} />
      ))}
      {mx.map((x, index) => (
        <g key={`label-${x}`}>
          {index > 0 ? (
            <text
              x={x}
              y={my[index] - 10}
              textAnchor="middle"
              fontSize={9.8}
              fill="var(--ni-amber)"
              className="art-fig-mono"
            >
              {L.pointLabels[index]}
            </text>
          ) : null}
          <text x={x} y={243} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
            {L.monthLabels[index]}
          </text>
        </g>
      ))}
      <text x={196} y={214} fontSize={10} fill="var(--ni-amber)">
        {L.quarterNote}
      </text>

      <text x={518} y={54} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
        {L.flowTitle}
      </text>
      {bars.map((bar) => (
        <g key={bar.label}>
          <rect
            x={638}
            y={bar.y}
            width={bar.w}
            height={22}
            fill={toneColor[bar.tone]}
            fillOpacity={bar.opacity}
            stroke={toneColor[bar.tone]}
            strokeOpacity={0.5}
          />
          <text x={518} y={bar.y + 15} fontSize={11} fill="var(--ni-ink)">
            {bar.label}
          </text>
          <text
            x={806}
            y={bar.y + 15}
            fontSize={10.2}
            fill={bar.tone === 'mint' ? 'var(--ni-mint)' : 'var(--ni-amber)'}
            className="art-fig-mono"
          >
            {bar.value}
          </text>
        </g>
      ))}
      <line x1={638} y1={166} x2={822} y2={166} stroke="var(--ni-line-2)" />
      <text x={638} y={180} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        0
      </text>
      <text x={718} y={180} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        10
      </text>
      <text x={798} y={180} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.axisUnit}
      </text>
      <text x={518} y={204} fontSize={10.2} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={518} y={222} fontSize={10.2} fill="var(--ni-muted)">
        {L.note2}
      </text>

      <line x1={20} y1={252} x2={880} y2={252} stroke="var(--ni-line-2)" />
      <text x={20} y={274} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.clocksLabel}
      </text>

      <text x={20} y={300} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
        {L.genTitle}
      </text>
      <text x={20} y={316} fontSize={9.5} fill="var(--ni-muted)">
        {L.genSub}
      </text>
      {L.genBlocks.map((block, index) => (
        <g key={block}>
          <rect x={laneX[index]} y={286} width={178} height={30} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={laneX[index] + 89} y={305} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
            {block}
          </text>
        </g>
      ))}
      <text x={696} y={305} fontSize={10.2} fill="var(--ni-muted)">
        {L.genNote}
      </text>

      <text x={20} y={354} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
        {L.verTitle}
      </text>
      <text x={20} y={370} fontSize={9.5} fill="var(--ni-muted)">
        {L.verSub}
      </text>
      {L.verBlocks.map((block, index) => (
        <g key={block}>
          <rect
            x={laneX[index]}
            y={340}
            width={178}
            height={30}
            fill="var(--ni-mint)"
            fillOpacity={0.12}
            stroke="var(--ni-mint)"
            strokeOpacity={0.5}
          />
          <text x={laneX[index] + 89} y={359} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
            {block}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function ValDebtRolesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '责任分工',
      title: '一笔债的三种责任人，各自签什么字',
      label:
        '欠债人、验证负责人与验收负责人三类角色各自的职责与交出的记录，职责缺位时的两种典型失效（只有头衔没有时间与权力、账本只写团队别名），以及责任写到具体的人的规则',
      caption:
        '欠债人对“验证了什么、没有验证什么”负责并维护账本记录；验证负责人掌握验证容量与否决权，判断证据是否足够并触发阻断或补充验证；验收负责人来自业务或风险一侧，对剩余的被接受风险签字并写明接受期限。三类角色在小团队里可由一人兼任，但职责不能随之消失。',
      tag1: '01 / 发布方',
      tag2: '02 / 把关方',
      tag3: '03 / 风险方',
      role1Title: '欠债人',
      role2Title: '验证负责人',
      role3Title: '验收负责人',
      role1Lines: ['发布改动的团队或负责人', '对验证了什么、没验证什么负责', '维护对应的账本记录'],
      role2Lines: ['拥有验证容量与否决权', '判断证据是否足够', '触发阻断或补充验证'],
      role3Lines: ['来自业务或风险一侧', '对剩余的被接受风险签字', '写明接受的期限'],
      outputLabel: '交出的记录',
      role1Output: '账本记录：改动、未覆盖、到期',
      role2Output: '放行 / 阻断 / 补充验证',
      role3Output: '签字接受剩余风险与期限',
      bandTitle: '小团队可以一人兼任，但三项职责不能消失',
      rows: [
        {
          tag: '失效',
          tone: 'red' as const,
          text: '产品经理兼任验证负责人：没有实际可用的验证时间，也没有推迟上线的权力 → 只剩头衔',
        },
        {
          tag: '失效',
          tone: 'red' as const,
          text: '账本只写团队别名：出了问题无法追问“谁在什么时候做出了这个判断”',
        },
        {
          tag: '规则',
          tone: 'mint' as const,
          text: '账本上的责任写到具体的人；团队别名只作补充联系方式。',
        },
      ],
    },
    {
      kicker: 'Accountability',
      title: 'Three accountable roles, three different sign-offs',
      label:
        'Duties and records handed off by the debtor, verification owner, and acceptor, two typical failures when a duty disappears (a title without time or power, a ledger that names only a team alias), and the rule that accountability names a specific person',
      caption:
        'The debtor is accountable for what this change verified and what it left unverified, and keeps the ledger row; the verification owner holds verification capacity and veto power, judges whether evidence is sufficient, and triggers a block or more verification; the acceptor comes from the business or risk side and signs off the remaining accepted risk with an expiry date. One person can hold all three roles in a small team, but none of the duties may disappear.',
      tag1: '01 / SHIPPER',
      tag2: '02 / GATEKEEPER',
      tag3: '03 / RISK SIDE',
      role1Title: 'Debtor',
      role2Title: 'Verification owner',
      role3Title: 'Acceptor',
      role1Lines: [
        'Team or owner that ships the change',
        'Accountable for what was verified',
        'and what it left unverified',
      ],
      role2Lines: [
        'Holds verification capacity and veto power',
        'Judges whether evidence is sufficient',
        'Triggers a block or more verification',
      ],
      role3Lines: [
        'Comes from business or risk',
        'Signs off the remaining accepted risk',
        'States an explicit acceptance deadline',
      ],
      outputLabel: 'HANDS OFF',
      role1Output: 'Ledger row: change, gap, due date',
      role2Output: 'Release, block, or add evidence',
      role3Output: 'Sign residual risk + expiry date',
      bandTitle: 'One person may hold all three seats; none of the duties may disappear',
      rows: [
        {
          tag: 'FAIL',
          tone: 'red' as const,
          text: 'PM doubles as verification owner without time or the power to delay launch → owner in name only',
        },
        {
          tag: 'FAIL',
          tone: 'red' as const,
          text: 'Ledger names only a team alias: nobody can answer who made this judgment, and when',
        },
        {
          tag: 'RULE',
          tone: 'mint' as const,
          text: 'Name a specific person in the ledger; a team alias is only supplementary contact.',
        },
      ],
    },
  )

  const cards = [
    { x: 20, tone: 'mint' as const, tag: L.tag1, title: L.role1Title, lines: L.role1Lines, output: L.role1Output },
    { x: 325, tone: 'ink' as const, tag: L.tag2, title: L.role2Title, lines: L.role2Lines, output: L.role2Output },
    { x: 630, tone: 'amber' as const, tag: L.tag3, title: L.role3Title, lines: L.role3Lines, output: L.role3Output },
  ]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={368}>
      <ArrowDefs id="valdebt-roles" />
      {cards.map((card, index) => (
        <g key={card.title}>
          <rect x={card.x} y={38} width={250} height={166} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={card.x} y={38} width={3} height={166} fill={toneColor[card.tone]} />
          <text x={card.x + 14} y={58} fontSize={9.4} fill={toneColor[card.tone]} className="art-fig-mono">
            {card.tag}
          </text>
          <text x={card.x + 14} y={79} fontSize={13.5} fontWeight={500} fill="var(--ni-ink)">
            {card.title}
          </text>
          <line x1={card.x + 14} y1={88} x2={card.x + 236} y2={88} stroke="var(--ni-line-2)" />
          {card.lines.map((line, lineIndex) => (
            <text key={line} x={card.x + 14} y={102 + lineIndex * 14} fontSize={10.1} fill="var(--ni-muted)">
              {line}
            </text>
          ))}
          <rect x={card.x + 11} y={137} width={228} height={50} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
          <text x={card.x + 22} y={153} fontSize={9.2} fill="var(--ni-muted-2)" className="art-fig-mono">
            {L.outputLabel}
          </text>
          <text x={card.x + 22} y={172} fontSize={10.1} fill="var(--ni-ink)">
            {card.output}
          </text>
          {index < cards.length - 1 ? (
            <line
              x1={277}
              y1={121}
              x2={319}
              y2={121}
              stroke="var(--ni-muted)"
              strokeWidth={1.2}
              strokeOpacity={0.6}
              markerEnd={arrowUrl('valdebt-roles', 'muted')}
            />
          ) : null}
        </g>
      ))}

      <rect x={20} y={220} width={860} height={128} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={220} width={3} height={128} fill="var(--ni-mint)" />
      <text x={36} y={244} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
        {L.bandTitle}
      </text>
      {L.rows.map((row, index) => (
        <g key={row.text}>
          <text x={36} y={268 + index * 25} fontSize={9.4} fill={toneColor[row.tone]} className="art-fig-mono">
            {row.tag}
          </text>
          <text x={86} y={268 + index * 25} fontSize={10.2} fill="var(--ni-ink)">
            {row.text}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function ValDebtInterestFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '还债顺序',
      title: '一周容量先还谁：单位工作日利息把排序翻过来',
      label:
        '按单位工作日利息 (L × e) ÷ W 排序的算例：A 债期望损失 100,000 元、需 20 个工作日，折合 5,000 元/工作日；B 债 30,000 元、需 2 个工作日，折合 15,000 元/工作日。一周 5 个工作日先做 B 再还 A 可减少 45,000 元，只做 A 只能减少 25,000 元；下方保留影响面与可发现性的定性分诊',
      caption:
        '把两笔债画成从原点出发的直线，斜率就是单位工作日减少的期望损失：A 为 5,000 元/工作日，B 为 15,000 元/工作日。团队只有一周 5 个工作日且两笔债互不依赖时，先 B 后 A 合计减少 45,000 元，只做 A 为 25,000 元；下方的影响面与可发现性矩阵只做初筛，精确排序仍回到 (L × e) ÷ W，并在存在依赖或暴露快速增长时重算。',
      axisTitle: '累计减少的期望损失（元）',
      xAxisTitle: '投入的工作日 W',
      weekLabel: '一周容量：5 天',
      labelA: 'A：100,000 ÷ 20 = 5,000 元/工作日',
      labelB: 'B：30,000 ÷ 2 = 15,000 元/工作日',
      pointA: '25,000',
      card1Tag: '先 B 再 A',
      card1Lines: ['第 1–2 天：还清 B，减少 30,000 元', '第 3–5 天：还 A 的 3/20', 'A：3 × 5,000 = 15,000 元'],
      card1Total: '合计减少 45,000 元',
      card2Tag: '只做 A',
      card2Line1: '5 天 × 5,000 元/工作日',
      card2Line2: '= 25,000 元',
      card2Note: '容量全花在 A 上，B 仍未动',
      triageTitle: '定性分诊：影响面 × 可发现性（只做初筛）',
      triage: [
        { title: '立即还', note: '影响大 · 难发现' },
        { title: '排期还', note: '影响大 · 可观测' },
        { title: '记录观察', note: '影响小 · 难发现' },
        { title: '可以接受', note: '影响小 · 可即时修正' },
      ],
    },
    {
      kicker: 'Repayment order',
      title: 'One week of capacity: interest per working day flips the order',
      label:
        'Ranking by interest per working day, (L × e) ÷ W: debt A has expected loss 100,000 and needs 20 working days, or 5,000 per day; debt B has 30,000 and needs 2 days, or 15,000 per day. With one week of 5 working days, B first then A cuts 45,000 while A alone cuts 25,000; the qualitative impact-by-discoverability triage sits below',
      caption:
        'Draw the two debts as lines from the origin: the slope is expected loss reduced per working day, 5,000 for A and 15,000 for B. With one week of 5 working days and no dependency between them, B then A cuts 45,000 in total while A alone cuts 25,000. The impact-by-discoverability matrix below is only a first screen; exact ordering returns to (L × e) ÷ W and is recalculated when dependencies exist or exposure grows quickly.',
      axisTitle: 'Loss reduced (CNY)',
      xAxisTitle: 'Working days invested, W',
      weekLabel: '1 week = 5 days',
      labelA: 'A: 100,000 ÷ 20 = 5,000 CNY/day',
      labelB: 'B: 30,000 ÷ 2 = 15,000 CNY/day',
      pointA: '25,000',
      card1Tag: 'B FIRST',
      card1Lines: ['Days 1–2: clear B, cut 30,000', 'Days 3–5: repay 3/20 of A', 'A: 3 × 5,000 = 15,000 cut'],
      card1Total: 'Total cut: 45,000',
      card2Tag: 'A ONLY',
      card2Line1: '5 days × 5,000/day',
      card2Line2: '= 25,000',
      card2Note: 'all 5 days on A; B untouched',
      triageTitle: 'Qualitative triage: impact × discoverability (screen only)',
      triage: [
        { title: 'Repay now', note: 'high impact · hidden' },
        { title: 'Schedule repayment', note: 'high impact · observable' },
        { title: 'Record and watch', note: 'low impact · hidden' },
        { title: 'Acceptable', note: 'low impact · quick fix' },
      ],
    },
  )

  const px = (w: number) => 76 + w * 22
  const py = (v: number) => 312 - v * 0.0024
  const triageTones = ['red', 'amber', 'muted', 'mint'] as const

  return (
    <FigureFrame fig="FIG. 7.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={452}>
      <text x={20} y={46} fontSize={10.3} fill="var(--ni-muted)">
        {L.axisTitle}
      </text>
      <text x={186} y={46} textAnchor="middle" fontSize={9.8} fill="var(--ni-amber)" className="art-fig-mono">
        {L.weekLabel}
      </text>

      <line x1={76} y1={64} x2={76} y2={316} stroke="var(--ni-line)" />
      <line x1={70} y1={312} x2={528} y2={312} stroke="var(--ni-line)" />
      {[
        { y: 72, label: '100,000' },
        { y: 192, label: '50,000' },
      ].map((tick) => (
        <g key={tick.label}>
          <line x1={76} y1={tick.y} x2={522} y2={tick.y} stroke="var(--ni-line-2)" />
          <text x={68} y={tick.y + 3.4} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {tick.label}
          </text>
        </g>
      ))}
      <text x={68} y={315} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        0
      </text>
      {[0, 2, 5, 10, 15, 20].map((w) => (
        <g key={w}>
          <line x1={px(w)} y1={312} x2={px(w)} y2={318} stroke="var(--ni-line)" />
          <text x={px(w)} y={330} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {w}
          </text>
        </g>
      ))}
      <text x={76} y={348} fontSize={10.2} fill="var(--ni-muted)">
        {L.xAxisTitle}
      </text>

      <line
        x1={px(5)}
        y1={64}
        x2={px(5)}
        y2={312}
        stroke="var(--ni-amber)"
        strokeWidth={1}
        strokeDasharray="4 4"
        strokeOpacity={0.5}
      />

      <line
        x1={px(0)}
        y1={py(0)}
        x2={px(20)}
        y2={py(100000)}
        stroke="var(--ni-amber)"
        strokeWidth={1.7}
        strokeOpacity={0.65}
      />
      <line x1={px(0)} y1={py(0)} x2={px(2)} y2={py(30000)} stroke="var(--ni-mint)" strokeWidth={1.9} />
      <circle cx={px(2)} cy={py(30000)} r={4.4} fill="var(--ni-mint)" />
      <circle cx={px(5)} cy={py(25000)} r={4.2} fill="var(--ni-bg)" stroke="var(--ni-amber)" strokeWidth={1.6} />

      <text x={220} y={108} fontSize={10} fill="var(--ni-amber)">
        {L.labelA}
      </text>
      <text x={200} y={298} fontSize={10} fill="var(--ni-mint)">
        {L.labelB}
      </text>
      <text x={194} y={276} fontSize={9.6} fill="var(--ni-amber)" className="art-fig-mono">
        {L.pointA}
      </text>

      <rect x={590} y={66} width={292} height={120} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={590} y={66} width={3} height={120} fill="var(--ni-mint)" />
      <text x={604} y={84} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.card1Tag}
      </text>
      {L.card1Lines.map((line, index) => (
        <text key={line} x={604} y={104 + index * 15} fontSize={10.2} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <text x={604} y={172} fontSize={12} fontWeight={500} fill="var(--ni-mint)">
        {L.card1Total}
      </text>

      <rect x={590} y={196} width={292} height={104} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={590} y={196} width={3} height={104} fill="var(--ni-amber)" />
      <text x={604} y={214} fontSize={9.3} fill="var(--ni-amber)" className="art-fig-mono">
        {L.card2Tag}
      </text>
      <text x={604} y={234} fontSize={10.2} fill="var(--ni-ink)">
        {L.card2Line1}
      </text>
      <text x={604} y={257} fontSize={13} fontWeight={500} fill="var(--ni-amber)" className="art-fig-mono">
        {L.card2Line2}
      </text>
      <text x={604} y={279} fontSize={9.7} fill="var(--ni-muted)">
        {L.card2Note}
      </text>

      <line x1={20} y1={360} x2={880} y2={360} stroke="var(--ni-line-2)" />
      <text x={20} y={378} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.triageTitle}
      </text>
      {L.triage.map((item, index) => (
        <g key={item.title}>
          <rect
            x={20 + index * 216}
            y={390}
            width={196}
            height={44}
            fill={toneColor[triageTones[index]]}
            fillOpacity={0.12}
            stroke={toneColor[triageTones[index]]}
            strokeOpacity={0.45}
          />
          <text x={36 + index * 216} y={408} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
            {item.title}
          </text>
          <text x={36 + index * 216} y={424} fontSize={9.5} fill="var(--ni-muted)">
            {item.note}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}
