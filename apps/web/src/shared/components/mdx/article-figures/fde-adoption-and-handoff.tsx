import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-adoption-and-handoff.
 *
 * 1. FdeAdoptStakeholderTiersFigure — four stakeholder tiers (management, business champions, frontline users, IT ops and admins) with what each tier cares about, training goal, format, material, and success signal, plus mandate, train-the-trainer, escalation, and IT support arrows (FIG. 2.1).
 * 2. FdeAdoptHandoffLoopFigure — the handover loop from FDE to business champion, customer admin and IT ops, and steady state, with six exit gates and the return path from adoption feedback into the asset and product backlog (FIG. 7.1).
 */

interface StakeholderTier {
  n: string
  name: string
  role: string
  fields: string[]
}

interface HandoffStage {
  n: string
  title: string
  lines: string[]
  accent?: boolean
}

interface HandoffGate {
  code: string
  lines: string[]
}

export function FdeAdoptStakeholderTiersFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '四层角色培训',
      title: '四层角色：关注点、培训目标、形式、材料与成功信号',
      label:
        '四层角色培训图：管理层、业务骨干、一线使用者、IT 运维与管理员四张卡片，每张列出关注点、培训目标、形式、材料与成功信号。箭头标出授权、带教、一线升级与 IT 支持路径：管理层给业务骨干授权与目标，业务骨干用 train-the-trainer 与跟岗带教一线使用者，一线问题先问业务骨干，业务骨干把权限、缺陷与工单交给 IT 运维与管理员，IT 运维与管理员为一线使用者提供账号与部署支持。',
      caption:
        '四层角色各有不同的关注点、培训目标、形式、材料与成功信号。箭头表示授权、带教、一线升级与 IT 支持路径；成功信号为假设示例，可按项目替换，培训与演练记录作为交接证据留档。',
      topLeft: '箭头：授权、带教、升级与支持路径',
      topRight: '假设示例',
      fieldLabels: ['关注点', '培训目标', '形式', '材料', '成功信号'],
      tiers: [
        {
          n: '01',
          name: '管理层',
          role: '发起人 · 决策者',
          fields: [
            '投入产出、风险与进度',
            '看懂指标，能定范围与资源',
            '60 分钟决策简报 + 月度复盘',
            '一页价值指标卡、验收报告',
            '指定业务负责人并参加复盘',
          ],
        },
        {
          n: '02',
          name: '业务骨干',
          role: '超级用户 · 带教人',
          fields: [
            '流程变化、答疑与带教',
            '能独立带教并处理一线问题',
            'train-the-trainer 工作坊 + 跟岗',
            '带教手册、FAQ、权限矩阵',
            '独立完成一次带教与答疑',
          ],
        },
        {
          n: '03',
          name: '一线使用者',
          role: '日常任务执行者',
          fields: [
            '少点几次、少出错、少返工',
            '独立完成日常任务与回退',
            '跟岗、配对练习与情景演练',
            'quickstart、任务卡、短 FAQ',
            '无需帮助完成目标任务',
          ],
        },
        {
          n: '04',
          name: 'IT 运维与管理员',
          role: '账号 · 部署 · 监控',
          fields: [
            '账号权限、部署监控与故障',
            '独立部署、监控与恢复',
            '运维演练、故障注入与交接',
            '运行手册、回滚步骤与告警清单',
            '独立完成一次回滚与恢复',
          ],
        },
      ] as StakeholderTier[],
      arrows: {
        mandate: '授权 · 目标',
        train: 'train-the-trainer · 跟岗带教',
        firstLine: '一线问题先问骨干',
        tickets: '权限 · 缺陷 · 工单',
        escalate: ['故障 · 权限升级'],
        support: ['账号 · 部署支持'],
      },
      notes: [
        '箭头表示带教与升级：管理层给授权与目标，业务骨干带教一线使用者并处理一线问题，IT 运维与管理员支持账号、部署与故障。',
        'IT 运维与管理员承接交接：运行手册、监控告警、回滚步骤与账号权限都需演练一次。',
        '成功信号与形式为假设示例，可按项目调整；培训记录与演练结果作为交接证据留档。',
      ],
    },
    {
      kicker: 'Tiered training',
      title: 'Four tiers: what each cares about, training goal, format, material, and success signal',
      label:
        'Tiered training diagram: four cards for management, business champions, frontline users, and IT ops and admins, each listing what the tier cares about, its training goal, format, material, and success signal. Arrows show the mandate, coaching, first-line escalation, and IT support paths: management sets the mandate and goals for champions, champions use train-the-trainer and shadowing with frontline users, frontline questions go to champions first, champions file access, defect, and ticket requests with IT ops, and IT ops supports frontline users with accounts and deployment.',
      caption:
        'Each tier has a different focus, training goal, format, material, and success signal. Arrows show the mandate, coaching, first-line escalation, and IT support paths; success signals are hypothetical examples to replace per project, and training and drill records are kept as handover evidence.',
      topLeft: 'Arrows: mandate, coaching, escalation, and support',
      topRight: 'Hypothetical example',
      fieldLabels: ['Cares about', 'Training goal', 'Format', 'Materials', 'Success signal'],
      tiers: [
        {
          n: '01',
          name: 'Management',
          role: 'Sponsor · decisions',
          fields: [
            'ROI, risk, and timeline',
            'Read metrics; set scope and resources',
            '60-min decision brief, monthly review',
            'One-page value card, acceptance report',
            'Names an owner; attends reviews',
          ],
        },
        {
          n: '02',
          name: 'Business champions',
          role: 'Super users · coaches',
          fields: [
            'Workflow change; peer support',
            'Train others; resolve first-line questions',
            'Train-the-trainer workshop, shadowing',
            'Coaching guide, FAQ, permission matrix',
            'Runs one training and Q&A alone',
          ],
        },
        {
          n: '03',
          name: 'Frontline users',
          role: 'Daily task owners',
          fields: [
            'Fewer clicks, errors, and rework',
            'Complete daily tasks and fallback alone',
            'Shadowing, paired practice, drills',
            'Quickstart, task cards, short FAQ',
            'Finishes target tasks unaided',
          ],
        },
        {
          n: '04',
          name: 'IT ops & admins',
          role: 'Accounts · deploy · monitor',
          fields: [
            'Access, deployment, monitoring, incidents',
            'Deploy, monitor, and recover alone',
            'Ops drills, failure injection, handover',
            'Runbook, rollback steps, alert list',
            'Completes one rollback and recovery',
          ],
        },
      ] as StakeholderTier[],
      arrows: {
        mandate: 'mandate · goals',
        train: 'train-the-trainer · shadowing',
        firstLine: 'first-line questions to champions',
        tickets: 'access · defects · tickets',
        escalate: ['escalate', 'incidents'],
        support: ['accounts · deploy'],
      },
      notes: [
        'Arrows: management sets the mandate; champions coach frontline users; IT ops supports accounts, deployment, and incidents.',
        'IT ops takes over the runbook, monitoring and alerts, rollback steps, and account administration; each is rehearsed once.',
        'Success signals and formats are hypothetical examples; keep training and drill records as handover evidence.',
      ],
    },
  )

  const cardW = 378
  const cardH = 204
  const positions = [
    { x: 24, y: 56 },
    { x: 498, y: 56 },
    { x: 24, y: 322 },
    { x: 498, y: 322 },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={620}>
      <ArrowDefs id="fde-adopt-tiers" />

      <text x={24} y={32} fontSize={9.5} fill="var(--ni-muted)">
        {L.topLeft}
      </text>
      <text x={876} y={32} fontSize={9.5} textAnchor="end" fill="var(--ni-amber)">
        {L.topRight}
      </text>

      {L.tiers.map((tier, ti) => {
        const { x, y } = positions[ti]
        return (
          <g key={tier.n}>
            <rect x={x} y={y} width={cardW} height={cardH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={cardW} height={34} fill="var(--ni-mint)" fillOpacity={0.12} />
            <line x1={x} y1={y + 34} x2={x + cardW} y2={y + 34} stroke="var(--ni-mint)" strokeOpacity={0.45} />
            <text x={x + 12} y={y + 22} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
              {tier.n}
            </text>
            <text x={x + 40} y={y + 22} fontSize={11.5} fill="var(--ni-ink)">
              {tier.name}
            </text>
            <text x={x + cardW - 12} y={y + 22} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)">
              {tier.role}
            </text>
            {L.fieldLabels.map((label, fi) => {
              const rowTop = y + 34 + fi * 34
              return (
                <g key={label}>
                  {fi > 0 && (
                    <line
                      x1={x + 12}
                      y1={rowTop}
                      x2={x + cardW - 12}
                      y2={rowTop}
                      stroke="var(--ni-line)"
                      strokeOpacity={0.45}
                    />
                  )}
                  <text x={x + 12} y={rowTop + 21} fontSize={9.5} fill="var(--ni-muted)">
                    {label}
                  </text>
                  <text x={x + 88} y={rowTop + 21} fontSize={9.5} fill="var(--ni-ink)">
                    {tier.fields[fi]}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}

      <text x={450} y={140} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.arrows.mandate}
      </text>
      <SvgArrow id="fde-adopt-tiers" d="M 402 158 L 498 158" tone="mint" width={1.3} />

      <text x={445} y={274} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.arrows.train}
      </text>
      <SvgArrow id="fde-adopt-tiers" d="M 560 260 L 560 284 L 330 284 L 330 322" tone="mint" width={1.3} />

      <text x={420} y={318} fontSize={9.5} textAnchor="middle" fill="var(--ni-amber)">
        {L.arrows.firstLine}
      </text>
      <SvgArrow id="fde-adopt-tiers" d="M 220 322 L 220 304 L 620 304 L 620 260" tone="amber" width={1.3} />

      <text x={654} y={294} fontSize={9.5} fill="var(--ni-amber)">
        {L.arrows.tickets}
      </text>
      <SvgArrow id="fde-adopt-tiers" d="M 640 260 L 640 322" tone="amber" width={1.3} />

      {L.arrows.escalate.map((line, i) => (
        <text
          key={line}
          x={450}
          y={416 - 14 - (L.arrows.escalate.length - 1 - i) * 12}
          fontSize={9.5}
          textAnchor="middle"
          fill="var(--ni-amber)"
        >
          {line}
        </text>
      ))}
      <SvgArrow id="fde-adopt-tiers" d="M 402 416 L 498 416" tone="amber" width={1.3} />

      <SvgArrow id="fde-adopt-tiers" d="M 498 470 L 402 470" tone="mint" width={1.3} />
      {L.arrows.support.map((line, i) => (
        <text
          key={line}
          x={450}
          y={488 + (i - (L.arrows.support.length - 1)) * 12}
          fontSize={9.5}
          textAnchor="middle"
          fill="var(--ni-mint)"
        >
          {line}
        </text>
      ))}

      {L.notes.map((line, i) => (
        <text key={line} x={24} y={558 + i * 18} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function FdeAdoptHandoffLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '交接闭环与退出检查门',
      title: '从 FDE 到稳态运行：六道退出检查门与采用反馈回流',
      label:
        '交接闭环图：上排从左到右为 FDE、业务骨干、客户管理员与 IT 运维、稳态运行四个阶段，箭头标出带教、交接与独立运行。中间一排是六道退出检查门：G1 运行手册已演练、G2 负责人已指定、G3 权限与账号已移交、G4 培训已完成、G5 验收已签字、G6 支持窗口已关闭。底部回流路径从稳态运行进入采用反馈，经分类去重进入资产与产品待办，再回到 FDE 进入下一轮交付。',
      caption:
        '上排是交接的四段责任：FDE 带教并交接，业务骨干承接流程与带教，客户管理员与 IT 运维按运行手册操作，最后进入客户独立运行的稳态。六道退出检查门全部通过才关闭交接；底部的回流路径把采用反馈带回资产与产品待办，让交接接到下一轮交付。',
      topRight: '假设示例',
      stages: [
        { n: '01', title: 'FDE', lines: ['交付、带教与交接', '保留支持窗口'] },
        { n: '02', title: '业务骨干', lines: ['承接流程与带教', '收集一线反馈'] },
        { n: '03', title: '客户管理员 / IT 运维', lines: ['账号、部署、监控与故障', '按运行手册操作'] },
        { n: '04', title: '稳态运行', lines: ['客户独立运行', '指标进入例行复盘'], accent: true },
      ] as HandoffStage[],
      stageArrows: ['带教', '交接', '独立'],
      gateTitle: '退出检查门：六项全部通过才关闭交接',
      gates: [
        { code: 'G1', lines: ['运行手册已演练'] },
        { code: 'G2', lines: ['负责人已指定'] },
        { code: 'G3', lines: ['权限与账号已移交'] },
        { code: 'G4', lines: ['培训已完成'] },
        { code: 'G5', lines: ['验收已签字'] },
        { code: 'G6', lines: ['支持窗口已关闭'] },
      ] as HandoffGate[],
      feedbackTitle: '采用反馈',
      feedbackLines: ['沉默用户、卡点与绕过', '指标与复盘记录'],
      backlogTitle: '资产与产品待办',
      backlogLines: ['模板、连接器、评测用例、SOP', '去重、排期、指定负责人'],
      triage: '分类 · 去重',
      nextRound: '进入下一轮交付',
      notes: [
        '退出检查门是通用清单，项目中的期限、指标与支持窗口为假设示例，按合同与验收口径替换。',
        '回流箭头把稳态运行中的采用反馈带入资产与产品待办，再回到 FDE 的下一轮交付，交接之后仍保持反馈通道。',
        '交接前逐项演练六道检查门：运行手册、负责人、权限账号、培训、验收与支持窗口关闭。',
      ],
    },
    {
      kicker: 'Handover loop and exit gates',
      title: 'From FDE to steady state: six exit gates and the adoption-feedback return path',
      label:
        'Handover loop diagram: the top row runs left to right through FDE, business champion, customer admin and IT ops, and steady state, with arrows for coaching, handover, and running solo. The middle row holds six exit gates: G1 runbook tested, G2 named owner, G3 access transferred, G4 training complete, G5 accepted, G6 support window closed. The bottom return path goes from steady state into adoption feedback, through triage and dedupe into the asset and product backlog, and back to the FDE for the next engagement.',
      caption:
        'The top row is the four handover responsibilities: the FDE trains and hands over, the business champion owns the workflow and coaches, the customer admin and IT ops run from the runbook, and the customer reaches steady state. All six exit gates must pass before handover closes; the bottom return path carries adoption feedback into the asset and product backlog so handover feeds the next engagement.',
      topRight: 'Hypothetical example',
      stages: [
        { n: '01', title: 'FDE', lines: ['Train and hand over', 'Keep a support window'] },
        { n: '02', title: 'Business champion', lines: ['Owns workflow, coaches', 'Gathers feedback'] },
        { n: '03', title: 'Admin / IT ops', lines: ['Accounts, deploy, alerts', 'Runs from the runbook'] },
        { n: '04', title: 'Steady state', lines: ['Customer runs it alone', 'Metrics in review'], accent: true },
      ] as HandoffStage[],
      stageArrows: ['coach', 'hand over', 'run solo'],
      gateTitle: 'Exit gates: all six pass before handover closes',
      gates: [
        { code: 'G1', lines: ['Runbook tested'] },
        { code: 'G2', lines: ['Named owner'] },
        { code: 'G3', lines: ['Access transferred'] },
        { code: 'G4', lines: ['Training complete'] },
        { code: 'G5', lines: ['Accepted'] },
        { code: 'G6', lines: ['Support window', 'closed'] },
      ] as HandoffGate[],
      feedbackTitle: 'Adoption feedback',
      feedbackLines: ['Silent users, friction, workarounds', 'Metrics and review notes'],
      backlogTitle: 'Asset & product backlog',
      backlogLines: ['Templates, connectors, eval cases, SOPs', 'Dedupe, prioritize, name an owner'],
      triage: 'triage · dedupe',
      nextRound: 'feeds next engagement',
      notes: [
        'Exit gates are a general checklist; deadlines, metrics, and support windows in a project are hypothetical examples.',
        'The return arrow carries adoption feedback from steady state into the asset and product backlog, then back to the FDE for the next engagement.',
        'Rehearse all six gates before handover: runbook, named owner, access, training, acceptance, and support window closed.',
      ],
    },
  )

  const stageX = [64, 272, 480, 688]
  const stageW = 152
  const stageH = 88
  const stageY = 52
  const gateW = 121
  const gateY = 176
  const gateH = 64

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={460}>
      <ArrowDefs id="fde-adopt-handoff" />

      <text x={876} y={30} fontSize={9.5} textAnchor="end" fill="var(--ni-amber)">
        {L.topRight}
      </text>

      {L.stages.map((stage, i) => {
        const x = stageX[i]
        return (
          <g key={stage.n}>
            <rect
              x={x}
              y={stageY}
              width={stageW}
              height={stageH}
              fill={stage.accent ? 'var(--ni-mint)' : 'var(--ni-bg)'}
              fillOpacity={stage.accent ? 0.12 : undefined}
              stroke={stage.accent ? 'var(--ni-mint)' : 'var(--ni-line)'}
              strokeOpacity={stage.accent ? 0.45 : undefined}
            />
            <text x={x + 10} y={stageY + 18} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {stage.n}
            </text>
            <text x={x + 10} y={stageY + 36} fontSize={11} fill="var(--ni-ink)">
              {stage.title}
            </text>
            {stage.lines.map((line, li) => (
              <text key={line} x={x + 10} y={stageY + 56 + li * 15} fontSize={9.5} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            {i < L.stages.length - 1 && (
              <>
                <text x={x + stageW + 28} y={stageY + 34} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
                  {L.stageArrows[i]}
                </text>
                <SvgArrow
                  id="fde-adopt-handoff"
                  d={`M ${x + stageW} ${stageY + 44} L ${stageX[i + 1]} ${stageY + 44}`}
                  tone="mint"
                  width={1.3}
                />
              </>
            )}
          </g>
        )
      })}

      <text x={64} y={164} fontSize={10} fill="var(--ni-muted)">
        {L.gateTitle}
      </text>
      <SvgArrow
        id="fde-adopt-handoff"
        d="M 452 140 L 452 176"
        tone="amber"
        width={1.1}
        dashed
        opacity={0.5}
        marker={false}
      />

      {L.gates.map((gate, i) => {
        const x = 64 + i * 131
        const single = gate.lines.length === 1
        return (
          <g key={gate.code}>
            <rect
              x={x}
              y={gateY}
              width={gateW}
              height={gateH}
              fill="var(--ni-amber)"
              fillOpacity={0.12}
              stroke="var(--ni-amber)"
              strokeOpacity={0.45}
            />
            <text x={x + 10} y={gateY + 19} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
              {gate.code}
            </text>
            {gate.lines.map((line, li) => (
              <text key={line} x={x + 10} y={gateY + (single ? 45 : 39) + li * 13} fontSize={9.5} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect
        x={64}
        y={292}
        width={356}
        height={76}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={76} y={314} fontSize={11.5} fill="var(--ni-ink)">
        {L.backlogTitle}
      </text>
      {L.backlogLines.map((line, i) => (
        <text key={line} x={76} y={334 + i * 16} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={590} y={292} width={250} height={76} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={602} y={314} fontSize={11.5} fill="var(--ni-ink)">
        {L.feedbackTitle}
      </text>
      {L.feedbackLines.map((line, i) => (
        <text key={line} x={602} y={334 + i * 16} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <text x={505} y={320} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.triage}
      </text>
      <SvgArrow id="fde-adopt-handoff" d="M 590 330 L 420 330" tone="mint" width={1.3} />

      <SvgArrow id="fde-adopt-handoff" d="M 840 96 L 852 96 L 852 330 L 840 330" tone="mint" width={1.3} />

      <text x={152} y={30} fontSize={9.5} fill="var(--ni-mint)">
        {L.nextRound}
      </text>
      <SvgArrow id="fde-adopt-handoff" d="M 64 330 L 40 330 L 40 34 L 140 34 L 140 52" tone="mint" width={1.3} />

      {L.notes.map((line, i) => (
        <text key={line} x={64} y={398 + i * 18} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
