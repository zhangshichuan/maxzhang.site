import { ArrowDefs, FigureFrame, arrowUrl, tr, type FigureLang } from './frame'

/**
 * Article figures for architecture-design-deep-dive.
 *
 * 1. ArchDesignScenarioMapFigure — value-by-cost plane for four quality attributes, with three mainlines and their structural leanings.
 * 2. ArchDesignStranglerStepFigure — Strangler Fig traffic share stage by stage, gates, rollback and cleanup deadline.
 * 3. ArchDesignRecoveryThresholdFigure — the §7.4 worked example: failure-rate ceiling under a 1,200-minute annual recovery budget.
 */

const toneColor = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
} as const

export function ArchDesignScenarioMapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '场景排序',
      title: '价值与成本的平面，以及主线把方案推向哪里',
      label:
        '可观测性、可用性、一致性与多区域多活在业务价值与实现成本平面上的位置和排期判断，右侧列出峰值吞吐、数据一致性、合规审计三条主线各自偏向的结构选择',
      caption:
        '位置来自评审时的判断，坐标不代表精确测量：可观测性成本低，适合作为其他改造的前置条件先做；可用性价值高、改造成本中等，优先处理；一致性价值高、成本高，按链路分期；多区域多活成本高、当前场景价值有限，列入观察名单。右侧三条主线说明排序结果怎样决定方案的偏向，主线随业务阶段与约束调整。',
      axisY: '业务价值 ↑',
      axisX: '实现成本 →',
      quadrants: ['先做', '按链路拆期', '作前置条件', '列入观察'],
      points: [
        { title: '可观测性', notes: ['成本低，可作前置条件', '为后续改造提供共同数据'] },
        { title: '可用性', notes: ['价值高、成本中等', '优先处理'] },
        { title: '一致性', notes: ['价值高、成本高', '按链路分期处理'] },
        { title: '多区域多活', notes: ['成本高、当前场景价值有限', '暂缓，约束变化后再评估'] },
      ],
      mainTitle: '主线决定方案偏向',
      mainlines: [
        { tag: '主线 01 · 峰值吞吐', desc: '无状态 · 缓存 · 批量处理', note: '主线为吞吐时，方案偏向这些结构' },
        { tag: '主线 02 · 数据一致性', desc: '单库事务 · 串行化 · 幂等', note: '主线为一致性时，方案偏向这些结构' },
        { tag: '主线 03 · 合规审计', desc: '不可篡改日志 · 分区存储', note: '主线为审计时，方案偏向这些结构' },
      ],
      footnotes: ['主线随业务阶段与约束调整；', '其余场景作约束或验收补充。'],
    },
    {
      kicker: 'Scenario ranking',
      title: 'Value against cost, and where each mainline steers options',
      label:
        'Observability, availability, consistency and multi-region active-active placed on business value against implementation cost with scheduling verdicts; the right panel lists the structural leanings of three mainlines: peak throughput, data consistency, and compliance auditing',
      caption:
        'Positions come from review-time judgment, not precise measurement. Observability is low cost and suits a prerequisite for other rework; availability has high value and moderate cost and goes first; consistency has high value and high cost and is phased by path; multi-region active-active is costly with limited current value and goes on the watch list. The three mainlines on the right show how the ranking steers options, and they shift with the business stage and constraints.',
      axisY: 'business value ↑',
      axisX: 'implementation cost →',
      quadrants: ['do first', 'phase by path', 'prerequisite', 'watch list'],
      points: [
        { title: 'Observability', notes: ['low cost: do first', 'shared data for rework'] },
        { title: 'Availability', notes: ['high value', 'medium cost; first'] },
        { title: 'Consistency', notes: ['high value', 'high cost', 'phase by path'] },
        { title: 'Multi-region', notes: ['high cost, limited value', 'defer; revisit later'] },
      ],
      mainTitle: 'Mainline steers the options',
      mainlines: [
        {
          tag: 'MAINLINE 01 · PEAK THROUGHPUT',
          desc: 'stateless · cache · batching',
          note: 'peak-throughput mainline leans here',
        },
        {
          tag: 'MAINLINE 02 · CONSISTENCY',
          desc: 'transactions · serial · idempotency',
          note: 'consistency mainline leans here',
        },
        {
          tag: 'MAINLINE 03 · COMPLIANCE AUDIT',
          desc: 'tamper-evident logs · partitioning',
          note: 'audit mainline leans here',
        },
      ],
      footnotes: ['Mainline shifts with stage and constraints;', 'other scenarios become acceptance checks.'],
    },
  )

  const points = [
    {
      x: 176,
      y: 232,
      titleX: 188,
      titleY: 226,
      noteX: 188,
      noteY: 242,
      anchor: 'start' as const,
      tone: 'mint' as const,
    },
    {
      x: 211,
      y: 106,
      titleX: 223,
      titleY: 98,
      noteX: 223,
      noteY: 114,
      anchor: 'start' as const,
      tone: 'mint' as const,
    },
    {
      x: 446,
      y: 92,
      titleX: 434,
      titleY: 92,
      noteX: 434,
      noteY: 108,
      anchor: 'end' as const,
      tone: 'ink' as const,
    },
    {
      x: 506,
      y: 246,
      titleX: 506,
      titleY: 270,
      noteX: 506,
      noteY: 286,
      anchor: 'middle' as const,
      tone: 'amber' as const,
    },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={400}>
      <text x={20} y={50} fontSize={10.3} fill="var(--ni-muted)">
        {L.axisY}
      </text>
      <text x={576} y={370} textAnchor="end" fontSize={10.3} fill="var(--ni-muted)">
        {L.axisX}
      </text>

      <line x1={76} y1={58} x2={76} y2={350} stroke="var(--ni-line)" />
      <line x1={70} y1={344} x2={582} y2={344} stroke="var(--ni-line)" />
      <line x1={326} y1={58} x2={326} y2={344} stroke="var(--ni-line-2)" strokeDasharray="3 4" />
      <line x1={76} y1={204} x2={576} y2={204} stroke="var(--ni-line-2)" strokeDasharray="3 4" />

      <text x={88} y={82} fontSize={9.4} fill="var(--ni-muted-2)" className="art-fig-mono">
        {L.quadrants[0]}
      </text>
      <text x={564} y={82} textAnchor="end" fontSize={9.4} fill="var(--ni-muted-2)" className="art-fig-mono">
        {L.quadrants[1]}
      </text>
      <text x={88} y={334} fontSize={9.4} fill="var(--ni-muted-2)" className="art-fig-mono">
        {L.quadrants[2]}
      </text>
      <text x={564} y={334} textAnchor="end" fontSize={9.4} fill="var(--ni-muted-2)" className="art-fig-mono">
        {L.quadrants[3]}
      </text>

      {points.map((point, index) => (
        <g key={L.points[index].title}>
          <circle cx={point.x} cy={point.y} r={4.6} fill={toneColor[point.tone]} />
          <text
            x={point.titleX}
            y={point.titleY}
            textAnchor={point.anchor}
            fontSize={11.5}
            fontWeight={500}
            fill="var(--ni-ink)"
          >
            {L.points[index].title}
          </text>
          {L.points[index].notes.map((note, noteIndex) => (
            <text
              key={note}
              x={point.noteX}
              y={point.noteY + noteIndex * 14}
              textAnchor={point.anchor}
              fontSize={9.5}
              fill="var(--ni-muted)"
            >
              {note}
            </text>
          ))}
        </g>
      ))}

      <text x={606} y={76} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
        {L.mainTitle}
      </text>
      {L.mainlines.map((item, index) => {
        const y = 90 + index * 84
        const tone = (['mint', 'ink', 'amber'] as const)[index]
        return (
          <g key={item.tag}>
            <rect x={606} y={y} width={276} height={74} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={606} y={y} width={3} height={74} fill={toneColor[tone]} />
            <text x={620} y={y + 20} fontSize={9.2} fill={toneColor[tone]} className="art-fig-mono">
              {item.tag}
            </text>
            <text x={620} y={y + 42} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
              {item.desc}
            </text>
            <text x={620} y={y + 61} fontSize={9.5} fill="var(--ni-muted)">
              {item.note}
            </text>
          </g>
        )
      })}
      {L.footnotes.map((line, index) => (
        <text key={line} x={606} y={352 + index * 16} fontSize={9.4} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function ArchDesignStranglerStepFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '小步演进',
      title: '绞杀者迁移：流量按级切换，每一步都留退路',
      label:
        '绞杀者模式迁移一个边界的五个阶段：新实现占比示意为 0%、5%、20%、50%、100%，旧实现从左缩小，新实现从右扩大；每一步之间设置比较错误率、延迟与成本的闸门，下方列出回退、双份维护代价与由可逆性决定的步幅',
      caption:
        '新实现占比 0% 至 100% 为示意刻度，用于展示切换顺序。每一步扩大比例前先比较错误率、延迟与成本；指标变差就停在当前比例，分析后再决定继续、回退或调整方案。旧路径在完成前一直保留，代价是双份维护与数据同步，因此切换条件与清理期限要在开始前写好；步幅由可逆性决定，不可逆的改动拆到最小可验证单元。',
      header: '绞杀者迁移：一次只改一个边界',
      oldLabel: '旧实现',
      newLabel: '新实现',
      stages: ['起点', '步骤 1', '步骤 2', '步骤 3', '完成'],
      stageSubs: ['旧实现独占', '小比例试切', '扩大比例', '接近对半', '删除旧路径'],
      shares: ['新 0%', '新 5%', '新 20%', '新 50%', '新 100%'],
      actions: [
        '全部流量走旧路径',
        '切出第一批流量并比较指标',
        '指标稳定后扩大比例',
        '留意双份维护与数据同步',
        '删除旧路径，结束双份维护',
      ],
      barOld: '旧路径',
      barNew: '新路径',
      gate: '闸门：比较错误率 · 延迟 · 成本',
      cols: [
        { tag: '回退', lines: ['指标变差就停在当前比例，', '分析后再决定继续、回退或调整'] },
        { tag: '代价', lines: ['双份维护与数据同步；', '事先写好切换条件与清理期限'] },
        { tag: '步幅', lines: ['由可逆性决定：不可逆的改动', '拆到最小可验证单元再扩大'] },
      ],
    },
    {
      kicker: 'Small steps',
      title: 'Strangler migration: switch traffic stage by stage, keep a way back',
      label:
        'Five stages of a Strangler Fig migration for one boundary: new-implementation share is illustrative at 0%, 5%, 20%, 50%, and 100%, the old path shrinks from the left and the new path grows from the right; a gate comparing errors, latency and cost sits between steps, with rollback, duplicate-maintenance cost, and step size set by reversibility listed below',
      caption:
        'The 0%–100% new-implementation shares are illustrative ticks showing the switch order. Before widening each step, compare error rate, latency and cost; when metrics worsen, hold the current share, analyze, then continue, roll back, or adjust. The old path stays until cutover is complete, at the cost of duplicate maintenance and data sync, so write switch conditions and a cleanup deadline up front; step size follows reversibility, and irreversible changes are broken into the smallest verifiable unit.',
      header: 'STRANGLER MIGRATION: ONE BOUNDARY AT A TIME',
      oldLabel: 'old path',
      newLabel: 'new path',
      stages: ['Start', 'Step 1', 'Step 2', 'Step 3', 'Done'],
      stageSubs: ['old only', 'small slice', 'widen', 'half split', 'old removed'],
      shares: ['new 0%', 'new 5%', 'new 20%', 'new 50%', 'new 100%'],
      actions: [
        'all traffic on the old path',
        'switch a slice, compare metrics',
        'widen only while metrics hold',
        'watch duplicate maintenance',
        'delete old path after cutover',
      ],
      barOld: 'old path',
      barNew: 'new path',
      gate: 'Gate: compare errors · latency · cost',
      cols: [
        { tag: 'ROLLBACK', lines: ['Metrics worsen: hold the ratio,', 'then continue, roll back or adjust'] },
        { tag: 'COST', lines: ['Duplicate maintenance + data sync;', 'write switch conditions and a deadline'] },
        { tag: 'STEP SIZE', lines: ['Set by reversibility: break', 'irreversible changes into smallest units'] },
      ],
    },
  )

  const rowY = [86, 138, 190, 242, 294]
  const shares = [0, 5, 20, 50, 100]
  const colX = [36, 330, 620]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={412}>
      <ArrowDefs id="arch-step" />
      <text x={20} y={32} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.header}
      </text>
      <rect x={704} y={22} width={11} height={11} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={721} y={32} fontSize={9.6} fill="var(--ni-muted)">
        {L.oldLabel}
      </text>
      <rect
        x={790}
        y={22}
        width={11}
        height={11}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={807} y={32} fontSize={9.6} fill="var(--ni-muted)">
        {L.newLabel}
      </text>

      {rowY.map((y, index) => {
        const share = shares[index]
        const newW = (share / 100) * 420
        const oldW = 420 - newW
        return (
          <g key={L.stages[index]}>
            <text x={20} y={y - 1} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {L.stages[index]}
            </text>
            <text x={20} y={y + 13} fontSize={9.3} fill="var(--ni-muted)">
              {L.stageSubs[index]}
            </text>

            {oldW > 0 ? (
              <g>
                <rect x={180} y={y - 11} width={oldW} height={22} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
                <text x={180 + oldW / 2} y={y + 3.4} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
                  {L.barOld}
                </text>
              </g>
            ) : null}
            {newW > 0 ? (
              <g>
                <rect
                  x={600 - newW}
                  y={y - 11}
                  width={newW}
                  height={22}
                  fill="var(--ni-mint)"
                  fillOpacity={0.24}
                  stroke="var(--ni-mint)"
                  strokeOpacity={0.5}
                />
                {newW >= 80 ? (
                  <text x={600 - newW / 2} y={y + 3.4} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
                    {L.barNew}
                  </text>
                ) : null}
              </g>
            ) : null}

            <text x={608} y={y + 3.5} fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
              {L.shares[index]}
            </text>
            <text x={668} y={y + 3.5} fontSize={9.9} fill="var(--ni-ink)">
              {L.actions[index]}
            </text>

            {index < rowY.length - 1 ? (
              <g>
                <line
                  x1={190}
                  y1={y + 15}
                  x2={190}
                  y2={y + 36}
                  stroke="var(--ni-mint)"
                  strokeWidth={1.2}
                  strokeOpacity={0.6}
                  markerEnd={arrowUrl('arch-step', 'mint')}
                />
                <text x={202} y={y + 29} fontSize={9.2} fill="var(--ni-muted)">
                  {L.gate}
                </text>
              </g>
            ) : null}
          </g>
        )
      })}

      <rect x={20} y={322} width={860} height={72} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      {L.cols.map((col, index) => (
        <g key={col.tag}>
          <text
            x={colX[index]}
            y={340}
            fontSize={9.3}
            fill={
              (['mint', 'amber', 'ink'] as const)[index] === 'ink'
                ? 'var(--ni-muted)'
                : toneColor[(['mint', 'amber'] as const)[index]]
            }
            className="art-fig-mono"
          >
            {col.tag}
          </text>
          {col.lines.map((line, lineIndex) => (
            <text key={line} x={colX[index]} y={357 + lineIndex * 15} fontSize={9.8} fill="var(--ni-ink)">
              {line}
            </text>
          ))}
        </g>
      ))}
    </FigureFrame>
  )
}

export function ArchDesignRecoveryThresholdFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '复盘算例',
      title: '失败率阈值：恢复更快，才撑得住发布频率翻三倍',
      label:
        '按 §7.4 参数算例绘制的失败率阈值图：改造前 250 次发布、失败率 12%、恢复 40 分钟对应年恢复 1,200 分钟；改造后 750 次发布、失败率 8%、恢复 15 分钟对应 900 分钟；失败率不变时为 1,350 分钟。15 分钟与 20 分钟恢复时间两条线在 1,200 分钟基线处给出阈值 10.67% 与 8%',
      caption:
        '按文中 §7.4 的参数算例：改造前 250 次发布 × 12% × 40 分钟 = 1,200 分钟/年；改造后 750 次 × 8% × 15 分钟 = 900 分钟；若失败率仍是 12%，则 750 × 12% × 15 = 1,350 分钟。恢复时间为 15 分钟时阈值 f ≤ 1,200 ÷ (750 × 15) ≈ 10.67%，改用减半目标 20 分钟则为 8%。曲线与交点只用于说明公式，数字均为算例参数。',
      axisY: '年恢复总时长（分钟）',
      axisX: '年失败率 f',
      baseline: '改造前基线 1,200 分钟/年',
      line15: '15 分钟',
      line20: '20 分钟',
      tickLabels: ['0', '4%', '8%', '10.67%', '12%', '14%'],
      cardsTitle: '三种情形，年恢复总时长',
      cards: [
        { tag: '改造前（基线）', line1: '250 次 × 12% × 40 分钟', line2: '= 1,200 分钟/年', tone: 'muted' as const },
        { tag: '改造后（观测）', line1: '750 次 × 8% × 15 分钟', line2: '= 900 分钟/年', tone: 'mint' as const },
        { tag: '若失败率仍为 12%', line1: '750 次 × 12% × 15 分钟', line2: '= 1,350 分钟/年', tone: 'amber' as const },
      ],
      thresholdTag: '失败率阈值',
      thresholdLines: [
        '15 分钟恢复：f ≤ 1,200 ÷ (750 × 15) ≈ 10.67%',
        '目标 20 分钟：f ≤ 1,200 ÷ (750 × 20) = 8%',
        '高于阈值，发布频率的收益被抵消',
      ],
    },
    {
      kicker: 'Worked threshold',
      title: 'Failure-rate threshold: faster recovery must absorb 3× the releases',
      label:
        'Failure-rate threshold plot from the §7.4 worked example: before, 250 releases at 12% failure and 40 minutes recovery give 1,200 annual recovery minutes; after, 750 releases at 8% and 15 minutes give 900; an unchanged 12% failure rate gives 1,350. The 15-minute and 20-minute recovery lines cross the 1,200-minute baseline at 10.67% and 8%',
      caption:
        'From the §7.4 parameters: before, 250 releases × 12% × 40 minutes = 1,200 minutes a year; after, 750 × 8% × 15 = 900 minutes; at an unchanged 12% failure rate, 750 × 12% × 15 = 1,350 minutes. With a 15-minute recovery the threshold is f ≤ 1,200 ÷ (750 × 15) ≈ 10.67%, or 8% at the 20-minute halving target. The lines and crossings illustrate the formula; all numbers are worked-example parameters.',
      axisY: 'annual recovery minutes',
      axisX: 'annual failure rate f',
      baseline: 'prior baseline: 1,200 min/yr',
      line15: '15 min',
      line20: '20 min',
      tickLabels: ['0', '4%', '8%', '10.67%', '12%', '14%'],
      cardsTitle: 'Three cases, annual recovery minutes',
      cards: [
        { tag: 'BEFORE (BASELINE)', line1: '250 × 12% × 40 min', line2: '= 1,200 min/yr', tone: 'muted' as const },
        { tag: 'AFTER (OBSERVED)', line1: '750 × 8% × 15 min', line2: '= 900 min/yr', tone: 'mint' as const },
        { tag: 'IF RATE STAYS 12%', line1: '750 × 12% × 15 min', line2: '= 1,350 min/yr', tone: 'amber' as const },
      ],
      thresholdTag: 'FAILURE-RATE CEILING',
      thresholdLines: [
        '15 min: f ≤ 1,200 ÷ (750 × 15) ≈ 10.67%',
        'target 20 min: f ≤ 1,200 ÷ (750 × 20) = 8%',
        'above it, faster releases lose their gain',
      ],
    },
  )

  const px = (fPct: number) => Math.round(84 + (fPct / 14) * 436)
  const py = (minutes: number) => 296 - (minutes / 1600) * 232
  const fTicks = [0, 4, 8, 10.67, 12, 14]
  const yTicks = [0, 400, 800, 1200, 1600]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={410}>
      <text x={20} y={42} fontSize={10.2} fill="var(--ni-muted)">
        {L.axisY}
      </text>
      <text x={520} y={336} textAnchor="end" fontSize={10.2} fill="var(--ni-muted)">
        {L.axisX}
      </text>

      <line x1={84} y1={58} x2={84} y2={300} stroke="var(--ni-line)" />
      <line x1={78} y1={296} x2={530} y2={296} stroke="var(--ni-line)" />
      {[238, 180].map((y) => (
        <line key={y} x1={84} y1={y} x2={522} y2={y} stroke="var(--ni-line-2)" />
      ))}
      <line x1={84} y1={122} x2={522} y2={122} stroke="var(--ni-line-2)" />
      <line
        x1={84}
        y1={122}
        x2={522}
        y2={122}
        stroke="var(--ni-amber)"
        strokeWidth={1.1}
        strokeDasharray="4 4"
        strokeOpacity={0.5}
      />
      {yTicks.map((value) => (
        <text
          key={value}
          x={76}
          y={Math.round(py(value) + 3.4)}
          textAnchor="end"
          fontSize={9.4}
          fill="var(--ni-muted)"
          className="art-fig-mono"
        >
          {value === 1600 ? '1,600' : value === 1200 ? '1,200' : value === 800 ? '800' : value === 400 ? '400' : '0'}
        </text>
      ))}
      <text x={92} y={112} fontSize={9.5} fill="var(--ni-amber)">
        {L.baseline}
      </text>

      {fTicks.map((f, index) => (
        <g key={f}>
          <line x1={px(f)} y1={296} x2={px(f)} y2={302} stroke="var(--ni-line)" />
          <text x={px(f)} y={314} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {L.tickLabels[index]}
          </text>
        </g>
      ))}

      <line x1={84} y1={296} x2={520} y2={68} stroke="var(--ni-mint)" strokeWidth={1.7} />
      <line x1={84} y1={296} x2={416} y2={64} stroke="var(--ni-amber)" strokeWidth={1.5} strokeOpacity={0.65} />
      <text x={514} y={54} textAnchor="end" fontSize={10} fill="var(--ni-mint)">
        {L.line15}
      </text>
      <text x={408} y={54} textAnchor="end" fontSize={10} fill="var(--ni-amber)">
        {L.line20}
      </text>

      <circle cx={333} cy={122} r={3.6} fill="var(--ni-amber)" />
      <circle cx={416} cy={122} r={3.6} fill="var(--ni-mint)" />
      <circle cx={458} cy={122} r={4.2} fill="var(--ni-muted)" />
      <circle cx={333} cy={166} r={4.4} fill="var(--ni-mint)" />
      <circle cx={458} cy={100} r={4.4} fill="var(--ni-amber)" />
      <text x={466} y={115} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        1,200
      </text>
      <text x={341} y={186} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        900
      </text>
      <text x={450} y={90} textAnchor="end" fontSize={9.4} fill="var(--ni-amber)" className="art-fig-mono">
        1,350
      </text>

      <text x={590} y={50} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
        {L.cardsTitle}
      </text>
      {L.cards.map((card, index) => {
        const y = 62 + index * 76
        return (
          <g key={card.tag}>
            <rect x={590} y={y} width={292} height={68} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={590} y={y} width={3} height={68} fill={toneColor[card.tone]} />
            <text x={604} y={y + 17} fontSize={9.2} fill={toneColor[card.tone]} className="art-fig-mono">
              {card.tag}
            </text>
            <text x={604} y={y + 36} fontSize={10.2} fill="var(--ni-ink)">
              {card.line1}
            </text>
            <text x={604} y={y + 55} fontSize={12} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
              {card.line2}
            </text>
          </g>
        )
      })}

      <rect x={590} y={294} width={292} height={94} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={590} y={294} width={3} height={94} fill="var(--ni-amber)" />
      <text x={604} y={312} fontSize={9.2} fill="var(--ni-amber)" className="art-fig-mono">
        {L.thresholdTag}
      </text>
      {L.thresholdLines.map((line, index) => (
        <text
          key={line}
          x={604}
          y={332 + index * 18}
          fontSize={index === 2 ? 9.4 : 10.1}
          fill={index === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
