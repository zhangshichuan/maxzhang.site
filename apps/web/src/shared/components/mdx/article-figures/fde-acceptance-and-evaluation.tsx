import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-acceptance-and-evaluation.
 *
 * 1. FdeEvalGateFlowFigure — four acceptance gates (POC, pilot, go-live, handover) with entry, evidence, threshold, signer, forbidden gate skipping, and iterate/narrow/stop return paths (FIG. 1.1).
 * 2. FdeEvalMetricLayersFigure — six-layer scorecard with measurement sources and upward degradation arrows (FIG. 2.1).
 */

interface GateCopy {
  tag: string
  entry: string[]
  evidence: string[]
  threshold: string[]
  signer: string
}

interface LayerCopy {
  name: string
  sub: string
  m1: string
  m2: string
  s1: string
  s2: string
}

interface DegradeArrow {
  x: number
  y: number
  anchorEnd: boolean
  lines: string[]
}

export function FdeEvalGateFlowFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '验收门禁',
      title: '四道验收门禁：入口、证据物、阈值与签字人',
      label:
        '四道验收门禁的流程图：从左到右依次为门禁 G1 POC、门禁 G2 试点、门禁 G3 上线、门禁 G4 移交。每张卡片列出入口条件、证据物、阈值与决定、签字人。上方红色虚线带叉号表示不可跳门；下方三条回流箭头分别标注迭代、缩小范围、停止，未通过的门禁不进入下一阶段，G1 未通过时回到范围界定。',
      caption:
        '沿上方箭头从左到右读四道门禁：每张卡片依次是入口条件、证据物、阈值与决定、签字人。上方的红色虚线表示跳门，即从 POC 直接进入上线，这条路径被禁止。下方回流箭头对应未通过时的三个动作：迭代、缩小范围、停止；G1 未通过时回到范围界定，重新确认业务问题、基线与数据权限。图中阈值均为假设示例，真实项目按客户基线、风险容忍度与数据条件重新设定。',
      topLeft: '阈值为假设示例，按客户数据重写',
      topRight: '每一门先写阈值，再开始建设',
      noSkip: '不可跳门',
      entryLabel: '入口条件',
      evidenceLabel: '证据物',
      thresholdLabel: '阈值 / 决定（假设示例）',
      signerLabel: '签字人',
      gates: [
        {
          tag: '门禁 G1 · POC',
          entry: ['范围备忘已签字', '数据与权限可用'],
          evidence: ['评测集 v1 + POC 报告', '范围备忘与基线'],
          threshold: ['任务成功率 ≥ 70%', '（假设示例）'],
          signer: '客户业务负责人',
        },
        {
          tag: '门禁 G2 · 试点',
          entry: ['POC 通过，范围冻结', '真实用户小流量'],
          evidence: ['试点评测报告', '监控与回滚演练'],
          threshold: ['整体 ≥ 85% · 切片 ≥ 80%', '严重错误 = 0', '（假设示例）'],
          signer: '业务负责人 + IT 安全',
        },
        {
          tag: '门禁 G3 · 上线',
          entry: ['试点通过，回滚可用', '变更窗口已确认'],
          evidence: ['上线检查单', '灰度与回滚记录'],
          threshold: ['连续 2 周达线', 'p95 ≤ 4 s（假设示例）'],
          signer: '客户 IT 负责人',
        },
        {
          tag: '门禁 G4 · 移交',
          entry: ['上线通过，文档就绪', '客户团队到位'],
          evidence: ['交接清单', '独立运行记录'],
          threshold: ['移除支持 2 个周期', '指标仍达线（假设示例）'],
          signer: '客户运行负责人',
        },
      ] as GateCopy[],
      backLabels: ['迭代', '缩小范围', '停止'],
      note1: '未通过的门禁不进入下一阶段；G1 未通过时回到范围界定，重新确认问题与数据。',
      note2: '证据物与签字人随门禁冻结，变更需重新签字。',
    },
    {
      kicker: 'Acceptance gates',
      title: 'Four acceptance gates: entry, evidence, threshold, and signer',
      label:
        'Flow of four acceptance gates: from left to right, Gate G1 POC, Gate G2 Pilot, Gate G3 Go-live, and Gate G4 Handover. Each card lists the entry condition, evidence artifact, threshold and decision, and signer. A red dashed line with a cross at the top shows that gates cannot be skipped; three return arrows below are labeled iterate, narrow scope, and stop. A failed gate does not advance, and a failed G1 returns to scoping.',
      caption:
        'Read the four gates from left to right along the top arrows: each card lists entry condition, evidence, threshold and decision, and signer. The red dashed line at the top is a skipped gate, going from POC straight to go-live; that path is forbidden. The return arrows below show the three actions after a failure: iterate, narrow scope, stop. A failed G1 returns to scoping to re-check the business problem, baseline, and data access. All thresholds are hypothetical examples; real projects rewrite them with customer baselines, risk tolerance, and data conditions.',
      topLeft: 'Thresholds are hypothetical examples',
      topRight: 'Write each threshold before building',
      noSkip: 'No gate skipping',
      entryLabel: 'Entry',
      evidenceLabel: 'Evidence',
      thresholdLabel: 'Threshold (hypothetical)',
      signerLabel: 'Signer',
      gates: [
        {
          tag: 'Gate G1 · POC',
          entry: ['Scope memo signed', 'Data access granted'],
          evidence: ['Eval set v1 + POC report', 'Scope memo and baseline'],
          threshold: ['Task success ≥ 70%', '(hypothetical)'],
          signer: 'Customer business owner',
        },
        {
          tag: 'Gate G2 · Pilot',
          entry: ['POC passed, scope frozen', 'Small live user group'],
          evidence: ['Pilot eval report', 'Monitoring & rollback drill'],
          threshold: ['Overall ≥ 85% · slices ≥ 80%', 'Severe errors = 0', '(hypothetical)'],
          signer: 'Business + IT security',
        },
        {
          tag: 'Gate G3 · Go-live',
          entry: ['Pilot passed, rollback ready', 'Change window booked'],
          evidence: ['Go-live checklist', 'Canary & rollback log'],
          threshold: ['Two weeks on target', 'p95 ≤ 4 s (hypothetical)'],
          signer: 'Customer IT owner',
        },
        {
          tag: 'Gate G4 · Handover',
          entry: ['Go-live passed, docs ready', 'Customer team staffed'],
          evidence: ['Handover checklist', 'Independent run log'],
          threshold: ['2 cycles without support', 'Metrics still on target', '(hypothetical)'],
          signer: 'Customer ops owner',
        },
      ] as GateCopy[],
      backLabels: ['Iterate', 'Narrow scope', 'Stop'],
      note1: 'A failed gate does not advance; a failed G1 returns to scoping to re-check the problem and data.',
      note2: 'Evidence and signer are frozen at each gate; changes need a new sign-off.',
    },
  )

  const centers = [121, 341, 561, 781]
  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={426}>
      <ArrowDefs id="fde-eval-gate" />
      <text x={26} y={18} fontSize={10} fill="var(--ni-muted)">
        {L.topLeft}
      </text>
      <text x={874} y={18} fontSize={10} textAnchor="end" fill="var(--ni-muted)">
        {L.topRight}
      </text>

      <SvgArrow id="fde-eval-gate" d="M 121 56 L 121 40 L 561 40 L 561 52" tone="red" dashed opacity={0.65} />
      <line x1={337} y1={36} x2={345} y2={44} stroke="var(--ni-red)" strokeWidth={1.4} />
      <line x1={337} y1={44} x2={345} y2={36} stroke="var(--ni-red)" strokeWidth={1.4} />
      <text x={341} y={31} fontSize={9.5} textAnchor="middle" fill="var(--ni-red)">
        {L.noSkip}
      </text>

      {[0, 1, 2].map((i) => {
        const x = 26 + i * 220
        return <SvgArrow key={i} id="fde-eval-gate" d={`M ${x + 192} 71 L ${x + 218} 71`} tone="mint" width={1.4} />
      })}

      {L.gates.map((gate, i) => {
        const x = 26 + i * 220
        return (
          <g key={gate.tag}>
            <rect x={x} y={86} width={190} height={206} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect
              x={x}
              y={56}
              width={190}
              height={30}
              fill="var(--ni-mint)"
              fillOpacity={0.12}
              stroke="var(--ni-mint)"
              strokeOpacity={0.45}
            />
            <text x={x + 95} y={76} fontSize={12.5} textAnchor="middle" fill="var(--ni-ink)">
              {gate.tag}
            </text>

            <text x={x + 12} y={104} fontSize={9.5} fill="var(--ni-muted)">
              {L.entryLabel}
            </text>
            {gate.entry.map((line, j) => (
              <text key={line} x={x + 12} y={119 + j * 13} fontSize={10} fill="var(--ni-ink)">
                {line}
              </text>
            ))}

            <text x={x + 12} y={151} fontSize={9.5} fill="var(--ni-muted)">
              {L.evidenceLabel}
            </text>
            {gate.evidence.map((line, j) => (
              <text key={line} x={x + 12} y={166 + j * 13} fontSize={10} fill="var(--ni-ink)">
                {line}
              </text>
            ))}

            <text x={x + 12} y={198} fontSize={9.5} fill="var(--ni-amber)">
              {L.thresholdLabel}
            </text>
            {gate.threshold.map((line, j) => (
              <text key={line} x={x + 12} y={213 + j * 13} fontSize={10} fill="var(--ni-ink)">
                {line}
              </text>
            ))}

            <text x={x + 12} y={259} fontSize={9.5} fill="var(--ni-muted)">
              {L.signerLabel}
            </text>
            <text x={x + 12} y={274} fontSize={10.5} fill="var(--ni-ink)">
              {gate.signer}
            </text>
          </g>
        )
      })}

      {[1, 2, 3].map((i) => (
        <SvgArrow
          key={i}
          id="fde-eval-gate"
          d={`M ${centers[i]} 292 L ${centers[i]} 348 L ${centers[i - 1]} 348 L ${centers[i - 1]} 294`}
          tone="amber"
          opacity={0.65}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <text
          key={L.backLabels[i]}
          x={(centers[i] + centers[i + 1]) / 2}
          y={340}
          fontSize={9.5}
          textAnchor="middle"
          fill="var(--ni-amber)"
        >
          {L.backLabels[i]}
        </text>
      ))}

      <text x={450} y={378} fontSize={10} textAnchor="middle" fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={450} y={402} fontSize={10} textAnchor="middle" fill="var(--ni-muted)">
        {L.note2}
      </text>
    </FigureFrame>
  )
}

export function FdeEvalMetricLayersFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '指标分层',
      title: '六层记分卡：测量来源与向上传导的退化',
      label:
        '六层指标记分卡，自上而下为业务结果、任务成功、答案质量、系统性能、单任务成本、采用与人工介入。每层列出指标示例与测量来源（离线评测集、线上追踪、业务复盘）。右侧红色箭头表示下层失败向上拖累上层指标：答案质量错误拖累任务成功，p95 超时让任务中断，人工兜底增加推高单任务成本，成本上升侵蚀业务结果。',
      caption:
        '从下往上读：最上层是客户签字的业务结果，中间四层是任务成功、答案质量、系统性能与单任务成本，最下层是采用与人工介入。每层右侧标注测量来源，包括离线评测集、线上追踪与业务复盘。右侧红色箭头表示下层恶化向上传导的路径：引用或拒答错误会拉低任务成功率，p95 超时会让任务中断，人工兜底增加会推高单任务成本，成本上升会侵蚀业务结果。读图时先看最上层有没有下降，再沿箭头向下找是哪一层先恶化。',
      headers: ['层级', '指标示例', '测量来源'],
      rows: [
        {
          name: 'L1 业务结果',
          sub: '客户签字的结果指标',
          m1: '单件处理时长 · 月处理量',
          m2: '单位业务成本',
          s1: '业务复盘',
          s2: '',
        },
        {
          name: 'L2 任务成功',
          sub: '用户能否把事办完',
          m1: '任务完成率 · 一次通过率',
          m2: '人工接管率',
          s1: '离线评测集',
          s2: '线上追踪',
        },
        {
          name: 'L3 答案质量',
          sub: '单条回答是否可信',
          m1: '准确率 · 忠实度',
          m2: '引用正确率 · 拒答正确率',
          s1: '离线评测集',
          s2: '',
        },
        {
          name: 'L4 系统性能',
          sub: '系统是否稳定可用',
          m1: 'p50 / p95 延迟 · 可用性',
          m2: '超时率 · 错误率',
          s1: '线上追踪',
          s2: '',
        },
        {
          name: 'L5 单任务成本',
          sub: '每次任务花多少钱',
          m1: '模型 + 检索 + 人工复核',
          m2: '元 / 任务（假设示例）',
          s1: '线上追踪',
          s2: '账单',
        },
        {
          name: 'L6 采用与人工介入',
          sub: '是否真被用起来',
          m1: '周活跃用户 · 人工兜底率',
          m2: '升级率 · 弃用率',
          s1: '线上追踪',
          s2: '业务复盘',
        },
      ] as LayerCopy[],
      arrows: [
        { x: 564, y: 172, anchorEnd: false, lines: ['引用错误 → 任务失败'] },
        { x: 720, y: 211, anchorEnd: false, lines: ['p95 超时 → 任务中断'] },
        { x: 564, y: 370, anchorEnd: false, lines: ['兜底率升高 → 成本上升'] },
        { x: 864, y: 274, anchorEnd: true, lines: ['单任务成本上升 →', '侵蚀业务结果'] },
      ] as DegradeArrow[],
      note: '读图：从下往上看红色箭头，下层失败会先拖累上层指标，再影响客户签字的结果。',
    },
    {
      kicker: 'Metric layers',
      title: 'Six-layer scorecard: measurement sources and upward degradation',
      label:
        'Six-layer metric scorecard, top to bottom: business outcome, task success, answer quality, system performance, cost per task, and adoption and human intervention. Each layer lists example metrics and where it is measured: offline eval set, online traces, business review. Red arrows on the right show lower-layer failures dragging upper-layer metrics: answer-quality errors drag task success, p95 timeouts drop tasks, more human fallback raises cost per task, and higher cost erodes business outcome.',
      caption:
        'Read from the bottom up: the top layer is the business outcome the customer signs, the middle four are task success, answer quality, system performance, and cost per task, and the bottom layer is adoption and human intervention. Each layer lists its measurement sources: offline eval set, online traces, and business review. Red arrows on the right show upward degradation: citation or refusal errors lower task success, p95 timeouts drop tasks, more human fallback raises cost per task, and higher cost erodes business outcome. Start at the top layer, then follow the arrows down to find which layer degraded first.',
      headers: ['Layer', 'Example metrics', 'Measured on'],
      rows: [
        {
          name: 'L1 Business outcome',
          sub: 'Outcome customer signs',
          m1: 'Handling time · monthly volume',
          m2: 'Cost per business unit',
          s1: 'Business review',
          s2: '',
        },
        {
          name: 'L2 Task success',
          sub: 'Can the user finish?',
          m1: 'Task completion · first-pass rate',
          m2: 'Human takeover rate',
          s1: 'Offline eval set',
          s2: 'Online traces',
        },
        {
          name: 'L3 Answer quality',
          sub: 'Trustworthy per answer?',
          m1: 'Accuracy · faithfulness',
          m2: 'Citation accuracy · refusal accuracy',
          s1: 'Offline eval set',
          s2: '',
        },
        {
          name: 'L4 System performance',
          sub: 'Stable and available?',
          m1: 'p50 / p95 latency · availability',
          m2: 'Timeout rate · error rate',
          s1: 'Online traces',
          s2: '',
        },
        {
          name: 'L5 Cost per task',
          sub: 'What one task costs',
          m1: 'Model + retrieval + human review',
          m2: 'USD per task (hypothetical)',
          s1: 'Online traces',
          s2: 'Billing',
        },
        {
          name: 'L6 Adoption',
          sub: 'Human intervention rate',
          m1: 'Weekly active users · fallback rate',
          m2: 'Escalation rate · abandonment rate',
          s1: 'Online traces',
          s2: 'Business review',
        },
      ] as LayerCopy[],
      arrows: [
        { x: 564, y: 172, anchorEnd: false, lines: ['Bad citation → task fails'] },
        { x: 720, y: 211, anchorEnd: false, lines: ['p95 timeout → task dropped'] },
        { x: 564, y: 370, anchorEnd: false, lines: ['Fallback up → cost up'] },
        { x: 864, y: 274, anchorEnd: true, lines: ['Cost per task up →', 'erodes business outcome'] },
      ] as DegradeArrow[],
      note: 'Read upward along the red arrows: a lower-layer failure drags upper-layer metrics before it reaches the outcome the customer signs.',
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={486}>
      <ArrowDefs id="fde-eval-metric" />
      <text x={36} y={28} fontSize={9.5} fill="var(--ni-muted)">
        {L.headers[0]}
      </text>
      <text x={214} y={28} fontSize={9.5} fill="var(--ni-muted)">
        {L.headers[1]}
      </text>
      <text x={508} y={28} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)">
        {L.headers[2]}
      </text>

      {L.rows.map((row, i) => {
        const y = 40 + i * 66
        const top = i === 0
        return (
          <g key={row.name}>
            <rect
              x={24}
              y={y}
              width={496}
              height={50}
              fill={top ? 'var(--ni-mint)' : 'var(--ni-bg)'}
              fillOpacity={top ? 0.12 : undefined}
              stroke={top ? 'var(--ni-mint)' : 'var(--ni-line)'}
              strokeOpacity={top ? 0.45 : undefined}
            />
            <text x={36} y={y + 21} fontSize={12.5} fill="var(--ni-ink)">
              {row.name}
            </text>
            <text x={36} y={y + 38} fontSize={9.5} fill="var(--ni-muted)">
              {row.sub}
            </text>
            <text x={214} y={y + 21} fontSize={10} fill="var(--ni-ink)">
              {row.m1}
            </text>
            <text x={214} y={y + 38} fontSize={10} fill="var(--ni-ink)">
              {row.m2}
            </text>
            <text x={508} y={y + 21} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)">
              {row.s1}
            </text>
            {row.s2 ? (
              <text x={508} y={y + 38} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)">
                {row.s2}
              </text>
            ) : null}
          </g>
        )
      })}

      <SvgArrow id="fde-eval-metric" d="M 520 197 L 556 197 L 556 136 L 522 136" tone="red" opacity={0.65} />
      <SvgArrow id="fde-eval-metric" d="M 520 263 L 712 263 L 712 150 L 522 150" tone="red" opacity={0.65} />
      <SvgArrow id="fde-eval-metric" d="M 520 395 L 556 395 L 556 337 L 522 337" tone="red" opacity={0.65} />
      <SvgArrow id="fde-eval-metric" d="M 520 318 L 872 318 L 872 74 L 522 74" tone="red" opacity={0.65} />

      {L.arrows.map((arrow) =>
        arrow.lines.map((line, j) => (
          <text
            key={line}
            x={arrow.x}
            y={arrow.y + j * 12}
            fontSize={9.5}
            textAnchor={arrow.anchorEnd ? 'end' : 'start'}
            fill="var(--ni-ink)"
          >
            {line}
          </text>
        )),
      )}

      <text x={30} y={456} fontSize={10} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
