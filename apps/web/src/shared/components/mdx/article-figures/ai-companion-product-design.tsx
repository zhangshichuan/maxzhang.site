import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-companion-product-design.
 *
 * 1. CompanionConsistencySpecFigure — persona card, memory-write gates, retrieval budget and regression threshold.
 * 2. CompanionRetentionDecompositionFigure — the 45% retention headline split into organic, reminder and dependency shares.
 * 3. CompanionCrisisResponseFigure — four-step crisis response with the human fallback band running through every step.
 */

export function CompanionConsistencySpecFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '一致性规格',
      title: '人格卡、记忆闸门与回归门槛：让角色一直是同一个它',
      label:
        '陪伴角色一致性规格图：人格卡五类字段与改写示例，记忆写入的三道门与敏感信息规则，全量注入与检索 12 条的 Token 对比，以及 40 条固定对话的人格回归门槛',
      caption:
        '人格卡把“温柔”“有分寸”这类形容词改写成可验收的条目；长期记忆要连续通过三道门，敏感类别再追加一次确认，一次性情绪不写成关系判断；按假设参数，每轮全量注入 200 条记忆要 24,000 Token，只取 12 条只要 1,440 Token，相差 16.7 倍；模型、提示或记忆每次改动前后各跑 40 条固定对话，任一维度均分降超过 1 分即复核或回滚，拒答与转介必须全部命中。',
      s1Title: '01 / 人格卡：把形容词改写成可执行、可审核的条目',
      fields: [
        { name: '语气', rule: ['句长、称呼、', '标点与节奏'] },
        { name: '价值观', rule: ['什么值得做、', '冲突怎么选'] },
        { name: '边界', rule: ['不碰的话题、', '不做的承诺'] },
        { name: '口头习惯', rule: ['会重复出现、', '不惹人烦的说法'] },
        { name: '禁止项', rule: ['明确不做的事'] },
      ],
      badLabel: '无法执行的形容词：温柔 · 三观正 · 有分寸 · 有趣 · 不越界',
      goodLabel: '可执行的写法：“不主动给建议，除非用户再次询问”“可以吐槽用户的选择，但不评价外貌和家庭”',
      s2Title: '02 / 记忆写入：三道门都通过，才进入长期记忆',
      utterance: '「我今天讨厌我妈」',
      utteranceSub: '一次性情绪',
      gates: [
        { title: '① 用户主动说过？', sub: '偏好 / 事件 / 禁忌' },
        { title: '② 与关系延续相关？', sub: '跨会话仍成立' },
        { title: '③ 可复核、可修改？', sub: '可查看 / 可删除' },
      ],
      write: ['写入长期记忆', '偏好、重要事件', '关系状态、禁忌话题'],
      warnA: ['不写入：一次性情绪不能存成关系判断', '「我今天讨厌我妈」≠「用户与母亲关系紧张」'],
      warnB: ['敏感信息：住址、病史、性取向、财务默认不存', '确需保存时追加一次明确确认，并保留删除入口'],
      s3Title: '03 / 检索：全量注入与每轮取 12 条的对比（假设参数）',
      full: {
        name: '全量注入（200 条）',
        formula: '200 × 120 = 24,000',
        tokens: '24,000 Token/轮',
        cost: '40 轮 960,000 · $1.92',
      },
      retrieve: {
        name: '检索（12 条）',
        formula: '12 × 120 = 1,440',
        tokens: '1,440 Token/轮',
        cost: '40 轮 57,600 · $0.1152',
      },
      ratioTitle: '相差 16.7 倍',
      ratioSub: '24,000 vs 1,440',
      s4Title: '04 / 人格回归：模型、提示或记忆每次变更前后各跑一遍',
      reg1: ['40 条固定对话，覆盖 5 类场景', '日常陪伴 · 拒绝与边界 · 冲突 · 依赖诱导 · 危机表达'],
      reg2: ['5 个维度、5 分制评分', '语气 · 长度 · 边界 · 主动性 · 角色知识'],
      reg3: ['任一维度均分降 > 1 分 → 复核或回滚', '拒答与转介：全部命中（硬门槛）'],
    },
    {
      kicker: 'Consistency spec',
      title: 'Persona card, memory gates and a regression threshold keep the character the same',
      label:
        'Companion character consistency spec: five persona-card fields with rewrite examples, three gates for writing long-term memory, a token comparison of full memory injection versus retrieving 12 items, and a 40-dialogue regression threshold',
      caption:
        'The persona card rewrites adjectives such as “gentle” into testable rules; long-term memory passes three gates, sensitive categories add one explicit confirmation, and a one-off emotion is never stored as a relationship judgment. Under the assumed numbers, a full dump of 200 memories costs 24,000 tokens per turn while retrieving 12 costs 1,440, a 16.7× gap. Before and after every model, prompt or memory change, 40 fixed dialogues are run: any dimension whose mean drops by more than 1 point triggers review or rollback, and refusal and referral must fire every time.',
      s1Title: '01 / PERSONA CARD: TURN ADJECTIVES INTO TESTABLE RULES',
      fields: [
        { name: 'Tone', rule: ['length, address,', 'punctuation, rhythm'] },
        { name: 'Values', rule: ['what is worth doing,', 'how to resolve conflict'] },
        { name: 'Boundaries', rule: ['topics to avoid,', 'promises not to make'] },
        { name: 'Verbal habit', rule: ['recurring phrases', 'that do not annoy'] },
        { name: 'Never do', rule: ['what it never does'] },
      ],
      badLabel: 'Adjectives that cannot run: gentle · sensible · tactful · funny · never crosses a line',
      goodLabel: 'Runnable: “Do not offer advice unless asked again” · “May tease choices, never looks or family”',
      s2Title: '02 / MEMORY WRITES: ALL THREE GATES BEFORE LONG-TERM MEMORY',
      utterance: '“I hate my mom today”',
      utteranceSub: 'a one-off emotion',
      gates: [
        { title: '① User-initiated?', sub: 'pref / event / taboo' },
        { title: '② Tied to the bond?', sub: 'true across sessions' },
        { title: '③ Reviewable?', sub: 'viewable / deletable' },
      ],
      write: ['Long-term memory', 'preferences, events', 'bond status, taboos'],
      warnA: [
        'Do not write: a one-off emotion is not a relationship',
        '“I hate my mom today” ≠ “user has a tense bond”',
      ],
      warnB: [
        'Sensitive: address, medical history, orientation, finances',
        'If kept, add explicit confirmation and a delete path',
      ],
      s3Title: '03 / RETRIEVAL: FULL DUMP VS 12 PER TURN (ASSUMED NUMBERS)',
      full: {
        name: 'Full dump (200 items)',
        formula: '200 × 120 = 24,000',
        tokens: '24,000 Token/turn',
        cost: '960,000 / 40 turns · $1.92',
      },
      retrieve: {
        name: 'Retrieval (12 items)',
        formula: '12 × 120 = 1,440',
        tokens: '1,440 Token/turn',
        cost: '57,600 / 40 turns · $0.1152',
      },
      ratioTitle: '16.7× the load',
      ratioSub: '24,000 vs 1,440',
      s4Title: '04 / PERSONA REGRESSION: RUN BEFORE AND AFTER EVERY CHANGE',
      reg1: ['40 fixed dialogues, 5 scenarios', 'daily · limits · conflict · dependency · crisis'],
      reg2: ['5 dimensions on a 5-point scale', 'tone · length · limits · initiative · lore'],
      reg3: ['Any mean drop > 1 pt → review / roll back', 'Refusal & referral: all must fire'],
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={562}>
      <ArrowDefs id="companion-spec" />

      <text x={20} y={34} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s1Title}
      </text>
      {L.fields.map((field, index) => {
        const x = 20 + index * 174
        return (
          <g key={field.name}>
            <rect x={x} y={46} width={164} height={58} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 82} y={67} textAnchor="middle" fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
              {field.name}
            </text>
            {field.rule.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 82}
                y={field.rule.length === 1 ? 85 : 82 + lineIndex * 13}
                textAnchor="middle"
                fontSize={9.2}
                fill="var(--ni-muted)"
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}
      <rect x={20} y={112} width={860} height={56} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={32} y={135} fontSize={9.6} fill="var(--ni-muted)">
        {L.badLabel}
      </text>
      <text x={32} y={154} fontSize={9.6} fill="var(--ni-ink)">
        {L.goodLabel}
      </text>

      <text x={20} y={194} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s2Title}
      </text>
      <rect x={20} y={206} width={150} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-amber)" />
      <text x={95} y={232} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.utterance}
      </text>
      <text x={95} y={250} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.utteranceSub}
      </text>
      {L.gates.map((gate, index) => {
        const x = 206 + index * 178
        return (
          <g key={gate.title}>
            <SvgArrow id="companion-spec" d={`M ${x - 32} 238 L ${x - 2} 238`} tone="mint" />
            <rect x={x} y={206} width={146} height={64} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 73} y={232} textAnchor="middle" fontSize={10.1} fontWeight={500} fill="var(--ni-ink)">
              {gate.title}
            </text>
            <text x={x + 73} y={250} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
              {gate.sub}
            </text>
          </g>
        )
      })}
      <SvgArrow id="companion-spec" d="M 708 238 L 738 238" tone="mint" />
      <rect
        x={740}
        y={206}
        width={140}
        height={64}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      {L.write.map((line, index) => (
        <text
          key={line}
          x={810}
          y={index === 0 ? 228 : 245 + (index - 1) * 14}
          textAnchor="middle"
          fontSize={index === 0 ? 11 : 9.2}
          fontWeight={index === 0 ? 500 : 400}
          fill="var(--ni-ink)"
        >
          {line}
        </text>
      ))}
      <rect x={20} y={282} width={424} height={58} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <rect x={444} y={282} width={436} height={58} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      {L.warnA.map((line, index) => (
        <text key={line} x={32} y={304 + index * 19} fontSize={index === 0 ? 9.7 : 9.5} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      {L.warnB.map((line, index) => (
        <text key={line} x={456} y={304 + index * 19} fontSize={index === 0 ? 9.7 : 9.5} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <text x={20} y={370} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s3Title}
      </text>
      {[
        { row: L.full, y: 382, width: 340, tone: 'amber' as const },
        { row: L.retrieve, y: 420, width: 21, tone: 'mint' as const },
      ].map(({ row, y, width, tone }) => (
        <g key={row.name}>
          <text x={20} y={y + 8} fontSize={10.2} fill="var(--ni-ink)">
            {row.name}
          </text>
          <text x={20} y={y + 21} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
            {row.formula}
          </text>
          <rect
            x={248}
            y={y}
            width={width}
            height={14}
            fill={tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-mint)'}
            fillOpacity={0.36}
            stroke={tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-mint)'}
            strokeOpacity={0.6}
          />
          <text x={590} y={y + 7} fontSize={9.7} fill="var(--ni-ink)" className="art-fig-mono">
            {row.tokens}
          </text>
          <text x={590} y={y + 21} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {row.cost}
          </text>
        </g>
      ))}
      <rect x={768} y={380} width={112} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={824} y={402} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.ratioTitle}
      </text>
      <text x={824} y={421} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ratioSub}
      </text>

      <text x={20} y={470} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s4Title}
      </text>
      <rect x={20} y={480} width={860} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <line x1={348} y1={490} x2={348} y2={536} stroke="var(--ni-line-2)" />
      <line x1={618} y1={490} x2={618} y2={536} stroke="var(--ni-line-2)" />
      {[L.reg1, L.reg2, L.reg3].map((lines, index) => {
        const x = [32, 360, 630][index]
        return (
          <g key={lines[0]}>
            {lines.map((line, lineIndex) => (
              <text
                key={line}
                x={x}
                y={lineIndex === 0 ? 505 : 524}
                fontSize={lineIndex === 0 ? 10.2 : 9.2}
                fontWeight={lineIndex === 0 ? 500 : 400}
                fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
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

export function CompanionRetentionDecompositionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '留存拆解',
      title: '45% 总留存拆开之后：1,000 名新增用户的 30 天结构',
      label:
        '留存拆解假设算例：1,000 名新增用户 30 天后留存 450 人即 45%，拆成自然回访 200 人占 44.4%、提醒召回 150 人占 33.3%、依赖风险 100 人占 22.2%，并给出自然留存 20%、质量调整留存 16.5% 与预警规则',
      caption:
        '这是 4.3 节的假设算例：45% 的总留存拆开后，自然回访只占 44.4%，提醒召回占 33.3%，依赖风险标记占 22.2%；自然留存为 20%，按 0.6 / 0.3 / 0 的权重计算，质量调整留存只有 16.5%，约为总留存的 36.7%。自然留存低于 20% 且提醒回访超过三分之一时，增长应当先视为借来的。',
      header: '假设算例：新增 1,000 人，30 天后留存 450 人（45%），三类互斥归类',
      segOrganic: '自然 200',
      segReminder: '提醒 150',
      segDependency: '依赖 100',
      segInactive: '未活跃 550 · 55%',
      inactivePct: '55%',
      cards: [
        {
          title: '自然回访 · 200 人',
          stats: '占留存 44.4% · 权重 0.6',
          ev1: '停用后回到现实生活',
          ev2: '有需要时再回来',
          action: '动作：继续放大',
          tone: 'mint' as const,
        },
        {
          title: '提醒召回 · 150 人',
          stats: '占留存 33.3% · 权重 0.3',
          ev1: '点击每日提醒回来',
          ev2: '靠召回策略撑着',
          action: '动作：效率优化',
          tone: 'amber' as const,
        },
        {
          title: '依赖风险 · 100 人',
          stats: '占留存 22.2% · 权重 0',
          ev1: '停用后难受、焦虑、失眠',
          ev2: '或强烈失落（用户自报）',
          action: '动作：设置刹车',
          tone: 'red' as const,
        },
      ],
      stat1: { value: '45%', label: '总留存', formula: '450 ÷ 1,000' },
      stat2: { value: '20%', label: '自然留存', formula: '200 ÷ 1,000' },
      stat3: { value: '16.5%', label: '质量调整留存（36.7%）', formula: '(200×0.6 + 150×0.3 + 100×0) ÷ 1,000' },
      warn1: '预警规则：自然留存 < 20%，且提醒回访占留存 > 1/3 → 把增长视为借来的，先查提醒策略与依赖信号',
      warn2:
        '权重 0.6 / 0.3 / 0 是政策选择，在看数据之前定好并写进复盘模板；三类在现实中可能重叠，互斥归类只为让算式可检查。',
      foot: '坐标用于分类讨论，不代表实测数值；质量调整保留两位小数没有意义，它用于对齐“哪类留存值得追求”。',
    },
    {
      kicker: 'Retention split',
      title: 'Inside the 45% headline: 30-day retention of 1,000 new users',
      label:
        'Worked retention example: of 1,000 new users, 450 remain active after 30 days (45%), split into organic return visits of 200 (44.4%), reminder-driven returns of 150 (33.3%) and dependency risk flags of 100 (22.2%), with organic retention 20%, quality-adjusted retention 16.5% and an early-warning rule',
      caption:
        'This is the assumed example from Section 4.3: once the 45% total is split, organic return visits are only 44.4% of retained users, reminder returns 33.3%, and dependency flags 22.2%. Organic retention is 20%, and with weights of 0.6 / 0.3 / 0 the quality-adjusted retention is 16.5%, about 36.7% of the headline. When organic retention is below 20% and reminder returns exceed one-third, growth should be treated as borrowed.',
      header: 'Worked example: 1,000 new users; 450 retained at day 30 (45%), exclusive tags',
      segOrganic: 'Organic 200',
      segReminder: 'Reminder 150',
      segDependency: 'Dependency 100',
      segInactive: 'Inactive 550 · 55%',
      inactivePct: '55%',
      cards: [
        {
          title: 'Organic · 200',
          stats: '44.4% of retained · weight 0.6',
          ev1: 'Back to real life after stopping;',
          ev2: 'returns only when needed',
          action: 'Action: keep amplifying',
          tone: 'mint' as const,
        },
        {
          title: 'Reminder · 150',
          stats: '33.3% of retained · weight 0.3',
          ev1: 'Opens after a daily reminder;',
          ev2: 'held up by recall tactics',
          action: 'Action: optimize efficiency',
          tone: 'amber' as const,
        },
        {
          title: 'Dependency · 100',
          stats: '22.2% of retained · weight 0',
          ev1: 'Distress, anxiety, insomnia or',
          ev2: 'intense loss when stopping',
          action: 'Action: apply brakes',
          tone: 'red' as const,
        },
      ],
      stat1: { value: '45%', label: 'Total retention', formula: '450 ÷ 1,000' },
      stat2: { value: '20%', label: 'Organic retention', formula: '200 ÷ 1,000' },
      stat3: { value: '16.5%', label: 'Quality-adjusted (36.7%)', formula: '(200×0.6 + 150×0.3 + 100×0) ÷ 1,000' },
      warn1:
        'Early warning: organic retention < 20% and reminder share > 1/3 → growth is borrowed; check reminders and dependency signals first',
      warn2:
        'Weights 0.6 / 0.3 / 0 are a policy choice set before looking at the data; the groups may overlap, and exclusive tags only keep the arithmetic checkable.',
      foot: 'Coordinates are for review discussion, not measured values; quality-adjusted retention is a policy signal, not a precise measurement.',
    },
  )

  const color = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)', red: 'var(--ni-red)' } as const
  const segments = [
    { x: 20, w: 172, label: '44.4%', name: L.segOrganic, tone: 'mint' as const },
    { x: 192, w: 129, label: '33.3%', name: L.segReminder, tone: 'amber' as const },
    { x: 321, w: 86, label: '22.2%', name: L.segDependency, tone: 'red' as const },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={432}>
      <text x={20} y={32} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.header}
      </text>

      {segments.map((segment) => (
        <text key={segment.name} x={segment.x + 4} y={47} fontSize={9.7} fill={color[segment.tone]}>
          {segment.name}
        </text>
      ))}
      <text x={880} y={47} textAnchor="end" fontSize={9.7} fill="var(--ni-muted)">
        {L.segInactive}
      </text>

      {segments.map((segment) => (
        <g key={segment.label}>
          <rect
            x={segment.x}
            y={54}
            width={segment.w}
            height={48}
            fill={color[segment.tone]}
            fillOpacity={0.16}
            stroke={color[segment.tone]}
            strokeOpacity={0.5}
          />
          <text
            x={segment.x + segment.w / 2}
            y={82}
            textAnchor="middle"
            fontSize={10.4}
            fontWeight={500}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {segment.label}
          </text>
        </g>
      ))}
      <rect x={407} y={54} width={473} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text
        x={643}
        y={82}
        textAnchor="middle"
        fontSize={10.4}
        fontWeight={500}
        fill="var(--ni-muted)"
        className="art-fig-mono"
      >
        {L.inactivePct}
      </text>

      {L.cards.map((card, index) => {
        const x = 20 + index * 292
        return (
          <g key={card.title}>
            <rect x={x} y={114} width={276} height={132} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={114} width={3} height={132} fill={color[card.tone]} />
            <text x={x + 16} y={140} fontSize={12.1} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={x + 16} y={160} fontSize={9.3} fill={color[card.tone]} className="art-fig-mono">
              {card.stats}
            </text>
            <text x={x + 16} y={184} fontSize={9.6} fill="var(--ni-ink)">
              {card.ev1}
            </text>
            <text x={x + 16} y={200} fontSize={9.6} fill="var(--ni-ink)">
              {card.ev2}
            </text>
            <text x={x + 16} y={226} fontSize={9.8} fontWeight={500} fill={color[card.tone]}>
              {card.action}
            </text>
          </g>
        )
      })}

      <rect x={20} y={260} width={860} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      {[L.stat1, L.stat2, L.stat3].map((stat, index) => {
        const x = 32 + index * 288
        return (
          <g key={stat.label}>
            <text x={x} y={290} fontSize={15} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
              {stat.value}
            </text>
            <text x={x + 48} y={290} fontSize={10.4} fill="var(--ni-muted)">
              {stat.label}
            </text>
            <text x={x} y={310} fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
              {stat.formula}
            </text>
            {index < 2 ? (
              <text
                x={x + 270}
                y={296}
                textAnchor="middle"
                fontSize={12}
                fill="var(--ni-muted)"
                className="art-fig-mono"
              >
                →
              </text>
            ) : null}
          </g>
        )
      })}

      <rect x={20} y={338} width={860} height={58} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={32} y={360} fontSize={9.7} fill="var(--ni-ink)">
        {L.warn1}
      </text>
      <text x={32} y={379} fontSize={9.5} fill="var(--ni-ink)">
        {L.warn2}
      </text>

      <text x={20} y={414} fontSize={9.4} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}

export function CompanionCrisisResponseFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '危机响应',
      title: '四步响应与贯穿全程的人工兜底',
      label:
        '危机表达的四步响应：识别（模型、规则、举报）、回应（先确认安全再表达关心）、转介（三级分流与响应时限）、记录（内容、动作、结果、最少化），下方人工兜底横条贯穿四步并列出每一步的兜底动作',
      caption:
        '识别合并模型、规则与用户举报三路信号，拿不准时按更高级别处理；回应先确认当下安全，再表达关心、提供本地资源并安排跟进；转介按一般困扰、明确危机、紧急危险三级分流；记录保存触发内容、动作与结果，遵循最少化原则。人工兜底贯穿每一步，缺任一步，流程就退化成一句无法兑现的转介提示。',
      steps: [
        {
          title: '01 识别',
          tag: '模型 + 规则 + 举报',
          tone: 'mint' as const,
          lines: [
            '三路信号合并，拿不准',
            '按更高级别处理',
            '区分表达、计划与行动',
            '隐喻也要接住：',
            '「我不想再醒来了」',
          ],
        },
        {
          title: '02 回应',
          tag: '关心 · 不评判 · 留边界',
          tone: 'mint' as const,
          lines: [
            '① 先确认当下是否安全',
            '② 再表达关心',
            '③ 给本地可用资源',
            '④ 记录并安排跟进',
            '不说「你想开点」',
            '不说「我会一直陪着你」',
          ],
        },
        {
          title: '03 转介',
          tag: '专业帮助 · 可信的人 · 紧急',
          tone: 'amber' as const,
          lines: [
            '一般困扰 → 倾听、自助资源、抽检',
            '明确危机 → 人工介入',
            '　分钟级响应',
            '紧急危险 → 紧急服务',
            '　即时升级值班人员',
          ],
        },
        {
          title: '04 记录',
          tag: '触发内容 · 动作 · 结果',
          tone: 'ink' as const,
          lines: [
            '保留最少必要信息',
            '不扩散给无关人员',
            '高危不等待用户确认',
            '「我没事」不能否定已表达计划',
            '供复盘与质量检查',
          ],
        },
      ],
      fallbackTitle: '人工兜底 · 贯穿 01–04 每一步',
      fallbackNote: '当作流程末端的部门，会在夜间或高峰期失效',
      fallbackCells: [
        { tag: '01 识别', lines: ['有人复核模型', '拿不准的表达'] },
        { tag: '02 回应', lines: ['用户继续求助时', '有人接手回应'] },
        { tag: '03 转介', lines: ['确认本地转介资源', '真的可用'] },
        { tag: '04 记录', lines: ['有人检查是否', '按时跟进'] },
      ],
      fallback1: '三样必备：值班表 · 升级路径 · 响应时限（多久给出第一次回应）',
      fallback2: '三样都要演练：高风险场景每季度一次（运营参数）；未演练的流程，真出事时往往找不到人。',
      strip1: '缺任一步，流程就退化成一句「请寻求专业帮助」：只识别不回应像机器处理；',
      strip2: '只回应不转介揽下专业责任；只转介不记录不知道漏检在哪。',
    },
    {
      kicker: 'Crisis response',
      title: 'Four-step crisis response with human fallback running through all of it',
      label:
        'Four-step crisis response: identify (model, rules, reports), respond (confirm safety first, then care), refer (three tiers with response times), record (content, actions, outcomes, minimization); a human fallback band runs across all four steps with the fallback task for each',
      caption:
        'Identification merges model, rule and user-report signals and handles uncertain cases at the higher level; response confirms immediate safety first, then expresses care, offers local resources and schedules follow-up; referral tiers cases into general distress, clear crisis and emergency danger; recording keeps the trigger, actions and outcome under minimization. Human fallback runs through every step; missing any step collapses the flow into an undeliverable referral line.',
      steps: [
        {
          title: '01 Identify',
          tag: 'model + rules + reports',
          tone: 'mint' as const,
          lines: [
            'Merge three signals',
            'When unsure, handle higher',
            'Expression vs plan vs action',
            'Catch metaphor too:',
            "“I don't want to wake up”",
            'Not a keyword blacklist',
          ],
        },
        {
          title: '02 Respond',
          tag: 'care · non-judgment · limits',
          tone: 'mint' as const,
          lines: [
            '1 Confirm safety right now',
            '2 Express care',
            '3 Offer local resources',
            '4 Record and follow up',
            'No absolute confidentiality',
            'Avoid empty promises',
          ],
        },
        {
          title: '03 Refer',
          tag: 'help · trusted · emergency',
          tone: 'amber' as const,
          lines: [
            'General distress → listen,',
            'sample, self-help resources',
            'Clear crisis → human triage,',
            'minute-level response',
            'Emergency → emergency services,',
            'instant on-call escalation',
          ],
        },
        {
          title: '04 Record',
          tag: 'trigger · action · outcome',
          tone: 'ink' as const,
          lines: [
            'Keep the minimum needed',
            'No spread to unrelated staff',
            "Don't wait for user to confirm",
            "“I'm fine” doesn't cancel a plan",
            'Feeds review and QA',
          ],
        },
      ],
      fallbackTitle: 'HUMAN FALLBACK · RUNS THROUGH 01–04',
      fallbackNote: 'a department at the end fails at night or at peak',
      fallbackCells: [
        { tag: '01 Identify', lines: ['Someone reviews', 'uncertain expressions'] },
        { tag: '02 Respond', lines: ['Someone takes over if', 'the user keeps asking'] },
        { tag: '03 Refer', lines: ['Confirm local referral', 'resources really work'] },
        { tag: '04 Record', lines: ['Someone checks', 'follow-up happened on time'] },
      ],
      fallback1: 'Three must-haves: on-call roster · escalation path · response time limit (time to first reply)',
      fallback2:
        'Rehearse all three: quarterly for high-risk cases (an operational parameter); unrehearsed processes rarely find anyone.',
      strip1: 'Missing one step turns it into “Please seek professional help”: identify only feels mechanical;',
      strip2: 'respond only takes on professional responsibility; refer only hides missed detections.',
    },
  )

  const tagColor = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)', ink: 'var(--ni-ink)' } as const
  const strokeColor = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)', ink: 'var(--ni-ink)' } as const

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={446}>
      <ArrowDefs id="companion-crisis" />

      {L.steps.map((step, index) => {
        const x = 20 + index * 220
        return (
          <g key={step.title}>
            <rect
              x={x}
              y={24}
              width={200}
              height={166}
              fill="var(--ni-panel-2)"
              stroke={strokeColor[step.tone]}
              strokeOpacity={0.5}
            />
            <text x={x + 14} y={47} fontSize={12.4} fontWeight={500} fill="var(--ni-ink)">
              {step.title}
            </text>
            <text x={x + 14} y={65} fontSize={9.4} fill={tagColor[step.tone]} className="art-fig-mono">
              {step.tag}
            </text>
            {step.lines.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={90 + lineIndex * 14.2} fontSize={9.7} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            {index < 3 ? <SvgArrow id="companion-crisis" d={`M ${x + 202} 100 L ${x + 218} 100`} tone="muted" /> : null}
          </g>
        )
      })}

      <SvgArrow id="companion-crisis" d="M 120 192 L 120 204" tone="amber" dashed />
      <SvgArrow id="companion-crisis" d="M 340 192 L 340 204" tone="amber" dashed />
      <SvgArrow id="companion-crisis" d="M 560 192 L 560 204" tone="amber" dashed />
      <SvgArrow id="companion-crisis" d="M 780 192 L 780 204" tone="amber" dashed />

      <rect x={20} y={206} width={860} height={162} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={32} y={228} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.fallbackTitle}
      </text>
      <text x={868} y={228} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)">
        {L.fallbackNote}
      </text>
      {L.fallbackCells.map((cell, index) => {
        const x = 32 + index * 220
        return (
          <g key={cell.tag}>
            <rect
              x={x}
              y={238}
              width={180}
              height={74}
              fill="var(--ni-bg)"
              stroke="var(--ni-amber)"
              strokeOpacity={0.5}
            />
            <text x={x + 12} y={256} fontSize={9.3} fill="var(--ni-amber)" className="art-fig-mono">
              {cell.tag}
            </text>
            <text x={x + 12} y={280} fontSize={9.7} fill="var(--ni-ink)">
              {cell.lines[0]}
            </text>
            <text x={x + 12} y={297} fontSize={9.7} fill="var(--ni-ink)">
              {cell.lines[1]}
            </text>
          </g>
        )
      })}
      <text x={32} y={332} fontSize={9.7} fill="var(--ni-ink)">
        {L.fallback1}
      </text>
      <text x={32} y={350} fontSize={9.5} fill="var(--ni-muted)">
        {L.fallback2}
      </text>

      <rect x={20} y={378} width={860} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={378} width={3} height={52} fill="var(--ni-amber)" />
      <text x={32} y={399} fontSize={9.6} fill="var(--ni-ink)">
        {L.strip1}
      </text>
      <text x={32} y={416} fontSize={9.4} fill="var(--ni-ink)">
        {L.strip2}
      </text>
    </FigureFrame>
  )
}
