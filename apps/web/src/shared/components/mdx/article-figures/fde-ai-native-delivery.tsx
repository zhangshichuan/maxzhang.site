import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-ai-native-delivery.
 *
 * 1. FdeNativeDeliveryLoopFigure — seven-step field delivery loop with the AI draft and the human sign-off on every step, plus a return arrow from field verification to requirements (FIG. 1.1).
 * 2. FdeNativeReviewGateFigure — nine verification gates from AI-generated diff to production, each with evidence and exit condition, and a red failure rail routing to AI fix / human rewrite / revert (FIG. 4.1).
 */

interface StepCopy {
  name: string
  ai: [string, string]
  human: [string, string]
}

interface GateCopy {
  name: string
  evidence: string
  exit: string
}

interface RouteCopy {
  title: string
  detail: string
}

export function FdeNativeDeliveryLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '现场交付循环',
      title: '七个步骤：AI 可以起草什么，人负责验证与签字',
      label:
        '现场交付循环图：七个步骤依次为访谈与需求、原型与脚手架、适配胶水代码、测试与文档、人工审查、现场验证、沉淀模板。每一步同时标出 AI 可以起草的产出物与人负责验证或签字的动作。上排为第 1 至 4 步，下排从右到左为第 5 至 7 步；琥珀色虚线从现场验证回到访谈与需求，表示现场发现回流到需求。',
      caption:
        '上排从左到右读第 1 至 4 步，再沿箭头转到下排从右到左的第 5 至 7 步。每张卡片分两段：薄荷色标签列出 AI 可以起草的产出物，琥珀色标签列出人负责验证或签字的动作。琥珀色虚线从现场验证回到访谈与需求，表示现场发现会改写需求与范围；沉淀模板把一次交付的经验带到下一个客户。',
      aiLegend: 'AI 可以起草',
      humanLegend: '人负责验证/签字',
      topNote: '每一步都写清 AI 产出物与人的签字动作',
      aiLabel: 'AI 可以起草',
      humanLabel: '人负责验证/签字',
      steps: [
        {
          name: '访谈与需求',
          ai: ['访谈提纲与问题清单', '需求摘要初稿'],
          human: ['确认问题与成功基线', '冻结范围与签字'],
        },
        {
          name: '原型与脚手架',
          ai: ['页面与目录骨架', '示例数据脚本'],
          human: ['技术选型与依赖白名单', '确认原型可运行'],
        },
        {
          name: '适配胶水代码',
          ai: ['API 适配器草稿', 'SQL 与字段映射'],
          human: ['接口契约与权限核对', '错误处理与注入检查'],
        },
        {
          name: '测试与文档',
          ai: ['测试夹具与边界样例', '部署与操作文档初稿'],
          human: ['用例覆盖与期望值', '命令与事实核对'],
        },
        {
          name: '人工审查',
          ai: ['差异摘要与风险清单', '缺失测试提示'],
          human: ['代码审查与行为核对', '安全与许可确认'],
        },
        {
          name: '现场验证',
          ai: ['冒烟脚本与检查表', '问题归类草稿'],
          human: ['客户环境验证签字', '回滚与验收确认'],
        },
        {
          name: '沉淀模板',
          ai: ['模板与示例整理', '复盘纪要初稿'],
          human: ['脱敏与许可证检查', '模板入库评审'],
        },
      ] as StepCopy[],
      returnLabel: '现场验证的发现回流到需求',
      bottomNote: '沉淀模板把一次交付的经验带到下一个客户。',
    },
    {
      kicker: 'Field delivery loop',
      title: 'Seven steps: what AI drafts and what a human verifies or signs',
      label:
        'Field delivery loop figure: seven steps in order are interviews and requirements, prototype and scaffolding, glue and adapter code, tests and documentation, human review, field verification, and template capture. Every step shows the artifact AI may draft and the action a human verifies or signs. Steps 1 to 4 run left to right on the top row; steps 5 to 7 run right to left on the bottom row. An amber dashed arrow returns from field verification to interviews and requirements, showing that field findings flow back into requirements.',
      caption:
        'Read steps 1 to 4 left to right on the top row, then follow the arrows to steps 5 to 7 right to left on the bottom row. Each card has two parts: a mint label lists what AI may draft, and an amber label lists what a human verifies or signs. The amber dashed arrow from field verification back to interviews and requirements shows that field findings rewrite requirements and scope; template capture carries lessons from one engagement to the next customer.',
      aiLegend: 'AI drafts',
      humanLegend: 'Human verifies / signs',
      topNote: 'Every step names the AI draft and the human sign-off',
      aiLabel: 'AI drafts',
      humanLabel: 'Human verifies / signs',
      steps: [
        {
          name: 'Interviews & requirements',
          ai: ['Interview guide and questions', 'Requirement summary draft'],
          human: ['Confirm problem and baseline', 'Freeze scope and sign off'],
        },
        {
          name: 'Prototype & scaffolding',
          ai: ['Page and folder skeleton', 'Sample data scripts'],
          human: ['Tech choices and allowlist', 'Confirm prototype runs'],
        },
        {
          name: 'Glue & adapter code',
          ai: ['API adapter draft', 'SQL and field mapping'],
          human: ['API contract and permissions', 'Error handling and injection'],
        },
        {
          name: 'Tests & documentation',
          ai: ['Test fixtures, edge cases', 'Deploy and runbook draft'],
          human: ['Coverage and expected values', 'Verify commands and facts'],
        },
        {
          name: 'Human review',
          ai: ['Diff summary and risk list', 'Missing-test prompts'],
          human: ['Code review, behavior check', 'Security and license sign-off'],
        },
        {
          name: 'Field verification',
          ai: ['Smoke script and checklist', 'Issue triage draft'],
          human: ['Customer-env sign-off', 'Rollback and acceptance check'],
        },
        {
          name: 'Template capture',
          ai: ['Template and example tidy-up', 'Retro notes draft'],
          human: ['Redaction and license check', 'Template review and intake'],
        },
      ] as StepCopy[],
      returnLabel: 'Field findings return to requirements',
      bottomNote: 'Template capture carries lessons from one engagement to the next customer.',
    },
  )

  const cardW = 200
  const cardH = 164
  const topY = 54
  const bottomY = 282
  const topXs = [24, 244, 464, 684]
  const bottomXs = [684, 464, 244]

  const renderCard = (step: StepCopy, index: number, x: number, y: number) => (
    <g key={step.name}>
      <rect x={x} y={y} width={cardW} height={cardH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <rect x={x} y={y} width={cardW} height={28} fill="var(--ni-muted)" fillOpacity={0.12} />
      <text x={x + 12} y={y + 19} fontSize={12} fill="var(--ni-ink)">
        {step.name}
      </text>
      <text
        x={x + cardW - 12}
        y={y + 19}
        fontSize={10}
        textAnchor="end"
        fill="var(--ni-muted)"
        className="art-fig-mono"
      >
        {String(index + 1).padStart(2, '0')}
      </text>

      <rect
        x={x + 10}
        y={y + 38}
        width={150}
        height={17}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={x + 18} y={y + 50} fontSize={9.5} fill="var(--ni-mint)">
        {L.aiLabel}
      </text>
      <text x={x + 12} y={y + 71} fontSize={10} fill="var(--ni-ink)">
        {step.ai[0]}
      </text>
      <text x={x + 12} y={y + 84} fontSize={10} fill="var(--ni-ink)">
        {step.ai[1]}
      </text>

      <rect
        x={x + 10}
        y={y + 98}
        width={150}
        height={17}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={x + 18} y={y + 110} fontSize={9.5} fill="var(--ni-amber)">
        {L.humanLabel}
      </text>
      <text x={x + 12} y={y + 131} fontSize={10} fill="var(--ni-ink)">
        {step.human[0]}
      </text>
      <text x={x + 12} y={y + 144} fontSize={10} fill="var(--ni-ink)">
        {step.human[1]}
      </text>
    </g>
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={560}>
      <ArrowDefs id="fde-native-loop" />

      <rect
        x={24}
        y={18}
        width={14}
        height={12}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={44} y={28} fontSize={10} fill="var(--ni-mint)">
        {L.aiLegend}
      </text>
      <rect
        x={176}
        y={18}
        width={14}
        height={12}
        fill="var(--ni-amber)"
        fillOpacity={0.2}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={196} y={28} fontSize={10} fill="var(--ni-amber)">
        {L.humanLegend}
      </text>
      <text x={876} y={28} fontSize={10} textAnchor="end" fill="var(--ni-muted)">
        {L.topNote}
      </text>

      {[0, 1, 2].map((i) => (
        <SvgArrow
          key={i}
          id="fde-native-loop"
          d={`M ${topXs[i] + cardW} 136 L ${topXs[i + 1] - 2} 136`}
          tone="mint"
          width={1.4}
        />
      ))}
      <SvgArrow id="fde-native-loop" d="M 784 220 L 784 280" tone="mint" width={1.4} />
      {[0, 1].map((i) => (
        <SvgArrow
          key={i}
          id="fde-native-loop"
          d={`M ${bottomXs[i]} 364 L ${bottomXs[i + 1] + cardW + 2} 364`}
          tone="mint"
          width={1.4}
        />
      ))}
      <SvgArrow id="fde-native-loop" d="M 564 448 L 564 490 L 124 490 L 124 222" tone="amber" dashed opacity={0.65} />
      <text x={344} y={482} fontSize={9.5} textAnchor="middle" fill="var(--ni-amber)">
        {L.returnLabel}
      </text>

      {L.steps.slice(0, 4).map((step, i) => renderCard(step, i, topXs[i], topY))}
      {L.steps.slice(4).map((step, i) => renderCard(step, i + 4, bottomXs[i], bottomY))}

      <text x={24} y={534} fontSize={10} fill="var(--ni-muted)">
        {L.bottomNote}
      </text>
    </FigureFrame>
  )
}

export function FdeNativeReviewGateFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '验证门禁',
      title: '从 AI 生成的 diff 到生产：九道门禁与失败分流',
      label:
        '验证门禁流水线图：从 AI 生成的 diff 到生产共九道门禁，自上而下依次为类型检查、静态检查、单元测试、集成与端到端、评测回归、密钥扫描、许可证与依赖检查、人工审查、现场冒烟。每行列出证据物与退出条件。右侧红色虚线把任一环节的失败引向底部的失败分流，包含 AI 修复、人工重写与回滚三条路径；客户侧改动的九道门禁全部必须通过，没有可选项。',
      caption:
        '按编号自上而下读九道门禁：每行列出证据物与退出条件，右侧红色虚线表示失败回流。任一环节失败时按原因选择一条路径：小范围、可复现的失败交给 AI 修复；权限、迁移与安全逻辑由人工重写；无法解释或证据不足时回滚。客户侧改动没有可选门禁，九道门禁全部通过才能进入生产。',
      topLeft: '输入：AI 生成的 diff · 客户侧改动九道门禁全部必过',
      topRight: '通过 → 进入生产',
      headers: ['门禁', '证据物', '退出条件'],
      gates: [
        { name: '类型检查 typecheck', evidence: '类型检查命令输出', exit: '零错误，无新增忽略' },
        { name: '静态检查 lint', evidence: 'lint 与格式检查日志', exit: '零错误，警告逐条处理' },
        { name: '单元测试 unit', evidence: '单元测试报告与覆盖率', exit: '全部通过，关键分支覆盖' },
        { name: '集成 / 端到端 e2e', evidence: '集成与端到端运行记录', exit: '主路径通过，失败可复现' },
        { name: '评测回归 eval regression', evidence: '固定评测集对比报告', exit: '主指标不回退，红线为零' },
        { name: '密钥扫描 secret scan', evidence: '密钥与敏感信息扫描结果', exit: '零密钥，零真实个人信息' },
        { name: '许可证与依赖 license/deps', evidence: '依赖清单与许可证清单', exit: '无许可冲突，依赖已批准' },
        { name: '人工审查 human review', evidence: '审查记录与签字', exit: '业务与技术审查人签字' },
        { name: '现场冒烟 field smoke test', evidence: '客户环境冒烟记录与回滚演练', exit: '真实环境通过，回滚可用' },
      ] as GateCopy[],
      routeTitle: '任一环节失败 → 失败分流（按原因选择一条路径）',
      routes: [
        { title: 'AI 修复', detail: '小范围、可复现的失败' },
        { title: '人工重写', detail: '权限、迁移、安全逻辑' },
        { title: '回滚', detail: '无法解释或证据不足' },
      ] as RouteCopy[],
    },
    {
      kicker: 'Verification gates',
      title: 'From AI-generated diff to production: nine gates and failure routing',
      label:
        'Verification gate pipeline figure: nine gates run from an AI-generated diff to production, top to bottom: typecheck, lint, unit tests, integration and e2e, eval regression, secret scan, license and dependency check, human review, and field smoke test. Each row lists evidence and exit condition. A red dashed rail on the right routes any failed gate to failure routing at the bottom, with three paths: AI fix, human rewrite, and revert. All nine gates are required for client-side changes; none is optional.',
      caption:
        'Read the nine gates top to bottom by number: each row lists evidence and exit condition, and the red dashed rail on the right shows failure routing. When any gate fails, choose one path by cause: small, reproducible failures go to AI fix; permissions, migrations, and safety logic go to human rewrite; unexplainable changes or missing evidence trigger revert. No gate is optional for client-side changes; production requires all nine gates to pass.',
      topLeft: 'Input: AI-generated diff · all nine gates required for client-side changes',
      topRight: 'Pass → production',
      headers: ['Gate', 'Evidence', 'Exit condition'],
      gates: [
        { name: 'Typecheck', evidence: 'Typecheck command output', exit: 'Zero errors, no new suppressions' },
        { name: 'Lint', evidence: 'Lint and format check log', exit: 'Zero errors, warnings triaged' },
        { name: 'Unit tests', evidence: 'Unit test report and coverage', exit: 'All pass, key branches covered' },
        {
          name: 'Integration / e2e',
          evidence: 'Integration and e2e run log',
          exit: 'Happy paths pass, failures reproducible',
        },
        {
          name: 'Eval regression',
          evidence: 'Fixed eval set diff report',
          exit: 'Primary metric holds, red lines zero',
        },
        { name: 'Secret scan', evidence: 'Secret and sensitive-data scan', exit: 'No keys, no real personal data' },
        {
          name: 'License & dependencies',
          evidence: 'Dependency and license inventory',
          exit: 'No license conflict, deps approved',
        },
        { name: 'Human review', evidence: 'Review record and sign-off', exit: 'Business and security owners sign' },
        {
          name: 'Field smoke test',
          evidence: 'Customer smoke and rollback log',
          exit: 'Real environment passes, rollback works',
        },
      ] as GateCopy[],
      routeTitle: 'Any failed gate → failure routing (choose one path by cause)',
      routes: [
        { title: 'AI fix', detail: 'Small, reproducible failures' },
        { title: 'Human rewrite', detail: 'Auth, migrations, safety logic' },
        { title: 'Revert', detail: 'Unexplainable or missing evidence' },
      ] as RouteCopy[],
    },
  )

  const rowStart = 54
  const rowStep = 54
  const rowH = 46
  const railX = 868
  const routeXs = [44, 314, 584]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={664}>
      <ArrowDefs id="fde-native-review-gate" />

      <text x={24} y={28} fontSize={10} fill="var(--ni-muted)">
        {L.topLeft}
      </text>
      <text x={876} y={28} fontSize={10} textAnchor="end" fill="var(--ni-mint)">
        {L.topRight}
      </text>

      <text x={64} y={46} fontSize={9.5} fill="var(--ni-muted)">
        {L.headers[0]}
      </text>
      <text x={282} y={46} fontSize={9.5} fill="var(--ni-muted)">
        {L.headers[1]}
      </text>
      <text x={572} y={46} fontSize={9.5} fill="var(--ni-muted)">
        {L.headers[2]}
      </text>

      {L.gates.map((gate, i) => {
        const y = rowStart + i * rowStep
        const cy = y + rowH / 2
        return (
          <g key={gate.name}>
            <rect x={24} y={y} width={816} height={rowH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={40} y={cy + 4} fontSize={10.5} textAnchor="middle" fill="var(--ni-muted)" className="art-fig-mono">
              {i + 1}
            </text>
            <text x={64} y={cy + 4} fontSize={11.5} fill="var(--ni-ink)">
              {gate.name}
            </text>
            <text x={282} y={cy + 4} fontSize={10} fill="var(--ni-ink)">
              {gate.evidence}
            </text>
            <text x={572} y={cy + 4} fontSize={10} fill="var(--ni-ink)">
              {gate.exit}
            </text>
            <SvgArrow
              id="fde-native-review-gate"
              d={`M 840 ${cy} L ${railX} ${cy}`}
              tone="red"
              dashed
              opacity={0.65}
              marker={false}
            />
          </g>
        )
      })}

      <SvgArrow
        id="fde-native-review-gate"
        d={`M ${railX} ${rowStart + rowH / 2} L ${railX} 552`}
        tone="red"
        dashed
        opacity={0.65}
      />

      <rect
        x={24}
        y={556}
        width={860}
        height={86}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={40} y={580} fontSize={11} fill="var(--ni-red)">
        {L.routeTitle}
      </text>
      {L.routes.map((route, i) => {
        const tone = i === 0 ? 'mint' : i === 1 ? 'amber' : 'red'
        const x = routeXs[i]
        return (
          <g key={route.title}>
            <rect
              x={x}
              y={592}
              width={256}
              height={36}
              fill={`var(--ni-${tone})`}
              fillOpacity={0.12}
              stroke={`var(--ni-${tone})`}
              strokeOpacity={0.45}
            />
            <text x={x + 10} y={607} fontSize={10.5} fill={`var(--ni-${tone})`}>
              {route.title}
            </text>
            <text x={x + 10} y={621} fontSize={9.5} fill="var(--ni-ink)">
              {route.detail}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}
