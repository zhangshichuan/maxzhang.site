import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for reasoning-budget.
 *
 * 1. ReasoningBudgetOrderFigure — five gates, their exit conditions, the regression loop, and three misconfigurations.
 * 2. ReasoningBudgetMarginalFigure — generation cost bars vs. average and marginal cost per added correct answer against an 8 CNY loss line.
 * 3. ReasoningBudgetExpectedCostFigure — expected cost per task (lowest at k=4) vs. cost per correct answer (lowest at k=1) under the same assumptions.
 */

export function ReasoningBudgetOrderFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '判断顺序',
      title: '先过关卡，再拧旋钮：五道判断与三种错配',
      label:
        '推理预算的五道判断关卡（任务、验证、档位、采样、记录与回归），每道关卡标出退出条件与回归路径，下方列出高档配弱验证、低档配强验证、多采样缺聚合三种错配及其后果',
      caption:
        '五道关卡依次回答：任务是否需要多步判断，验证能否独立判定对错，档位、采样与记录建立在前两项之上。回归发现问题会回到验证或任务定义；验证成本高于思考成本时先停在验证。三种错配都源于跳过前面的关卡：高档配弱验证抬高生成与复核成本，低档配强验证在早期步骤出错并靠重试补救，8 条路径没有聚合规则时成本按 8 倍计而质量接近随机抽取。',
      stages: [
        { title: '任务', note: '是否需要多步判断', exits: ['否则关闭推理'] },
        { title: '验证', note: '能否独立判定对错', exits: ['否则先补判据', '再谈推理'] },
        { title: '档位', note: '关闭 · 低档 · 高档', exits: ['由前两项决定'] },
        { title: '采样', note: '错误独立且可聚合', exits: ['否则保持单路', 'k = 1'] },
        { title: '记录与回归', note: '固定样本与字段', exits: ['发现问题回到验证'] },
      ],
      loop1: '回归发现问题后回到验证或任务定义',
      loop2: '验证成本高于思考成本时，先停在验证并改善判据',
      mismatchHead: '三种典型错配：每一种都跳过了前面的关卡',
      mismatches: [
        {
          tag: '错配 01 · 跳过验证',
          title: '高档推理 + 弱验证',
          lines: ['推理更长，审阅者要读的内容更多', '错误仍因缺少判据而未被发现'],
          outcome: ['生成成本与复核成本', '同时上升'],
        },
        {
          tag: '错配 02 · 跳过任务匹配',
          title: '低档推理 + 强验证',
          lines: ['早期步骤就出错，后续验证只能识别失败', '重试与人工接管把总成本推高'],
          outcome: ['单次省下思考 Token', '重试与人工接管推高总成本'],
        },
        {
          tag: '错配 03 · 缺少聚合规则',
          title: '多采样，但不去重不筛选',
          lines: ['采样 8 条路径，没有定义如何去重、投票或排序', '有人取第一条，有人让模型自己挑'],
          outcome: ['成本按 8 倍计算', '质量却接近随机抽取'],
        },
      ],
      closing: '三者的共同点：把四个旋钮当作独立优化项。',
    },
    {
      kicker: 'Decision order',
      title: 'Pass the gates before turning knobs: five checks and three mismatches',
      label:
        'Five decision gates for a reasoning budget (task, verification, tier, sampling, logging and regression), each with its exit condition and the regression loop, above three misconfigurations: high tier with weak verification, low tier with strong verification, and multiple samples without aggregation',
      caption:
        'The five gates answer in order: does the task need multi-step judgment, can verification independently judge correctness, and only then are tier, sampling, and logging set on top of the first two. Regression failures return to verification or task definition; if verification costs more than thinking, stop at verification first. All three mismatches skip earlier gates: a high tier with weak verification raises generation and review cost, a low tier with strong verification errs early and relies on retries, and 8 paths without an aggregation rule cost 8 times as much for quality close to a random pick.',
      stages: [
        { title: 'Task', note: 'Multi-step judgment?', exits: ['else switch it off'] },
        {
          title: 'Verification',
          note: 'Independent verdict?',
          exits: ['else fix criteria', 'before adding reasoning'],
        },
        { title: 'Tier', note: 'off · low · high', exits: ['chosen by steps 1–2'] },
        { title: 'Sampling', note: 'independent & votable', exits: ['else keep single path', 'k = 1'] },
        { title: 'Log & regression', note: 'fixed samples & fields', exits: ['failures loop back'] },
      ],
      loop1: 'Regression failures loop back to verification or task definition',
      loop2: 'if verification costs more than thinking, stop there and improve the criteria first',
      mismatchHead: 'Three typical mismatches: each one skips an earlier gate',
      mismatches: [
        {
          tag: 'MISMATCH 01 · SKIPPED VERIFICATION',
          title: 'High tier + weak verification',
          lines: ['Longer reasoning, more to review', 'errors still go undetected'],
          outcome: ['Generation and review cost', 'both rise'],
        },
        {
          tag: 'MISMATCH 02 · SKIPPED TASK FIT',
          title: 'Low tier + strong verification',
          lines: ['Early step errs; verification only spots', 'the failure and retries'],
          outcome: ['One call saves tokens;', 'retries and handoff raise total cost'],
        },
        {
          tag: 'MISMATCH 03 · NO AGGREGATION RULE',
          title: 'Sampling without aggregation',
          lines: ['8 paths sampled, no rule to dedupe, vote,', 'or rank by verifier'],
          outcome: ['Cost counted at 8×;', 'quality close to a random pick'],
        },
      ],
      closing: 'All three treat the four knobs as independent optimizations.',
    },
  )

  const boxX = [20, 195, 370, 545, 720]
  const centers = boxX.map((x) => x + 80)

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={474}>
      <ArrowDefs id="reason-order" />

      {L.stages.map((stage, index) => (
        <g key={stage.title}>
          <text x={boxX[index]} y={42} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
            0{index + 1}
          </text>
          <SvgBox
            x={boxX[index]}
            y={52}
            w={160}
            h={64}
            lines={[
              { text: stage.title, size: 12.5 },
              { text: stage.note, size: 10, fill: 'var(--ni-muted)' },
            ]}
          />
          {index < L.stages.length - 1 ? (
            <SvgArrow
              id="reason-order"
              d={`M ${boxX[index] + 160} 84 L ${boxX[index + 1] - 2} 84`}
              tone="muted"
              opacity={0.5}
            />
          ) : null}
          {stage.exits.map((line, lineIndex) => (
            <text
              key={line}
              x={centers[index]}
              y={134 + lineIndex * 14}
              textAnchor="middle"
              fontSize={10}
              fill="var(--ni-muted)"
            >
              {line}
            </text>
          ))}
        </g>
      ))}

      <SvgArrow
        id="reason-order"
        d={`M ${centers[4]} 154 L ${centers[4]} 172 L ${centers[1]} 172 L ${centers[1]} 160`}
        tone="mint"
        dashed
        opacity={0.6}
      />
      <text x={538} y={190} textAnchor="middle" fontSize={10} fill="var(--ni-mint)">
        {L.loop1}
      </text>
      <text x={538} y={204} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
        {L.loop2}
      </text>

      <line x1={20} y1={218} x2={880} y2={218} stroke="var(--ni-line-2)" />
      <text x={20} y={238} fontSize={10.5} fill="var(--ni-muted)">
        {L.mismatchHead}
      </text>

      {L.mismatches.map((card, index) => {
        const x = 20 + index * 292
        const y = 250
        return (
          <g key={card.tag}>
            <rect x={x} y={y} width={276} height={172} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={3} height={172} fill="var(--ni-amber)" />
            <text x={x + 16} y={y + 24} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
              {card.tag}
            </text>
            <text x={x + 16} y={y + 48} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <line x1={x + 16} y1={y + 60} x2={x + 260} y2={y + 60} stroke="var(--ni-line-2)" />
            {card.lines.map((line, lineIndex) => (
              <text key={line} x={x + 16} y={y + 82 + lineIndex * 16} fontSize={10} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            {card.outcome.map((line, lineIndex) => (
              <text key={line} x={x + 16} y={y + 126 + lineIndex * 18} fontSize={10.5} fill="var(--ni-amber)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={20} y={446} fontSize={10} fill="var(--ni-muted)">
        {L.closing}
      </text>
    </FigureFrame>
  )
}

export function ReasoningBudgetMarginalFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '边际算例',
      title: '平均新增成本掩盖了从 k=4 到 k=8 的边际成本',
      label:
        '左侧为 k=1、4、8 时每千次生成成本 30、120、240 元与准确率 78%、81%、82% 的柱状图；右侧把每次新增正确成本 3.00、5.25、12.00 元与一次错误 8 元损失线对照，说明停止点是 k=4',
      caption:
        '按 3.2 节假设（单次生成 0.03 元、1,000 次任务、k=1、4、8 的准确率 78%、81%、82%）：左图生成成本随 k 线性上升，正确次数只从 780 增到 820；右图把平均成本与边际成本分开，k=4 → 8 的边际成本 12.00 元越过 8 元错误损失线，净收益 −40 元，因此停止点是 k=4。图中的数值是写明假设的算例，并非实测数据。',
      leftHead: '01 成本随采样线性上升',
      leftSub: '每千次生成成本（元）',
      rightHead: '02 边际成本与 8 元损失线',
      rightSub: '每次新增正确成本 vs. 一次错误损失',
      tick240: '240',
      tick160: '160',
      tick80: '80',
      tick0: '0',
      barValues: ['30 元', '120 元', '240 元'],
      kLabels: ['k=1', 'k=4', 'k=8'],
      accLabels: ['78% · 780 次', '81% · 810 次', '82% · 820 次'],
      rows: [
        { label: 'k=1 → 4（平均）', value: '3.00 元', note: '净收益 +150 元', tone: 'mint' },
        { label: 'k=1 → 8（平均）', value: '5.25 元', note: '均值低于 8 元，仍会误判', tone: 'amber' },
        { label: 'k=4 → 8（边际）', value: '12.00 元', note: '净收益 −40 元', tone: 'red' },
      ],
      threshold: '一次错误损失 8 元',
      unit: '元',
      ticks: ['0', '4', '8', '12'],
      foot1: '左图：每千次生成成本 = k × 0.03 元 × 1,000；准确率与正确次数为 3.2 节假设值，非实测。',
      foot2: '右图：停止点是 k=4；k=4 → 8 的边际成本 12.00 元，高于一次错误损失 8 元。',
    },
    {
      kicker: 'Marginal example',
      title: 'The average hides the marginal cost from k=4 to k=8',
      label:
        'Left: bars of generation cost per 1,000 runs (30, 120, 240 CNY) and accuracy (78%, 81%, 82%) for k=1, 4, 8. Right: cost per added correct answer (3.00, 5.25, 12.00 CNY) against an 8 CNY loss line per error, showing the stopping point at k=4',
      caption:
        'Under the Section 3.2 assumptions (0.03 CNY per generation, 1,000 tasks, accuracy 78%, 81%, 82% for k=1, 4, 8): generation cost rises linearly with k while correct answers only move from 780 to 820; the right panel separates average from marginal cost, and the k=4 → 8 marginal cost of 12.00 CNY crosses the 8 CNY loss line for a net benefit of −40 CNY, so the stopping point is k=4. These are worked values with stated assumptions, not measurements.',
      leftHead: '01 COST RISES LINEARLY WITH k',
      leftSub: 'generation cost per 1,000 runs (CNY)',
      rightHead: '02 MARGINAL COST VS THE 8 CNY LOSS LINE',
      rightSub: 'cost per added correct vs. loss per error',
      tick240: '240',
      tick160: '160',
      tick80: '80',
      tick0: '0',
      barValues: ['30 CNY', '120 CNY', '240 CNY'],
      kLabels: ['k=1', 'k=4', 'k=8'],
      accLabels: ['78% · 780 correct', '81% · 810 correct', '82% · 820 correct'],
      rows: [
        { label: 'k=1 → 4 (average)', value: '3.00 CNY', note: 'net benefit +150 CNY', tone: 'mint' },
        { label: 'k=1 → 8 (average)', value: '5.25 CNY', note: 'average < 8, still misleading', tone: 'amber' },
        { label: 'k=4 → 8 (marginal)', value: '12.00 CNY', note: 'net benefit −40 CNY', tone: 'red' },
      ],
      threshold: 'loss per error: 8 CNY',
      unit: 'CNY',
      ticks: ['0', '4', '8', '12'],
      foot1:
        'Left: generation cost = k × 0.03 CNY × 1,000; accuracy and correct counts are the §3.2 assumed values, not measurements.',
      foot2: 'Right: stopping point is k=4; the k=4 → 8 marginal cost of 12.00 CNY exceeds the 8 CNY loss per error.',
    },
  )

  const toneColor = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    red: 'var(--ni-red)',
  } as const

  const barX = [84, 213, 384]
  const bars = [
    { value: 30, h: 27.5 },
    { value: 120, h: 110 },
    { value: 240, h: 220 },
  ]
  const rowY = [106, 178, 250]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <text x={24} y={42} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftHead}
      </text>
      <text x={24} y={60} fontSize={10} fill="var(--ni-muted)">
        {L.leftSub}
      </text>

      {[0, 80, 160, 240].map((tick, index) => {
        const y = 322 - (tick / 240) * 220
        const label = [L.tick0, L.tick80, L.tick160, L.tick240][index]
        return (
          <g key={tick}>
            <line x1={56} y1={y} x2={410} y2={y} stroke="var(--ni-line-2)" />
            <text x={50} y={y + 3.5} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {label}
            </text>
          </g>
        )
      })}
      <line x1={56} y1={102} x2={56} y2={322} stroke="var(--ni-line)" />
      <line x1={56} y1={322} x2={412} y2={322} stroke="var(--ni-line)" />

      {bars.map((bar, index) => (
        <g key={bar.value}>
          <rect
            x={barX[index] - 22}
            y={322 - bar.h}
            width={44}
            height={bar.h}
            fill="var(--ni-amber)"
            fillOpacity={0.2}
            stroke="var(--ni-amber)"
            strokeOpacity={0.6}
          />
          <text
            x={barX[index]}
            y={322 - bar.h - 9}
            textAnchor="middle"
            fontSize={10}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {L.barValues[index]}
          </text>
          <text x={barX[index]} y={342} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
            {L.kLabels[index]}
          </text>
          <text x={barX[index]} y={358} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
            {L.accLabels[index]}
          </text>
        </g>
      ))}

      <line x1={442} y1={32} x2={442} y2={310} stroke="var(--ni-line-2)" />

      <text x={452} y={42} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightHead}
      </text>
      <text x={452} y={60} fontSize={10} fill="var(--ni-muted)">
        {L.rightSub}
      </text>

      <line x1={504} y1={322} x2={816} y2={322} stroke="var(--ni-line)" />
      <line
        x1={696}
        y1={86}
        x2={696}
        y2={310}
        stroke="var(--ni-amber)"
        strokeWidth={1.2}
        strokeDasharray="4 4"
        strokeOpacity={0.6}
      />
      <text x={696} y={78} textAnchor="middle" fontSize={10} fill="var(--ni-amber)">
        {L.threshold}
      </text>

      {L.rows.map((row, index) => {
        const widths = [72, 126, 288]
        const y = rowY[index]
        const color = toneColor[row.tone as keyof typeof toneColor]
        return (
          <g key={row.label}>
            <text x={504} y={y - 8} fontSize={10} fill="var(--ni-ink)">
              {row.label}
            </text>
            <rect
              x={504}
              y={y}
              width={widths[index]}
              height={24}
              fill={color}
              fillOpacity={0.2}
              stroke={color}
              strokeOpacity={0.6}
            />
            <text x={504 + widths[index] + 8} y={y + 17} fontSize={10} fill={color} className="art-fig-mono">
              {row.value}
            </text>
            <text x={504} y={y + 42} fontSize={10} fill={color}>
              {row.note}
            </text>
          </g>
        )
      })}

      {[0, 4, 8, 12].map((tick, index) => (
        <g key={tick}>
          <line x1={504 + tick * 24} y1={322} x2={504 + tick * 24} y2={328} stroke="var(--ni-line)" />
          <text
            x={504 + tick * 24}
            y={340}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {L.ticks[index]}
          </text>
        </g>
      ))}
      <text x={820} y={340} fontSize={10} fill="var(--ni-muted)">
        {L.unit}
      </text>

      <text x={24} y={380} fontSize={10} fill="var(--ni-muted)">
        {L.foot1}
      </text>
      <text x={24} y={396} fontSize={10} fill="var(--ni-muted)">
        {L.foot2}
      </text>
    </FigureFrame>
  )
}

export function ReasoningBudgetExpectedCostFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '两个指标',
      title: '同一组假设，两个指标指向不同的最优 k',
      label:
        '左图为单任务期望成本 c + (1−p)×8 随 k 变化的 U 形曲线，k=4 时最低 1.65 元；右图为每次正确成本 c / p，k=1 时最低 0.051 元，k=4 为 0.160 元，k=8 为 0.305 元',
      caption:
        '沿用 7.4 节假设：k=1、4、8 时单次尝试总成本 c 为 0.04、0.13、0.25 元，成功率 p 为 78%、81%、82%。左图把失败损失计入，单任务期望成本分别为 1.80、1.65、1.69 元，k=4 最低；右图按 c / p 计算每次正确成本，为 0.051、0.160、0.305 元，k=1 看起来最低。两图用同一组数字回答不同问题：失败直接流向用户时看左图，失败后会被重试与人工处理时看右图。',
      leftHead: '01 单任务期望成本 c + (1−p)×8',
      leftSub: '失败直接流向用户时 · 单位：元',
      rightHead: '02 每次正确成本 c / p',
      rightSub: '失败后重试并处理的流程成本 · 单位：元',
      kLabels: ['k=1', 'k=4', 'k=8'],
      leftValues: ['1.80 元', '1.65 元 · 最低', '1.69 元'],
      rightValues: ['0.051 元', '0.160 元', '0.305 元'],
      leftTicks: ['1.60', '1.70', '1.80'],
      rightTicks: ['0', '0.10', '0.20', '0.30'],
      verdictLeft: '按总期望成本：k=4 最低（1.65 元）',
      verdictRight: '单看每次正确成本：k=1 最低（0.051 元）',
      foot: '两式共用 7.4 节假设：单次生成 0.03 元、验证 0.01 元/任务、错误损失 8 元；p 为 78%、81%、82%。',
    },
    {
      kicker: 'Two metrics',
      title: 'Same assumptions, two metrics, two different best k',
      label:
        'Left: expected cost per task c + (1−p)×8 forms a U-shaped curve with its lowest point 1.65 CNY at k=4; right: cost per correct answer c / p starts at 0.051 CNY for k=1, then 0.160 CNY at k=4 and 0.305 CNY at k=8',
      caption:
        'Using the Section 7.4 assumptions: at k=1, 4, 8 the total cost per attempt c is 0.04, 0.13, 0.25 CNY and the success rate p is 78%, 81%, 82%. The left panel counts the failure loss, giving expected cost per task of 1.80, 1.65, 1.69 CNY, lowest at k=4; the right panel computes c / p, giving 0.051, 0.160, 0.305 CNY per correct answer, where k=1 looks lowest. Both panels use the same numbers to answer different questions: read the left when failures reach users directly, the right when failures are retried and handled.',
      leftHead: '01 EXPECTED COST PER TASK c + (1−p)×8',
      leftSub: 'when failures reach users · unit: CNY',
      rightHead: '02 COST PER CORRECT c / p',
      rightSub: 'process cost when failures are retried · unit: CNY',
      kLabels: ['k=1', 'k=4', 'k=8'],
      leftValues: ['1.80 CNY', '1.65 CNY · lowest', '1.69 CNY'],
      rightValues: ['0.051 CNY', '0.160 CNY', '0.305 CNY'],
      leftTicks: ['1.60', '1.70', '1.80'],
      rightTicks: ['0', '0.10', '0.20', '0.30'],
      verdictLeft: 'By total expected cost: k=4 is lowest (1.65 CNY)',
      verdictRight: 'By cost per correct alone: k=1 looks lowest (0.051 CNY)',
      foot: 'Shared §7.4 assumptions: 0.03 CNY per generation, 0.01 CNY verification per task, 8 CNY loss per error; p = 78% / 81% / 82%.',
    },
  )

  const leftX = [78, 216, 400]
  const rightX = [514, 652, 836]
  const leftY = [156, 264, 235.2]
  const rightY = [274.3, 219.8, 147.6]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={448}>
      <text x={24} y={42} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftHead}
      </text>
      <text x={24} y={60} fontSize={10} fill="var(--ni-muted)">
        {L.leftSub}
      </text>

      {[228, 156].map((y, index) => (
        <g key={y}>
          <line x1={78} y1={y} x2={400} y2={y} stroke="var(--ni-line-2)" />
          <text x={70} y={y + 3.5} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {[L.leftTicks[1], L.leftTicks[2]][index]}
          </text>
        </g>
      ))}
      <line x1={78} y1={110} x2={78} y2={300} stroke="var(--ni-line)" />
      <line x1={78} y1={300} x2={400} y2={300} stroke="var(--ni-line)" />
      <text x={70} y={303.5} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.leftTicks[0]}
      </text>

      <line
        x1={78}
        y1={264}
        x2={400}
        y2={264}
        stroke="var(--ni-mint)"
        strokeWidth={1}
        strokeDasharray="4 4"
        strokeOpacity={0.5}
      />
      <path d="M 78 156 L 216 264 L 400 235.2" fill="none" stroke="var(--ni-mint)" strokeWidth={1.8} />
      {leftX.map((x, index) => (
        <g key={x}>
          <circle
            cx={x}
            cy={leftY[index]}
            r={index === 1 ? 6 : 4}
            fill={index === 1 ? 'var(--ni-panel-2)' : 'var(--ni-mint)'}
            stroke="var(--ni-mint)"
            strokeWidth={1.5}
          />
          <text x={x} y={320} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
            {L.kLabels[index]}
          </text>
        </g>
      ))}
      <text x={90} y={144} fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.leftValues[0]}
      </text>
      <text x={216} y={286} textAnchor="middle" fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftValues[1]}
      </text>
      <text x={400} y={223} textAnchor="end" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.leftValues[2]}
      </text>

      <line x1={442} y1={32} x2={442} y2={300} stroke="var(--ni-line-2)" />

      <text x={456} y={42} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightHead}
      </text>
      <text x={456} y={60} fontSize={10} fill="var(--ni-muted)">
        {L.rightSub}
      </text>

      {[250, 200, 150].map((y, index) => (
        <g key={y}>
          <line x1={514} y1={y} x2={836} y2={y} stroke="var(--ni-line-2)" />
          <text x={506} y={y + 3.5} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {L.rightTicks[index + 1]}
          </text>
        </g>
      ))}
      <line x1={514} y1={110} x2={514} y2={300} stroke="var(--ni-line)" />
      <line x1={514} y1={300} x2={836} y2={300} stroke="var(--ni-line)" />
      <text x={506} y={303.5} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rightTicks[0]}
      </text>

      <path d="M 514 274.3 L 652 219.8 L 836 147.6" fill="none" stroke="var(--ni-amber)" strokeWidth={1.8} />
      {rightX.map((x, index) => (
        <g key={x}>
          <circle cx={x} cy={rightY[index]} r={4} fill="var(--ni-amber)" />
          <text x={x} y={320} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
            {L.kLabels[index]}
          </text>
        </g>
      ))}
      <text x={526} y={238} fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.rightValues[0]}
      </text>
      <text x={662} y={186} fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.rightValues[1]}
      </text>
      <text x={836} y={135} textAnchor="end" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.rightValues[2]}
      </text>

      <rect
        x={24}
        y={338}
        width={404}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={38} y={365} fontSize={10.5} fill="var(--ni-ink)">
        {L.verdictLeft}
      </text>
      <rect
        x={448}
        y={338}
        width={412}
        height={44}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={462} y={365} fontSize={10.5} fill="var(--ni-ink)">
        {L.verdictRight}
      </text>

      <text x={24} y={420} fontSize={10} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}
