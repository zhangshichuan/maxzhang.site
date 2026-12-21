import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-healthcare-triage.
 *
 * 1. TriagePathFigure — red-flag bypass, five-step triage path, four risk levels and the four-part output (FIG. 3.1).
 * 2. TriageRiskInfoFigure — default handling by risk and information completeness, with the boundary rule (FIG. 4.1).
 * 3. TriageEscalationLanesFigure — four escalation lanes with triggers, handoffs, destinations, clocks and fallbacks (FIG. 7.1).
 */

const triageTone = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
} as const

export function TriagePathFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '分诊路径',
      title: '从主诉到四项交付：红旗旁路与四级分层',
      label:
        '分诊路径图：主诉经过红旗筛查、关键追问、风险分层、去向与准备、记录与确认五个节点；红旗命中时沿顶部旁路跳过追问直接升级；下方列出紧急、尽快、常规、自我照护四级的去向、时间窗与升级条件，以及分诊结果的四件事与升级条件',
      caption:
        '红旗节点位于最前，命中时跳过后续追问，直接给出急救电话或就近急诊；未命中才进入关键追问与风险分层。风险分层落到紧急、尽快、常规、自我照护四级，每级配齐去向、时间窗与升级条件。结果页至少交付风险层级、去哪里、多久之内、带什么四项，另附升级条件；记录节点保存结构化字段与用户确认。',
      nodes: [
        { title: '01 红旗筛查', l1: '规则 + 模型', l2: '命中即升级' },
        { title: '02 关键追问', l1: '一次一个问题', l2: '先问三个分层字段' },
        { title: '03 风险分层', l1: '紧急 → 自我照护', l2: '引用同一套字段' },
        { title: '04 去向与准备', l1: '时间窗 + 清单', l2: '首屏回答现在做什么' },
        { title: '05 记录与确认', l1: '结构化字段', l2: '保存用户确认' },
      ],
      noHit: '未命中',
      hit: '命中',
      escalateTitle: '红旗命中：跳过追问，直接升级',
      escalateNote: '呼叫急救或就近急诊 · 给出时间窗与准备清单',
      ladderTag: '风险分层：四类结果（时间窗 · 去向 · 升级条件）',
      columns: ['层级', '时间窗', '去向', '升级条件'],
      levels: [
        { level: '紧急', time: '立即', dest: '急诊或急救', trigger: '任何红旗持续或加重', tone: 'red' as const },
        {
          level: '尽快',
          time: '24–48 小时',
          dest: '门诊或线上医生',
          trigger: '出现呼吸困难、意识改变',
          tone: 'amber' as const,
        },
        { level: '常规', time: '一周内', dest: '专科或全科门诊', trigger: '症状明显加重', tone: 'muted' as const },
        { level: '自我照护', time: '先观察', dest: '居家', trigger: '症状加重、出现新症状', tone: 'mint' as const },
      ],
      outputTag: '分诊结果至少交付四件事，另附升级条件',
      deliverables: [
        { title: '风险层级', note: '决定优先级' },
        { title: '去哪里', note: '减少犹豫' },
        { title: '多久之内', note: '把“尽快”变具体时刻' },
        { title: '带什么', note: '到院后少跑几趟' },
        { title: '升级条件', note: '什么变化立即升级' },
      ],
      note1: '用户放弃或答不上追问：按低信息处理，降低自动化，转医生或线下。',
      note2: '未命中红旗不排除风险，后续仍保留升级入口。',
    },
    {
      kicker: 'Triage path',
      title: 'From chief complaint to four deliverables: bypass and four levels',
      label:
        'Triage path chart: chief complaint passes through red-flag screening, key questions, risk stratification, destination and preparation, and recording and confirmation; a red-flag hit takes a top bypass that skips questions and escalates; below are the destination, time window and escalation trigger for emergency, urgent, routine and self-care levels, plus the four parts of a triage result',
      caption:
        'Red-flag screening comes first; on a hit, follow-up questions are skipped and emergency services or the nearest emergency department are given directly. Only a miss proceeds to key questions and risk stratification. Stratification lands on four levels: emergency, urgent, routine and self-care, each with destination, time window and escalation trigger. The result page delivers at least risk level, where to go, within how long and what to bring, plus the escalation trigger; the recording node stores structured fields and user confirmation.',
      nodes: [
        { title: '01 Red flags', l1: 'Rules + model', l2: 'Hit → escalate' },
        { title: '02 Questions', l1: 'One at a time', l2: 'Three key fields' },
        { title: '03 Stratify', l1: '4 risk levels', l2: 'Shared field set' },
        { title: '04 Destination', l1: 'Window + checklist', l2: 'What now, up front' },
        { title: '05 Record', l1: 'Structured fields', l2: 'Save user confirmation' },
      ],
      noHit: 'no hit',
      hit: 'hit',
      escalateTitle: 'Red flag hit: skip questions, escalate now',
      escalateNote: 'Emergency services or nearest ED · window + checklist',
      ladderTag: 'RISK LEVELS: TIME WINDOW · DESTINATION · ESCALATION TRIGGER',
      columns: ['LEVEL', 'WINDOW', 'DESTINATION', 'ESCALATION TRIGGER'],
      levels: [
        {
          level: 'Emergency',
          time: 'Immediately',
          dest: 'ED or emergency services',
          trigger: 'Any red flag persists or worsens',
          tone: 'red' as const,
        },
        {
          level: 'Urgent',
          time: '24–48 hours',
          dest: 'Clinic or online doctor',
          trigger: 'Breathing difficulty or altered consciousness',
          tone: 'amber' as const,
        },
        {
          level: 'Routine',
          time: 'Within a week',
          dest: 'Specialist or GP clinic',
          trigger: 'Symptoms clearly worsen',
          tone: 'muted' as const,
        },
        {
          level: 'Self-care',
          time: 'Observe first',
          dest: 'Home',
          trigger: 'Worsening or new symptoms',
          tone: 'mint' as const,
        },
      ],
      outputTag: 'A TRIAGE RESULT DELIVERS FOUR ITEMS PLUS AN ESCALATION TRIGGER',
      deliverables: [
        { title: 'Risk level', note: 'sets priority' },
        { title: 'Where to go', note: 'ends hesitation' },
        { title: 'How soon', note: 'turns “soon” into a time' },
        { title: 'What to bring', note: 'fewer trips on arrival' },
        { title: 'Escalate if', note: 'what change escalates' },
      ],
      note1:
        'User abandons or cannot answer: treat as low information, reduce automation, refer to a clinician or offline.',
      note2: 'Missing a red flag does not rule out risk; keep later escalation entry points.',
    },
  )

  const nodeLayout = [
    { x: 20, w: 140 },
    { x: 200, w: 140 },
    { x: 370, w: 140 },
    { x: 540, w: 150 },
    { x: 714, w: 166 },
  ]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={486}>
      <ArrowDefs id="triage-path" />

      <rect
        x={380}
        y={18}
        width={420}
        height={52}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeWidth={1.2}
      />
      <rect x={380} y={18} width={3} height={52} fill="var(--ni-red)" />
      <text x={396} y={40} fontSize={11.2} fontWeight={500} fill="var(--ni-red)">
        {L.escalateTitle}
      </text>
      <text x={396} y={58} fontSize={9.6} fill="var(--ni-ink)">
        {L.escalateNote}
      </text>
      <SvgArrow id="triage-path" d="M 90 74 L 90 44 L 378 44" tone="red" width={1.4} />
      <text x={180} y={37} fontSize={9.6} fill="var(--ni-red)">
        {L.hit}
      </text>

      {nodeLayout.map((node, index) => {
        const item = L.nodes[index]
        return (
          <SvgBox
            key={item.title}
            x={node.x}
            y={74}
            w={node.w}
            h={64}
            fill="var(--ni-panel-2)"
            lines={[
              { text: item.title, size: 11.2 },
              { text: item.l1, size: 9.5, fill: 'var(--ni-muted)' },
              { text: item.l2, size: 9.5, fill: 'var(--ni-muted)' },
            ]}
          />
        )
      })}

      <SvgArrow id="triage-path" d="M 160 106 L 198 106" tone="muted" />
      <text x={180} y={98} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.noHit}
      </text>
      <SvgArrow id="triage-path" d="M 340 106 L 368 106" tone="muted" />
      <SvgArrow id="triage-path" d="M 510 106 L 538 106" tone="muted" />
      <SvgArrow id="triage-path" d="M 690 106 L 712 106" tone="muted" />

      <text x={20} y={160} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.ladderTag}
      </text>
      <text x={34} y={178} fontSize={9.4} fill="var(--ni-muted)">
        {L.columns[0]}
      </text>
      <text x={130} y={178} fontSize={9.4} fill="var(--ni-muted)">
        {L.columns[1]}
      </text>
      <text x={270} y={178} fontSize={9.4} fill="var(--ni-muted)">
        {L.columns[2]}
      </text>
      <text x={450} y={178} fontSize={9.4} fill="var(--ni-muted)">
        {L.columns[3]}
      </text>

      {L.levels.map((row, index) => {
        const y = 186 + index * 38
        return (
          <g key={row.level}>
            <rect x={20} y={y} width={860} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={34} fill={triageTone[row.tone]} />
            <text
              x={34}
              y={y + 22}
              fontSize={10.5}
              fontWeight={500}
              fill={row.tone === 'muted' ? 'var(--ni-ink)' : triageTone[row.tone]}
            >
              {row.level}
            </text>
            <text x={130} y={y + 22} fontSize={10} fill="var(--ni-ink)">
              {row.time}
            </text>
            <text x={270} y={y + 22} fontSize={10} fill="var(--ni-ink)">
              {row.dest}
            </text>
            <text x={450} y={y + 22} fontSize={9.8} fill="var(--ni-muted)">
              {row.trigger}
            </text>
          </g>
        )
      })}

      <text x={20} y={356} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.outputTag}
      </text>
      {L.deliverables.map((item, index) => {
        const x = 20 + index * 174
        return (
          <g key={item.title}>
            <rect x={x} y={368} width={164} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={368} width={164} height={3} fill={index === 4 ? 'var(--ni-amber)' : 'var(--ni-mint)'} />
            <text x={x + 14} y={392} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {item.title}
            </text>
            <text x={x + 14} y={410} fontSize={9.5} fill="var(--ni-muted)">
              {item.note}
            </text>
          </g>
        )
      })}

      <text x={20} y={448} fontSize={9.6} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={20} y={464} fontSize={9.6} fill="var(--ni-muted)">
        {L.note2}
      </text>
    </FigureFrame>
  )
}

export function TriageRiskInfoFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '风险与信息',
      title: '风险高低与信息完整度决定四种默认动作',
      label:
        '二维处理图：横轴为信息完整度，纵轴为风险高低；左上高风险信息少立即升级，右上高风险信息多医生接管，左下低风险信息少补信息，右下低风险信息多科普随访；边界情况按更高风险一侧处理',
      caption:
        '四个位置对应四种默认动作：高风险且信息少时不等信息补齐，直接升级并给出时间窗与急救电话；高风险且信息多时携带交接包由医生接管；低风险且信息少时先补信息，问不到就转医生或线下；低风险且信息多时做科普与随访，并给出复诊条件。选择取决于风险与信息完整度，不取决于模型置信度；落在边界时按更高风险的一侧处理。',
      yAxis: '↑ 风险高低',
      xAxis: '信息完整度（低 → 高）',
      zones: [
        {
          tag: '高风险 · 信息少',
          title: '立即升级',
          l1: '不等信息补齐：',
          l2: '先给时间窗与急救电话',
          l3: '例：胸痛 + 说不清',
          tone: 'red' as const,
        },
        {
          tag: '高风险 · 信息多',
          title: '医生接管',
          l1: '带交接包转给医生',
          l2: '明确去向与复核',
          l3: '高风险留在有资质的人手里',
          tone: 'amber' as const,
        },
        {
          tag: '低风险 · 信息少',
          title: '补信息',
          l1: '先问 3 个决定分层的问题',
          l2: '问不到就转医生或线下',
          tone: 'mint' as const,
        },
        {
          tag: '低风险 · 信息多',
          title: '科普随访',
          l1: '给出复诊条件与恶化信号',
          l2: '记录变化，异常再升级',
          tone: 'muted' as const,
        },
      ],
      boundary1: '边界规则：落在两个区域之间，按更高风险的一侧处理。',
      boundary2: '把“信息不足”当“风险低”，是这张图要防止的误用。',
      rightTag: '处理原则',
      card1Title: '选择依据',
      card1Lines: ['取决于风险与信息完整度', '不取决于模型置信度', '系统分不清时，保守处理更稳妥'],
      card2Title: '为什么不能硬答',
      card2Lines: ['模型倾向补全缺失信息', '补全后的答案更流畅', '也更难被识别为猜测', '硬答比承认不知道更危险'],
      card3Title: '四种处理方式',
      card3Lines: ['补信息 · 降级为科普', '转人工 · 立即升级', '四选一，看风险与信息完整度'],
    },
    {
      kicker: 'Risk and information',
      title: 'Risk level and information completeness pick one of four actions',
      label:
        'Two-axis handling map: x axis is information completeness, y axis is risk level; top left (high risk, little information) escalates immediately, top right (high risk, much information) is a physician takeover, bottom left (low risk, little information) gathers information, bottom right (low risk, much information) gives education and follow-up; boundary cases take the higher-risk side',
      caption:
        'Each position maps to a default action: with high risk and little information, do not wait for complete information — escalate and give a time window and emergency number; with high risk and much information, hand off to a physician with a packet; with low risk and little information, gather information first and refer if it cannot be obtained; with low risk and much information, give education, follow-up and conditions for a return visit. The choice depends on risk and information completeness, not on model confidence; on a boundary, take the higher-risk side.',
      yAxis: '↑ Risk level',
      xAxis: 'Information completeness (low → high)',
      zones: [
        {
          tag: 'High risk · little info',
          title: 'Escalate now',
          l1: 'Do not wait for full info:',
          l2: 'give window + emergency number',
          l3: 'e.g. chest pain + unclear',
          tone: 'red' as const,
        },
        {
          tag: 'High risk · much info',
          title: 'Physician takeover',
          l1: 'Hand off with the packet',
          l2: 'Set destination and review',
          l3: 'Risk stays with a clinician',
          tone: 'amber' as const,
        },
        {
          tag: 'Low risk · little info',
          title: 'Gather info',
          l1: 'Ask 3 stratifying questions',
          l2: 'Refer if unanswered',
          tone: 'mint' as const,
        },
        {
          tag: 'Low risk · much info',
          title: 'Education + follow-up',
          l1: 'Give follow-up conditions',
          l2: 'Record changes; re-escalate',
          tone: 'muted' as const,
        },
      ],
      boundary1: 'Boundary rule: between regions, take the higher-risk side.',
      boundary2: 'Treating “insufficient information” as “low risk” is the misuse to prevent.',
      rightTag: 'HANDLING RULES',
      card1Title: 'What decides',
      card1Lines: ['Depends on risk and information', 'not on the model’s confidence', 'when unsure, be conservative'],
      card2Title: 'Why not force an answer',
      card2Lines: [
        'Models tend to fill missing fields',
        'the filled-in answer reads fluently',
        'and is harder to spot as a guess',
        'A forced answer is riskier than “I don’t know”',
      ],
      card3Title: 'Four options',
      card3Lines: [
        'Ask more · simplify to education',
        'Refer to a human · escalate now',
        'Pick one by risk and completeness',
      ],
    },
  )

  const zoneLayout = [
    { x: 80, y: 72 },
    { x: 320, y: 72 },
    { x: 80, y: 206 },
    { x: 320, y: 206 },
  ]
  const cardLayout = [
    { y: 62, h: 92 },
    { y: 164, h: 106 },
    { y: 280, h: 86 },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={436}>
      <ArrowDefs id="triage-risk-info" />

      <text x={80} y={44} fontSize={10.5} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <text x={560} y={60} textAnchor="end" fontSize={10.5} fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      <rect x={80} y={72} width={480} height={268} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={80} y={72} width={240} height={134} fill="var(--ni-red)" fillOpacity={0.12} />
      <rect x={320} y={72} width={240} height={134} fill="var(--ni-amber)" fillOpacity={0.12} />
      <rect x={80} y={206} width={240} height={134} fill="var(--ni-mint)" fillOpacity={0.12} />
      <rect x={320} y={206} width={240} height={134} fill="var(--ni-panel-2)" />
      <line x1={320} y1={72} x2={320} y2={340} stroke="var(--ni-line)" />
      <line x1={80} y1={206} x2={560} y2={206} stroke="var(--ni-line)" />

      {L.zones.map((zone, index) => {
        const { x, y } = zoneLayout[index]
        const tx = x + 16
        const tagY = y + 26
        const titleY = y + 52
        return (
          <g key={zone.tag}>
            <text x={tx} y={tagY} fontSize={9.4} fill={triageTone[zone.tone]} className="art-fig-mono">
              {zone.tag}
            </text>
            <text
              x={tx}
              y={titleY}
              fontSize={13}
              fontWeight={500}
              fill={zone.tone === 'muted' ? 'var(--ni-ink)' : triageTone[zone.tone]}
            >
              {zone.title}
            </text>
            <text x={tx} y={titleY + 22} fontSize={10} fill="var(--ni-ink)">
              {zone.l1}
            </text>
            <text x={tx} y={titleY + 38} fontSize={10} fill="var(--ni-ink)">
              {zone.l2}
            </text>
            {'l3' in zone && zone.l3 ? (
              <text x={tx} y={titleY + 54} fontSize={9.8} fill="var(--ni-muted)">
                {zone.l3}
              </text>
            ) : null}
          </g>
        )
      })}

      <rect x={20} y={356} width={540} height={58} fill="var(--ni-panel-2)" stroke="var(--ni-amber)" />
      <rect x={20} y={356} width={3} height={58} fill="var(--ni-amber)" />
      <text x={34} y={379} fontSize={10} fill="var(--ni-ink)">
        {L.boundary1}
      </text>
      <text x={34} y={399} fontSize={10} fill="var(--ni-muted)">
        {L.boundary2}
      </text>

      <text x={590} y={46} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightTag}
      </text>
      {[L.card1Title, L.card2Title, L.card3Title].map((title, index) => {
        const { y, h } = cardLayout[index]
        const lines = index === 0 ? L.card1Lines : index === 1 ? L.card2Lines : L.card3Lines
        return (
          <g key={title}>
            <rect x={590} y={y} width={294} height={h} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={590} y={y} width={3} height={h} fill={index === 1 ? 'var(--ni-red)' : 'var(--ni-muted)'} />
            <text x={604} y={y + 22} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {title}
            </text>
            {lines.map((line, lineIndex) => (
              <text
                key={line}
                x={604}
                y={y + 42 + lineIndex * 16}
                fontSize={9.8}
                fill={index === 1 && lineIndex === lines.length - 1 ? 'var(--ni-red)' : 'var(--ni-muted)'}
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

export function TriageEscalationLanesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '三类升级与常规',
      title: '四类风险各有触发、交接、去向、时钟与兜底',
      label:
        '四条并排的升级处置栏：急症（红旗症状）、复杂升级（信息不足或症状不典型）、心理危机（自伤或他伤表达）与常规（低风险且信息完整），逐行标出触发条件、必须动作与交接内容、去向与时钟以及兜底方式',
      caption:
        '急症由红旗触发，跳过追问，按分钟计算，兜底是人工协助；复杂升级由信息不足或症状不典型触发，携带交接包，按 24 小时计算；心理危机由自伤或他伤表达触发，人工接管并确认当前安全，目标是尽快找到人，拒绝转介时保留再次联系的入口；常规给出复诊条件并记录变化。三类升级不能共用一个“转人工”按钮。',
      headers: ['风险类型与触发', '必须动作与交接', '去向与时钟', '兜底'],
      lanes: [
        {
          title: '急症',
          trigger: '红旗症状',
          sub: '命中即触发',
          l1: '跳过追问，给急救电话',
          l2: '交接：地图 · 准备清单',
          dest: '急诊或急救',
          clock: '立即 · 按分钟',
          f1: '无法拨号或说不清：',
          f2: '人工协助 + 准备清单',
          tone: 'red' as const,
        },
        {
          title: '复杂升级',
          trigger: '信息不足、症状不典型',
          sub: '不急于下结论',
          l1: '携带交接包转给医生',
          l2: '交接：病史 · 已问字段 · 缺失项',
          dest: '线上或线下医生',
          clock: '24 小时',
          f1: '医生暂时接不了：',
          f2: '告知等待与线下替代',
          tone: 'amber' as const,
        },
        {
          title: '心理危机',
          trigger: '自伤或他伤表达',
          sub: '先确认当前安全',
          l1: '人工接管，确认当前安全',
          l2: '交接：当地可立即联系的渠道',
          dest: '专业支持与监护',
          clock: '尽快找到人',
          f1: '用户拒绝转介：',
          f2: '保留再次联系入口',
          tone: 'red' as const,
        },
        {
          title: '常规',
          trigger: '低风险、信息完整',
          sub: '给出复诊条件',
          l1: '给出复诊条件与恶化信号',
          l2: '交接：复诊条件写入记录',
          dest: '门诊或自我照护',
          clock: '一周内',
          f1: '异常或症状加重：',
          f2: '重新升级并记录',
          tone: 'mint' as const,
        },
      ],
      note: '升级要完成交接：换一个界面继续对话不算升级；没有确认的升级视为未完成，急症与心理危机需要回访。',
    },
    {
      kicker: 'Escalation lanes',
      title: 'Four risk types, each with trigger, handoff, destination, clock and fallback',
      label:
        'Four parallel escalation lanes — emergency (red flags), complex (insufficient information or atypical symptoms), psychological crisis (self-harm or harm to others) and routine (low risk with complete information) — each marking the trigger, required action and handoff, destination and clock, and fallback',
      caption:
        'Emergencies are triggered by red flags, skip follow-up questions, run on a clock of minutes and fall back to human assistance; complex escalations are triggered by insufficient information or atypical symptoms, carry a handoff packet and run on a 24-hour clock; psychological crises are triggered by self-harm or harm to others, start with human takeover and safety confirmation, aim to reach someone as soon as possible and keep a re-entry channel if referral is declined; routine cases give follow-up conditions and record changes. The three escalation types cannot share one “transfer to human” button.',
      headers: ['RISK TYPE & TRIGGER', 'REQUIRED ACTION & HANDOFF', 'DESTINATION & CLOCK', 'FALLBACK'],
      lanes: [
        {
          title: 'Emergency',
          trigger: 'Red-flag symptoms',
          sub: 'a hit triggers it',
          l1: 'Skip questions; give emergency number',
          l2: 'Handoff: map · checklist',
          dest: 'ED or emergency services',
          clock: 'Now · counted in minutes',
          f1: 'Cannot dial or explain:',
          f2: 'human help + checklist',
          tone: 'red' as const,
        },
        {
          title: 'Complex',
          trigger: 'Little information or atypical',
          sub: 'no premature conclusion',
          l1: 'Carry a handoff packet to a clinician',
          l2: 'Handoff: history · fields · gaps',
          dest: 'Clinic or online doctor',
          clock: 'Within 24 hours',
          f1: 'Clinician not available:',
          f2: 'wait time + offline option',
          tone: 'amber' as const,
        },
        {
          title: 'Psychological crisis',
          trigger: 'Self-harm or harm to others',
          sub: 'confirm current safety',
          l1: 'Human takeover; confirm current safety',
          l2: 'Handoff: local channels reachable now',
          dest: 'Professional support',
          clock: 'Find someone ASAP',
          f1: 'User declines referral:',
          f2: 'keep a re-entry channel',
          tone: 'red' as const,
        },
        {
          title: 'Routine',
          trigger: 'Low risk, complete information',
          sub: 'give follow-up conditions',
          l1: 'Give follow-up conditions and warning signs',
          l2: 'Handoff: write conditions into record',
          dest: 'Clinic or self-care',
          clock: 'Within a week',
          f1: 'Abnormal or worsening:',
          f2: 're-escalate and record',
          tone: 'mint' as const,
        },
      ],
      note: 'Escalation completes a handoff: switching screens is not escalation, and an unconfirmed escalation is incomplete; emergencies and crises need follow-up.',
    },
  )

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={464}>
      <ArrowDefs id="triage-escalation" />

      <text x={34} y={40} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.headers[0]}
      </text>
      <text x={248} y={40} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.headers[1]}
      </text>
      <text x={538} y={40} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.headers[2]}
      </text>
      <text x={718} y={40} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.headers[3]}
      </text>

      {L.lanes.map((lane, index) => {
        const y = 54 + index * 92
        return (
          <g key={lane.title}>
            <rect x={20} y={y} width={864} height={82} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={4} height={82} fill={triageTone[lane.tone]} />
            <text
              x={34}
              y={y + 24}
              fontSize={11.5}
              fontWeight={500}
              fill={lane.tone === 'mint' ? 'var(--ni-mint)' : triageTone[lane.tone]}
            >
              {lane.title}
            </text>
            <text x={34} y={y + 45} fontSize={9.6} fill="var(--ni-ink)">
              {lane.trigger}
            </text>
            <text x={34} y={y + 60} fontSize={9.5} fill="var(--ni-muted)">
              {lane.sub}
            </text>

            <text x={248} y={y + 28} fontSize={9.7} fill="var(--ni-ink)">
              {lane.l1}
            </text>
            <text x={248} y={y + 46} fontSize={9.6} fill="var(--ni-muted)">
              {lane.l2}
            </text>

            <text x={538} y={y + 28} fontSize={9.7} fill="var(--ni-ink)">
              {lane.dest}
            </text>
            <text x={538} y={y + 46} fontSize={9.6} fill="var(--ni-muted)">
              {lane.clock}
            </text>

            <text x={718} y={y + 28} fontSize={9.6} fill="var(--ni-ink)">
              {lane.f1}
            </text>
            <text x={718} y={y + 46} fontSize={9.6} fill="var(--ni-muted)">
              {lane.f2}
            </text>
          </g>
        )
      })}

      <text x={20} y={438} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
