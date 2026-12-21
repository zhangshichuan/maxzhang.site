import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

const TONE: Record<string, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
  muted: 'var(--ni-muted)',
}

/**
 * Article figures for ai-travel-itinerary-planning.
 *
 * 1. TripPlanHardnessFigure — six constraint classes, default hardness, conditional hardness and the nested feasible region.
 * 2. TripPlanValidatorGateFigure — five validation gates of rising check cost, failure exit lane and the four-tuple contract.
 * 3. TripPlanReplanScopeFigure — 14:00 rain impact scope on a day timeline, locked items and four replanning actions.
 */

export function TripPlanHardnessFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '六类约束与硬度',
      title: '哪些约束划出可行域，哪些只在可行域内排序',
      label:
        '六类行程约束的默认硬度、典型字段与违反后果；下方嵌套区域表示先由硬约束划出可行域，再在可行域内按软约束排序；右侧列出硬度随条件变化的例子和两条失效路径',
      caption:
        '时间、空间与交通、开放时间、同行人默认是硬约束，预算的总额硬、分项软，偏好属于软约束；硬度随违反后果与可逆性变化：方式可换，前后锚点的时间却不能随意移动；可退改门票接近软约束，不可退预约接近硬约束。求解时先用硬约束求出可行域，再在可行域内按软约束排序；把偏好当成硬约束会让可行域变成空集，把开放时间当成软约束则会让行程在门口失效。',
      bandTitle: '六类约束与默认硬度（按违反后果与可逆性判定）',
      cards: [
        {
          name: '时间',
          hard: '硬',
          tone: 'amber',
          fields: ['航班、车次、预约、', '返程时限'],
          result: '错过后续或无法返程',
        },
        {
          name: '空间与交通',
          hard: '硬，可换方式',
          tone: 'amber',
          fields: ['起终点、方式、', '时长、路网'],
          result: '时段断裂或迟到',
        },
        {
          name: '开放时间',
          hard: '硬',
          tone: 'amber',
          fields: ['开门、停止入场、', '闭馆日、节假日'],
          result: '到门口无法进入',
        },
        {
          name: '预算',
          hard: '总额硬，分项软',
          tone: 'ink',
          fields: ['总额、分项、币种、', '支付节奏'],
          result: '超支或挤压后续日程',
        },
        {
          name: '同行人',
          hard: '硬',
          tone: 'amber',
          fields: ['年龄、体力、午休、', '无障碍、忌口'],
          result: '节奏崩掉或安全风险',
        },
        { name: '偏好', hard: '软', tone: 'mint', fields: ['兴趣、节奏、', '室内外、餐饮口味'], result: '满意度下降' },
      ],
      solve1: '① 硬约束先划出可行域',
      solve2: '② 可行域内再按软约束排序',
      regionOuter: '可行域：硬约束全部通过',
      regionBudget: '预算：总额硬，分项软',
      regionSoft: '软约束排序区：偏好 · 节奏 · 室内外',
      condTitle: '硬度会带条件',
      condLines: [
        '预算：总额不可破，分项可调',
        '交通：方式可换，前后锚点时间不能移',
        '门票：可退改≈软；不可退预约≈硬',
        '博物馆：顺路=可选项；专程看特展=锚点',
      ],
      failTitle: '两条失效路径',
      failLines: ['偏好当硬约束 → 可行域压到空集', '开放时间当软约束 → 行程在门口失效'],
    },
    {
      kicker: 'Six constraints and hardness',
      title: 'Which constraints bound the feasible region, and which only rank inside it',
      label:
        'Default hardness, typical fields and consequences of violation for six itinerary constraint classes; the nested regions below show hard constraints carving out the feasible region before soft preferences rank inside it; the right column lists conditional hardness examples and two failure paths',
      caption:
        'Time, space and transport, opening hours and companions are hard by default; the budget total is hard while its line items are soft, and preferences are soft. Hardness follows consequence and reversibility: the transport mode can be swapped, but anchor times cannot move freely; refundable tickets sit closer to soft constraints and non-refundable bookings closer to hard ones. Hard constraints carve out the feasible region first, and soft constraints rank inside it; treating preferences as hard compresses the region to the empty set, while treating opening hours as soft makes the itinerary fail at the door.',
      bandTitle: 'Six constraint classes and default hardness (consequence and reversibility)',
      cards: [
        {
          name: 'Time',
          hard: 'Hard',
          tone: 'amber',
          fields: ['Flights, trains,', 'bookings, return'],
          result: 'Miss next or return',
        },
        {
          name: 'Space/transport',
          hard: 'Hard, mode swap',
          tone: 'amber',
          fields: ['Origins, mode,', 'duration, roads'],
          result: 'Broken slots or late',
        },
        {
          name: 'Opening hours',
          hard: 'Hard',
          tone: 'amber',
          fields: ['Opening, last entry,', 'closures, holidays'],
          result: 'Turned away at door',
        },
        {
          name: 'Budget',
          hard: 'Hard + soft',
          tone: 'ink',
          fields: ['Total, line items,', 'currency, timing'],
          result: 'Overspend or squeeze',
        },
        {
          name: 'Companions',
          hard: 'Hard',
          tone: 'amber',
          fields: ['Age, stamina, naps,', 'access, diet'],
          result: 'Pace collapse, risk',
        },
        {
          name: 'Preferences',
          hard: 'Soft',
          tone: 'mint',
          fields: ['Interests, pace,', 'indoor/outdoor, food'],
          result: 'Lower satisfaction',
        },
      ],
      solve1: '① Hard constraints carve out the feasible region',
      solve2: '② Soft constraints rank inside that region',
      regionOuter: 'Feasible region: all hard constraints pass',
      regionBudget: 'Budget: total hard, line items soft',
      regionSoft: 'Soft ranking: preferences · pace · indoor',
      condTitle: 'Hardness comes with conditions',
      condLines: [
        'Budget: total cannot break, line items adjust',
        'Transport: mode can swap, anchor times cannot',
        'Tickets: refundable ≈ soft; non-refundable ≈ hard',
        'Museum: passing by = optional; special trip = anchor',
      ],
      failTitle: 'Two failure paths',
      failLines: [
        'Preferences as hard → feasible region becomes empty',
        'Opening hours as soft → itinerary fails at the door',
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={372}>
      <ArrowDefs id="trip-hardness" />
      <text x={16} y={28} fontSize={10.5} fill="var(--ni-muted)">
        {L.bandTitle}
      </text>

      {L.cards.map((card, index) => {
        const x = 16 + index * 146
        const cx = x + 69
        return (
          <g key={card.name}>
            <rect x={x} y={36} width={138} height={124} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={cx} y={60} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {card.name}
            </text>
            <rect
              x={x + 14}
              y={70}
              width={110}
              height={26}
              fill={TONE[card.tone]}
              fillOpacity={0.16}
              stroke={TONE[card.tone]}
              strokeOpacity={0.5}
            />
            <text x={cx} y={86} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
              {card.hard}
            </text>
            <text x={cx} y={108} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
              {card.fields[0]}
            </text>
            <text x={cx} y={122} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
              {card.fields[1]}
            </text>
            <text x={cx} y={141} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
              {card.result}
            </text>
          </g>
        )
      })}

      <text x={36} y={182} fontSize={10.3} fill="var(--ni-ink)">
        {L.solve1}
      </text>
      <text x={36} y={198} fontSize={10.3} fill="var(--ni-ink)">
        {L.solve2}
      </text>

      <rect
        x={44}
        y={206}
        width={376}
        height={142}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={58} y={227} fontSize={10} fill="var(--ni-amber)">
        {L.regionOuter}
      </text>
      <rect x={72} y={236} width={336} height={104} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={86} y={256} fontSize={10} fill="var(--ni-ink)">
        {L.regionBudget}
      </text>
      <rect
        x={102}
        y={268}
        width={276}
        height={56}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={240} y={301} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.regionSoft}
      </text>

      <rect x={452} y={176} width={432} height={100} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={468} y={197} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.condTitle}
      </text>
      {L.condLines.map((line, index) => (
        <text key={line} x={468} y={215 + index * 15} fontSize={10} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect x={452} y={286} width={432} height={70} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={468} y={307} fontSize={10} fill="var(--ni-red)" className="art-fig-mono">
        {L.failTitle}
      </text>
      {L.failLines.map((line, index) => (
        <text key={line} x={468} y={325 + index * 16} fontSize={10.2} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function TripPlanValidatorGateFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '校验顺序与契约',
      title: '五个门槛按检查成本递增，任一失败就原路返回',
      label:
        '行程校验的五个阶段按检查成本从左到右升高：结构、硬约束、软约束、稳健性、输出；任一阶段失败沿红色出口返回候选或触发重规划，不进入后续阶段；每个检查项返回通过、证据、违反约束与修复建议四元组，校验器独立于生成器',
      caption:
        '顺序由检查成本决定：结构错误读字段即可发现，硬约束需要时间与规则计算，稳健性要为备选与松弛额外计算。任一阶段失败都返回候选或重规划；每个检查项返回是否通过、证据、违反了哪条约束与可选修复建议，生成与重规划共用同一套独立校验器。',
      orderLine1: '校验顺序：结构 → 硬约束 → 软约束 → 稳健性 → 输出',
      orderLine2: '柱高与顶部的 5 格表示检查成本，越靠右越贵',
      costLabel: '检查成本',
      gates: [
        { title: '结构', h: 76, tone: 'muted', lines: ['字段 · 类型 · 来源'] },
        { title: '硬约束', h: 92, tone: 'amber', lines: ['时间窗 · 开放与停止入场', '预算上限 · 同行人硬条件'] },
        { title: '软约束', h: 108, tone: 'mint', lines: ['偏好 · 节奏 · 距离', '只在可行解内打分'] },
        { title: '稳健性', h: 124, tone: 'amber', lines: ['松弛阈值 · 备选同验', '锁定项保留', '算力最贵'] },
        { title: '输出', h: 140, tone: 'mint', lines: ['按读者分层', '来源 · 版本 · 解释'] },
      ],
      failLane: '任一阶段失败 → 返回候选 / 触发重规划，不进入后续阶段',
      contractTitle: '每个检查项返回四元组',
      contractLines: [
        '① 是否通过　② 证据：计算、字段、来源、规则号',
        '③ 违反了哪条约束　④ 可选的修复建议',
        '只回 true / false，排程器只能整体重来',
      ],
      indepTitle: '校验器独立于生成器',
      indepLines: [
        '自评像答题者给自己打分；LLM-as-a-Judge 有',
        '位置、冗长、自我偏好偏差 [9]',
        '生成与重规划共用同一套校验器',
      ],
    },
    {
      kicker: 'Validator order & contract',
      title: 'Five gates of rising check cost; any failure returns the candidate',
      label:
        'Five itinerary validation stages rising from left to right by check cost—structure, hard constraints, soft constraints, robustness and output; any failed stage exits down the red lane back to the candidate or replanning and never reaches later gates; each check returns a four-tuple of pass, evidence, violated constraint and repair suggestion, and the validator stays independent of the generator',
      caption:
        'Check cost sets the order: structural errors are found by reading fields, hard constraints need time and rule computation, and robustness runs extra computation for alternatives and slack. Any failed stage returns the candidate or triggers replanning. Each check returns whether it passed, the evidence, which constraint was violated and an optional repair suggestion; generation and replanning share one independent validator.',
      orderLine1: 'Order: structure → hard constraints → soft constraints → robustness → output',
      orderLine2: 'Pillar height and the five cells above each gate show check cost; farther right costs more',
      costLabel: 'Check cost',
      gates: [
        { title: 'Structure', h: 76, tone: 'muted', lines: ['fields, types,', 'sources'] },
        {
          title: 'Hard constraints',
          h: 92,
          tone: 'amber',
          lines: ['time window, last entry', 'budget cap, companions'],
        },
        {
          title: 'Soft constraints',
          h: 108,
          tone: 'mint',
          lines: ['preferences, pace,', 'distance; score only', 'feasible plans'],
        },
        {
          title: 'Robustness',
          h: 124,
          tone: 'amber',
          lines: ['slack threshold,', 'alternatives pass,', 'locked items kept'],
        },
        { title: 'Output', h: 140, tone: 'mint', lines: ['layered by reader,', 'sources, version'] },
      ],
      failLane: 'Any stage fails → return candidate / replan; no later stage runs',
      contractTitle: 'Each check returns a four-tuple',
      contractLines: [
        '① passed?  ② evidence: math, field, link, rule',
        '③ which constraint broke  ④ optional repair',
        'true / false alone forces the scheduler to restart',
      ],
      indepTitle: 'Validator independent of the generator',
      indepLines: [
        'Self-grading like the test-taker; LLM-as-a-Judge has',
        'position, verbosity, self-preference bias [9]',
        'Generation and replanning share one validator',
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={536}>
      <ArrowDefs id="trip-validator" />
      <text x={28} y={40} fontSize={11} fill="var(--ni-ink)">
        {L.orderLine1}
      </text>
      <text x={28} y={58} fontSize={10} fill="var(--ni-muted)">
        {L.orderLine2}
      </text>
      <text x={884} y={44} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.costLabel}
      </text>
      <SvgArrow id="trip-validator" d="M 858 288 L 858 152" tone="muted" opacity={0.6} />

      {L.gates.map((gate, index) => {
        const x = 28 + index * 164
        const top = 300 - gate.h
        const cx = x + 78
        return (
          <g key={gate.title}>
            {[0, 1, 2, 3, 4].map((cell) => (
              <rect
                key={cell}
                x={cx - 48 + cell * 20}
                y={top - 14}
                width={16}
                height={6}
                fill={cell <= index ? 'var(--ni-amber)' : 'var(--ni-bg)'}
                fillOpacity={cell <= index ? 0.45 : undefined}
                stroke="var(--ni-line-2)"
              />
            ))}
            <rect x={x} y={top} width={156} height={gate.h} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={x} y={top} width={156} height={3} fill={TONE[gate.tone]} />
            <text x={x + 14} y={top + 24} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {gate.title}
            </text>
            {gate.lines.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={top + 46 + lineIndex * 15} fontSize={9.5} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            <SvgArrow id="trip-validator" d={'M ' + cx + ' 303 L ' + cx + ' 365'} tone="red" opacity={0.6} />
          </g>
        )
      })}

      <rect
        x={28}
        y={370}
        width={812}
        height={36}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <text x={434} y={393} textAnchor="middle" fontSize={10.5} fill="var(--ni-ink)">
        {L.failLane}
      </text>

      <rect x={28} y={420} width={434} height={96} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={44} y={442} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.contractTitle}
      </text>
      {L.contractLines.map((line, index) => (
        <text
          key={line}
          x={44}
          y={464 + index * 17}
          fontSize={index === 0 ? 10.2 : 10}
          fill={index === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}

      <rect x={476} y={420} width={364} height={96} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={492} y={442} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.indepTitle}
      </text>
      {L.indepLines.map((line, index) => (
        <text
          key={line}
          x={492}
          y={464 + index * 17}
          fontSize={index === 0 ? 10.2 : 10}
          fill={index === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function TripPlanReplanScopeFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '影响域与锁定项',
      title: '变更先算波及范围，锁定项只可移动不可删除',
      label:
        '14:00 降雨对一天行程的波及范围与锁定项时间轴，以及按影响范围和时间紧迫度划分的四类重规划动作：局部微调、立即替换、整日重排、启动预案',
      caption:
        '上半部分把 14:00 降雨的波及范围画在当天时间轴上，点位与时段为示意：两个户外点落入影响域，已付款门票与 19:00 晚餐预约属于锁定项，只能移动且移动要付额外代价。下半部分按影响范围与时间紧迫度给出四类动作：局部微调、立即替换、整日重排、启动预案；策略是在能恢复可行性的前提下选择最小影响域，局部最多尝试两次，再按 4 km、8 km 逐圈扩大。',
      timelineTitle: '变更源：14:00 降雨，需替换两处户外点',
      blocks: [
        { time: '上午', name: '老城漫步', tag: '户外', tone: 'neutral' },
        { time: '午间', name: '午餐', tag: '自由', tone: 'neutral' },
        { time: '14:00', name: '观景台', tag: '户外 · 受影响', tone: 'amber' },
        { time: '下午', name: '河畔步道', tag: '户外 · 受影响', tone: 'amber' },
        { time: '傍晚', name: '博物馆', tag: '已付款门票 · 锁定', tone: 'mint' },
        { time: '19:00', name: '晚餐', tag: '预约 · 锁定', tone: 'mint' },
      ],
      impactLines: ['影响域：两处户外点、下一站到达', '与当天晚餐时段'],
      lockedLines: ['锁定项：已付款门票、19:00 晚餐', '不可删除，只能移动并付代价'],
      escalationLines: [
        '升级路径：局部最多 2 次 → 4 km → 8 km → 再考虑更大范围',
        '4 km 内 20 秒给出替代：室内博物馆 + 咖啡馆；19:00 晚餐预约保留',
      ],
      matrixTitle: '响应选择：影响范围 × 时间紧迫度',
      yAxis: '时间紧迫度',
      xAxis: '影响范围：小 → 大',
      quadrants: [
        { title: '立即替换', tone: 'amber', x: 94, y: 282, lines: ['当前时段突然下雨', '先给可行方案'] },
        { title: '启动预案', tone: 'red', x: 298, y: 282, lines: ['安全预警 / 大面积延误', '先通知，再确认'] },
        { title: '局部微调', tone: 'mint', x: 94, y: 380, lines: ['换一个点，保留锁定项', '例：20 秒局部重排'] },
        { title: '整日重排', tone: 'ink', x: 298, y: 380, lines: ['影响当天，保留后续', '局部无解时才升级'] },
      ],
      lockTitle: '锁定项：不能删，只能移动',
      lockLines: [
        '已付款 · 用户明确要求 · 与同行人约定',
        '已确认给别人的安排',
        '移动付额外代价；解锁需用户确认并记录原因',
      ],
      budgetTitle: '预算算例：只看总成本会先砍门票',
      budgetLines: [
        '预算 8000 → 6500，差额 1500',
        '先影响住宿与餐饮，不动已预订门票',
        '只看总成本最优，会先砍掉最贵的门票',
      ],
      strategyTitle: '策略：选能恢复可行的最小影响域',
      strategyLines: ['恢复可行性时，选最小影响域', '每次变更都全局重排，会改掉昨天确认的安排'],
    },
    {
      kicker: 'Impact scope & locks',
      title: 'Compute the ripple first; locked items can move but never be deleted',
      label:
        'A day timeline showing the impact of a 14:00 rain warning and the locked items, plus four replanning actions sorted by impact scope and time urgency: local fine-tuning, immediate replacement, full-day rescheduling and contingency plan',
      caption:
        'The top half maps the 14:00 rain warning onto the day timeline; slots and stops are illustrative: both outdoor stops fall inside the impact scope, while paid tickets and the 19:00 dinner booking are locked items that can only be moved at extra cost. The bottom half sorts four actions by impact scope and time urgency—local fine-tuning, immediate replacement, full-day rescheduling and contingency plan—and the strategy picks the smallest scope that restores feasibility, trying locally at most twice before widening from 4 km to 8 km.',
      timelineTitle: 'Change source: 14:00 rain; replace both outdoor stops',
      blocks: [
        { time: 'morning', name: 'Old town walk', tag: 'outdoor', tone: 'neutral' },
        { time: 'midday', name: 'Lunch', tag: 'free', tone: 'neutral' },
        { time: '14:00', name: 'Viewpoint', tag: 'outdoor · hit', tone: 'amber' },
        { time: 'afternoon', name: 'Riverside walk', tag: 'outdoor · hit', tone: 'amber' },
        { time: 'evening', name: 'Museum', tag: 'paid · locked', tone: 'mint' },
        { time: '19:00', name: 'Dinner', tag: 'booking · locked', tone: 'mint' },
      ],
      impactLines: ['Impact scope: two outdoor stops,', 'next arrival and dinner time'],
      lockedLines: ['Locked: paid tickets, 19:00 dinner', 'cannot be deleted; only moved at a cost'],
      escalationLines: [
        'Escalation: try locally at most twice → 4 km → 8 km → larger scope',
        'Inside 4 km in 20 s: indoor museum + café, keeping the 19:00 dinner booking',
      ],
      matrixTitle: 'Response choice: impact scope × time urgency',
      yAxis: 'Time urgency',
      xAxis: 'Impact scope: small → large',
      quadrants: [
        {
          title: 'Immediate replacement',
          tone: 'amber',
          x: 94,
          y: 282,
          lines: ['current slot in rain', 'feasible plan first'],
        },
        {
          title: 'Contingency plan',
          tone: 'red',
          x: 298,
          y: 282,
          lines: ['safety alert / delays', 'notify, then confirm'],
        },
        {
          title: 'Local fine-tuning',
          tone: 'mint',
          x: 94,
          y: 380,
          lines: ['swap a point, keep locks', 'e.g. local replan in 20 s'],
        },
        {
          title: 'Full-day reschedule',
          tone: 'ink',
          x: 298,
          y: 380,
          lines: ['affects the day, keeps next', 'only if local fails'],
        },
      ],
      lockTitle: 'Locked items: move, never delete',
      lockLines: [
        'Paid · user-requested · agreed with companions',
        'already confirmed to others',
        'Move at extra cost; unlock needs consent + reason',
      ],
      budgetTitle: 'Budget example: total cost cuts tickets',
      budgetLines: [
        'Budget 8000 → 6500, gap 1500',
        'hits lodging and dining, leaves booked tickets',
        'Total-cost view would cut the priciest tickets',
      ],
      strategyTitle: 'Smallest scope that restores feasibility',
      strategyLines: ['Restore feasibility with minimal change', 'Global replan on every change rewrites yesterday'],
    },
  )

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={552}>
      <ArrowDefs id="trip-replan" />
      <text x={28} y={36} fontSize={10.5} fill="var(--ni-amber)">
        {L.timelineTitle}
      </text>

      {L.blocks.map((block, index) => {
        const x = 28 + index * 142
        const cx = x + 67
        const tinted = block.tone !== 'neutral'
        return (
          <g key={block.time}>
            <rect
              x={x}
              y={46}
              width={134}
              height={72}
              fill={tinted ? TONE[block.tone] : 'var(--ni-bg)'}
              fillOpacity={tinted ? 0.12 : undefined}
              stroke={tinted ? TONE[block.tone] : 'var(--ni-line)'}
              strokeOpacity={tinted ? 0.5 : undefined}
            />
            <text x={cx} y={65} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {block.time}
            </text>
            <text x={cx} y={86} textAnchor="middle" fontSize={11} fontWeight={500} fill="var(--ni-ink)">
              {block.name}
            </text>
            <text
              x={cx}
              y={104}
              textAnchor="middle"
              fontSize={9.5}
              fill={block.tone === 'neutral' ? 'var(--ni-muted)' : TONE[block.tone]}
            >
              {block.tag}
            </text>
          </g>
        )
      })}

      <path d="M 312 119 L 312 125 L 588 125 L 588 119" fill="none" stroke="var(--ni-amber)" strokeOpacity={0.65} />
      <path d="M 596 119 L 596 125 L 872 125 L 872 119" fill="none" stroke="var(--ni-mint)" strokeOpacity={0.65} />
      {L.impactLines.map((line, index) => (
        <text key={line} x={450} y={139 + index * 14} textAnchor="middle" fontSize={10} fill="var(--ni-amber)">
          {line}
        </text>
      ))}
      {L.lockedLines.map((line, index) => (
        <text key={line} x={734} y={139 + index * 14} textAnchor="middle" fontSize={10} fill="var(--ni-mint)">
          {line}
        </text>
      ))}

      <rect x={28} y={162} width={844} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      {L.escalationLines.map((line, index) => (
        <text
          key={line}
          x={42}
          y={183 + index * 17}
          fontSize={10}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <text x={28} y={231} fontSize={10.5} fill="var(--ni-ink)">
        {L.matrixTitle}
      </text>
      <text x={28} y={249} fontSize={10} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <SvgArrow id="trip-replan" d="M 58 444 L 58 260" tone="muted" opacity={0.6} />
      <rect x={78} y={252} width={408} height={198} fill="none" stroke="var(--ni-line)" />
      <line x1={282} y1={252} x2={282} y2={450} stroke="var(--ni-line-2)" strokeDasharray="4 5" />
      <line x1={78} y1={351} x2={486} y2={351} stroke="var(--ni-line-2)" strokeDasharray="4 5" />
      {L.quadrants.map((q) => (
        <g key={q.title}>
          <text x={q.x} y={q.y} fontSize={11.5} fontWeight={500} fill={TONE[q.tone]}>
            {q.title}
          </text>
          <text x={q.x} y={q.y + 20} fontSize={10.2} fill="var(--ni-ink)">
            {q.lines[0]}
          </text>
          <text x={q.x} y={q.y + 36} fontSize={10.2} fill="var(--ni-muted)">
            {q.lines[1]}
          </text>
        </g>
      ))}
      <SvgArrow id="trip-replan" d="M 80 464 L 484 464" tone="muted" opacity={0.6} />
      <text x={282} y={486} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      <rect x={512} y={228} width={360} height={100} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={528} y={250} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.lockTitle}
      </text>
      {L.lockLines.map((line, index) => (
        <text
          key={line}
          x={528}
          y={273 + index * 17}
          fontSize={10.1}
          fill={index === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}

      <rect x={512} y={340} width={360} height={96} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={528} y={362} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.budgetTitle}
      </text>
      {L.budgetLines.map((line, index) => (
        <text
          key={line}
          x={528}
          y={385 + index * 17}
          fontSize={10.1}
          fill={index === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}

      <rect x={512} y={450} width={360} height={82} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={528} y={471} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.strategyTitle}
      </text>
      {L.strategyLines.map((line, index) => (
        <text
          key={line}
          x={528}
          y={492 + index * 16}
          fontSize={10.1}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
