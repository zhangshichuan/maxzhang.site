import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-office-and-coding-tools.
 *
 * 1. OfficeCodingVerifiabilityLevelsFigure — format, rules and intent strata with means, typical misses, the automation cutoff and what each coverage choice yields (FIG. 1.1).
 * 2. OfficeCodingCollaborationModesFigure — verifiability × error consequence plane with the collaboration modes, the continuous accompaniment strip, and the three Copilot conditions (FIG. 2.1).
 * 3. OfficeCodingVerificationLayersFigure — five verification layers on one feedback-time scale with coverage, blind spots and the agent loop takeaway (FIG. 5.1).
 */

export function OfficeCodingVerifiabilityLevelsFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '可验证性三层',
      title: '可验证性的三个层次：自动化通常能走到哪一层',
      label:
        '可验证性从下到上分为格式、规则、意图三层：格式层验证结构、字段、语法，可以自动化，手段是 Schema、解析器、类型，典型漏检是格式对但内容空；规则层验证口径、权限、边界，大部分可以自动化，手段是规则引擎、测试、校验，盲区是规则没写到的情况；意图层验证是否解决用户的问题，通常要人，手段是人工评审与用户反馈，典型漏检是正确但没用。规则层与意图层之间标出自动化通常停止的位置，底部说明自动化上限等于产品能覆盖的最高层，以及只做格式、只靠意图、三层配合三种结果',
      caption:
        '格式层单位成本接近零，拦不住格式齐全但内容空洞；规则层把口径、权限、边界写成可执行规则，覆盖多数已知约束，盲区是规则尚未描述的新情况；意图层依赖上下文与责任判断，通常需要人，成本高且难以批量回归。产品的自动化上限等于它能覆盖的最高层：只做格式检查会得到格式正确但无用的产出，只靠意图判断又难以稳定复现，三层配合才具备放量条件。',
      levels: [
        {
          name: '格式',
          auto: '可以自动化',
          line1: '验证：结构、字段、语法',
          line2: '手段：Schema、解析器、类型',
          line3: '例：文档结构、表格列名、代码语法、链接有效性',
          leak: '格式对但内容空',
          tone: 'mint' as const,
        },
        {
          name: '规则',
          auto: '大部分可以自动化',
          line1: '验证：口径、权限、边界',
          line2: '手段：规则引擎、测试、校验',
          line3: '例：金额口径、权限边界、测试断言、禁用词',
          leak: '规则没写到的情况',
          tone: 'mint' as const,
        },
        {
          name: '意图',
          auto: '通常要人判断',
          line1: '验证：是否解决用户的问题',
          line2: '手段：人工评审、用户反馈',
          line3: '例：纪要抓住实际决策了吗？邮件该发吗？',
          leak: '正确但没用',
          tone: 'amber' as const,
        },
      ],
      missTag: '典型漏检',
      cutoff: '自动化通常到这一层为止',
      ceilingTitle: '自动化上限',
      ceilingSub: '= 能覆盖的最高层',
      results: [
        { title: '只做格式', detail: '格式正确但无用' },
        { title: '只靠意图', detail: '成本高、难复现' },
        { title: '三层配合', detail: '具备放量条件' },
      ],
    },
    {
      kicker: 'Three levels',
      title: 'Three levels of verifiability: how far automation usually reaches',
      label:
        'Verifiability from bottom to top in three levels: format checks structure, fields and syntax; it can be automated with schemas, parsers and types, and typically misses output that is well formed but hollow. Rules check definitions, permissions and boundaries; mostly automatable with rule engines, tests and validation, blind to cases the rules do not cover. Intent checks whether the user’s problem is solved; it usually needs a person, via human review and user feedback, and typically misses output that is correct but useless. A cutoff between rules and intent marks where automation usually stops, and the bottom strip says the automation ceiling equals the highest layer a product covers, with the outcomes of format only, intent only, and all three working together',
      caption:
        'The format layer has near-zero unit cost but cannot stop output that is complete in form and empty in substance; the rule layer turns definitions, permissions and boundaries into executable rules and covers most known constraints, with new situations as its blind spot; the intent layer depends on context and responsibility judgments, usually needs a person, costs a lot and is hard to regress in bulk. A product’s automation ceiling equals the highest layer it can cover: format checks alone yield correct but useless output, intent judgment alone is costly and hard to reproduce reliably, and only all three layers together meet the conditions for scaling.',
      levels: [
        {
          name: 'Format',
          auto: 'Automated',
          line1: 'Checks: structure, fields, syntax',
          line2: 'Means: schemas, parsers, types',
          line3: 'Examples: doc structure, column names, code syntax, links',
          leak: 'Format right, content empty',
          tone: 'mint' as const,
        },
        {
          name: 'Rules',
          auto: 'Mostly automated',
          line1: 'Checks: definitions, permissions, boundaries',
          line2: 'Means: rule engines, tests, validation',
          line3: 'Examples: amount rules, permissions, test assertions, banned words',
          leak: 'Cases the rules don’t cover',
          tone: 'mint' as const,
        },
        {
          name: 'Intent',
          auto: 'Usually a person',
          line1: 'Checks: is the user’s problem solved',
          line2: 'Means: human review, user feedback',
          line3: 'Examples: did minutes capture the decision? should the email send?',
          leak: 'Correct but useless',
          tone: 'amber' as const,
        },
      ],
      missTag: 'TYPICAL MISS',
      cutoff: 'Automation usually stops here',
      ceilingTitle: 'Automation ceiling',
      ceilingSub: '= highest layer covered',
      results: [
        { title: 'Format only', detail: 'right but useless' },
        { title: 'Intent only', detail: 'costly, hard to regress' },
        { title: 'All three', detail: 'ready to scale' },
      ],
    },
  )

  const color = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)' } as const
  // Bottom-up: format, rules, intent
  const bandY = [246, 144, 34]
  const chipX = [246, 452, 658]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={448}>
      <ArrowDefs id="office-coding-verifiability" />
      {L.levels.map((level, index) => {
        const y = bandY[index]
        return (
          <g key={level.name}>
            <rect x={24} y={y} width={852} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={24} y={y} width={4} height={88} fill={color[level.tone]} />
            <text x={42} y={y + 34} fontSize={14} fontWeight={600} fill={color[level.tone]}>
              {level.name}
            </text>
            <text x={42} y={y + 56} fontSize={9.6} fill="var(--ni-muted)">
              {level.auto}
            </text>
            <line x1={204} y1={y + 14} x2={204} y2={y + 74} stroke="var(--ni-line-2)" />
            <text x={216} y={y + 27} fontSize={10.2} fill="var(--ni-ink)">
              {level.line1}
            </text>
            <text x={216} y={y + 48} fontSize={9.8} fill="var(--ni-muted)">
              {level.line2}
            </text>
            <text x={216} y={y + 69} fontSize={9.6} fill="var(--ni-muted)">
              {level.line3}
            </text>
            <rect
              x={652}
              y={y + 14}
              width={210}
              height={60}
              fill={color[level.tone]}
              fillOpacity={0.12}
              stroke={color[level.tone]}
              strokeOpacity={0.45}
            />
            <text x={664} y={y + 31} fontSize={9.2} fill={color[level.tone]} className="art-fig-mono">
              {L.missTag}
            </text>
            <text x={664} y={y + 51} fontSize={9.8} fill="var(--ni-ink)">
              {level.leak}
            </text>
          </g>
        )
      })}

      <line x1={24} y1={133} x2={716} y2={133} stroke="var(--ni-mint)" strokeDasharray="4 4" strokeOpacity={0.6} />
      <text x={724} y={137} fontSize={9.3} fill="var(--ni-mint)">
        {L.cutoff}
      </text>

      <rect x={24} y={356} width={852} height={72} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={24} y={356} width={4} height={72} fill="var(--ni-mint)" />
      <text x={40} y={386} fontSize={11} fontWeight={500} fill="var(--ni-ink)">
        {L.ceilingTitle}
      </text>
      <text x={40} y={406} fontSize={9.6} fill="var(--ni-muted)">
        {L.ceilingSub}
      </text>
      {L.results.map((result, index) => {
        const x = chipX[index]
        return (
          <g key={result.title}>
            <rect x={x} y={366} width={196} height={52} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <text x={x + 98} y={386} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
              {result.title}
            </text>
            <text x={x + 98} y={405} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
              {result.detail}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function OfficeCodingCollaborationModesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '协同模式',
      title: '四种协同模式与 Copilot 条件：谁发起、谁收尾',
      label:
        '可验证性与错误后果平面上的协同模式：左上只给建议（合同、对外承诺），右上人工唤起 AI（邮件、方案、纪要），左下 AI 唤起人工（客服常见问题），右下独当一面（日志归类、格式转换）；平面下方列出全程陪伴（会议、客服现场，隐私与延迟）。右侧 Copilot 条件面板列出三条必须同时成立的条件：任务较复杂且模型能力尚不足、产出结果敏感且错误代价高、验证依赖人的专业判断；三条成立时界面把来源、风险、编辑与否决入口放在人的决策路径上，任一条不成立则按任务简单规则清晰或结果不敏感可回滚两种情况调整委托深度',
      caption:
        '四种协同模式分配的是责任，差别集中在谁收尾：独当一面由 AI 收尾、人抽查，AI 唤起人工由 AI 处理常见情况、异常转人，人工唤起 AI 由人主导，全程陪伴由 AI 观察、人随时介入。后果重且难以自动验证的左上区域适合保持在建议形态。Copilot 条件三条同时成立时，界面把来源、风险、编辑与否决入口放在人做决定的路径上；任一条不成立，任务简单规则清晰可改为自动化检查加人工抽查，结果不敏感且可回滚可由 AI 收尾并保留日志。',
      yLabel: '纵轴：错误后果（向上加重）',
      xLabel: '横轴：可验证性（向右升高）',
      modes: [
        {
          tag: 'AI 辅助，人判断',
          name: '只给建议',
          example: '例：合同、对外承诺',
          verify: '验证：人工专业判断',
          fit: '形态：Copilot 建议形态',
          tone: 'red' as const,
        },
        {
          tag: '人发起 → 人收尾',
          name: '人工唤起 AI',
          example: '例：邮件、方案、纪要',
          verify: '验证：来源与编辑',
          fit: '适合：大多数办公任务',
          tone: 'amber' as const,
        },
        {
          tag: 'AI 发起 → 人处理异常',
          name: 'AI 唤起人工',
          example: '例：客服常见问题',
          verify: '验证：升级触发条件',
          fit: '适合：常见情况可判定的流程',
          tone: 'muted' as const,
        },
        {
          tag: 'AI 发起 → AI 收尾，人抽查',
          name: '独当一面',
          example: '例：日志归类、格式转换',
          verify: '验证：全量日志与抽样',
          fit: '适合：低后果、强验证',
          tone: 'mint' as const,
        },
      ],
      accompanyName: '全程陪伴',
      accompanyTag: 'AI 观察 → 人随时介入',
      accompanyLines: ['例：会议、客服现场', '验证重点：隐私保护与延迟控制'],
      copilotTitle: 'Copilot 条件',
      copilotTag: '三条同时成立',
      conditions: ['任务较复杂，模型能力尚不足以独立承担', '产出结果敏感，错误代价高', '验证仍依赖人的专业判断'],
      resultTitle: '→ Copilot：AI 辅助，人保留判断权',
      resultLine: '界面把来源、风险、编辑与否决入口放在人的决策路径上',
      elseLabel: '任一条不成立 → 调整委托深度',
      alt1: ['任务简单、规则清晰', '自动化检查 + 人工抽查'],
      alt2: ['结果不敏感且可回滚', 'AI 收尾并保留日志'],
    },
    {
      kicker: 'Collaboration modes',
      title: 'Four collaboration modes and the Copilot conditions: who starts, who finishes',
      label:
        'Collaboration modes on a plane of verifiability and error consequence: top-left recommendations only (contracts, external commitments), top-right human invokes AI (email, proposals, minutes), bottom-left AI escalates to human (common support questions), bottom-right autonomous (log sorting, format conversion); below the plane, continuous accompaniment (meetings, live support; privacy and latency). The Copilot conditions panel on the right lists three conditions that must hold together: the task is complex and the model cannot own it yet, output is sensitive with high error cost, and verification relies on human professional judgment; when all three hold the interface puts sources, risks and edit or veto entry points on the human path, and if any one fails delegation is adjusted per simple clear-rule tasks or insensitive rollback-ready results',
      caption:
        'Collaboration modes allocate responsibility, and they differ mainly in who finishes: autonomous is finished by AI with human spot-checks, AI escalates to human has AI handle common cases and hand exceptions to a person, human invokes AI is human-led, and continuous accompaniment has AI observe while the human intervenes at any time. The upper-left region, high consequence and hard to verify automatically, is suited to remaining in recommendation form. When all three Copilot conditions hold, the interface puts sources, risks, and edit or veto entry points on the human’s decision path; if one fails, simple clear-rule tasks can move to automated checks plus spot-checks, and insensitive, rollback-ready results can be finished by AI with logs kept.',
      yLabel: 'Vertical: error consequence (worse upward)',
      xLabel: 'Horizontal: verifiability (higher to the right)',
      modes: [
        {
          tag: 'AI assists, human judges',
          name: 'Recommendations only',
          example: 'Ex: contracts, price commitments',
          verify: 'Verification: human judgment',
          fit: 'Form: Copilot recommendation',
          tone: 'red' as const,
        },
        {
          tag: 'Human starts → human finishes',
          name: 'Human invokes AI',
          example: 'Ex: email, proposals, minutes',
          verify: 'Verification: sources and edits',
          fit: 'Fit: most office tasks',
          tone: 'amber' as const,
        },
        {
          tag: 'AI starts → human exceptions',
          name: 'AI escalates to human',
          example: 'Ex: common support questions',
          verify: 'Verification: escalation triggers',
          fit: 'Fit: decidable common-case flows',
          tone: 'muted' as const,
        },
        {
          tag: 'AI → AI, human samples',
          name: 'Autonomous',
          example: 'Ex: log sorting, format conversion',
          verify: 'Verification: full logs + sampling',
          fit: 'Fit: low-consequence, checkable',
          tone: 'mint' as const,
        },
      ],
      accompanyName: 'Continuous accompaniment',
      accompanyTag: 'AI observes → human steps in',
      accompanyLines: ['Ex: meetings, live support', 'Focus: privacy and latency'],
      copilotTitle: 'Copilot conditions',
      copilotTag: 'ALL THREE HOLD',
      conditions: [
        'Task complex; model can’t own it yet',
        'Sensitive output; high error cost',
        'Verification needs human judgment',
      ],
      resultTitle: '→ Copilot: AI assists, human decides',
      resultLine: 'Sources, risks, edit/veto on the human path',
      elseLabel: 'If any one fails → adjust delegation',
      alt1: ['Simple task, clear rules', 'Automated checks + spot-checks'],
      alt2: ['Insensitive, rollback available', 'AI finishes, logs kept'],
    },
  )

  const color = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    red: 'var(--ni-red)',
    muted: 'var(--ni-muted)',
  } as const
  const cardPos: Array<[number, number]> = [
    [64, 44],
    [314, 44],
    [64, 192],
    [314, 192],
  ]
  const condY = [88, 132, 176]
  const altY = [334, 394]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={488}>
      <ArrowDefs id="office-coding-modes" />

      <SvgArrow id="office-coding-modes" d="M 44 324 L 44 34" tone="muted" opacity={0.6} />
      <text x={56} y={28} fontSize={9.6} fill="var(--ni-muted)">
        {L.yLabel}
      </text>

      {L.modes.map((mode, index) => {
        const [x, y] = cardPos[index]
        const critical = mode.tone === 'red'
        return (
          <g key={mode.name}>
            <rect
              x={x}
              y={y}
              width={234}
              height={132}
              fill={critical ? 'var(--ni-red)' : 'var(--ni-panel-2)'}
              fillOpacity={critical ? 0.12 : undefined}
              stroke={color[mode.tone]}
              strokeOpacity={critical ? 0.5 : 0.45}
            />
            <text x={x + 14} y={y + 20} fontSize={9.2} fill={color[mode.tone]} className="art-fig-mono">
              {mode.tag}
            </text>
            <text x={x + 14} y={y + 44} fontSize={13.2} fontWeight={600} fill="var(--ni-ink)">
              {mode.name}
            </text>
            <text x={x + 14} y={y + 68} fontSize={10} fill="var(--ni-ink)">
              {mode.example}
            </text>
            <text x={x + 14} y={y + 88} fontSize={9.7} fill="var(--ni-muted)">
              {mode.verify}
            </text>
            <text x={x + 14} y={y + 106} fontSize={9.7} fill="var(--ni-muted)">
              {mode.fit}
            </text>
          </g>
        )
      })}

      <SvgArrow id="office-coding-modes" d="M 52 338 L 558 338" tone="muted" opacity={0.6} />
      <text x={300} y={360} textAnchor="middle" fontSize={9.8} fill="var(--ni-muted)">
        {L.xLabel}
      </text>

      <rect x={64} y={380} width={484} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={64} y={380} width={4} height={64} fill="var(--ni-amber)" />
      <text x={80} y={406} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.accompanyName}
      </text>
      <text x={80} y={426} fontSize={9.2} fill="var(--ni-amber)" className="art-fig-mono">
        {L.accompanyTag}
      </text>
      {L.accompanyLines.map((line, index) => (
        <text key={line} x={272} y={402 + index * 20} fontSize={9.8} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect x={576} y={44} width={300} height={414} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={592} y={74} fontSize={13} fontWeight={600} fill="var(--ni-ink)">
        {L.copilotTitle}
      </text>
      <text x={860} y={74} textAnchor="end" fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.copilotTag}
      </text>

      {L.conditions.map((condition, index) => (
        <g key={condition}>
          <rect x={592} y={condY[index]} width={268} height={36} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
          <text x={606} y={condY[index] + 22} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
            {`0${index + 1}`}
          </text>
          <text x={630} y={condY[index] + 23} fontSize={9.8} fill="var(--ni-ink)">
            {condition}
          </text>
        </g>
      ))}

      <SvgArrow id="office-coding-modes" d="M 726 212 L 726 232" tone="mint" width={1.4} />
      <rect
        x={592}
        y={236}
        width={268}
        height={70}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={606} y={262} fontSize={10.8} fontWeight={600} fill="var(--ni-ink)">
        {L.resultTitle}
      </text>
      <text x={606} y={286} fontSize={9.5} fill="var(--ni-muted)">
        {L.resultLine}
      </text>

      <text x={592} y={326} fontSize={9.6} fill="var(--ni-ink)">
        {L.elseLabel}
      </text>
      <rect x={592} y={altY[0]} width={268} height={54} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={606} y={altY[0] + 21} fontSize={9.8} fill="var(--ni-ink)">
        {L.alt1[0]}
      </text>
      <text x={606} y={altY[0] + 40} fontSize={9.4} fill="var(--ni-muted)">
        {L.alt1[1]}
      </text>
      <rect x={592} y={altY[1]} width={268} height={54} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={606} y={altY[1] + 21} fontSize={9.8} fill="var(--ni-ink)">
        {L.alt2[0]}
      </text>
      <text x={606} y={altY[1] + 40} fontSize={9.4} fill="var(--ni-muted)">
        {L.alt2[1]}
      </text>
    </FigureFrame>
  )
}

export function OfficeCodingVerificationLayersFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '验证闭环',
      title: '编译、类型、测试与 CI：反馈速度与覆盖的五个层次',
      label:
        '五层验证放在同一条反馈时间标尺上，从秒级、秒到分钟、分钟级到分钟到十分钟：编译在秒级发现语法、符号与引用，覆盖全仓库，盲区是逻辑与行为；类型检查在秒到分钟发现接口、空值、类型不匹配，覆盖类型覆盖处，盲区是运行时数据；单元测试在秒到分钟发现函数行为与边界，覆盖断言覆盖处，盲区是集成与用户路径；集成测试在分钟级发现模块协作与数据流，覆盖关键路径，盲区是生产环境差异；CI 在分钟到十分钟发现构建、全量测试与扫描，覆盖提交级别，盲区是需求是否正确。底部说明代理先跑编译与相关单元测试以在一两分钟内拿到第一轮反馈，只等最终 CI 会把失败压缩成一个红叉',
      caption:
        '五层检查的速度逐层变慢，覆盖与盲区各不相同。代理先跑编译与相关单元测试，可以在一两分钟内得到第一轮反馈，再逐步扩大到集成测试与 CI；直接跑端到端测试会延长反馈周期，降低单位时间内的迭代次数。人工审查始终保留最终合并决定，读仓库、最小 diff 与可回滚合并构成代理任务的完整路径。',
      timeTitle: '反馈时间',
      bands: ['秒级', '秒到分钟', '分钟级', '分钟到十分钟'],
      rows: [
        {
          name: '编译',
          speed: '秒级',
          endX: 238,
          catches: '发现：语法、符号、引用 · 覆盖：全仓库',
          blind: '盲区：逻辑与行为',
          tone: 'mint' as const,
        },
        {
          name: '类型检查',
          speed: '秒到分钟',
          endX: 420,
          catches: '发现：接口、空值、类型不匹配 · 覆盖：类型覆盖处',
          blind: '盲区：运行时数据',
          tone: 'mint' as const,
        },
        {
          name: '单元测试',
          speed: '秒到分钟',
          endX: 470,
          catches: '发现：函数行为、边界 · 覆盖：断言覆盖处',
          blind: '盲区：集成与用户路径',
          tone: 'mint' as const,
        },
        {
          name: '集成测试',
          speed: '分钟级',
          endX: 620,
          catches: '发现：模块协作、数据流 · 覆盖：关键路径',
          blind: '盲区：生产环境差异',
          tone: 'amber' as const,
        },
        {
          name: 'CI',
          speed: '分钟到十分钟',
          endX: 790,
          catches: '发现：构建、全量测试、扫描 · 覆盖：提交级别',
          blind: '盲区：需求是否正确',
          tone: 'amber' as const,
        },
      ],
      takeaway: [
        '代理先跑编译与相关单元测试，一两分钟内拿到第一轮反馈，再扩到集成测试与 CI；人工审查保留最终合并决定。',
        '只等最终 CI：失败被压缩成一个红叉，定位成本高；把最快一层降到秒级，往往比换模型更能提高有效迭代次数。',
      ],
    },
    {
      kicker: 'Verification loop',
      title: 'Compilation, types, tests and CI: five layers of feedback speed and coverage',
      label:
        'Five verification layers on one feedback-time scale from seconds, seconds to minutes, minutes, to minutes to ten minutes: compilation catches syntax, symbols and references in seconds across the whole repo, blind to logic and behavior; type checking catches interfaces, nulls and type mismatches in seconds to minutes where types are covered, blind to runtime data; unit tests catch function behavior and boundaries in seconds to minutes where assertions cover, blind to integration and user paths; integration tests catch module collaboration and data flow in minutes across critical paths, blind to production differences; CI catches builds, full test suites and scanning in minutes to ten minutes at commit level, blind to whether the requirement is right. The bottom strip explains that the agent runs compilation and relevant unit tests first for feedback in one or two minutes, while waiting only for final CI compresses failure into one red cross',
      caption:
        'The five layers slow down step by step, each with its own coverage and blind spots. The agent runs compilation and the relevant unit tests first for a first round of feedback within one or two minutes, then widens to integration testing and CI; running end-to-end tests directly lengthens the feedback cycle and reduces iterations per unit of time. Human review keeps the final merge decision, and repository reading, minimal diff, and rollback-ready merge complete the agent task path.',
      timeTitle: 'Feedback time',
      bands: ['Seconds', 'Sec to min', 'Minutes', 'Min to 10 min'],
      rows: [
        {
          name: 'Compilation',
          speed: 'Seconds',
          endX: 238,
          catches: 'Catches: syntax, symbols, references · Covers: whole repo',
          blind: 'Blind spot: logic and behavior',
          tone: 'mint' as const,
        },
        {
          name: 'Type check',
          speed: 'Sec to min',
          endX: 420,
          catches: 'Catches: interfaces, nulls, type mismatches · Covers: typed code',
          blind: 'Blind spot: runtime data',
          tone: 'mint' as const,
        },
        {
          name: 'Unit tests',
          speed: 'Sec to min',
          endX: 470,
          catches: 'Catches: function behavior, boundaries · Covers: asserted code',
          blind: 'Blind spot: integration and user paths',
          tone: 'mint' as const,
        },
        {
          name: 'Integration',
          speed: 'Minutes',
          endX: 620,
          catches: 'Catches: module collaboration, data flow · Covers: critical paths',
          blind: 'Blind spot: production differences',
          tone: 'amber' as const,
        },
        {
          name: 'CI',
          speed: 'Min to 10 min',
          endX: 790,
          catches: 'Catches: build, full test suite, scanning · Covers: commit level',
          blind: 'Blind spot: whether the requirement is right',
          tone: 'amber' as const,
        },
      ],
      takeaway: [
        'The agent runs compilation and relevant unit tests first for feedback in one or two minutes, then widens to integration',
        'and CI; human review keeps the final merge decision. Waiting only for final CI compresses failure into one red cross;',
        'cutting the fastest layer to seconds often beats a stronger model for iteration count.',
      ],
    },
  )

  const color = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)' } as const
  const bandCenters = [257.5, 428.5, 599.5, 770.5]
  const rowY = [72, 158, 244, 330, 416]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={596}>
      <ArrowDefs id="office-coding-layers" />
      <text x={28} y={42} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.timeTitle}
      </text>
      {L.bands.map((band, index) => (
        <text key={band} x={bandCenters[index]} y={42} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)">
          {band}
        </text>
      ))}
      <SvgArrow id="office-coding-layers" d="M 172 52 L 862 52" tone="muted" opacity={0.6} />
      {[172, 343, 514, 685, 856].map((x) => (
        <line key={x} x1={x} y1={48} x2={x} y2={58} stroke="var(--ni-line-2)" />
      ))}

      {L.rows.map((row, index) => {
        const y = rowY[index]
        return (
          <g key={row.name}>
            <rect x={28} y={y} width={844} height={78} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={28} y={y} width={4} height={78} fill={color[row.tone]} />
            <text x={44} y={y + 26} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {row.name}
            </text>
            <text x={44} y={y + 46} fontSize={9.3} fill="var(--ni-muted)">
              {row.speed}
            </text>
            <text x={172} y={y + 23} fontSize={9.8} fill="var(--ni-ink)">
              {row.catches}
            </text>
            <line x1={172} y1={y + 38} x2={856} y2={y + 38} stroke="var(--ni-line-2)" />
            <rect x={172} y={y + 34} width={row.endX - 172} height={8} fill={color[row.tone]} fillOpacity={0.42} />
            <text x={172} y={y + 63} fontSize={9.7} fill="var(--ni-amber)">
              {row.blind}
            </text>
          </g>
        )
      })}

      <rect x={28} y={506} width={844} height={68} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={28} y={506} width={4} height={68} fill="var(--ni-mint)" />
      {L.takeaway.map((line, index) => (
        <text
          key={line}
          x={44}
          y={L.takeaway.length === 2 ? 529 + index * 22 : 523 + index * 18}
          fontSize={L.takeaway.length === 2 ? 9.6 : 9.4}
          fill={index === 1 && L.takeaway.length === 2 ? 'var(--ni-amber)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
