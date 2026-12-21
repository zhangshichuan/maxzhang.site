import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-pm-career-interview-guide.
 *
 * 1. PmCareerMaterialCompressionFigure — the same project compressed across the three screening stages.
 * 2. PmCareerEvidenceChainFigure — the four-part evidence chain with the worked customer service case.
 * 3. PmCareerTopicPriorityFigure — familiarity × accessibility plot with the worked priority scores.
 */

export function PmCareerMaterialCompressionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '材料分层',
      title: '同一个项目在三个阶段被怎样压缩',
      label:
        '初筛、面试、终面三个阶段分别由简历、作品集与口述承载；图中列出每个阶段要回答的问题、同一个假设客服案例的压缩形态、常见错配，底部标出三者共用同一套事实',
      caption:
        '三列对应三个筛选阶段：初筛用简历判断岗位匹配，面试用作品集与口述核对过程与判断，终面用口述与反问确认合作与动机。同一个假设客服案例在简历里压成一行结论，在作品集里展开为四段，在口述里保留关键词与实例；把作品集贴进简历、把简历句子背成面试答案，都会让某一层失去作用。三份材料在数字口径、时间线、角色动词与边界上保持一致。',
      questionLabel: '要回答的问题',
      projectLabel: '同一个项目放到这一层',
      trapLabel: '这一层的常见错配',
      baseTitle: '同一套事实，贯穿三层',
      baseLine: '数字口径 · 时间线 · 角色动词 · 边界在简历、作品集与口述之间保持一致；压缩可以改变，事实不能换。',
      cols: [
        {
          no: '01',
          stage: '初筛',
          carrier: '读：简历',
          tone: 'muted' as const,
          question: '与岗位是否匹配',
          project: ['一行结论：重复问题自动化率 38%', '退款类仍保留人工'],
          trap: '技术细节堆满，看不到岗位关联',
        },
        {
          no: '02',
          stage: '面试',
          carrier: '读：作品集、口述',
          tone: 'mint' as const,
          question: '过程与判断是否真实',
          project: ['四段展开：问题 / 判断 / 动作 / 结果', '1–2 页，含口径、失败与边界'],
          trap: '只有结论，撑不住三层追问',
        },
        {
          no: '03',
          stage: '终面',
          carrier: '读：口述、反问',
          tone: 'amber' as const,
          question: '合作与动机是否稳定',
          project: ['关键词加实例：三层追问都能接住', '5–8 分钟，留出互动空间'],
          trap: '项目讲得细，动机与边界说不清',
        },
      ],
    },
    {
      kicker: 'Material layers',
      title: 'How one project is compressed across three stages',
      label:
        'Three screening stages carried by the resume, portfolio and spoken answers; the figure lists the question each stage answers, how the same hypothetical customer service case is compressed, the common mismatch, and the single set of facts shared at the bottom',
      caption:
        'The three columns map to three screening stages: initial screening uses the resume to judge fit, the interview uses the portfolio and spoken answers to check process and judgment, and the final round uses spoken answers and the candidate’s questions to confirm collaboration and motivation. The same hypothetical customer service case compresses into a one-line conclusion in the resume, unfolds into four parts in the portfolio, and keeps keywords plus examples when spoken; pasting the portfolio into the resume or memorizing resume lines as interview answers breaks a layer. Numbers, dates, role verbs and boundaries stay consistent across all three.',
      questionLabel: 'QUESTION AT THIS STAGE',
      projectLabel: 'THE SAME PROJECT HERE',
      trapLabel: 'COMMON MISMATCH',
      baseTitle: 'One set of facts across all three stages',
      baseLine:
        'Definitions, dates, role verbs and boundaries stay the same across resume, portfolio and spoken answers; compression can change, facts cannot.',
      cols: [
        {
          no: '01',
          stage: 'Initial screening',
          carrier: 'read: resume',
          tone: 'muted' as const,
          question: 'Does the candidate fit the role?',
          project: ['One-line claim: automation rate 38%', 'Refunds stay with a human'],
          trap: 'Packed with technical detail, no role link',
        },
        {
          no: '02',
          stage: 'Interview',
          carrier: 'read: portfolio + spoken',
          tone: 'mint' as const,
          question: 'Are process and judgment real?',
          project: ['Four parts: problem, judgment,', 'action, result; 1–2 pages'],
          trap: 'Conclusions only; three follow-ups break it',
        },
        {
          no: '03',
          stage: 'Final round',
          carrier: 'read: spoken + Q&A',
          tone: 'amber' as const,
          question: 'Collaboration and motivation stable?',
          project: ['Keywords + examples for three levels', '5–8 minutes, room to discuss'],
          trap: 'Detail clear; motive and limits vague',
        },
      ],
    },
  )

  const xs = [20, 315, 610]
  const colW = 270

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={344}>
      <ArrowDefs id="pm-material" />

      {L.cols.map((col, index) => {
        const x = xs[index]
        const tone = FIGURE_COLOR[col.tone]
        return (
          <g key={col.no}>
            <rect x={x} y={20} width={colW} height={36} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={20} width={3} height={36} fill={tone} />
            <text x={x + 16} y={42} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
              {col.no}
            </text>
            <text x={x + 38} y={42} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
              {col.stage}
            </text>
            <text x={x + colW - 14} y={42} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)">
              {col.carrier}
            </text>

            <rect x={x} y={64} width={colW} height={184} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 16} y={88} fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
              {L.questionLabel}
            </text>
            <text x={x + 16} y={109} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {col.question}
            </text>
            <line x1={x + 16} y1={124} x2={x + colW - 16} y2={124} stroke="var(--ni-line-2)" />

            <text x={x + 16} y={143} fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
              {L.projectLabel}
            </text>
            {col.project.map((line, lineIndex) => (
              <text key={line} x={x + 16} y={161 + lineIndex * 18} fontSize={9.7} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            <line x1={x + 16} y1={192} x2={x + colW - 16} y2={192} stroke="var(--ni-line-2)" />

            <text x={x + 16} y={212} fontSize={9.3} fill="var(--ni-amber)" className="art-fig-mono">
              {L.trapLabel}
            </text>
            <text x={x + 16} y={230} fontSize={9.6} fill="var(--ni-ink)">
              {col.trap}
            </text>

            <line x1={x + colW / 2} y1={248} x2={x + colW / 2} y2={262} stroke="var(--ni-line-2)" />
          </g>
        )
      })}

      <SvgArrow id="pm-material" d="M 294 38 L 311 38" tone="muted" width={1.1} />
      <SvgArrow id="pm-material" d="M 589 38 L 606 38" tone="muted" width={1.1} />

      <rect x={20} y={262} width={860} height={58} fill="var(--ni-mint-dim)" stroke="var(--ni-mint)" />
      <text x={36} y={285} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.baseTitle}
      </text>
      <text x={36} y={304} fontSize={9.8} fill="var(--ni-ink)">
        {L.baseLine}
      </text>
    </FigureFrame>
  )
}

export function PmCareerEvidenceChainFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '证据链',
      title: '四段证据链：每段写什么，缺了断在哪',
      label:
        '证据链的问题、判断、动作、结果四段，各自列出要写清的内容、假设客服案例中的数字与缺失后的追问，底部标出结果回到成功标准的 38% 与 40% 缺口',
      caption:
        '四段是因果顺序，不是时间流水账。问题段给出 60 万条/月咨询、重复占 60% 与 3 个月做到 40% 的目标；判断段比较规则、检索与微调，选检索并承担 +300 毫秒首响延迟；动作段接入知识库、灰度两个意图、建 300 条评测样本；结果段落在 38%，距 40% 差 2 个百分点，即 0.72 万条/月未自动化。结果要回到最初的成功标准核对，缺哪一段，追问就断在哪一段。',
      writeLabel: '要写清',
      caseLabel: '假设客服案例',
      missLabel: '缺失后的追问',
      loopTitle: '结果回到问题：38% 距 40% 差 2 个百分点 = 0.72 万条/月未自动化',
      loopLine: '未达标项与遗留场景写进结果段，再对照最初的成功标准，链条才闭合。',
      cols: [
        {
          no: '01',
          name: '问题',
          tone: 'muted' as const,
          write: ['用户、场景、', '成功标准、约束'],
          caseLines: [
            '60 万条/月咨询，重复占 60%',
            '= 36 万条/月；人工 0.8 元/条',
            '目标：3 个月自动化率 40%',
            '约束：退款不自动、知识库周更',
          ],
          miss: ['听起来像任何公司都能做的事', '追问：成功标准是谁定的'],
        },
        {
          no: '02',
          name: '判断',
          tone: 'mint' as const,
          write: ['方案取舍、依据、', '放弃的代价'],
          caseLines: [
            '规则 / 检索 / 微调 三选一',
            '选检索：知识每周更新',
            '初期标注样本有限',
            '代价：首响延迟 +300 毫秒',
          ],
          miss: ['无法判断是不是你的决定', '追问：当时还考虑过什么'],
        },
        {
          no: '03',
          name: '动作',
          tone: 'ink' as const,
          write: ['分工、阻力、', '关键动作'],
          caseLines: ['接入知识库，调整分流', '先灰度订单查询与退货政策', '两个意图，建 300 条评测样本', ''],
          miss: ['像团队成果，个人贡献模糊', '追问：哪一步因你而不同'],
        },
        {
          no: '04',
          name: '结果',
          tone: 'amber' as const,
          write: ['指标、失败、', '遗留问题'],
          caseLines: [
            '自动化率 38%（目标 40%）',
            '13.68 万条/月 × 0.75 元',
            '= 净节省 10.26 万元/月',
            '退款与多轮改地址仍由人工',
          ],
          miss: ['只有“上线了”，没有变化', '追问：口径、来源与时间'],
        },
      ],
    },
    {
      kicker: 'Evidence chain',
      title: 'The four-part evidence chain: what each part states and where it breaks',
      label:
        'Problem, judgment, action and result, each with what to state, the numbers from the hypothetical customer service case, and the question that breaks when a part is missing; the bottom notes the 38% vs 40% gap looping back to the success criterion',
      caption:
        'The four parts are a causal order, not a chronological log. Problem gives 600,000 inquiries per month, 60% repetitive, and a 40% automation target in three months; judgment compares rules, retrieval and fine-tuning, picks retrieval and accepts +300 ms first-response latency; action connects the knowledge base, canaries two intents and builds a 300-sample evaluation set; result lands at 38%, 2 points short of 40%, or 7,200 inquiries per month not automated. The result loops back to the original success criterion; whichever part is missing is where follow-up questions break.',
      writeLabel: 'WHAT TO STATE',
      caseLabel: 'HYPOTHETICAL CASE',
      missLabel: 'IF MISSING',
      loopTitle: 'Back to the problem: 38% is 2 points short of 40% = 7,200/month not automated',
      loopLine:
        'Write the miss and leftover scenarios into the result part, then check them against the original success criterion.',
      cols: [
        {
          no: '01',
          name: 'Problem',
          tone: 'muted' as const,
          write: ['Users, scenario,', 'success criteria, limits'],
          caseLines: [
            '600k/mo; 60% are repetitive',
            '= 360k/mo; 0.8 CNY per manual',
            'Target: 40% in 3 months',
            'No auto refunds; KB weekly',
          ],
          miss: ['Sounds like any company’s story', 'Probe: who set the goal?'],
        },
        {
          no: '02',
          name: 'Judgment',
          tone: 'mint' as const,
          write: ['Options, basis,', 'what you gave up'],
          caseLines: [
            'Rules / retrieval / fine-tuning',
            'Retrieval: weekly KB updates,',
            'few labeled samples at first',
            'Cost: +300 ms first response',
          ],
          miss: ['Can’t tell it was your call', 'Probe: what else did you weigh?'],
        },
        {
          no: '03',
          name: 'Action',
          tone: 'ink' as const,
          write: ['Division of work,', 'resistance, key moves'],
          caseLines: [
            'Connect KB, reroute intake',
            'Canary two intents: order',
            'lookup and return policy',
            '300-sample evaluation set',
          ],
          miss: ['Team result, blurred ownership', 'Probe: which step was yours?'],
        },
        {
          no: '04',
          name: 'Result',
          tone: 'amber' as const,
          write: ['Metrics, failures,', 'leftover issues'],
          caseLines: [
            'Automation 38% (target 40%)',
            '136.8k/mo × 0.75 CNY = 102.6k',
            'CNY net savings per month',
            'Refunds & address turns: manual',
          ],
          miss: ['“It launched,” not what changed', 'Probe: definition, source, date'],
        },
      ],
    },
  )

  const xs = [20, 241, 462, 683]
  const colW = 197

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={384}>
      <ArrowDefs id="pm-chain" />

      {L.cols.map((col, index) => {
        const x = xs[index]
        const tone = FIGURE_COLOR[col.tone]
        return (
          <g key={col.no}>
            <rect x={x} y={20} width={colW} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={20} width={3} height={34} fill={tone} />
            <text x={x + 14} y={41} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
              {col.no}
            </text>
            <text x={x + 36} y={41} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {col.name}
            </text>

            <rect x={x} y={62} width={colW} height={220} fill="var(--ni-bg)" stroke="var(--ni-line)" />

            <text x={x + 14} y={82} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {L.writeLabel}
            </text>
            {col.write.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={99 + lineIndex * 16} fontSize={9.5} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            <line x1={x + 14} y1={126} x2={x + colW - 14} y2={126} stroke="var(--ni-line-2)" />

            <text x={x + 14} y={145} fontSize={9.2} fill="var(--ni-amber)" className="art-fig-mono">
              {L.caseLabel}
            </text>
            {col.caseLines.map((line, lineIndex) =>
              line ? (
                <text key={line} x={x + 14} y={162 + lineIndex * 15} fontSize={9.3} fill="var(--ni-ink)">
                  {line}
                </text>
              ) : null,
            )}
            <line x1={x + 14} y1={218} x2={x + colW - 14} y2={218} stroke="var(--ni-line-2)" />

            <text x={x + 14} y={237} fontSize={9.2} fill="var(--ni-red)" className="art-fig-mono">
              {L.missLabel}
            </text>
            {col.miss.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 14}
                y={254 + lineIndex * 16}
                fontSize={9.4}
                fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <SvgArrow id="pm-chain" d="M 219 37 L 238 37" tone="muted" width={1.1} />
      <SvgArrow id="pm-chain" d="M 440 37 L 459 37" tone="muted" width={1.1} />
      <SvgArrow id="pm-chain" d="M 661 37 L 680 37" tone="muted" width={1.1} />

      <path
        d="M 781.5 282 L 781.5 294 L 118.5 294 L 118.5 285"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.2}
        strokeLinecap="round"
        markerEnd="url(#pm-chain-mint)"
      />

      <rect x={20} y={304} width={860} height={58} fill="var(--ni-mint-dim)" stroke="var(--ni-mint)" />
      <text x={36} y={327} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.loopTitle}
      </text>
      <text x={36} y={345} fontSize={9.6} fill="var(--ni-ink)">
        {L.loopLine}
      </text>
    </FigureFrame>
  )
}

export function PmCareerTopicPriorityFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '选题排序',
      title: '熟悉度 × 可触达性，以及两个项目的优先级算例',
      label:
        '作品集选题按熟悉度与可触达性分成主案例、补证据、补判断、放弃四类；项目 A 落在补证据区，项目 B 落在补判断区，右侧按追问点数乘匹配度除以准备小时数算得 A 为 0.10、B 为 0.225',
      caption:
        '矩阵给方向：右上作为主案例，左上补证据或缩小主张，右下补判断或先做小范围验证，左下直接放弃。右侧把准备小时数放进分母：项目 A 很熟但数据难拿，5 × 0.8 ÷ 40 = 0.10；项目 B 参与一半但后台数据、用户反馈与上线记录齐全，6 × 0.9 ÷ 24 = 0.225，因此优先准备 B。追问点数与匹配度是主观估计，分数只用于排序。',
      xAxis: '可触达性 低 → 高',
      yAxis: '熟悉度 低 → 高',
      quads: [
        {
          title: '补证据',
          lines: ['熟悉但难拿证据', '→ 补证据或缩小主张'],
          x: 86,
          y: 150,
          anchor: 'start' as const,
          tone: 'amber' as const,
        },
        {
          title: '主案例',
          lines: ['熟悉且拿得到证据', '→ 作为主案例'],
          x: 498,
          y: 76,
          anchor: 'end' as const,
          tone: 'mint' as const,
        },
        {
          title: '放弃',
          lines: ['既不熟也拿不到', '→ 直接放弃'],
          x: 86,
          y: 300,
          anchor: 'start' as const,
          tone: 'red' as const,
        },
        {
          title: '补判断',
          lines: ['能拿到但不熟', '→ 补判断或小范围验证'],
          x: 498,
          y: 300,
          anchor: 'end' as const,
          tone: 'muted' as const,
        },
      ],
      pointA: { title: '项目 A', formula: '5 × 0.8 ÷ 40 = 0.10' },
      pointB: { title: '项目 B', formula: '6 × 0.9 ÷ 24 = 0.225' },
      panelTitle: '准备优先级 = 追问点数 × 匹配度 ÷ 小时数',
      panelNote: '假设参数，分数只用于排序',
      rowA: { name: '项目 A · 熟但数据难拿', formula: '5 × 0.8 ÷ 40 = 0.10', value: '0.10' },
      rowB: {
        name: '项目 B · 数据齐全但参与一半',
        formula: '6 × 0.9 ÷ 24 = 0.225',
        value: '0.225',
      },
      scale: ['0', '0.25'],
      foot: [
        'B 的 0.225 高于 A 的 0.10，先准备 B。',
        '准备小时数放在分母，避免把时间耗在',
        '无法核对的题目上。',
        '分数只用于排序，不应被当成精确预测。',
      ],
    },
    {
      kicker: 'Topic ranking',
      title: 'Familiarity × accessibility, with two worked priority scores',
      label:
        'Portfolio topics divided by familiarity and accessibility into main case, fill evidence, fill judgment and abandon; project A sits in fill-evidence and project B in fill-judgment, while the right panel computes 0.10 for A and 0.225 for B from follow-up points × fit ÷ preparation hours',
      caption:
        'The grid sets direction: top right is the main case, top left fills evidence or narrows the claim, bottom right fills judgment or runs a small validation, bottom left is abandoned. The right panel puts preparation hours in the denominator: project A is familiar but data is hard to get, 5 × 0.8 ÷ 40 = 0.10; project B was joined halfway but backend data, user feedback and launch records are complete, 6 × 0.9 ÷ 24 = 0.225, so B comes first. Follow-up points and fit are subjective estimates; the score only orders topics.',
      xAxis: 'Accessibility low → high',
      yAxis: 'Familiarity low → high',
      quads: [
        {
          title: 'Fill evidence',
          lines: ['Familiar, evidence hard to get', 'Fill evidence or narrow claims'],
          x: 86,
          y: 150,
          anchor: 'start' as const,
          tone: 'amber' as const,
        },
        {
          title: 'Main case',
          lines: ['Familiar and obtainable', 'Use as the main case'],
          x: 498,
          y: 76,
          anchor: 'end' as const,
          tone: 'mint' as const,
        },
        {
          title: 'Abandon',
          lines: ['Neither familiar nor obtainable', 'Abandon outright'],
          x: 86,
          y: 300,
          anchor: 'start' as const,
          tone: 'red' as const,
        },
        {
          title: 'Fill judgment',
          lines: ['Obtainable but unfamiliar', 'Fill judgment or validate small'],
          x: 498,
          y: 300,
          anchor: 'end' as const,
          tone: 'muted' as const,
        },
      ],
      pointA: { title: 'Project A', formula: '5 × 0.8 ÷ 40 = 0.10' },
      pointB: { title: 'Project B', formula: '6 × 0.9 ÷ 24 = 0.225' },
      panelTitle: 'Priority = follow-up points × fit ÷ prep hours',
      panelNote: 'Assumed parameters; the score only ranks',
      rowA: { name: 'Project A · familiar, data hard to get', formula: '5 × 0.8 ÷ 40 = 0.10', value: '0.10' },
      rowB: {
        name: 'Project B · complete data, half involved',
        formula: '6 × 0.9 ÷ 24 = 0.225',
        value: '0.225',
      },
      scale: ['0', '0.25'],
      foot: [
        'B scores 0.225 against A’s 0.10, so B comes first.',
        'Preparation hours sit in the denominator, keeping time',
        'off topics you cannot verify.',
        'The score ranks topics; it is not a precise forecast.',
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={400}>
      <rect x={292} y={56} width={220} height={144} fill="var(--ni-mint)" fillOpacity={0.16} />
      <rect x={72} y={56} width={220} height={144} fill="var(--ni-amber)" fillOpacity={0.12} />
      <rect x={72} y={200} width={220} height={144} fill="var(--ni-red)" fillOpacity={0.12} />
      <rect x={292} y={200} width={220} height={144} fill="var(--ni-panel-2)" />

      <line x1={292} y1={56} x2={292} y2={344} stroke="var(--ni-line-2)" strokeDasharray="4 5" />
      <line x1={72} y1={200} x2={512} y2={200} stroke="var(--ni-line-2)" strokeDasharray="4 5" />
      <rect x={72} y={56} width={440} height={288} fill="none" stroke="var(--ni-line)" />

      <text x={72} y={40} fontSize={9.8} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <text x={512} y={368} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      {L.quads.map((quad) => (
        <g key={quad.title}>
          <text
            x={quad.x}
            y={quad.y}
            textAnchor={quad.anchor}
            fontSize={11.2}
            fontWeight={500}
            fill={FIGURE_COLOR[quad.tone]}
          >
            {quad.title}
          </text>
          {quad.lines.map((line, lineIndex) => (
            <text
              key={line}
              x={quad.x}
              y={quad.y + 16 + lineIndex * 15}
              textAnchor={quad.anchor}
              fontSize={9.3}
              fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
            >
              {line}
            </text>
          ))}
        </g>
      ))}

      <circle cx={204} cy={108} r={4.5} fill="var(--ni-amber)" />
      <text x={194} y={88} textAnchor="end" fontSize={10} fontWeight={500} fill="var(--ni-ink)">
        {L.pointA.title}
      </text>
      <text x={194} y={102} textAnchor="end" fontSize={9.2} fill="var(--ni-amber)" className="art-fig-mono">
        {L.pointA.formula}
      </text>

      <circle cx={424} cy={258} r={4.5} fill="var(--ni-mint)" />
      <text x={498} y={222} textAnchor="end" fontSize={10} fontWeight={500} fill="var(--ni-ink)">
        {L.pointB.title}
      </text>
      <text x={498} y={236} textAnchor="end" fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.pointB.formula}
      </text>

      <rect x={548} y={42} width={332} height={310} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={562} y={64} fontSize={9.9} fontWeight={500} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>
      <text x={562} y={81} fontSize={9.2} fill="var(--ni-muted)">
        {L.panelNote}
      </text>

      <text x={562} y={110} fontSize={9.8} fill="var(--ni-ink)">
        {L.rowA.name}
      </text>
      <text x={562} y={127} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rowA.formula}
      </text>
      <rect x={562} y={136} width={296} height={16} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect
        x={562}
        y={136}
        width={118.4}
        height={16}
        fill="var(--ni-amber)"
        fillOpacity={0.2}
        stroke="var(--ni-amber)"
      />

      <text x={562} y={186} fontSize={9.8} fill="var(--ni-ink)">
        {L.rowB.name}
      </text>
      <text x={562} y={203} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rowB.formula}
      </text>
      <rect x={562} y={212} width={296} height={16} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={562} y={212} width={266.4} height={16} fill="var(--ni-mint)" fillOpacity={0.2} stroke="var(--ni-mint)" />

      <text x={562} y={246} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.scale[0]}
      </text>
      <text x={858} y={246} textAnchor="end" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.scale[1]}
      </text>

      <line x1={562} y1={258} x2={866} y2={258} stroke="var(--ni-line-2)" />
      {L.foot.map((line, index) => (
        <text
          key={line}
          x={562}
          y={280 + index * 17}
          fontSize={9.5}
          fill={index === 3 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
