import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-capability-training-handbook.
 *
 * 1. FdeTrainTwelveWeekFigure — the 12-week plan in three four-week phases (basics, technical delivery, closeout) with four weekly cells per phase, each phase lane's focus, capability and deliverable, and gate markers at weeks 4, 8 and 12 (FIG. 3.1).
 * 2. FdeTrainPortfolioEvidenceFigure — evidence-chain map pairing the six capabilities with their portfolio artifacts, where each artifact lives, and who can verify it (FIG. 5.1).
 */

interface TrainWeekCell {
  tag: string
  task: string
  detail: string[]
  deliverable: string[]
}

interface TrainPhaseLane {
  title: string
  weeks: string
  focus: string[]
  capability: string[]
  deliverable: string[]
  gate: string
  gateCode: string
  gateWhen: string
  cells: TrainWeekCell[]
}

interface PortfolioRow {
  n: string
  capability: string
  artifact: string[]
  locationTag: string
  location: string
  verifier: string[]
}

export function FdeTrainTwelveWeekFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '12 周训练安排',
      title: '12 周三个阶段：基本功、技术交付、交付与沉淀',
      label:
        '12 周训练时间图：分为三个阶段，每阶段 4 周。阶段一基本功（第 1–4 周）覆盖访谈定义与方案设计，交付访谈笔记、问题陈述、方案文档与合成数据集，第 4 周末设阶段门 G1；阶段二技术交付（第 5–8 周）覆盖开发集成与端到端交付，交付可运行仓库、适配层、部署清单与权限矩阵，第 8 周末设阶段门 G2；阶段三交付与沉淀（第 9–12 周）覆盖评测迭代与资产复用，交付评测报告、验收记录、交接包与复盘，第 12 周末设阶段门 G3。每个阶段左侧列出重点、能力与交付物，右侧四个格子是当周任务、说明与产出。顶部标注假设示例：每周 6–8 小时，12 周合计约 72–96 小时。',
      caption:
        '横轴为第 1–12 周，每个阶段 4 周：左侧列出该阶段的重点、覆盖能力与交付物，右侧四个格子是当周任务与产出，阶段末的菱形为阶段门 G1–G3。每周 6–8 小时与每阶段约 24–32 小时为假设示例，可按可支配时间同比例缩放。',
      topLeft: '假设示例：每周 6–8 小时 · 12 周合计约 72–96 小时',
      topRight: 'G1 / G2 / G3：阶段门（看证据）',
      budget: '6–8 h',
      phases: [
        {
          title: '阶段一 · 基本功',
          weeks: '第 1–4 周 · 约 24–32 h',
          focus: ['重点：访谈 · 问题界定', '方案设计 · 数据基础'],
          capability: ['能力：访谈定义', '方案设计'],
          deliverable: ['交付：访谈笔记 · 问题陈述', '方案取舍表 · 数据字典'],
          gate: '门 G1',
          gateCode: 'G1',
          gateWhen: 'W4 末',
          cells: [
            { tag: 'W1', task: '访谈练习', detail: ['同伴模拟访谈', '整理行为证据'], deliverable: ['→ 访谈笔记'] },
            {
              tag: 'W2',
              task: '问题界定',
              detail: ['写问题陈述与范围', '标出基线与不做项'],
              deliverable: ['→ 问题陈述 · 范围备忘'],
            },
            {
              tag: 'W3',
              task: '方案设计',
              detail: ['数据流与部署拓扑', '两种备选与取舍'],
              deliverable: ['→ 方案文档 · 取舍表'],
            },
            {
              tag: 'W4',
              task: '数据基础',
              detail: ['合成数据集与字典', '字段口径与权限'],
              deliverable: ['→ 合成数据集 · 数据字典'],
            },
          ],
        },
        {
          title: '阶段二 · 技术交付',
          weeks: '第 5–8 周 · 约 24–32 h',
          focus: ['重点：RAG/Agent 样板', '适配层 · 私有部署'],
          capability: ['能力：开发集成', '端到端交付'],
          deliverable: ['交付：可运行仓库 · 适配层', '部署清单 · 运行手册初稿'],
          gate: '门 G2',
          gateCode: 'G2',
          gateWhen: 'W8 末',
          cells: [
            {
              tag: 'W5',
              task: 'RAG/Agent 样板',
              detail: ['搭最小可运行切片', '跑通问答或工具调用'],
              deliverable: ['→ 仓库 · 演示脚本'],
            },
            {
              tag: 'W6',
              task: '集成适配层',
              detail: ['工具 schema 与错误', '只读查询与权限'],
              deliverable: ['→ 适配层 · 工具清单'],
            },
            {
              tag: 'W7',
              task: '私有部署',
              detail: ['离线容器与配置', '日志与回滚步骤'],
              deliverable: ['→ 部署清单 · 手册初稿'],
            },
            {
              tag: 'W8',
              task: '联调与权限',
              detail: ['权限矩阵与演练', '拒绝写入验证'],
              deliverable: ['→ 联调记录 · 权限矩阵'],
            },
          ],
        },
        {
          title: '阶段三 · 交付与沉淀',
          weeks: '第 9–12 周 · 约 24–32 h',
          focus: ['重点：评测 · 验收', '交接 · 复盘沉淀'],
          capability: ['能力：评测迭代', '资产复用'],
          deliverable: ['交付：评测报告 · 交接包', '复盘记录 · 可复用资产'],
          gate: '门 G3',
          gateCode: 'G3',
          gateWhen: 'W12 末',
          cells: [
            {
              tag: 'W9',
              task: '评测集',
              detail: ['30–50 条样本与指标', '失败分类与归因'],
              deliverable: ['→ 评测集 · 评测报告'],
            },
            {
              tag: 'W10',
              task: '验收演练',
              detail: ['阈值与签字清单', '开一次模拟验收会'],
              deliverable: ['→ 验收清单 · 验收记录'],
            },
            {
              tag: 'W11',
              task: '交接',
              detail: ['培训材料与运行手册', '同伴独立操作一次'],
              deliverable: ['→ 交接包 · 运行手册'],
            },
            {
              tag: 'W12',
              task: '复盘沉淀',
              detail: ['写复盘与下一步', '整理可复用资产'],
              deliverable: ['→ 复盘记录 · 资产清单'],
            },
          ],
        },
      ] as TrainPhaseLane[],
      notes: [
        '阶段门看证据，不看日历。G1（W4 末）：问题陈述与一页方案可读，范围小到 4 周内能完成。',
        'G2（W8 末）：可运行切片、适配层与部署清单能在离线环境复现；G3（W12 末）：评测、验收、交接与复盘材料齐全。',
        '每周时间预算为假设示例（6–8 小时），每阶段 4 周约 24–32 小时，12 周合计约 72–96 小时。',
        '可按可支配时间同比例拉长或压缩，阶段门的内容保持不变。',
        '所有练习使用合成数据或公开数据，不接触真实客户数据与个人信息。',
      ],
    },
    {
      kicker: '12-week plan',
      title: 'Twelve weeks in three phases: basics, technical delivery, and closeout',
      label:
        '12-week training timeline: three phases of four weeks. Phase 1 Basics (weeks 1–4) covers problem framing and solution design, with interview notes, a problem statement, a design document, and a synthetic dataset as deliverables, and gate G1 at the end of week 4; Phase 2 Delivery (weeks 5–8) covers development and integration plus end-to-end delivery, with a running repo, adapter, deployment checklist, and permission matrix, and gate G2 at the end of week 8; Phase 3 Closeout (weeks 9–12) covers evaluation and iteration plus asset reuse, with an eval report, acceptance notes, a handover pack, and a retrospective, and gate G3 at the end of week 12. The left column of each phase lists focus, capability, and deliverables; the four cells on the right hold each week’s task, notes, and output. Top note: hypothetical example, 6–8 hours per week, about 72–96 hours over 12 weeks.',
      caption:
        'The axis runs from week 1 to week 12 in three four-week phases: the left column lists the focus, capabilities covered, and deliverables of each phase; the four cells on the right hold the weekly task and output; the diamond at the end of each phase marks gate G1–G3. The 6–8 hours per week and about 24–32 hours per phase are hypothetical examples and scale with available time.',
      topLeft: 'Hypothetical example: 6–8 h/week · 72–96 h over 12 weeks',
      topRight: 'G1 / G2 / G3: phase gates (evidence-based)',
      budget: '6–8 h',
      phases: [
        {
          title: 'Phase 1 · Basics',
          weeks: 'Weeks 1–4 · 24–32 h',
          focus: ['Focus: interviews,', 'framing, design, data'],
          capability: ['Capability: interviews', 'and solution design'],
          deliverable: ['Deliverables: interview', 'notes, problem statement'],
          gate: 'Gate G1',
          gateCode: 'G1',
          gateWhen: 'end W4',
          cells: [
            {
              tag: 'W1',
              task: 'Mock interview',
              detail: ['Peer role-play, 40 min', 'Capture behavior'],
              deliverable: ['→ interview notes'],
            },
            {
              tag: 'W2',
              task: 'Problem framing',
              detail: ['Write problem statement', 'Scope + baseline'],
              deliverable: ['→ statement + scope memo'],
            },
            {
              tag: 'W3',
              task: 'Solution design',
              detail: ['Data flow and topology', 'Two options + trade-offs'],
              deliverable: ['→ design doc', '→ trade-off table'],
            },
            {
              tag: 'W4',
              task: 'Data basics',
              detail: ['Synthetic data + dict', 'Fields and permissions'],
              deliverable: ['→ synthetic dataset', '→ data dictionary'],
            },
          ],
        },
        {
          title: 'Phase 2 · Delivery',
          weeks: 'Weeks 5–8 · 24–32 h',
          focus: ['Focus: RAG/Agent sample,', 'adapter, private deploy'],
          capability: ['Capability: development,', 'integration, delivery'],
          deliverable: ['Deliverables: repo,', 'deploy list, runbook'],
          gate: 'Gate G2',
          gateCode: 'G2',
          gateWhen: 'end W8',
          cells: [
            {
              tag: 'W5',
              task: 'RAG/Agent sample',
              detail: ['Minimal running slice', 'QA or tool call path'],
              deliverable: ['→ repo + demo script'],
            },
            {
              tag: 'W6',
              task: 'Integration adapter',
              detail: ['Tool schema + errors', 'Read-only query path'],
              deliverable: ['→ adapter + tool list'],
            },
            {
              tag: 'W7',
              task: 'Private deployment',
              detail: ['Offline containers, logs', 'Config and rollback'],
              deliverable: ['→ deploy list', '→ draft runbook'],
            },
            {
              tag: 'W8',
              task: 'Joint test + access',
              detail: ['Permission matrix', 'Deny-write drill'],
              deliverable: ['→ joint-test log', '→ permission matrix'],
            },
          ],
        },
        {
          title: 'Phase 3 · Closeout',
          weeks: 'Weeks 9–12 · 24–32 h',
          focus: ['Focus: evaluation,', 'acceptance, handover'],
          capability: ['Capability: evaluation', 'and asset reuse'],
          deliverable: ['Deliverables: eval', 'report, handover, retro'],
          gate: 'Gate G3',
          gateCode: 'G3',
          gateWhen: 'end W12',
          cells: [
            {
              tag: 'W9',
              task: 'Evaluation set',
              detail: ['30–50 samples + metrics', 'Failure taxonomy'],
              deliverable: ['→ eval set + eval report'],
            },
            {
              tag: 'W10',
              task: 'Acceptance drill',
              detail: ['Thresholds + checklist', 'Mock acceptance review'],
              deliverable: ['→ acceptance checklist', '→ mock review notes'],
            },
            {
              tag: 'W11',
              task: 'Handover',
              detail: ['Training + runbook', 'Peer runs it solo'],
              deliverable: ['→ handover pack', '→ runbook'],
            },
            {
              tag: 'W12',
              task: 'Retrospective',
              detail: ['Write retro + next steps', 'Package reusable assets'],
              deliverable: ['→ retrospective', '→ asset list'],
            },
          ],
        },
      ] as TrainPhaseLane[],
      notes: [
        'Gates check evidence, not the calendar. G1 (end W4): readable problem statement and one-page design.',
        'G2 (end W8): repo, adapter, and deploy list reproduce offline. G3 (end W12): eval, acceptance, handover, and retrospective are complete.',
        'Weekly time budget is a hypothetical example (6–8 h); each phase is about 24–32 h over four weeks.',
        'Stretch or compress proportionally to your available time; the gate criteria stay the same.',
        'All exercises use synthetic or public data, never real customer data or personal information.',
      ],
    },
  )

  const laneTops = [44, 228, 412]
  const laneH = 176
  const cellXs = [196, 350, 504, 658]
  const cellW = 146
  const cellH = 144
  const gateLineX = 812
  const gateX = 842

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={704}>
      <ArrowDefs id="fde-train-twelve" />

      <text x={24} y={28} fontSize={9.5} fill="var(--ni-muted)">
        {L.topLeft}
      </text>
      <text x={876} y={28} fontSize={9.5} textAnchor="end" fill="var(--ni-amber)">
        {L.topRight}
      </text>

      {L.phases.map((phase, pi) => {
        const y0 = laneTops[pi]
        return (
          <g key={phase.title}>
            <rect x={24} y={y0} width={852} height={laneH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={24} y={y0} width={4} height={laneH} fill="var(--ni-mint)" />
            <line x1={184} y1={y0 + 12} x2={184} y2={y0 + laneH - 12} stroke="var(--ni-line)" strokeWidth={1} />

            <text x={40} y={y0 + 30} fontSize={11.5} fill="var(--ni-ink)">
              {phase.title}
            </text>
            <text x={40} y={y0 + 48} fontSize={9.5} fill="var(--ni-muted)">
              {phase.weeks}
            </text>
            {phase.focus.map((line, i) => (
              <text key={line} x={40} y={y0 + 72 + i * 16} fontSize={9.5} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            {phase.capability.map((line, i) => (
              <text key={line} x={40} y={y0 + 112 + i * 16} fontSize={9.5} fill="var(--ni-mint)">
                {line}
              </text>
            ))}
            {phase.deliverable.map((line, i) => (
              <text key={line} x={40} y={y0 + 152 + i * 16} fontSize={9.5} fill="var(--ni-muted)">
                {line}
              </text>
            ))}

            {phase.cells.map((cell, ci) => {
              const x = cellXs[ci]
              return (
                <g key={cell.tag}>
                  <rect x={x} y={y0 + 16} width={cellW} height={cellH} fill="var(--ni-bg)" stroke="var(--ni-line)" />
                  <text x={x + 12} y={y0 + 36} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
                    {cell.tag}
                  </text>
                  <text
                    x={x + cellW - 10}
                    y={y0 + 36}
                    fontSize={9.5}
                    textAnchor="end"
                    fill="var(--ni-muted)"
                    className="art-fig-mono"
                  >
                    {L.budget}
                  </text>
                  <text x={x + 12} y={y0 + 62} fontSize={10.5} fill="var(--ni-ink)">
                    {cell.task}
                  </text>
                  {cell.detail.map((line, i) => (
                    <text key={line} x={x + 12} y={y0 + 84 + i * 16} fontSize={9.5} fill="var(--ni-muted)">
                      {line}
                    </text>
                  ))}
                  {cell.deliverable.map((line, i) => (
                    <text key={line} x={x + 12} y={y0 + 124 + i * 16} fontSize={9.5} fill="var(--ni-mint)">
                      {line}
                    </text>
                  ))}
                </g>
              )
            })}

            <line
              x1={gateLineX}
              y1={y0 + 14}
              x2={gateLineX}
              y2={y0 + laneH - 14}
              stroke="var(--ni-amber)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
              strokeOpacity={0.6}
            />
            <text x={gateX} y={y0 + 44} fontSize={9.5} textAnchor="middle" fill="var(--ni-amber)">
              {phase.gate}
            </text>
            <polygon
              points={`${gateX},${y0 + 68} ${gateX + 20},${y0 + 88} ${gateX},${y0 + 108} ${gateX - 20},${y0 + 88}`}
              fill="var(--ni-amber)"
              fillOpacity={0.16}
              stroke="var(--ni-amber)"
              strokeOpacity={0.6}
            />
            <text
              x={gateX}
              y={y0 + 92}
              fontSize={10.5}
              textAnchor="middle"
              fill="var(--ni-ink)"
              className="art-fig-mono"
            >
              {phase.gateCode}
            </text>
            <text x={gateX} y={y0 + 132} fontSize={9.5} textAnchor="middle" fill="var(--ni-muted)">
              {phase.gateWhen}
            </text>
          </g>
        )
      })}

      {L.notes.map((line, i) => (
        <text key={line} x={24} y={614 + i * 18} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function FdeTrainPortfolioEvidenceFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '作品集证据链',
      title: '六项能力、对应工件、存放位置与可验证人',
      label:
        '作品集证据链图：六行分别对应六项能力，每行从左到右依次为能力、作品集工件、存放位置与可验证人。访谈定义对应访谈笔记、问题陈述与范围备忘，放在文档里，由同伴评审对照访谈原话；方案设计对应方案文档、取舍表与权限清单，放在文档里，由同伴评审追问取舍；开发集成对应带 README 的仓库、工具清单与审计日志样例，放在仓库与演示里，由评审人按 README 复跑；端到端交付对应部署清单、运行手册与交接包，放在仓库与运行手册里，由同伴按手册独立操作；评测迭代对应评测集、评测报告与失败分类，放在评测报告里，由评审人复算指标；资产复用对应模板与评测用例、采用记录与复盘，放在仓库与文档里，由同伴在无作者参与时使用。底部说明：每项能力至少对应一件可检查的工件，只有自我描述的主张不计入证据。',
      caption:
        '每行从左往右读：一项能力对应至少一件可检查的工件，工件放在仓库、文档、演示或评测报告里，并注明可以由谁验证。主张与自我评价不单独构成证据。',
      headers: ['能力', '作品集工件', '存放位置', '可验证人'],
      rows: [
        {
          n: '01',
          capability: '访谈定义',
          artifact: ['访谈笔记、问题陈述', '范围备忘'],
          locationTag: 'DOC',
          location: '文档：访谈与界定',
          verifier: ['同伴评审：对照原话'],
        },
        {
          n: '02',
          capability: '方案设计',
          artifact: ['方案文档、取舍表', '权限清单'],
          locationTag: 'DOC',
          location: '文档：方案与取舍',
          verifier: ['同伴评审：追问取舍'],
        },
        {
          n: '03',
          capability: '开发集成',
          artifact: ['带 README 的仓库、工具清单', '审计日志样例'],
          locationTag: 'REPO + DEMO',
          location: '仓库：README、适配层、演示',
          verifier: ['评审人：按 README 复跑'],
        },
        {
          n: '04',
          capability: '端到端交付',
          artifact: ['部署清单、运行手册', '交接包'],
          locationTag: 'REPO + RUNBOOK',
          location: '仓库：部署清单与运行手册',
          verifier: ['同伴：按手册独立操作'],
        },
        {
          n: '05',
          capability: '评测迭代',
          artifact: ['评测集、评测报告', '失败分类'],
          locationTag: 'EVAL REPORT',
          location: '评测报告：样本、指标、归因',
          verifier: ['评审人：复算指标'],
        },
        {
          n: '06',
          capability: '资产复用',
          artifact: ['模板与评测用例、采用记录', '复盘'],
          locationTag: 'REPO + DOC',
          location: '仓库与文档：模板、采用记录',
          verifier: ['同伴：无作者参与使用'],
        },
      ] as PortfolioRow[],
      bottomNote: '每项能力至少对应一件可检查的工件：仓库、文档、演示或评测报告。只有自我描述的主张不计入证据。',
      notes: [
        '证据链按《FDE 的六项现场能力》的六项能力排列：能力 → 工件 → 存放位置 → 可验证人。',
        '同一件工件可以服务多项能力，例如 README 同时支撑开发集成与端到端交付；每项能力都要能指出至少一件直接对应的工件。',
        '发布前做隐私审查：去掉真实客户名称、内部地址、账号与个人信息；合成数据需在 README 中注明。',
      ],
    },
    {
      kicker: 'Portfolio evidence chain',
      title: 'Six capabilities, their artifacts, where they live, and who can verify them',
      label:
        'Portfolio evidence chain diagram: six rows map the six capabilities, each reading left to right as capability, portfolio artifact, where it lives, and who can verify it. Problem framing maps to interview notes, a problem statement, and a scope memo in a doc, checked by a peer against quotes; solution design maps to a design doc, trade-off table, and permission list in a doc, questioned by a peer on trade-offs; build and integration maps to a repo with README, a tool list, and an audit log sample in repo and demo, rerun by a reviewer from the README; end-to-end delivery maps to a deployment list, runbook, and handover pack in repo and runbook, followed by a peer without the author; evaluation and iteration maps to an eval set, eval report, and failure taxonomy in the eval report, recomputed by a reviewer; asset reuse maps to templates, eval cases, an adoption record, and a retrospective in repo and doc, reused by a peer with no author help. Bottom note: each capability maps to at least one inspectable artifact; a self-description alone is not evidence.',
      caption:
        'Read each row left to right: a capability maps to at least one inspectable artifact that lives in a repo, doc, demo, or eval report and names who can verify it. Claims and self-ratings do not count as evidence on their own.',
      headers: ['Capability', 'Portfolio artifact', 'Where it lives', 'Who can verify'],
      rows: [
        {
          n: '01',
          capability: 'Interview & frame',
          artifact: ['Interview notes, problem statement,', 'scope memo'],
          locationTag: 'DOC',
          location: 'Doc: interview & framing',
          verifier: ['Peer reviewer checks', 'quotes in the notes'],
        },
        {
          n: '02',
          capability: 'Solution design',
          artifact: ['Design doc, trade-off table,', 'permission list'],
          locationTag: 'DOC',
          location: 'Doc: design & trade-offs',
          verifier: ['Peer reviewer asks', 'why per trade-off'],
        },
        {
          n: '03',
          capability: 'Build & integrate',
          artifact: ['Repo with README, tool list,', 'audit log sample'],
          locationTag: 'REPO + DEMO',
          location: 'Repo: README, adapter, demo',
          verifier: ['Reviewer reruns from', 'the README'],
        },
        {
          n: '04',
          capability: 'End-to-end delivery',
          artifact: ['Deployment list, runbook,', 'handover pack'],
          locationTag: 'REPO + RUNBOOK',
          location: 'Repo: deploy list + runbook',
          verifier: ['Peer follows runbook', 'without the author'],
        },
        {
          n: '05',
          capability: 'Eval & iterate',
          artifact: ['Eval set, eval report,', 'failure taxonomy'],
          locationTag: 'EVAL REPORT',
          location: 'Eval report: samples, metrics',
          verifier: ['Reviewer recomputes', 'metrics from data'],
        },
        {
          n: '06',
          capability: 'Asset reuse',
          artifact: ['Templates, eval cases, adoption', 'record, retrospective'],
          locationTag: 'REPO + DOC',
          location: 'Repo + doc: templates, adoption',
          verifier: ['Peer reuses it with', 'no author help'],
        },
      ] as PortfolioRow[],
      bottomNote:
        'Each capability maps to at least one inspectable artifact: repo, doc, demo, or eval report. A self-description alone is not evidence.',
      notes: [
        'The chain follows the six capabilities from the six-capability article: capability → artifact → where it lives → who can verify it.',
        'One artifact can serve several capabilities (a README supports both build and delivery), but each capability needs at least one directly matching artifact.',
        'Run a privacy review before publishing: remove customer names, internal hosts, accounts, and personal data; label synthetic data in the README.',
      ],
    },
  )

  const colXs = [24, 192, 490, 710]
  const colWs = [146, 276, 198, 166]
  const rowY = (index: number) => 82 + index * 68

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={632}>
      <ArrowDefs id="fde-train-portfolio" />

      {L.headers.map((header, i) => (
        <text key={header} x={colXs[i] + 12} y={62} fontSize={9.5} fill="var(--ni-muted)">
          {header}
        </text>
      ))}

      {L.rows.map((row, i) => {
        const y = rowY(i)
        return (
          <g key={row.n}>
            <rect
              x={colXs[0]}
              y={y}
              width={colWs[0]}
              height={62}
              fill="var(--ni-mint)"
              fillOpacity={0.12}
              stroke="var(--ni-mint)"
              strokeOpacity={0.45}
            />
            <text x={colXs[0] + 12} y={y + 24} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {row.n}
            </text>
            <text x={colXs[0] + 12} y={y + 45} fontSize={10.5} fill="var(--ni-ink)">
              {row.capability}
            </text>

            <SvgArrow id="fde-train-portfolio" d={`M 170 ${y + 31} L 192 ${y + 31}`} tone="mint" width={1.2} />

            <rect x={colXs[1]} y={y} width={colWs[1]} height={62} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            {row.artifact.map((line, li) => (
              <text
                key={line}
                x={colXs[1] + 12}
                y={y + 26 + li * 18}
                fontSize={9.5}
                fill={li === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}

            <SvgArrow id="fde-train-portfolio" d={`M 468 ${y + 31} L 490 ${y + 31}`} tone="mint" width={1.2} />

            <rect x={colXs[2]} y={y} width={colWs[2]} height={62} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={colXs[2] + 12} y={y + 24} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {row.locationTag}
            </text>
            <text x={colXs[2] + 12} y={y + 44} fontSize={9.5} fill="var(--ni-muted)">
              {row.location}
            </text>

            <SvgArrow id="fde-train-portfolio" d={`M 688 ${y + 31} L 710 ${y + 31}`} tone="mint" width={1.2} />

            <rect x={colXs[3]} y={y} width={colWs[3]} height={62} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            {row.verifier.map((line, li) => (
              <text
                key={line}
                x={colXs[3] + 12}
                y={y + 26 + li * 18}
                fontSize={9.5}
                fill={li === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect
        x={24}
        y={500}
        width={852}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={38} y={527} fontSize={9.8} fill="var(--ni-ink)">
        {L.bottomNote}
      </text>

      {L.notes.map((line, i) => (
        <text key={line} x={24} y={572 + i * 18} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
