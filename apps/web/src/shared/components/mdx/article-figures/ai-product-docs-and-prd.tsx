import { FigureFrame, tr, type FigureLang } from './frame'

const TONE: Record<string, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
  muted: 'var(--ni-muted)',
}

/**
 * Article figures for ai-product-docs-and-prd.
 *
 * 1. PrdDocsIncrementLedgerFigure — five constraints and the four AI PRD increments with owners and symptoms.
 * 2. PrdDocsCommitmentAnatomyFigure — one trackable commitment split into four elements, with a contrast sentence.
 * 3. PrdDocsReviewDecisionFigure — three review outcomes, the closure gate, and a five-field decision record.
 */

export function PrdDocsIncrementLedgerFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '交付契约台账',
      title: '五条约束落到四块可检验的增量',
      label:
        'AI PRD 的四块增量台账：上方五条会议纪要约束分别约束输入、输出与风险，下方四列给出失败态、评测集、成本预算与责任边界要回答的问题、会议纪要写法、负责人和缺失后果',
      caption:
        '先看上方五条约束：90 分钟会议、300 字摘要、决策带时间戳、不评价个人、标出可疑段落。下方四块增量各自回答一个问题，并对应一位负责人；四块不能互相替代，缺少任何一块，都会在交付或上线后以具体症状出现。',
      constraintsLabel: '§1.3 五条约束：越具体，研发与评测越容易判断一条需求是否已满足',
      constraints: [
        { t: '90 分钟会议', tag: '约束输入' },
        { t: '摘要 ≤ 300 字', tag: '约束输出' },
        { t: '决策带时间戳', tag: '约束输出' },
        { t: '不评价个人', tag: '约束风险' },
        { t: '标出可疑段落', tag: '约束风险' },
      ],
      columnsLabel: '四块增量：每块都要有可检验的句子和明确的负责人，彼此不能替代',
      qLabel: '要回答什么',
      wLabel: '会议纪要写法',
      oLabel: '负责人',
      mLabel: '缺失后果',
      cols: [
        {
          title: '失败态',
          tone: 'mint',
          q: ['出错时怎样表现与恢复'],
          w: ['不会做 / 做错 /', '做一半 / 越权'],
          o: '工程 + 设计',
          m: '工程反复问需求',
        },
        {
          title: '评测集',
          tone: 'ink',
          q: ['用什么样本证明达标'],
          w: ['120 场：72 / 36 / 12', '决策召回 ≥ 85%，严重错误 0'],
          o: '评测',
          m: '验收时争论不休',
        },
        {
          title: '成本预算',
          tone: 'amber',
          q: ['每次成功花多少、上限在哪'],
          w: ['模型 0.43 · 转写 0.30', '复核 1.20 · 返工 0.10', '基建 0.05 → 合计 2.08 元'],
          o: '业务 + 财务',
          m: '上线后成本失控',
        },
        {
          title: '责任边界',
          tone: 'amber',
          q: ['谁确认、谁负责、', '什么不能做'],
          w: ['机密会议外发前拦截', '录音保留 30 天', '默认不用于训练'],
          o: '法务 + 安全',
          m: '法务临时叫停',
        },
      ],
    },
    {
      kicker: 'Delivery contract ledger',
      title: 'Five constraints land in four testable increments',
      label:
        'Ledger of the four AI PRD increments: five meeting-minutes constraints bound input, output and risk, and four columns give the question, minutes wording, owner and missing consequence for failure states, evaluation sets, cost budget and responsibility boundaries',
      caption:
        'Start with the five constraints at the top: a 90-minute meeting, a 300-character summary, timestamped decisions, no ratings of individuals, and flagging suspect passages. Each increment below answers one question and has one owner; none substitutes for another, and omitting one shows up as a concrete symptom during delivery or after launch.',
      constraintsLabel: '§1.3 Five constraints: the more specific they are, the easier it is to judge a requirement',
      constraints: [
        { t: '90-minute meeting', tag: 'bounds input' },
        { t: 'summary ≤ 300 chars', tag: 'bounds output' },
        { t: 'timestamped decisions', tag: 'bounds output' },
        { t: 'no person ratings', tag: 'bounds risk' },
        { t: 'flag suspect passages', tag: 'bounds risk' },
      ],
      columnsLabel: 'Four increments: each needs testable sentences and a named owner; none substitutes for another',
      qLabel: 'Question',
      wLabel: 'In minutes',
      oLabel: 'Owner',
      mLabel: 'If missing',
      cols: [
        {
          title: 'Failure states',
          tone: 'mint',
          q: ['How it fails and recovers'],
          w: ['cannot / wrong /', 'partial / overreach'],
          o: 'Engineering + design',
          m: 'R&D keeps re-asking',
        },
        {
          title: 'Evaluation sets',
          tone: 'ink',
          q: ['Which samples prove the bar'],
          w: ['120 meetings: 72/36/12', 'recall ≥ 85%', 'severe errors = 0'],
          o: 'Evaluation',
          m: 'Endless acceptance debate',
        },
        {
          title: 'Cost budget',
          tone: 'amber',
          q: ['Per-success cost and ceiling'],
          w: ['model 0.43 + ASR 0.30', 'review 1.20 + rework 0.10', 'infra 0.05 → 2.08 CNY'],
          o: 'Business + finance',
          m: 'Runaway costs after launch',
        },
        {
          title: 'Responsibility boundaries',
          tone: 'amber',
          q: ['Who confirms, who owns,', 'what must not be done'],
          w: ['Block confidential shares', 'audio kept 30 days', 'no training by default'],
          o: 'Legal + security',
          m: 'Legal stops the launch',
        },
      ],
    },
  )

  const colX = [16, 236, 456, 676]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={392}>
      <text x={16} y={26} fontSize={10.5} fill="var(--ni-muted)">
        {L.constraintsLabel}
      </text>
      {L.constraints.map((item, index) => {
        const x = 17 + index * 175
        const tone = index < 3 ? 'var(--ni-mint)' : 'var(--ni-amber)'
        return (
          <g key={item.t}>
            <rect x={x} y={36} width={166} height={54} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 83} y={59} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
              {item.t}
            </text>
            <text x={x + 83} y={77} textAnchor="middle" fontSize={9.5} fill={tone} className="art-fig-mono">
              {item.tag}
            </text>
          </g>
        )
      })}

      <text x={16} y={108} fontSize={10.5} fill="var(--ni-muted)">
        {L.columnsLabel}
      </text>
      {L.cols.map((col, index) => {
        const x = colX[index]
        const cx = x + 104
        const tx = x + 14
        return (
          <g key={col.title}>
            <rect x={x} y={122} width={208} height={252} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={x} y={122} width={208} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={122} width={3} height={252} fill={TONE[col.tone]} />
            <text x={cx} y={147} textAnchor="middle" fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
              {col.title}
            </text>

            <text x={tx} y={181} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {L.qLabel}
            </text>
            {col.q.map((line, j) => (
              <text key={line} x={tx} y={196 + j * 14} fontSize={11} fill="var(--ni-ink)">
                {line}
              </text>
            ))}

            <text x={tx} y={234} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {L.wLabel}
            </text>
            {col.w.map((line, j) => (
              <text key={line} x={tx} y={249 + j * 14} fontSize={11} fill="var(--ni-ink)">
                {line}
              </text>
            ))}

            <text x={tx} y={301} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {L.oLabel}
            </text>
            <text x={tx} y={316} fontSize={11} fill="var(--ni-ink)">
              {col.o}
            </text>

            <text x={tx} y={340} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {L.mLabel}
            </text>
            <text x={tx} y={355} fontSize={11} fill="var(--ni-muted)">
              {col.m}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function PrdDocsCommitmentAnatomyFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '承诺四要素',
      title: '一句可追踪的承诺怎样拆成四段',
      label:
        '第 8.2 节例句的四要素解剖：谁承诺是工程，承诺什么是在 20% 灰度期间把 P95 处理时延控制在 5 分钟内，按什么标准是不超过 5 分钟，何时兑现是四周灰度结束前完成验证；下方对照缺标准与日期的反例，以及一份 PRD 保留 3 到 5 项核心承诺',
      caption:
        '上方四段取自第 8.2 节的例句：工程承诺 20% 灰度期间 P95 处理时延不超过 5 分钟，四周灰度结束前完成验证。承诺是一套协作机制，重点在协作，不用于惩罚；写清之后，工程知道何时提供数据，评测知道何时运行回归，业务知道何时可以对外承诺。',
      topLabel: '可追踪的承诺 · 四要素齐全',
      who: '谁承诺',
      whoV: '工程',
      whoNote: '出问题时能追问的人',
      what: '承诺什么',
      whatV: '20% 灰度期 P95 时延',
      whatNote: '可观测的对象与范围',
      std: '按什么标准',
      stdV: '≤ 5 分钟',
      stdNote: '可判定的阈值',
      when: '何时兑现',
      whenV: '四周灰度结束前',
      whenNote: '到期检查的依据',
      sentenceLabel: '完整例句（§8.2）',
      sentence: '工程承诺 20% 灰度期间 P95 处理时延不超过 5 分钟，四周灰度结束前完成验证。',
      badTitle: '反例：缺两项',
      badQuote: '“工程保证性能”',
      slotStd: '标准：？',
      slotDate: '日期：？',
      badNote: '缺一项，承诺就无法追踪',
      capsTitle: '一份 PRD 保留 3–5 项核心承诺',
      capChips: ['范围', '质量', '成本', '风险'],
      capsNote1: '进入任务列表，按周检查',
      capsNote2: '重点是协作，不用于惩罚',
    },
    {
      kicker: 'Four elements',
      title: 'How one trackable commitment splits into four parts',
      label:
        'Four-element anatomy of the Section 8.2 sentence: Engineering commits, during the 20% canary, to keep P95 latency within 5 minutes, verified before the four-week canary ends; below are a contrast sentence missing a standard and a date, and the 3 to 5 core commitments one PRD keeps',
      caption:
        'The four blocks at the top come from the example in Section 8.2: Engineering commits that P95 processing latency during the 20% canary stays within 5 minutes, verified before the four-week canary ends. A commitment is a collaboration mechanism, not a punishment; once written, engineering knows when to provide data, evaluation knows when to run regression, and business knows when it can commit externally.',
      topLabel: 'Trackable commitment · all four present',
      who: 'Who commits',
      whoV: 'Engineering',
      whoNote: 'who to ask later',
      what: 'Commits to',
      whatV: '20% canary P95 latency',
      whatNote: 'observable object and scope',
      std: 'By what standard',
      stdV: '≤ 5 minutes',
      stdNote: 'a testable threshold',
      when: 'By when',
      whenV: 'before the 4 weeks end',
      whenNote: 'deadline check basis',
      sentenceLabel: 'Full sentence (§8.2)',
      sentence:
        'Engineering commits that P95 latency during the 20% canary stays within 5 minutes, verified before the four-week canary ends.',
      badTitle: 'Contrast: two slots missing',
      badQuote: '“Engineering guarantees performance”',
      slotStd: 'Standard: ?',
      slotDate: 'Date: ?',
      badNote: 'One element missing, and it cannot be tracked',
      capsTitle: 'One PRD keeps 3–5 core commitments',
      capChips: ['Scope', 'Quality', 'Cost', 'Risk'],
      capsNote1: 'Enter the task list, checked weekly',
      capsNote2: 'A collaboration mechanism, not a penalty',
    },
  )

  const blocks = [
    { label: L.who, value: L.whoV, note: L.whoNote, tone: 'muted', x: 40, w: 150 },
    { label: L.what, value: L.whatV, note: L.whatNote, tone: 'mint', x: 210, w: 230 },
    { label: L.std, value: L.stdV, note: L.stdNote, tone: 'mint', x: 460, w: 170 },
    { label: L.when, value: L.whenV, note: L.whenNote, tone: 'amber', x: 650, w: 210 },
  ]

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={366}>
      <text x={40} y={24} fontSize={10} fill="var(--ni-muted)">
        {L.topLabel}
      </text>
      {blocks.map((block) => {
        const cx = block.x + block.w / 2
        const isMuted = block.tone === 'muted'
        return (
          <g key={block.label}>
            <rect x={block.x} y={38} width={block.w} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={block.x} y={38} width={3} height={62} fill={TONE[block.tone]} />
            <text
              x={block.x + 14}
              y={59}
              fontSize={9.5}
              fill={isMuted ? 'var(--ni-muted)' : TONE[block.tone]}
              className="art-fig-mono"
            >
              {block.label}
            </text>
            <text x={block.x + 14} y={84} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {block.value}
            </text>
            <line x1={cx} y1={100} x2={cx} y2={108} stroke="var(--ni-line-2)" />
            <text x={cx} y={122} textAnchor="middle" fontSize={10.5} fill="var(--ni-muted)">
              {block.note}
            </text>
          </g>
        )
      })}

      <rect x={40} y={142} width={820} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={54} y={158} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.sentenceLabel}
      </text>
      <text x={54} y={181} fontSize={10.5} fill="var(--ni-ink)">
        {L.sentence}
      </text>

      <rect x={40} y={212} width={430} height={134} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={54} y={234} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.badTitle}
      </text>
      <text x={54} y={260} fontSize={12.5} fill="var(--ni-ink)">
        {L.badQuote}
      </text>
      <rect
        x={54}
        y={274}
        width={150}
        height={30}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
        strokeDasharray="4 3"
      />
      <text x={129} y={294} textAnchor="middle" fontSize={11} fill="var(--ni-red)">
        {L.slotStd}
      </text>
      <rect
        x={218}
        y={274}
        width={150}
        height={30}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
        strokeDasharray="4 3"
      />
      <text x={293} y={294} textAnchor="middle" fontSize={11} fill="var(--ni-red)">
        {L.slotDate}
      </text>
      <text x={54} y={326} fontSize={10.5} fill="var(--ni-muted)">
        {L.badNote}
      </text>

      <rect x={490} y={212} width={370} height={134} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={504} y={234} fontSize={10} fill="var(--ni-ink)">
        {L.capsTitle}
      </text>
      {L.capChips.map((chip, index) => {
        const x = 504 + index * 88
        return (
          <g key={chip}>
            <rect x={x} y={248} width={78} height={32} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 39} y={268} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
              {chip}
            </text>
          </g>
        )
      })}
      <text x={504} y={304} fontSize={10.5} fill="var(--ni-muted)">
        {L.capsNote1}
      </text>
      <text x={504} y={324} fontSize={10.5} fill="var(--ni-muted)">
        {L.capsNote2}
      </text>
    </FigureFrame>
  )
}

export function PrdDocsReviewDecisionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '评审结论',
      title: '三种结论、五个字段与一道门禁',
      label:
        '评审结论的三条出口与一张决策记录：通过可以进入开发，有条件通过要写清条件、负责人与截止时间，条件未关闭时不进入下一阶段，不通过针对当前证据不足；右侧决策记录示例包含结论、依据、反对意见、待办与日期五个字段',
      caption:
        '左侧是评审的三条出口：通过、有条件通过、不通过。有条件通过必须写清条件、负责人与截止时间，条件未关闭时不进入下一阶段。右侧是第 8.6 节的一张决策记录示例，反对意见按谁反对、理由与最终处理方式保留下来。',
      leftTitle: '评审结论的三条出口',
      passTitle: '通过',
      passSub: '承诺明确，可以进入开发',
      condTitle: '有条件通过',
      condSub: '写清条件、负责人与截止时间，缺一即近似模糊放行',
      condEx1: '条件：补齐 60 条坏天气集',
      condEx2: '负责人：评测角色 · 截止：下次评审前关闭',
      gate: '门禁：条件未关闭，不进入下一阶段',
      failTitle: '不通过',
      failSub1: '当前证据不足，并非否定团队',
      failSub2: '补证据后重新评审',
      recordTitle: '决策记录（§8.6 示例）',
      fields: [
        { label: '结论', value: '有条件通过', tone: 'amber' },
        { label: '依据', value: '决策召回 86%，单次成本 2.1 元', tone: 'ink' },
        { label: '反对意见', value: '法务：确认录音的训练用途', tone: 'ink' },
        { label: '待办', value: '补 60 条坏天气集 · 评测角色负责', tone: 'ink' },
        { label: '日期', value: '两周后复核', tone: 'ink' },
      ],
      note1: '反对意见当作风险记录，无需当成噪音消除',
      note2: '下次评审先检查上次待办是否关闭',
      logBox: '记录：谁反对 · 理由 · 最终如何处理',
    },
    {
      kicker: 'Review outcomes',
      title: 'Three outcomes, five fields, one gate',
      label:
        'Three exits from review and one decision record: pass moves into development, conditional pass states condition, owner and deadline and does not advance until the condition closes, fail targets insufficient evidence; the decision record on the right holds outcome, evidence, objection, action item and date',
      caption:
        'The left side shows the three exits from review: pass, conditional pass and fail. A conditional pass must state the condition, owner and deadline, and does not advance to the next stage while the condition stays open. On the right is a decision record from Section 8.6, keeping objections with who objected, why, and how the objection was handled.',
      leftTitle: 'Three exits from review',
      passTitle: 'Pass',
      passSub: 'Commitments are clear; development can start',
      condTitle: 'Conditional pass',
      condSub: 'State condition, owner and deadline; missing one is vague approval',
      condEx1: 'Condition: add 60 bad-weather samples',
      condEx2: 'Owner: evaluation role · close before next review',
      gate: 'Gate: do not advance until the condition closes',
      failTitle: 'Fail',
      failSub1: 'Current evidence is insufficient, not a rejection',
      failSub2: 'Add evidence and review again',
      recordTitle: 'Decision record (§8.6 example)',
      fields: [
        { label: 'Outcome', value: 'Conditional pass', tone: 'amber' },
        { label: 'Evidence', value: 'Recall 86%, cost 2.1 CNY per run', tone: 'ink' },
        { label: 'Objection', value: 'Legal: confirm whether recordings train models', tone: 'ink' },
        { label: 'Action item', value: 'Add 60 bad-weather samples (evaluation)', tone: 'ink' },
        { label: 'Date', value: 'Review again in two weeks', tone: 'ink' },
      ],
      note1: 'Objections are risks to record, not noise to erase',
      note2: 'Open the next review with last action items',
      logBox: 'Logged: who objected · why · resolution',
    },
  )

  return (
    <FigureFrame fig="FIG. 8.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={440}>
      <rect x={16} y={28} width={480} height={392} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={32} y={52} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.leftTitle}
      </text>

      <rect x={28} y={64} width={456} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={28} y={64} width={3} height={62} fill="var(--ni-mint)" />
      <text x={44} y={88} fontSize={13} fontWeight={500} fill="var(--ni-mint)">
        {L.passTitle}
      </text>
      <text x={44} y={108} fontSize={10.5} fill="var(--ni-muted)">
        {L.passSub}
      </text>

      <rect x={28} y={138} width={456} height={134} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={28} y={138} width={3} height={134} fill="var(--ni-amber)" />
      <text x={44} y={160} fontSize={13} fontWeight={500} fill="var(--ni-amber)">
        {L.condTitle}
      </text>
      <text x={44} y={180} fontSize={10.5} fill="var(--ni-muted)">
        {L.condSub}
      </text>
      <rect x={40} y={192} width={432} height={66} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={54} y={215} fontSize={10.5} fill="var(--ni-ink)">
        {L.condEx1}
      </text>
      <text x={54} y={235} fontSize={10.5} fill="var(--ni-ink)">
        {L.condEx2}
      </text>

      <rect
        x={28}
        y={282}
        width={456}
        height={36}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={256} y={304} textAnchor="middle" fontSize={10.5} fill="var(--ni-red)">
        {L.gate}
      </text>

      <rect x={28} y={328} width={456} height={78} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={28} y={328} width={3} height={78} fill="var(--ni-red)" />
      <text x={44} y={352} fontSize={13} fontWeight={500} fill="var(--ni-red)">
        {L.failTitle}
      </text>
      <text x={44} y={372} fontSize={10.5} fill="var(--ni-muted)">
        {L.failSub1}
      </text>
      <text x={44} y={390} fontSize={10.5} fill="var(--ni-muted)">
        {L.failSub2}
      </text>

      <rect x={516} y={28} width={368} height={392} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={532} y={52} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.recordTitle}
      </text>
      {L.fields.map((field, index) => {
        const top = 66 + index * 48
        return (
          <g key={field.label}>
            <text x={532} y={top + 16} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {field.label}
            </text>
            <text x={532} y={top + 36} fontSize={11} fill={TONE[field.tone]}>
              {field.value}
            </text>
            <line x1={532} y1={top + 46} x2={868} y2={top + 46} stroke="var(--ni-line-2)" strokeOpacity={0.5} />
          </g>
        )
      })}
      <text x={532} y={330} fontSize={10.5} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={532} y={348} fontSize={10.5} fill="var(--ni-muted)">
        {L.note2}
      </text>
      <rect
        x={532}
        y={366}
        width={336}
        height={36}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={700} y={388} textAnchor="middle" fontSize={10.5} fill="var(--ni-amber)">
        {L.logBox}
      </text>
    </FigureFrame>
  )
}
