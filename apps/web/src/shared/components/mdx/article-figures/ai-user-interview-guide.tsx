import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

const TONE: Record<string, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
  muted: 'var(--ni-muted)',
}

/**
 * Article figures for ai-user-interview-guide.
 *
 * 1. UserInterviewSampleMixFigure — the eight-seat active / churned / non-user quota and what each type answers.
 * 2. UserInterviewThemeHypothesisFigure — traceable chain from verbatim quotes to a testable hypothesis.
 * 3. UserInterviewEvidenceStepsFigure — statements, actions, artifacts and data as rising evidence steps.
 */

export function UserInterviewSampleMixFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '三种样本',
      title: '八人配额：活跃、流失与未使用各回答不同的问题',
      label:
        '八人样本配额示例：三名活跃、三名流失、两名未使用，分别列出能回答的问题、单类样本的偏差方向、典型线索与招募难度，底部列出渠道偏差警示和至少使用两个渠道的要求',
      caption:
        '三类样本不能互相替代：活跃用户容易约到，能说明为什么留下，单看会偏乐观；流失用户更难约，掌握为什么离开，单看会偏悲观；未使用用户最难约，能解释为什么没有开始。八人配比为三名活跃、三名流失、两名未使用，是讨论起点，并非固定标准；每条渠道至少覆盖完成过目标行为与失败或未采用两类人，工单渠道还要警惕求助场景的筛选。',
      quotaLabel: '八人配额（示例）：3 + 3 + 2',
      quota: [
        { name: '活跃 ×3', tone: 'mint', x: 24, w: 120 },
        { name: '流失 ×3', tone: 'amber', x: 152, w: 120 },
        { name: '未使用 ×2', tone: 'muted', x: 280, w: 112 },
      ],
      quotaNote: ['配比是讨论起点，并非固定标准', '实际名额按目标人群规模与决策需要调整'],
      rowLabels: ['能回答的问题', '单类样本的偏差', '典型线索与指向', '招募难度'],
      cols: [
        {
          title: '活跃用户',
          count: '3 名',
          tone: 'mint',
          answer: '为什么留下',
          bias: ['偏乐观：留下的人已适应', '入口、绕过了缺陷'],
          clue: ['“收藏后很方便”', '→ 指向入口设计'],
          level: 1,
          meter: '1/5',
        },
        {
          title: '流失用户',
          count: '3 名',
          tone: 'amber',
          answer: '为什么离开',
          bias: ['偏悲观：不满意的人', '更愿意表达负面经历'],
          clue: ['“第一次导入就失败”', '→ 指向导入流程'],
          level: 3,
          meter: '3/5',
        },
        {
          title: '未使用用户',
          count: '2 名',
          tone: 'muted',
          answer: '为什么没有开始',
          bias: ['难触达：沉默用户不在', '任何常规渠道里'],
          clue: ['“不知道能做什么”', '→ 指向价值传达'],
          level: 5,
          meter: '5/5',
        },
      ],
      warnTitle: '渠道偏差警示',
      warnLines: [
        '工单系统招 8 人，其中 7 人问题未解决 → 不能推断“问题非常普遍”',
        '工单用户经过“遇到问题 + 愿意提交”双重筛选',
        '规则：每条渠道至少覆盖【完成过目标行为】与【失败 / 未采用】两类',
      ],
      channelTitle: '至少使用两个渠道',
      channelLines: [
        '现有用户群 → 偏向重度使用者',
        '客服工单 → 偏向已遇问题者',
        '社群 → 偏向表达意愿强者',
        '内部同事 → 容易说“正确的话”',
      ],
    },
    {
      kicker: 'Three sample types',
      title: 'An eight-seat quota: active, churned and non-users answer different questions',
      label:
        'An eight-person sample quota—three active users, three churned users and two non-users—with the question each type answers, the bias of using it alone, a typical clue and recruiting difficulty; the bottom row gives the channel-bias warning and the rule to use at least two channels',
      caption:
        'The three types cannot substitute for one another: active users are easy to book and explain why they stayed, yet alone they skew optimistic; churned users are harder to book and hold the reason they left, yet alone they skew pessimistic; non-users are the hardest to book and explain why they never started. The eight-person mix of three active, three churned and two non-users is a starting point, not a fixed standard; every channel should cover both people who completed the target behavior and people who failed or did not adopt, and ticket-based recruiting needs extra care because the help-seeking scenario filters the sample.',
      quotaLabel: 'Eight-seat quota (example): 3 + 3 + 2',
      quota: [
        { name: 'Active ×3', tone: 'mint', x: 24, w: 120 },
        { name: 'Churned ×3', tone: 'amber', x: 152, w: 120 },
        { name: 'Non-users ×2', tone: 'muted', x: 280, w: 112 },
      ],
      quotaNote: ['A starting point, not a fixed standard', 'Adjust seats to population size and the decision'],
      rowLabels: ['Question answered', 'Bias if used alone', 'Typical clue → problem', 'Difficulty'],
      cols: [
        {
          title: 'Active users',
          count: '3 seats',
          tone: 'mint',
          answer: 'Why they stayed',
          bias: ['Optimistic: stayers adapted', 'to the entry, worked around defects'],
          clue: ['“Convenient once saved”', '→ entry design'],
          level: 1,
          meter: '1/5',
        },
        {
          title: 'Churned users',
          count: '3 seats',
          tone: 'amber',
          answer: 'Why they left',
          bias: ['Pessimistic: unhappy people', 'voice negatives more readily'],
          clue: ['“First import failed”', '→ import flow'],
          level: 3,
          meter: '3/5',
        },
        {
          title: 'Non-users',
          count: '2 seats',
          tone: 'muted',
          answer: 'Why they never started',
          bias: ['Hard to reach: silent users sit', 'in no regular channel'],
          clue: ['“Don’t know what it does”', '→ value message'],
          level: 5,
          meter: '5/5',
        },
      ],
      warnTitle: 'Channel-bias warning',
      warnLines: [
        '8 from tickets, 7 with unsolved issues → not “very common”',
        'Ticket users passed a double filter: hit a problem + willing to file',
        'Rule: every channel covers both completed the behavior and failed / non-adopters',
      ],
      channelTitle: 'Use at least two channels',
      channelLines: [
        'Existing users → heavy users',
        'Support tickets → those already stuck',
        'Community → willing expressers',
        'Colleagues → “right answers”',
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={464}>
      <text x={24} y={32} fontSize={10.5} fill="var(--ni-ink)">
        {L.quotaLabel}
      </text>
      {L.quota.map((seg) => (
        <g key={seg.name}>
          <rect
            x={seg.x}
            y={44}
            width={seg.w}
            height={36}
            fill={TONE[seg.tone]}
            fillOpacity={seg.tone === 'mint' ? 0.16 : seg.tone === 'amber' ? 0.2 : 0.16}
            stroke={TONE[seg.tone]}
            strokeOpacity={seg.tone === 'muted' ? 0.65 : 0.5}
          />
          <text x={seg.x + seg.w / 2} y={66} textAnchor="middle" fontSize={11} fontWeight={500} fill="var(--ni-ink)">
            {seg.name}
          </text>
        </g>
      ))}
      <text x={412} y={58} fontSize={10.3} fill="var(--ni-ink)">
        {L.quotaNote[0]}
      </text>
      <text x={412} y={75} fontSize={10.3} fill="var(--ni-muted)">
        {L.quotaNote[1]}
      </text>

      {L.cols.map((col, index) => {
        const x = 24 + index * 292
        return (
          <g key={col.title}>
            <rect x={x} y={98} width={268} height={236} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={x} y={98} width={268} height={3} fill={TONE[col.tone]} />
            <text x={x + 16} y={125} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {col.title}
            </text>
            <text x={x + 252} y={124} textAnchor="end" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
              {col.count}
            </text>
            <line x1={x + 16} y1={138} x2={x + 252} y2={138} stroke="var(--ni-line-2)" />

            <text x={x + 16} y={158} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {L.rowLabels[0]}
            </text>
            <text x={x + 16} y={176} fontSize={10.8} fill="var(--ni-ink)">
              {col.answer}
            </text>

            <text x={x + 16} y={198} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
              {L.rowLabels[1]}
            </text>
            <text x={x + 16} y={216} fontSize={10.3} fill="var(--ni-ink)">
              {col.bias[0]}
            </text>
            <text x={x + 16} y={231} fontSize={10.3} fill="var(--ni-muted)">
              {col.bias[1]}
            </text>

            <text x={x + 16} y={253} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {L.rowLabels[2]}
            </text>
            <text x={x + 16} y={271} fontSize={10.5} fill="var(--ni-ink)">
              {col.clue[0]}
            </text>
            <text
              x={x + 16}
              y={286}
              fontSize={10.2}
              fill={TONE[col.tone] === 'var(--ni-muted)' ? 'var(--ni-muted)' : TONE[col.tone]}
            >
              {col.clue[1]}
            </text>

            <line x1={x + 16} y1={298} x2={x + 252} y2={298} stroke="var(--ni-line-2)" />
            <text x={x + 16} y={319} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {L.rowLabels[3]}
            </text>
            {[0, 1, 2, 3, 4].map((cell) => (
              <rect
                key={cell}
                x={x + 86 + cell * 20}
                y={310}
                width={16}
                height={8}
                fill={cell < col.level ? TONE[col.tone] : 'var(--ni-bg)'}
                stroke={cell < col.level ? TONE[col.tone] : 'var(--ni-line-2)'}
              />
            ))}
            <text x={x + 252} y={319} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {col.meter}
            </text>
          </g>
        )
      })}

      <rect x={24} y={350} width={566} height={98} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={371} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.warnTitle}
      </text>
      {L.warnLines.map((line, index) => (
        <text
          key={line}
          x={40}
          y={388 + index * 16}
          fontSize={10.2}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={608} y={350} width={268} height={98} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={624} y={371} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.channelTitle}
      </text>
      {L.channelLines.map((line, index) => (
        <text
          key={line}
          x={624}
          y={388 + index * 15}
          fontSize={10.2}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function UserInterviewThemeHypothesisFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '从主题到假设',
      title: '一条能回查的链路：原话、编码、主题、假设、验证',
      label:
        '从访谈原话到可验证假设的五段追溯链：原话、编码、主题、假设、验证，配上文中的报销与导出例子；右侧列出假设四要素，底部给出转不出假设时的降级规则',
      caption:
        '原话保留事件与限定词，编码把叙述切成可比较的单元，主题组织成包含行为、原因与后果的判断，假设再补上改变什么、影响哪个指标、预期变化多大与怎样验证。每一层都会损失原始细节，也会增加一层明确的主张；每条主题至少应转出一条假设，转不出假设的主题，可能只是抱怨或观察。',
      ops: ['切分', '归纳', '改写', '检验'],
      headers: [
        '01 原话 · 事件与限定词',
        '02 编码 · 六类一级标签（任务 / 工具 / 卡点 / 替代 / 依据 / 代价）',
        '03 主题 · 行为 + 原因 + 后果',
        '04 假设 · 四件事缺一不可',
        '05 验证',
      ],
      quoteChips: ['“每次报销要先问财务抬头”', '“用截图发给同事核对”'],
      codeChips: ['卡点 + 依据', '替代 + 工具', '代价：多花半小时'],
      themeLines: [
        '“导出字段与财务口径不一致，用户用截图和群聊替代核对”',
        '词频 导出 12 · 核对 9 · 截图 7：只说明关注点集中',
      ],
      hypoLines: [
        '“如果导出直接带财务口径，截图与群聊核对次数会减少一半”',
        '另一例：提供一键核对 → 完成时间 12 分钟 → 5 分钟，错误率不升',
      ],
      valChips: ['5–8 人原型测试', '上线后导出使用率', '相关工单量'],
      fourTitle: '假设四要素（导出例）',
      four: [
        { k: '改变什么', v: ['导出直接带财务口径'] },
        { k: '影响指标', v: ['截图与群聊核对次数'] },
        { k: '预期变化', v: ['减少一半'] },
        { k: '怎样验证', v: ['5–8 人原型测试', '或上线后观察导出使用率', '与相关工单量'] },
      ],
      sloganTitle: '口号 ≠ 指标',
      sloganLines: ['“提升体验”属于目标口号', '指标要写成“完成时间”', '与“错误率”'],
      sideNote1: '每条主题至少转出 1 条假设',
      sideNote2: '转不出假设的主题只是抱怨或观察',
      dropTitle: '降级规则',
      dropLines: ['主题指向不了任何设计动作、验证动作或决策分支 → 降级为观察记录；每条主题至少转出一条假设。'],
    },
    {
      kicker: 'Theme to hypothesis',
      title: 'One traceable chain: quote, code, theme, hypothesis, validation',
      label:
        'A five-step traceable chain from interview quotes to a testable hypothesis—exact words, codes, themes, hypotheses and validation—with the reimbursement and export examples from the article; the right card lists the four items of a hypothesis and the bottom states the demotion rule',
      caption:
        'Exact words preserve events and qualifiers, codes cut narrative into comparable units, themes organize codes into a judgment with behavior, cause and consequence, and a hypothesis adds what changes, which metric moves, how large the expected change is and how it will be validated. Each layer loses original detail and adds an explicit claim; every theme should turn into at least one hypothesis, and a theme that cannot may only be a complaint or an observation.',
      ops: ['cut', 'synthesize', 'rewrite', 'test'],
      headers: [
        '01 Exact words · events and qualifiers',
        '02 Codes · six primary tags (task / tool / blocker / workaround / basis / cost)',
        '03 Theme · behavior + cause + consequence',
        '04 Hypothesis · four items required',
        '05 Validation',
      ],
      quoteChips: ['“Ask finance for the invoice title first”', '“Screenshot it to a colleague to check”'],
      codeChips: ['Blocker + basis', 'Workaround + tool', 'Cost: extra 30 min'],
      themeLines: [
        '“Export fields do not match finance definitions;',
        'users check by screenshot and chat”',
        'Word counts: export 12 · check 9 · screenshot 7',
      ],
      hypoLines: [
        '“If exports carry finance definitions, screenshot and chat checks halve”',
        'Another: one-click check → completion 12 min → 5 min, errors not up',
      ],
      valChips: ['5–8 person prototype', 'post-launch export usage', 'related ticket volume'],
      fourTitle: 'Four items (export example)',
      four: [
        { k: 'What changes', v: ['Exports carry finance definitions'] },
        { k: 'Metric', v: ['Screenshot + chat checks'] },
        { k: 'Expected change', v: ['Cut in half'] },
        { k: 'How to validate', v: ['5–8 person prototype, or watch', 'export usage and tickets', 'after launch'] },
      ],
      sloganTitle: 'Slogan vs. metric',
      sloganLines: [
        '“Improve the experience” is a slogan;',
        'operable metrics are “completion time”',
        'and “error rate.”',
      ],
      sideNote1: 'Every theme turns into ≥ 1 hypothesis',
      sideNote2: 'No hypothesis → complaint or observation',
      dropTitle: 'Demotion rule',
      dropLines: [
        'Theme pointing to no design, validation or decision branch → demote to an observation note;',
        'every theme still turns into at least one hypothesis.',
      ],
    },
  )

  const quoteChipX = [40, 310]
  const quoteChipW = [262, 256]
  const codeChipX = [40, 208, 376]
  const codeChipW = [160, 160, 184]
  const valChipX = [40, 218, 416]
  const valChipW = [170, 190, 152]
  const rowY = [18, 108, 198, 308, 410]
  const rowH = [74, 74, 94, 86, 72]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={578}>
      <ArrowDefs id="interview-hypothesis" />

      <rect x={24} y={rowY[0]} width={560} height={rowH[0]} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={40} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[0]}
      </text>
      {L.quoteChips.map((chip, index) => (
        <g key={chip}>
          <rect
            x={quoteChipX[index]}
            y={48}
            width={quoteChipW[index]}
            height={34}
            fill="var(--ni-panel-2)"
            stroke="var(--ni-line-2)"
          />
          <text x={quoteChipX[index] + 14} y={69} fontSize={10.3} fill="var(--ni-ink)">
            {chip}
          </text>
        </g>
      ))}

      <SvgArrow id="interview-hypothesis" d="M 304 94 L 304 106" tone="muted" />
      <text x={318} y={104} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ops[0]}
      </text>

      <rect x={24} y={rowY[1]} width={560} height={rowH[1]} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={130} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[1]}
      </text>
      {L.codeChips.map((chip, index) => (
        <g key={chip}>
          <rect
            x={codeChipX[index]}
            y={138}
            width={codeChipW[index]}
            height={34}
            fill="var(--ni-panel-2)"
            stroke="var(--ni-line-2)"
          />
          <text
            x={codeChipX[index] + codeChipW[index] / 2}
            y={159}
            textAnchor="middle"
            fontSize={10.3}
            fill="var(--ni-ink)"
          >
            {chip}
          </text>
        </g>
      ))}

      <SvgArrow id="interview-hypothesis" d="M 304 184 L 304 196" tone="muted" />
      <text x={318} y={194} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ops[1]}
      </text>

      <rect x={24} y={rowY[2]} width={560} height={rowH[2]} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={220} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[2]}
      </text>
      {L.themeLines.map((line, index) => (
        <text
          key={line}
          x={40}
          y={242 + index * 18}
          fontSize={10.7}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <SvgArrow id="interview-hypothesis" d="M 304 294 L 304 306" tone="muted" />
      <text x={318} y={304} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ops[2]}
      </text>

      <rect x={24} y={rowY[3]} width={560} height={rowH[3]} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={330} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.headers[3]}
      </text>
      {L.hypoLines.map((line, index) => (
        <text
          key={line}
          x={40}
          y={352 + index * 19}
          fontSize={10.7}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <SvgArrow id="interview-hypothesis" d="M 304 396 L 304 408" tone="muted" />
      <text x={318} y={406} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ops[3]}
      </text>

      <rect x={24} y={rowY[4]} width={560} height={rowH[4]} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={430} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[4]}
      </text>
      {L.valChips.map((chip, index) => (
        <g key={chip}>
          <rect
            x={valChipX[index]}
            y={436}
            width={valChipW[index]}
            height={34}
            fill="var(--ni-panel-2)"
            stroke="var(--ni-line-2)"
          />
          <text
            x={valChipX[index] + valChipW[index] / 2}
            y={457}
            textAnchor="middle"
            fontSize={10}
            fill="var(--ni-ink)"
          >
            {chip}
          </text>
        </g>
      ))}

      <rect x={600} y={18} width={276} height={464} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={616} y={42} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.fourTitle}
      </text>

      <text x={616} y={74} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.four[0].k}
      </text>
      <text x={616} y={96} fontSize={10.2} fill="var(--ni-ink)">
        {L.four[0].v[0]}
      </text>
      <line x1={616} y1={112} x2={860} y2={112} stroke="var(--ni-line-2)" />

      <text x={616} y={134} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.four[1].k}
      </text>
      <text x={616} y={156} fontSize={10.2} fill="var(--ni-ink)">
        {L.four[1].v[0]}
      </text>
      <line x1={616} y1={172} x2={860} y2={172} stroke="var(--ni-line-2)" />

      <text x={616} y={194} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.four[2].k}
      </text>
      <text x={616} y={216} fontSize={10.2} fill="var(--ni-ink)">
        {L.four[2].v[0]}
      </text>
      <line x1={616} y1={232} x2={860} y2={232} stroke="var(--ni-line-2)" />

      <text x={616} y={254} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.four[3].k}
      </text>
      {L.four[3].v.map((line, index) => (
        <text
          key={line}
          x={616}
          y={276 + index * 16}
          fontSize={10.2}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={616} y={332} width={244} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={630} y={351} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.sloganTitle}
      </text>
      {L.sloganLines.map((line, index) => (
        <text
          key={line}
          x={630}
          y={369 + index * 16}
          fontSize={9.8}
          fill={index === 0 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}

      <text x={616} y={446} fontSize={10.2} fill="var(--ni-ink)">
        {L.sideNote1}
      </text>
      <text x={616} y={464} fontSize={10.2} fill="var(--ni-muted)">
        {L.sideNote2}
      </text>

      <rect x={24} y={494} width={852} height={68} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={24} y={494} width={3} height={68} fill="var(--ni-amber)" />
      <text x={40} y={515} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.dropTitle}
      </text>
      {L.dropLines.map((line, index) => (
        <text
          key={line}
          x={40}
          y={533 + index * 15}
          fontSize={10.2}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function UserInterviewEvidenceStepsFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '证据层级',
      title: '四层证据：越靠近真实行为，越难被修饰',
      label:
        '访谈证据的四层台阶：说法、动作、材料、数据，台阶逐级升高代表获取成本与可核验程度上升；每级配文中的例子与盲区，底部给出低后果问题与高后果决策的证据底线和措辞规则',
      caption:
        '说法最容易获得，也最容易受回忆与表达影响；动作发生在访谈现场，可能因被观察而改变；材料是行为的副产品，可能经过选择性保存；数据是系统记录，口径可能与任务定义不一致。低后果问题可以用多条说法加少量材料支持，高后果决策至少需要材料层，并尽量以数据交叉校验；用访谈解释数据，用数据校验访谈。',
      axisNote: '向上：获取成本与可核验程度逐级上升',
      steps: [
        {
          name: '说法',
          tag: '回忆与概括',
          exPre: '受访者回忆：',
          exMain: '“我每周花三小时核对”',
          blind: '盲区：依赖记忆与表达',
          tone: 'muted',
        },
        {
          name: '动作',
          tag: '访谈现场',
          exPre: '访谈中演示一遍：',
          exMain: '实际用了 25 分钟',
          blind: '盲区：可能因被观察而改变',
          tone: 'mint',
        },
        {
          name: '材料',
          tag: '行为副产品',
          exPre: '受访者提供：',
          exMain: '截图、表格、工单、聊天记录',
          blind: '盲区：可能经过选择性保存',
          tone: 'ink',
        },
        {
          name: '数据',
          tag: '系统记录',
          exPre: '系统日志：',
          exMain: '每周四次导出',
          blind: '盲区：口径可能与任务定义不一致',
          tone: 'amber',
        },
      ],
      lowTitle: '低后果问题',
      lowLine: '多条说法 + 少量材料即可支持',
      highTitle: '高后果决策',
      highLine: '至少到材料层，关键结论用数据交叉校验',
      footLines: [
        '措辞规则：只有说法时写“受访者报告”，不能写“用户一定如此”。',
        '用访谈解释数据，用数据校验访谈；任何单一层级都不足以构成完整真相。',
      ],
    },
    {
      kicker: 'Evidence levels',
      title: 'Four levels: closer to real behavior is harder to embellish',
      label:
        'Four ascending steps of interview evidence—statements, actions, artifacts and data—where step height stands for acquisition cost and verifiability; each step carries the article’s example and its blind spot, and the bottom states the evidence bar for low-consequence questions and high-consequence decisions plus the wording rule',
      caption:
        'Statements are the easiest to obtain and the most susceptible to memory and expression; actions happen in the interview room and may change because they are observed; artifacts are byproducts of behavior and may be selectively kept; data are system records whose definitions may not fit the task. Low-consequence questions can rest on several statements plus a little artifact evidence, while high-consequence decisions need at least the artifact layer and should be cross-checked with data; use interviews to explain data and data to check interviews.',
      axisNote: 'Upward: acquisition cost and verifiability rise',
      steps: [
        {
          name: 'Statements',
          tag: 'memory & summary',
          exPre: 'Participant recalls:',
          exMain: '“3 hours a week reconciling”',
          blind: 'Blind spot: memory, wording',
          tone: 'muted',
        },
        {
          name: 'Actions',
          tag: 'in the room',
          exPre: 'Live demo showed:',
          exMain: 'it actually took 25 min',
          blind: 'Blind spot: being observed',
          tone: 'mint',
        },
        {
          name: 'Artifacts',
          tag: 'byproduct',
          exPre: 'Participant provided:',
          exMain: 'sheets, tickets, chat logs',
          blind: 'Blind spot: selective saving',
          tone: 'ink',
        },
        {
          name: 'Data',
          tag: 'system record',
          exPre: 'System logs show:',
          exMain: 'four exports per week',
          blind: 'Blind spot: metric definition',
          tone: 'amber',
        },
      ],
      lowTitle: 'Low-consequence questions',
      lowLine: 'Several statements + a little artifact evidence',
      highTitle: 'High-consequence decisions',
      highLine: 'At least artifacts; cross-check key claims',
      footLines: [
        'Wording: with statements alone write “participants report,” never “users definitely do this.”',
        'Use interviews to explain data, and data to check interviews.',
      ],
    },
  )

  const tops = [300, 232, 164, 96]
  const cols = [56, 260, 464, 668]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={534}>
      <ArrowDefs id="interview-evidence" />
      <text x={56} y={34} fontSize={10.2} fill="var(--ni-muted)">
        {L.axisNote}
      </text>
      <SvgArrow id="interview-evidence" d="M 34 398 L 34 88" tone="muted" opacity={0.6} />

      {L.steps.map((step, index) => {
        const x = cols[index]
        const top = tops[index]
        return (
          <g key={step.name}>
            <rect x={x} y={top} width={196} height={100} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={x} y={top} width={196} height={3} fill={TONE[step.tone]} />
            <text x={x + 14} y={top + 25} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
              {step.name}
            </text>
            <text
              x={x + 182}
              y={top + 23}
              textAnchor="end"
              fontSize={9.5}
              fill="var(--ni-muted)"
              className="art-fig-mono"
            >
              {step.tag}
            </text>
            <text x={x + 14} y={top + 48} fontSize={10.2} fill="var(--ni-muted)">
              {step.exPre}
            </text>
            <text x={x + 14} y={top + 65} fontSize={10.5} fill="var(--ni-ink)">
              {step.exMain}
            </text>
            <text x={x + 14} y={top + 86} fontSize={9.7} fill="var(--ni-muted)">
              {step.blind}
            </text>
          </g>
        )
      })}

      <rect x={56} y={416} width={396} height={64} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={70} y={438} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.lowTitle}
      </text>
      <text x={70} y={460} fontSize={10.3} fill="var(--ni-ink)">
        {L.lowLine}
      </text>

      <rect x={468} y={416} width={396} height={64} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={482} y={438} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.highTitle}
      </text>
      <text x={482} y={460} fontSize={10.3} fill="var(--ni-ink)">
        {L.highLine}
      </text>

      {L.footLines.map((line, index) => (
        <text
          key={line}
          x={56}
          y={496 + index * 16}
          fontSize={10.2}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
