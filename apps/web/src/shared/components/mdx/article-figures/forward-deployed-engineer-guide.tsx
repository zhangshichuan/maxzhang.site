import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for forward-deployed-engineer-guide.
 *
 * 1. FdeRoleBoundaryFigure — five roles on delivery-depth and feedback-accountability axes (FIG. 1.1).
 * 2. FdeInstitutionalTimelineFigure — 2025–2026 public FDE commitments and their different units (FIG. 2.1).
 * 3. FdeEngagementLoopFigure — five engagement stages, five evidence gates and the field-to-platform return path (FIG. 3.1).
 * 4. FdeReuseBreakEvenFigure — productized vs. custom cost lines with the n* = 140 / 22 ≈ 6.36 break-even (FIG. 5.1).
 */

export function FdeRoleBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '角色边界',
      title: '交付位置与回流责任，把 FDE 和相邻角色分开',
      label:
        '二维角色边界图：横轴是客户系统内的交付深度，从只给建议到交付生产代码；纵轴是对业务结果和产品回流的责任，从低到高。产品工程师 Dev 位于左上，FDE 位于右上，顾问位于左下，解决方案架构师与驻场外包位于右下附近',
      caption:
        '两轴把五类角色分开：FDE 位于右上，既在客户系统交付生产代码，也对业务结果与产品回流负责；解决方案架构师做 PoC 与配置，对成交负责，未必上线；驻场外包在客户现场写代码，范围外的工作不回流；产品工程师在总部为多个客户构建平台能力；顾问交付建议与方案。',
      yAxis: '纵向：对业务结果与产品回流的责任（上高下低）',
      xAxis: '横向：客户系统内的交付深度（左浅右深）',
      tickLeft: '只给建议',
      tickMid: 'PoC / 配置',
      tickRight: '生产代码',
      roles: [
        { title: '产品工程师 Dev', line1: '一项能力，服务多个客户', line2: '在总部写平台代码', tone: 'plain' as const },
        {
          title: 'FDE（Delta）',
          line1: '一个客户，用尽所有能力',
          line2: '写生产代码 · 对结果负责',
          line3: '把现场模式回流产品',
          tone: 'accent' as const,
        },
        { title: '顾问', line1: '给建议与方案', line2: '报告交付即结束', tone: 'plain' as const },
        {
          title: '解决方案架构师 / 售前',
          line1: 'PoC · 配置 · 方案',
          line2: '对成交负责，未必上线',
          tone: 'plain' as const,
        },
        { title: '驻场外包', line1: '按人天写代码', line2: '范围外不回流产品', tone: 'plain' as const },
      ],
    },
    {
      kicker: 'Role boundaries',
      title: 'Delivery depth and feedback responsibility separate FDEs from neighboring roles',
      label:
        'Two-axis role map: the horizontal axis is delivery depth inside customer systems, from advice only to production code; the vertical axis is accountability for business outcomes and product feedback. Product engineer Dev sits top left, FDE top right, consultant bottom left, and solutions architect and staff augmentation near bottom right',
      caption:
        'The two axes separate five roles. FDEs sit top right: they deliver production code in customer systems and own business outcomes and product feedback. Solutions architects build PoCs and configurations and are accountable for deals, not necessarily production. Staff augmentation writes code onsite and does not feed work outside scope back to product. Product engineers build platform capabilities at headquarters for many customers. Consultants deliver advice and plans.',
      yAxis: 'Vertical: accountability for outcomes and product feedback (higher at top)',
      xAxis: 'Horizontal: delivery depth inside customer systems (shallower left, deeper right)',
      tickLeft: 'Advice only',
      tickMid: 'PoC / config',
      tickRight: 'Production code',
      roles: [
        {
          title: 'Product engineer (Dev)',
          line1: 'One capability, many customers',
          line2: 'Builds platform code at HQ',
          tone: 'plain' as const,
        },
        {
          title: 'FDE (Delta)',
          line1: 'One customer, many capabilities',
          line2: 'Production code; owns outcomes',
          line3: 'Routes field patterns to product',
          tone: 'accent' as const,
        },
        {
          title: 'Consultant',
          line1: 'Advice and recommendations',
          line2: 'Leaves when the report lands',
          tone: 'plain' as const,
        },
        {
          title: 'Solutions architect / pre-sales',
          line1: 'PoC, configuration, design',
          line2: 'Owns the deal, not always production',
          tone: 'plain' as const,
        },
        {
          title: 'Staff augmentation',
          line1: 'Writes code by the day',
          line2: 'Outside scope: no product return',
          tone: 'plain' as const,
        },
      ],
    },
  )

  const role = L.roles
  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={382}>
      <text x={60} y={24} fontSize={10.5} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <rect
        x={60}
        y={40}
        width={800}
        height={278}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.45}
      />
      <line x1={460} y1={40} x2={460} y2={318} stroke="var(--ni-line)" strokeOpacity={0.45} strokeDasharray="4 4" />
      <line x1={60} y1={179} x2={860} y2={179} stroke="var(--ni-line)" strokeOpacity={0.45} strokeDasharray="4 4" />
      <text x={60} y={338} fontSize={10} fill="var(--ni-muted)">
        {L.tickLeft}
      </text>
      <text x={460} y={338} fontSize={10} textAnchor="middle" fill="var(--ni-muted)" className="art-fig-mono">
        {L.tickMid}
      </text>
      <text x={860} y={338} fontSize={10} textAnchor="end" fill="var(--ni-muted)">
        {L.tickRight}
      </text>
      <text x={460} y={364} fontSize={10.5} textAnchor="middle" fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      <SvgBox
        x={92}
        y={62}
        w={216}
        h={70}
        fill={role[0].tone === 'accent' ? 'var(--ni-mint-dim)' : 'var(--ni-bg)'}
        stroke={role[0].tone === 'accent' ? 'var(--ni-mint)' : 'var(--ni-line)'}
        lines={[
          { text: role[0].title, size: 12.5 },
          { text: role[0].line1, size: 10.5, fill: 'var(--ni-muted)' },
          { text: role[0].line2, size: 10, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={608}
        y={58}
        w={224}
        h={80}
        fill={role[1].tone === 'accent' ? 'var(--ni-mint-dim)' : 'var(--ni-bg)'}
        stroke={role[1].tone === 'accent' ? 'var(--ni-mint)' : 'var(--ni-line)'}
        lines={[
          { text: role[1].title, size: 13.5 },
          { text: role[1].line1, size: 10.5 },
          { text: role[1].line2, size: 10, fill: 'var(--ni-muted)' },
          { text: role[1].line3 ?? '', size: 10, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={92}
        y={232}
        w={216}
        h={66}
        fill={role[2].tone === 'accent' ? 'var(--ni-mint-dim)' : 'var(--ni-bg)'}
        stroke={role[2].tone === 'accent' ? 'var(--ni-mint)' : 'var(--ni-line)'}
        lines={[
          { text: role[2].title, size: 12.5 },
          { text: role[2].line1, size: 10.5, fill: 'var(--ni-muted)' },
          { text: role[2].line2, size: 10, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={352}
        y={218}
        w={216}
        h={70}
        fill={role[3].tone === 'accent' ? 'var(--ni-mint-dim)' : 'var(--ni-bg)'}
        stroke={role[3].tone === 'accent' ? 'var(--ni-mint)' : 'var(--ni-line)'}
        lines={[
          { text: role[3].title, size: 11.5 },
          { text: role[3].line1, size: 10.5, fill: 'var(--ni-muted)' },
          { text: role[3].line2, size: 10, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={608}
        y={232}
        w={224}
        h={66}
        fill={role[4].tone === 'accent' ? 'var(--ni-mint-dim)' : 'var(--ni-bg)'}
        stroke={role[4].tone === 'accent' ? 'var(--ni-mint)' : 'var(--ni-line)'}
        lines={[
          { text: role[4].title, size: 12.5 },
          { text: role[4].line1, size: 10.5, fill: 'var(--ni-muted)' },
          { text: role[4].line2, size: 10, fill: 'var(--ni-muted)' },
        ]}
      />
    </FigureFrame>
  )
}

export function FdeInstitutionalTimelineFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '机构时间线',
      title: '2025–2026：FDE 从招聘热词变成独立组织与培训体系',
      label:
        '按时间排列的五个公开动作：2025 年 1 至 9 月 FDE 相关职位发布量增长超过 800%；2026 年 5 月 11 日 OpenAI 成立 Deployment Company，初始投资超过 40 亿美元，Tomoro 带来约 150 名 FDE；2026 年 7 月 2 日微软成立 Frontier Company，投入 25 亿美元、派驻 6,000 名专家；2026 年 10 月 2 日 Anthropic 推出 Claude Frontier Academy，投入 1 亿美元、目标培训 10,000 名 FDE；2026 年 11 月 17 日 AWS 成立 FDE 组织，投入 10 亿美元、覆盖 15 个国家',
      caption:
        '五个节点依次是招聘数据、独立公司、大厂运营实体、培训学院与云厂商工程组织。口径并不相同：800% 是职位发布量增幅，40 亿美元、25 亿美元、1 亿美元与 10 亿美元是不同机构公告的投入，150 人与 6,000 人是人员或派驻规模，10,000 人是到 2027 年底的培训目标，不能相加成一个市场规模。',
      rows: [
        {
          date: '2025.01–09',
          title: 'Indeed：FDE 相关职位发布量增长超过 800%',
          d1: '《金融时报》与 ETHRWorld 报道；OpenAI FDE 团队 2025 年从 2 人增至 10 人以上',
          d2: 'a16z 统计：OpenAI 当时 311 个开放岗位中有 22 个 FDE 或解决方案岗',
          metric: '+800%',
        },
        {
          date: '2026.05.11',
          title: 'OpenAI 成立 Deployment Company',
          d1: '初始投资超过 40 亿美元；与 19 家投资、咨询与集成机构合作',
          d2: '收购 Tomoro 带来约 150 名 FDE 与部署专家，OpenAI 控股',
          metric: '$4B+',
        },
        {
          date: '2026.07.02',
          title: 'Microsoft 成立 Frontier Company',
          d1: '投入 25 亿美元，向客户派驻 6,000 名行业与工程专家',
          d2: '官方称范围超出通常所说的 FDE，加入变革管理与持续改进',
          metric: '$2.5B',
        },
        {
          date: '2026.10.02',
          title: 'Anthropic 推出 Claude Frontier Academy',
          d1: '投入 1 亿美元，目标到 2027 年底培训 10,000 名 FDE',
          d2: '首批学员来自 Accenture、Bain、Capgemini、Deloitte、McKinsey 等',
          metric: '10,000',
        },
        {
          date: '2026.11.17',
          title: 'AWS 成立 Forward Deployed Engineering 组织',
          d1: '投入 10 亿美元，在 15 个国家派驻数千名专家',
          d2: '强调 agentic-first，部署周期从数月压缩到数天，客户结束时自主',
          metric: '$1B',
        },
      ],
    },
    {
      kicker: 'Institutional timeline',
      title: '2025–2026: from a hiring trend to dedicated organizations and academies',
      label:
        'Five public moves in time order: FDE-related job postings up more than 800% from January to September 2025; OpenAI launches the Deployment Company on May 11, 2026 with more than $4 billion and about 150 FDEs from Tomoro; Microsoft launches Frontier Company on July 2, 2026 with $2.5 billion and 6,000 embedded experts; Anthropic launches Claude Frontier Academy on October 2, 2026 with $100 million to train 10,000 FDEs; AWS creates a Forward Deployed Engineering organization on November 17, 2026 with $1 billion across 15 countries',
      caption:
        'The five milestones cover hiring data, a standalone company, a big-tech operating unit, a training academy, and a cloud engineering organization. Their units differ: 800% is posting growth; $4 billion, $2.5 billion, $100 million, and $1 billion are investments announced by different organizations; 150 and 6,000 are people or embedded-expert counts; 10,000 is a training goal for the end of 2027. They cannot be added into one market size.',
      rows: [
        {
          date: '2025.01–09',
          title: 'Indeed: FDE-related postings up more than 800%',
          d1: "Reported by the FT and ETHRWorld; OpenAI's FDE team grew from 2 to 10+ people in 2025",
          d2: "a16z counted 22 FDE or solutions roles among OpenAI's 311 open positions",
          metric: '+800%',
        },
        {
          date: '2026.05.11',
          title: 'OpenAI launches the Deployment Company',
          d1: 'More than $4B initial investment; a partnership of 19 investment, consulting and integration firms',
          d2: 'Tomoro brings ~150 FDEs and deployment specialists; OpenAI holds control',
          metric: '$4B+',
        },
        {
          date: '2026.07.02',
          title: 'Microsoft launches Frontier Company',
          d1: '$2.5B investment; 6,000 industry and engineering experts embedded with customers',
          d2: 'Microsoft says the scope goes beyond FDE, adding change management and continuous improvement',
          metric: '$2.5B',
        },
        {
          date: '2026.10.02',
          title: 'Anthropic launches Claude Frontier Academy',
          d1: '$100M commitment to train 10,000 FDEs by the end of 2027',
          d2: 'First cohorts include engineers from Accenture, Bain, Capgemini, Deloitte, McKinsey and others',
          metric: '10,000',
        },
        {
          date: '2026.11.17',
          title: 'AWS creates a Forward Deployed Engineering org',
          d1: '$1B investment; thousands of experts across 15 countries',
          d2: 'Agentic-first delivery, compressing deployments from months to days, with self-sufficient customers',
          metric: '$1B',
        },
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={442}>
      <line x1={144} y1={40} x2={144} y2={424} stroke="var(--ni-line)" strokeOpacity={0.45} />
      {L.rows.map((row, i) => {
        const y = 44 + i * 78
        return (
          <g key={row.date}>
            <circle cx={144} cy={y + 35} r={4} fill="var(--ni-mint)" />
            <text x={128} y={y + 39} fontSize={10.5} textAnchor="end" fill="var(--ni-amber)" className="art-fig-mono">
              {row.date}
            </text>
            <rect x={164} y={y} width={708} height={70} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={180} y={y + 22} fontSize={12.5} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={180} y={y + 40} fontSize={10} fill="var(--ni-muted)">
              {row.d1}
            </text>
            <text x={180} y={y + 56} fontSize={10} fill="var(--ni-muted)">
              {row.d2}
            </text>
            <text x={858} y={y + 43} fontSize={17} textAnchor="end" fill="var(--ni-mint)" className="art-fig-mono">
              {row.metric}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function FdeEngagementLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '五阶段五门禁',
      title: '一次 FDE 交付：五道证据门与从现场回到平台的路径',
      label:
        'FDE 交付的五个阶段及门禁：界定、验证、交付、交接、回流。门禁 G1 检查业务负责人签字、基线可复算与数据权限；G2 检查评测阈值、护栏与价值成本；G3 检查安全审计、监控回滚与真实流量；G4 检查客户培训、移除 FDE 支持与独立运行两个周期；G5 检查第二个独立客户、同类需求再次出现与复用算账。下方回流路径展示现场模式经产品抽象成为平台能力，再服务下一个客户，并列出 Ramp 按日津贴报销与 OpenAI 语音评测两个例子',
      caption:
        '上排五个阶段各有一道证据门；任一门未通过，项目应缩小范围、延长验证或停止，不进入下一阶段。下排是回流路径：现场模式先被产品团队抽象、测试与文档化，成为平台能力，再让下一个客户用配置替代定制开发。Ramp 把按日津贴报销抽象为其他客户可用的能力，OpenAI 的语音项目把评测与工程模式带回 Realtime API 与 Agent SDK。',
      stages: [
        {
          n: '01',
          name: '界定',
          lines: ['范围备忘', '基线与指标', '数据与权限'],
          gate: '门禁 G1',
          gateLines: ['业务负责人签字', '基线可复算', '数据权限可用'],
        },
        {
          n: '02',
          name: '验证',
          lines: ['评测集与阈值', '标注与复跑', '价值与成本证明'],
          gate: '门禁 G2',
          gateLines: ['评测达到阈值', '护栏未恶化', '价值与成本成立'],
        },
        {
          n: '03',
          name: '交付',
          lines: ['最小端到端切片', '监控与回滚', '运行手册'],
          gate: '门禁 G3',
          gateLines: ['安全与审计就绪', '监控与回滚可用', '真实流量运行'],
        },
        {
          n: '04',
          name: '交接',
          lines: ['客户培训认证', '评测与权限移交', '独立运行两周期'],
          gate: '门禁 G4',
          gateLines: ['客户完成培训', '移除 FDE 支持', '独立运行两周期'],
        },
        {
          n: '05',
          name: '回流',
          lines: ['复用模式提案', '产品排期评审', '复用回本算账'],
          gate: '门禁 G5',
          gateLines: ['第二个独立客户', '出现同类需求', '复用算账通过'],
        },
      ],
      stopNote: '任一门未通过：缩小范围或停止，不进入下一阶段',
      flow: [
        { title: '现场模式', lines: ['Ramp：按日津贴报销抽象', 'OpenAI：语音评测与模式'] },
        { title: '平台能力', lines: ['产品团队抽象、测试、文档化', '进入版本、销售材料与培训'] },
        { title: '下一个客户', lines: ['配置替代定制开发', '成本按复用次数摊薄'] },
      ],
      arrow1: '抽象',
      arrow2: '复用',
    },
    {
      kicker: 'Five stages, five gates',
      title: 'One FDE engagement: five evidence gates and the path back to the platform',
      label:
        'Five FDE engagement stages and gates: scope, validate, deliver, hand over, productize. Gate G1 checks business-owner sign-off, recomputable baseline and data access; G2 checks eval thresholds, guardrails and the value-cost case; G3 checks security and audit, monitoring and rollback and real traffic; G4 checks customer training, removal of FDE support and two independent cycles; G5 checks a second independent customer, recurrence of the need and the reuse calculation. The lower return path shows field patterns abstracted into a platform capability that serves the next customer, with Ramp per diem reimbursement and OpenAI voice evals as examples',
      caption:
        "Each of the five stages has an evidence gate; if any gate fails, narrow scope, extend validation or stop before the next stage. The lower row is the return path: field patterns are abstracted, tested and documented by the product team into platform capabilities, so the next customer replaces custom builds with configuration. Ramp abstracted a per diem reimbursement capability for other customers; OpenAI's voice project brought evals and engineering patterns back to the Realtime API and Agents SDK.",
      stages: [
        {
          n: '01',
          name: 'Scope',
          lines: ['Scope memo', 'Baseline and metrics', 'Data and access'],
          gate: 'GATE G1',
          gateLines: ['Business owner signs', 'Baseline recomputable', 'Data access ready'],
        },
        {
          n: '02',
          name: 'Validate',
          lines: ['Eval set, thresholds', 'Labeling and reruns', 'Value and cost case'],
          gate: 'GATE G2',
          gateLines: ['Eval meets threshold', 'Guardrails hold', 'Value and cost hold'],
        },
        {
          n: '03',
          name: 'Deliver',
          lines: ['Minimal end-to-end slice', 'Monitoring and rollback', 'Runbook'],
          gate: 'GATE G3',
          gateLines: ['Security and audit ready', 'Monitoring, rollback', 'Runs on real traffic'],
        },
        {
          n: '04',
          name: 'Hand over',
          lines: ['Customer training', 'Eval and access transfer', 'Two independent cycles'],
          gate: 'GATE G4',
          gateLines: ['Customer trained', 'FDE support removed', 'Two independent cycles'],
        },
        {
          n: '05',
          name: 'Productize',
          lines: ['Reuse-pattern proposal', 'Product review', 'Reuse break-even'],
          gate: 'GATE G5',
          gateLines: ['Second customer', 'Same need recurs', 'Reuse math passes'],
        },
      ],
      stopNote: 'Any gate fails: narrow scope or stop before the next stage',
      flow: [
        { title: 'Field patterns', lines: ['Ramp: per diem abstraction', 'OpenAI: voice evals and patterns'] },
        {
          title: 'Platform capability',
          lines: ['Product team abstracts, tests, documents', 'Ships in releases, sales, training'],
        },
        { title: 'Next customer', lines: ['Configuration replaces custom build', 'Cost falls as reuse grows'] },
      ],
      arrow1: 'abstract',
      arrow2: 'reuse',
    },
  )

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={416}>
      <ArrowDefs id="fde-loop" />
      {L.stages.map((stage, i) => {
        const x = 24 + i * 176
        return (
          <g key={stage.n}>
            <rect x={x} y={42} width={156} height={108} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 12} y={62} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
              {stage.n}
            </text>
            <text x={x + 12} y={84} fontSize={13} fill="var(--ni-ink)">
              {stage.name}
            </text>
            {stage.lines.map((line, li) => (
              <text key={line} x={x + 12} y={104 + li * 15} fontSize={9.5} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            {i < L.stages.length - 1 && (
              <SvgArrow id="fde-loop" d={`M ${x + 156} 96 L ${x + 174} 96`} tone="mint" width={1.2} />
            )}
            <SvgArrow id="fde-loop" d={`M ${x + 78} 150 L ${x + 78} 168`} tone="amber" width={1.1} />
            <rect
              x={x}
              y={170}
              width={156}
              height={70}
              fill="var(--ni-amber)"
              fillOpacity={0.12}
              stroke="var(--ni-amber)"
              strokeOpacity={0.45}
            />
            <text x={x + 10} y={188} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
              {stage.gate}
            </text>
            {stage.gateLines.map((line, gi) => (
              <text key={line} x={x + 10} y={205 + gi * 14} fontSize={9.5} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
          </g>
        )
      })}
      <text x={450} y={260} fontSize={10} textAnchor="middle" fill="var(--ni-red)">
        {L.stopNote}
      </text>
      <ArrowDefs id="fde-return" />
      <SvgArrow id="fde-return" d="M 806 240 L 806 298" tone="mint" width={1.2} />
      <rect x={632} y={300} width={248} height={78} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={644} y={322} fontSize={11.5} fill="var(--ni-ink)">
        {L.flow[0].title}
      </text>
      {L.flow[0].lines.map((line, li) => (
        <text key={line} x={644} y={342 + li * 16} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
      <rect x={326} y={300} width={246} height={78} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={338} y={322} fontSize={11.5} fill="var(--ni-ink)">
        {L.flow[1].title}
      </text>
      {L.flow[1].lines.map((line, li) => (
        <text key={line} x={338} y={342 + li * 16} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
      <rect x={20} y={300} width={250} height={78} fill="var(--ni-mint-dim)" stroke="var(--ni-mint)" />
      <text x={32} y={322} fontSize={11.5} fill="var(--ni-ink)">
        {L.flow[2].title}
      </text>
      {L.flow[2].lines.map((line, li) => (
        <text key={line} x={32} y={342 + li * 16} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
      <SvgArrow id="fde-return" d="M 632 339 L 576 339" tone="mint" width={1.3} />
      <text x={604} y={332} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)" className="art-fig-mono">
        {L.arrow1}
      </text>
      <SvgArrow id="fde-return" d="M 326 339 L 274 339" tone="mint" width={1.3} />
      <text x={298} y={332} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)" className="art-fig-mono">
        {L.arrow2}
      </text>
    </FigureFrame>
  )
}

export function FdeReuseBreakEvenFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '复用临界点',
      title: '复用 7 家客户才回本：140 + 8n 与 30n 的交叉点',
      label:
        '复用回本折线图：横轴为客户数 0 至 12，纵轴为第一年累计人天 0 至 360。继续定制成本为 30n，产品化成本为 140 + 8n，两条线在客户数约 6.36、成本约 190.9 人天处相交，向上取整为 7 家客户。右侧列出参数 P 120 人天、M 20 人天每年、L 30 人天、C 8 人天及公式 n* = (P + M) / (L − C)，并给出 3 年周期临界约 2.73 家与 n 等于 3、7、12 的对比',
      caption:
        '第一年继续定制的总成本为 30n 人天，产品化总成本为 120 + 20 + 8n = 140 + 8n 人天，两者交于 n ≈ 6.36，向上取整为 7 家客户。n = 3 时产品化花费 164 人天，比定制多 74；n = 12 时花费 236 人天，节省 124。若能力使用 3 年，临界客户数降为约 2.73，向上取整为 3 家。',
      legendCustom: '定制 30n',
      legendProduct: '产品化 140 + 8n',
      unit: '第一年 · 人天',
      xAxis: '使用该能力的客户数 n',
      yTicks: ['0', '100', '200', '300', '360'],
      callout1: 'n* ≈ 6.36 → 7 家',
      callout2: '交点：约 190.9 人天',
      panelTitle: '复用回本公式',
      formula: 'n* = (P + M) / (L − C)',
      params: [
        'P = 120 人天（抽象与开发）',
        'M = 20 人天/年（维护）',
        'L = 30 人天（单客户定制）',
        'C = 8 人天（单客户配置）',
      ],
      calc: 'n* = 140 / 22 ≈ 6.36',
      result: '第一年临界：7 家客户',
      multiYear: '3 年周期：n* ≈ 2.73 → 3 家',
      table: ['n = 3：164 vs 90，多 74', 'n = 7：196 vs 210，省 14', 'n = 12：236 vs 360，省 124'],
    },
    {
      kicker: 'Reuse break-even',
      title: 'Reuse pays back at 7 customers: where 140 + 8n crosses 30n',
      label:
        'Reuse break-even line chart: horizontal axis is customer count 0 to 12; vertical axis is cumulative year-one person-days 0 to 360. Continued customization costs 30n and productization costs 140 + 8n; the lines cross at about 6.36 customers and 190.9 person-days, rounding up to 7 customers. The right panel lists parameters P 120 person-days, M 20 per year, L 30, C 8 and the formula n* = (P + M) / (L − C), plus a 3-year threshold of about 2.73 customers and comparisons at n = 3, 7, and 12',
      caption:
        'Year-one customization costs 30n person-days; productization costs 120 + 20 + 8n = 140 + 8n. They intersect at n ≈ 6.36, which rounds up to 7 customers. At n = 3, productization costs 164 person-days, 74 more than customization; at n = 12 it costs 236 and saves 124. If the capability is used for 3 years, the threshold falls to about 2.73, rounding up to 3 customers.',
      legendCustom: 'Customize 30n',
      legendProduct: 'Productize 140 + 8n',
      unit: 'YEAR 1 · PERSON-DAYS',
      xAxis: 'customers using the capability (n)',
      yTicks: ['0', '100', '200', '300', '360'],
      callout1: 'n* ≈ 6.36 → 7 customers',
      callout2: 'intersection: ~190.9 person-days',
      panelTitle: 'Reuse break-even',
      formula: 'n* = (P + M) / (L − C)',
      params: [
        'P = 120 pd (abstract & build)',
        'M = 20 pd/yr (maintenance)',
        'L = 30 pd (one-off per customer)',
        'C = 8 pd (config per customer)',
      ],
      calc: 'n* = 140 / 22 ≈ 6.36',
      result: 'Year-one threshold: 7 customers',
      multiYear: '3-year life: n* ≈ 2.73 → 3 customers',
      table: ['n = 3: 164 vs 90, +74', 'n = 7: 196 vs 210, saves 14', 'n = 12: 236 vs 360, saves 124'],
    },
  )

  const x0 = 90
  const dx = 37.5
  const y0 = 295
  const yScale = 231 / 360
  const xOf = (n: number) => x0 + n * dx
  const yOf = (cost: number) => y0 - cost * yScale
  const intersectN = 140 / 22
  const intersectCost = 30 * intersectN
  const ix = xOf(intersectN)
  const iy = yOf(intersectCost)

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={368}>
      <line x1={90} y1={22} x2={108} y2={22} stroke="var(--ni-amber)" strokeWidth={1.8} />
      <text x={114} y={26} fontSize={9.8} fill="var(--ni-muted)">
        {L.legendCustom}
      </text>
      <line x1={270} y1={22} x2={288} y2={22} stroke="var(--ni-mint)" strokeWidth={1.8} />
      <text x={294} y={26} fontSize={9.8} fill="var(--ni-muted)">
        {L.legendProduct}
      </text>
      <text x={540} y={26} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)" className="art-fig-mono">
        {L.unit}
      </text>

      {[0, 100, 200, 300].map((tick, i) => (
        <g key={tick}>
          <line x1={90} y1={yOf(tick)} x2={540} y2={yOf(tick)} stroke="var(--ni-line)" strokeOpacity={0.4} />
          <text
            x={82}
            y={yOf(tick) + 3}
            fontSize={9.5}
            textAnchor="end"
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {L.yTicks[i]}
          </text>
        </g>
      ))}
      <line x1={90} y1={yOf(360)} x2={540} y2={yOf(360)} stroke="var(--ni-line)" strokeOpacity={0.4} />
      <text x={82} y={yOf(360) + 3} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)" className="art-fig-mono">
        {L.yTicks[4]}
      </text>
      <line x1={90} y1={y0} x2={540} y2={y0} stroke="var(--ni-line)" strokeOpacity={0.65} />
      {[0, 2, 4, 6, 8, 10, 12].map((n) => (
        <text
          key={n}
          x={xOf(n)}
          y={313}
          fontSize={9.5}
          textAnchor="middle"
          fill="var(--ni-muted)"
          className="art-fig-mono"
        >
          {n}
        </text>
      ))}
      <text x={315} y={340} fontSize={10.5} textAnchor="middle" fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      <line x1={xOf(0)} y1={yOf(0)} x2={xOf(12)} y2={yOf(360)} stroke="var(--ni-amber)" strokeWidth={1.8} />
      <line x1={xOf(0)} y1={yOf(140)} x2={xOf(12)} y2={yOf(236)} stroke="var(--ni-mint)" strokeWidth={1.8} />
      <line x1={ix} y1={iy} x2={ix} y2={y0} stroke="var(--ni-line)" strokeOpacity={0.65} strokeDasharray="4 4" />
      <circle cx={ix} cy={iy} r={4} fill="var(--ni-mint)" />
      <line x1={300} y1={142} x2={326} y2={169} stroke="var(--ni-amber)" strokeOpacity={0.65} strokeDasharray="3 3" />
      <rect
        x={104}
        y={108}
        width={196}
        height={44}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={114} y={127} fontSize={11} fill="var(--ni-ink)">
        {L.callout1}
      </text>
      <text x={114} y={144} fontSize={9.5} fill="var(--ni-muted)">
        {L.callout2}
      </text>

      <rect x={592} y={54} width={284} height={302} fill="var(--ni-panel)" stroke="var(--ni-line)" />
      <text x={608} y={80} fontSize={11.5} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>
      <text x={608} y={106} fontSize={12.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.formula}
      </text>
      {L.params.map((line, i) => (
        <text key={line} x={608} y={130 + i * 18} fontSize={9.8} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
      <text x={608} y={212} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.calc}
      </text>
      <text x={608} y={232} fontSize={10.5} fill="var(--ni-ink)">
        {L.result}
      </text>
      <text x={608} y={252} fontSize={9.8} fill="var(--ni-muted)">
        {L.multiYear}
      </text>
      <line x1={608} y1={266} x2={860} y2={266} stroke="var(--ni-line)" strokeOpacity={0.45} />
      {L.table.map((line, i) => (
        <text key={line} x={608} y={286 + i * 20} fontSize={9.6} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
