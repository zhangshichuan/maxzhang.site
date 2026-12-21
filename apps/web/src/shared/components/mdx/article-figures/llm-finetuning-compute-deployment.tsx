import { ArrowDefs, FigureFrame, arrowUrl, tr, type FigureLang } from './frame'

/**
 * Article figures for llm-finetuning-compute-deployment.
 *
 * 1. FinetunePreconditionFigure — the two preconditions (task stability × annotatability)
 *    with the four zone prescriptions and the four fit scenarios listed in Section 1.4.
 * 2. FinetuneDiagnosisFigure — the five-step diagnosis from 100 failure samples, with the
 *    loop back from step 4 to step 2 and the diagnosis record fields.
 * 3. FinetuneCostBudgetFigure — the 60,000 yuan one-time split (data 85.3%), the retry ×
 *    output-length cost multipliers (1.042 × 1.30 ≈ 1.355), and the alert/hard-cap controls.
 */

const toneTimeline = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
} as const

export function FinetunePreconditionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '前置条件',
      title: '任务稳定 × 行为可标注：四个区域与四类适配场景',
      label:
        '横轴为行为能否被稳定标注，纵轴为任务定义与输入分布是否稳定；右上区域可进入微调验证，左上先补数据与检索，右下先做提示或流程，左下重构任务；右侧列出右上区域的四类场景：稳定的分类与抽取、严格一致的表达风格、小模型替代大模型、领域内稳定判断模式，并注明调用量与回本测算留给第 5 章',
      caption:
        '横轴是行为可标注性，纵轴是任务定义与输入分布的稳定性。右上区域同时满足两项前提，先做小规模微调验证；左上任务稳定但缺少标签，先补数据与检索；右下可以标注但任务还在变化，先用提示与流程编排稳住；左下两项都不满足，先重构任务。右侧四类场景都落在右上区域：标签体系稳定的分类与抽取、要求严格一致的表达风格、用小模型替代大模型的成本或延迟诉求、领域内稳定的判断模式。这张图只判断任务与数据的匹配度，调用量与回本条件要在第 5 章单独核算。',
      yTitle: '纵轴：任务定义与输入分布是否稳定 ↑',
      xTitle: '横轴：行为能否被稳定标注 →',
      yHigh: '稳定',
      yLow: '不稳定',
      xLow: '难标注',
      xHigh: '易标注',
      zones: [
        {
          pos: 'tl',
          tone: 'muted' as const,
          title: '先补数据与检索',
          lines: ['任务稳定，但缺少标签', '先试标、补数据，或用检索'],
        },
        {
          pos: 'tr',
          tone: 'mint' as const,
          title: '可进入微调验证',
          lines: ['任务稳定、可标注、可验收', '先小规模验证，再算第 5 章的回本'],
        },
        {
          pos: 'bl',
          tone: 'red' as const,
          title: '重构任务',
          lines: ['任务不稳，也难以标注', '先重新定义任务，暂不训练'],
        },
        {
          pos: 'br',
          tone: 'amber' as const,
          title: '先做提示或流程',
          lines: ['可以标注，但任务在变', '先用提示与编排稳住任务'],
        },
      ],
      panelTitle: '右上区域里的四类场景',
      panelSub: '共同前提：任务稳定、可标注、可验收',
      scenarios: [
        { title: '稳定的分类与抽取', note: '工单优先级、合同字段、内容分级' },
        { title: '严格一致的表达风格', note: '品牌语气、行业术语、固定结构' },
        { title: '小模型替代大模型', note: '大模型生成或筛选数据后蒸馏' },
        { title: '领域内稳定判断模式', note: '风险分级的判断顺序' },
      ],
      footnote: '这张图只判断任务与数据的匹配度；调用量与一次性投入的回本测算放在第 5 章。',
    },
    {
      kicker: 'Preconditions',
      title: 'Task stability × annotatability: four zones, four fit scenarios',
      label:
        'Horizontal axis: whether behavior can be stably annotated; vertical axis: whether task definition and input distribution are stable. Upper right is ready for fine-tuning validation, upper left adds data and retrieval first, lower right uses prompts or process first, lower left rethinks the task; the right panel lists the four fit scenarios of the upper-right region and notes that call volume and payback belong to Chapter 5',
      caption:
        'The horizontal axis is annotatability; the vertical axis is how stable the task definition and input distribution are. The upper-right zone meets both preconditions and enters small-scale fine-tuning validation; the upper-left zone has a stable task but lacks labels, so add data and retrieval first; the lower-right zone can be annotated while the task keeps changing, so stabilize it with prompts and orchestration; the lower-left zone meets neither condition and should redefine the task first. The four scenarios on the right all sit in the upper-right zone: stable classification and extraction, a strictly consistent expression style, replacing a large model with a small one for cost or latency, and stable in-domain judgment patterns. This chart only checks task-data fit; call volume and payback are calculated separately in Chapter 5.',
      yTitle: 'Y axis: task definition and input distribution stable ↑',
      xTitle: 'X axis: behavior can be stably annotated →',
      yHigh: 'Stable',
      yLow: 'Unstable',
      xLow: 'Hard to label',
      xHigh: 'Easy to label',
      zones: [
        {
          pos: 'tl',
          tone: 'muted' as const,
          title: 'Add data / retrieval first',
          lines: ['Stable task, labels missing', 'Trial-annotate or add retrieval'],
        },
        {
          pos: 'tr',
          tone: 'mint' as const,
          title: 'Ready to validate',
          lines: ['Stable, annotatable, verifiable', 'Small pilot, then payback math'],
        },
        {
          pos: 'bl',
          tone: 'red' as const,
          title: 'Rethink the task',
          lines: ['Unstable and hard to label', 'Redefine the task; do not train'],
        },
        {
          pos: 'br',
          tone: 'amber' as const,
          title: 'Prompts or process first',
          lines: ['Annotatable, task still moving', 'Stabilize with prompts first'],
        },
      ],
      panelTitle: 'Four scenarios in the upper right',
      panelSub: 'Premise: stable, annotatable, verifiable',
      scenarios: [
        { title: 'Stable classification & extraction', note: 'Ticket priority, contract fields' },
        { title: 'Consistent expression style', note: 'Brand tone, terminology, fixed layout' },
        { title: 'Small model for large', note: 'Distill after the large model labels' },
        { title: 'Stable in-domain judgment', note: 'Order of steps in risk grading' },
      ],
      footnote: 'This chart only checks task-data fit; call volume and payback math belong to Chapter 5.',
    },
  )

  const zoneXY: Record<string, { x: number; y: number }> = {
    tl: { x: 122, y: 58 },
    tr: { x: 368, y: 58 },
    bl: { x: 122, y: 222 },
    br: { x: 368, y: 222 },
  }

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={430}>
      <text x={110} y={32} fontSize={10} fill="var(--ni-muted)">
        {L.yTitle}
      </text>
      <rect x={110} y={50} width={490} height={290} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <line x1={355} y1={50} x2={355} y2={340} stroke="var(--ni-line-2)" strokeDasharray="4 4" />
      <line x1={110} y1={195} x2={600} y2={195} stroke="var(--ni-line-2)" strokeDasharray="4 4" />

      <text x={102} y={66} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.yHigh}
      </text>
      <text x={102} y={334} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.yLow}
      </text>
      <text x={110} y={356} fontSize={9.5} fill="var(--ni-muted)">
        {L.xLow}
      </text>
      <text x={600} y={356} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.xHigh}
      </text>
      <text x={600} y={380} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.xTitle}
      </text>

      {L.zones.map((zone) => {
        const at = zoneXY[zone.pos]
        return (
          <g key={zone.pos}>
            <rect
              x={at.x}
              y={at.y}
              width={214}
              height={112}
              fill="var(--ni-panel-2)"
              stroke={toneTimeline[zone.tone]}
              strokeOpacity={0.5}
            />
            <text x={at.x + 14} y={at.y + 28} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {zone.title}
            </text>
            {zone.lines.map((line, lineIndex) => (
              <text key={line} x={at.x + 14} y={at.y + 54 + lineIndex * 18} fontSize={9.8} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect x={622} y={50} width={262} height={290} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={636} y={74} fontSize={11} fontWeight={500} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>
      <text x={636} y={90} fontSize={9.5} fill="var(--ni-muted)">
        {L.panelSub}
      </text>
      {L.scenarios.map((item, index) => {
        const top = 114 + index * 54
        return (
          <g key={item.title}>
            <rect x={636} y={top} width={20} height={16} fill="var(--ni-mint)" fillOpacity={0.2} />
            <text
              x={646}
              y={top + 12}
              textAnchor="middle"
              fontSize={9.5}
              fill="var(--ni-mint)"
              className="art-fig-mono"
            >
              {index + 1}
            </text>
            <text x={664} y={top + 12} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
              {item.title}
            </text>
            <text x={664} y={top + 29} fontSize={9.5} fill="var(--ni-muted)">
              {item.note}
            </text>
            {index < 3 ? <line x1={636} y1={top + 42} x2={870} y2={top + 42} stroke="var(--ni-line-2)" /> : null}
          </g>
        )
      })}

      <text x={16} y={404} fontSize={10} fill="var(--ni-muted)">
        {L.footnote}
      </text>
    </FigureFrame>
  )
}

export function FinetuneDiagnosisFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '一次完整诊断',
      title: '从 100 条失败样本到回本测算：五步、一条回检路径、一份记录',
      label:
        '100 条失败样本按知识 60、指令不清 30、风格不稳 10 拆分，微调最多影响 10 条；五步诊断依次为失败分类、逐项排除、评测基线、微调判断、回本测算，第四步发现仍有知识或动作缺口时回到第二步；每步列出要留下的记录，底部列出诊断记录的字段',
      caption:
        '顶部的样本拆分为算术假设：100 条失败样本中 60 条缺知识、30 条指令不清、10 条风格不稳，微调最多影响那 10 条。五步按依赖关系排列：先分类，再用提示、检索、工具与换模型逐项排除，建立任务、回归、延迟与成本的基线，复核剩余问题是否只剩行为稳定性，最后用实际调用量核算回本。第四步若发现仍有知识或动作缺口，回到第二步继续排除；每一步都要留下对应记录，诊断结论才可复查。',
      sampleTitle: '一次诊断的输入：100 条近期失败样本（算术假设）',
      segKnow: '缺知识 60',
      segInstr: '指令不清 30',
      styleCallout: '风格不稳 10 条',
      styleNote: '微调最多影响这 10 条（假设）',
      steps: [
        {
          step: 'STEP 01',
          title: '失败分类',
          notes: ['知识、指令、动作、风格', '统计占比'],
          record: '记录：来源与时间窗口',
        },
        {
          step: 'STEP 02',
          title: '逐项排除',
          notes: ['提示、检索、工具、换模型', '逐项排除'],
          record: '记录：配置与结果',
        },
        {
          step: 'STEP 03',
          title: '评测基线',
          notes: ['建独立评测集', '量任务、回归、延迟、成本'],
          record: '记录：基线数值',
        },
        {
          step: 'STEP 04',
          title: '微调判断',
          notes: ['剩余是否只剩', '行为稳定性？'],
          record: '记录：进入或返回依据',
        },
        {
          step: 'STEP 05',
          title: '回本测算',
          notes: ['调用量能否支撑', '一次性投入'],
          record: '记录：调用量与总成本',
        },
      ],
      loopNote: '仍有知识或动作缺口：回到第 2 步继续排除',
      recordTitle: '一份可复查的诊断记录',
      recordLine: '任务 · 失败分类与样本范围 · 替代方案与结果 · 基线数值 · 是否进入微调的依据 · 负责人 · 复核时间',
      closing: '跳过中间步骤直接进入训练，训练后的结果往往无法解释。',
    },
    {
      kicker: 'One complete diagnosis',
      title: 'From 100 failure samples to payback: five steps, one loop, one record',
      label:
        '100 failure samples split into 60 knowledge, 30 unclear instructions and 10 style drift, with fine-tuning touching at most 10; the five steps are classify failures, eliminate one by one, set a baseline, fine-tune check and payback math, looping from step 4 back to step 2 when knowledge or action gaps remain; each step lists the record it leaves, and the bottom strip lists the diagnosis record fields',
      caption:
        'The sample split at the top is an arithmetic assumption: of 100 failure samples, 60 lack knowledge, 30 have unclear instructions and 10 are style drift, and fine-tuning can touch at most those 10. The five steps follow dependencies: classify first, eliminate with prompts, retrieval, tools and model switching, set baselines for task, regression, latency and cost, recheck whether only behavioral stability remains, and finally calculate payback with actual call volume. If step 4 still finds knowledge or action gaps, return to step 2 and keep eliminating; every step leaves its own record so the conclusion can be reviewed.',
      sampleTitle: 'Input of one diagnosis: 100 recent failure samples (arithmetic assumption)',
      segKnow: 'Knowledge 60',
      segInstr: 'Instructions 30',
      styleCallout: 'Style drift: 10 samples',
      styleNote: 'Fine-tuning can touch at most 10',
      steps: [
        {
          step: 'STEP 01',
          title: 'Classify failures',
          notes: ['Knowledge, instructions,', 'actions, style'],
          record: 'Log: source and window',
        },
        {
          step: 'STEP 02',
          title: 'Eliminate cheaper',
          notes: ['Prompts, retrieval, tools', 'model switch'],
          record: 'Log: config and result',
        },
        {
          step: 'STEP 03',
          title: 'Set a baseline',
          notes: ['Independent eval set;', 'task, regression, cost'],
          record: 'Log: baseline numbers',
        },
        {
          step: 'STEP 04',
          title: 'Fine-tune check',
          notes: ['Behavior stability only?', 'Knowledge or action gap?'],
          record: 'Log: go or loop back',
        },
        {
          step: 'STEP 05',
          title: 'Payback math',
          notes: ['Can call volume support', 'one-time investment?'],
          record: 'Log: volume + cost',
        },
      ],
      loopNote: 'Knowledge or action gap remains: return to step 2',
      recordTitle: 'A reviewable diagnosis record',
      recordLine:
        'Task · failure classes and sample scope · alternatives tried and results · baseline numbers · basis for fine-tuning · owner · review date',
      closing: 'Skip a step and the post-training result cannot be explained.',
    },
  )

  const stepX = [16, 193, 370, 547, 724]

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={392}>
      <ArrowDefs id="finetune-diagnosis" />

      <text x={16} y={28} fontSize={11.2} fill="var(--ni-ink)">
        {L.sampleTitle}
      </text>
      <rect
        x={16}
        y={42}
        width={326.4}
        height={26}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <rect
        x={342.4}
        y={42}
        width={163.2}
        height={26}
        fill="var(--ni-muted)"
        fillOpacity={0.16}
        stroke="var(--ni-muted)"
        strokeOpacity={0.5}
      />
      <rect
        x={505.6}
        y={42}
        width={54.4}
        height={26}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={179} y={59} textAnchor="middle" fontSize={10.5} fill="var(--ni-ink)">
        {L.segKnow}
      </text>
      <text x={424} y={59} textAnchor="middle" fontSize={10.5} fill="var(--ni-ink)">
        {L.segInstr}
      </text>
      <line x1={560} y1={55} x2={570} y2={55} stroke="var(--ni-mint)" strokeWidth={1} />
      <text x={576} y={51} fontSize={10.2} fill="var(--ni-mint)">
        {L.styleCallout}
      </text>
      <text x={576} y={67} fontSize={9.7} fill="var(--ni-muted)">
        {L.styleNote}
      </text>

      {L.steps.map((item, index) => {
        const x = stepX[index]
        return (
          <g key={item.step}>
            <rect x={x} y={106} width={160} height={108} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 14} y={123} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {item.step}
            </text>
            <text x={x + 14} y={143} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {item.title}
            </text>
            {item.notes.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={163 + lineIndex * 15} fontSize={9.6} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            <line x1={x + 14} y1={187} x2={x + 146} y2={187} stroke="var(--ni-line-2)" />
            <text x={x + 14} y={203} fontSize={9.5} fill="var(--ni-amber)">
              {item.record}
            </text>
            {index < 4 ? (
              <line
                x1={x + 160}
                y1={150}
                x2={x + 175}
                y2={150}
                stroke="var(--ni-muted)"
                strokeWidth={1.1}
                markerEnd={arrowUrl('finetune-diagnosis', 'muted')}
              />
            ) : null}
          </g>
        )
      })}

      <path
        d="M 627 214 L 627 238 L 273 238 L 273 218"
        fill="none"
        stroke="var(--ni-amber)"
        strokeWidth={1.2}
        markerEnd={arrowUrl('finetune-diagnosis', 'amber')}
      />
      <text x={450} y={256} textAnchor="middle" fontSize={9.8} fill="var(--ni-amber)">
        {L.loopNote}
      </text>

      <rect x={16} y={280} width={868} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={32} y={304} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.recordTitle}
      </text>
      <text x={32} y={326} fontSize={9.8} fill="var(--ni-muted)">
        {L.recordLine}
      </text>

      <text x={16} y={366} fontSize={10} fill="var(--ni-muted)">
        {L.closing}
      </text>
    </FigureFrame>
  )
}

export function FinetuneCostBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '成本与预算',
      title: '60,000 元一次性投入、1.355 倍生成成本乘数，与两道预算闸',
      label:
        '一次性投入 60,000 元按假设拆为数据 51,200 元（85.3%）、训练 5,000 元（8.3%）、评估 3,800 元（6.3%），运维另计；重试率从 1% 升到 5% 使期望尝试次数增加约 4.2%，平均输出长度增加 30%，两项叠加使生成相关成本变为约 1.355 倍；底部提醒阈值触发后排查流量、重试与输出长度，硬上限触发后按预设方式降级',
      caption:
        '上半部分按 5.1 节的假设拆开 60,000 元一次性投入：数据 51,200 元占 85.3%，训练 5,000 元占 8.3%，评估 3,800 元占 6.3%，运维（监控、重训、版本、故障响应）另计，常被漏在初始预算之外。中部展示 5.6 节的两个乘数：重试率 r 从 1% 升到 5% 时，期望尝试次数从 1.0101 升到 1.0526，约增加 4.2%；同期平均输出长度增加 30%，两项叠加让生成相关成本变为 1.042 × 1.30 ≈ 1.355 倍。底部是预算控制的两道闸：提醒阈值先排查流量、重试与输出长度，硬上限按预先设计的轻量模型、关闭非核心生成或限制输出长度降级，并向用户说明降级状态。',
      partA: '一次性投入 60,000 元：数据 85.3%，训练与评估 14.7%',
      barData: '数据 51,200 元 · 85.3%',
      bracket: '训练 + 评估 = 8,800 元（14.7%）',
      legend: [
        { name: '数据', amount: '51,200 元 · 85.3%', note: '试标、标注、质检（返工另计）' },
        { name: '训练', amount: '5,000 元 · 8.3%', note: 'GPU 小时、脚本、调参人力' },
        { name: '评估', amount: '3,800 元 · 6.3%', note: '评测集建设、人工复核、回归' },
        {
          name: '运维（另计）',
          amount: '另计',
          note: '监控、重训、版本、故障响应',
        },
      ],
      partB: '两项乘数叠加：重试率 r 从 1% 升到 5%，平均输出长度 +30%',
      factors: [
        {
          title: '① 重试率 r：1% → 5%',
          formula: '期望尝试 1 ÷ (1 − r)',
          tag: '1.0101 → 1.0526，约 +4.2%',
          tone: 'mint' as const,
        },
        {
          title: '② 平均输出长度 +30%',
          formula: '生成成本与输出长度近似成正比',
          tag: '长度乘数 × 1.30',
          tone: 'amber' as const,
        },
        {
          title: '③ 两项叠加（输入同比例变化）',
          formula: '1.042 × 1.30 ≈ 1.355×',
          tag: '生成相关成本变为 1.355 倍',
          tone: 'mint' as const,
        },
      ],
      partC: '预算控制：提醒阈值先排查，硬上限按预设方式降级',
      alertTitle: '提醒阈值',
      alertTag: '触发后先排查',
      alertLines: [
        '检查流量、重试率与平均输出长度的变化；',
        '核对单次调用成本、每日总成本与缓存命中率；',
        '自建场景同时看 GPU 利用率。',
      ],
      capTitle: '硬上限',
      capTag: '按预设方式降级',
      capLine: '按预先设计的方式降级，并向用户明确说明：',
      capChips: ['切轻量模型', '关闭非核心生成', '限制单次输出长度'],
      capNote: '降级不悄悄改变质量，否则省下的费用会以投诉与人工处理返回。',
      footnotes: [
        '运维（监控、重训、版本、故障响应）与至少一次重训要计入预算；',
        '成本优化先做路由、缓存、上下文压缩与输出长度控制，并保留验证、审计与回归评测的预算。',
      ],
    },
    {
      kicker: 'Cost and budget',
      title: '¥60,000 one-time spend, a 1.355× cost multiplier, and two budget gates',
      label:
        'One-time spend of ¥60,000 split by assumption into data ¥51,200 (85.3%), training ¥5,000 (8.3%) and evaluation ¥3,800 (6.3%), with operations extra; retry rate rising from 1% to 5% raises expected attempts by about 4.2% and average output length rises 30%, combining to about 1.355× generation cost; below, the alert threshold triggers checks on traffic, retries and output length, and the hard cap degrades in a preset way',
      caption:
        'The top panel splits the ¥60,000 one-time investment from Section 5.1: data ¥51,200 is 85.3%, training ¥5,000 is 8.3%, evaluation ¥3,800 is 6.3%, and operations (monitoring, retraining, versions, incidents) is extra and often left out of the initial budget. The middle panel shows two multipliers from Section 5.6: when retry rate r rises from 1% to 5%, expected attempts rise from 1.0101 to 1.0526, about 4.2%; average output length rises 30% over the same period, and together generation-related cost becomes 1.042 × 1.30 ≈ 1.355×. The bottom panel shows the two budget gates: the alert threshold starts with traffic, retries and output length, while the hard cap degrades by design to a lightweight model, turning off non-core generation or capping output length, and tells users about the degraded state.',
      partA: 'One-time investment ¥60,000: data 85.3%, training + eval 14.7%',
      barData: 'Data ¥51,200 · 85.3%',
      bracket: 'Training + eval = ¥8,800 (14.7%)',
      legend: [
        { name: 'Data', amount: '¥51,200 · 85.3%', note: 'Trial annotation, QA (rework extra)' },
        { name: 'Training', amount: '¥5,000 · 8.3%', note: 'GPU hours, scripts, tuning' },
        { name: 'Evaluation', amount: '¥3,800 · 6.3%', note: 'Eval set, human review, regression' },
        {
          name: 'Operations (extra)',
          amount: 'not in total',
          note: 'Monitoring, retraining, versions, incidents',
        },
      ],
      partB: 'Two multipliers: retry rate r from 1% to 5%, average output length +30%',
      factors: [
        {
          title: '① Retry rate r: 1% → 5%',
          formula: 'Expected attempts 1 ÷ (1 − r)',
          tag: '1.0101 → 1.0526 (+4.2%)',
          tone: 'mint' as const,
        },
        {
          title: '② Avg output length +30%',
          formula: 'Generation cost tracks length',
          tag: 'length factor × 1.30',
          tone: 'amber' as const,
        },
        {
          title: '③ Combined (input scales too)',
          formula: '1.042 × 1.30 ≈ 1.355×',
          tag: 'Generation cost becomes ×1.355',
          tone: 'mint' as const,
        },
      ],
      partC: 'Budget control: alert threshold first, hard cap follows a preset degradation',
      alertTitle: 'Alert threshold',
      alertTag: 'investigate first',
      alertLines: [
        'Check traffic, retry rate, and output length;',
        'review per-call cost, daily total, cache hit rate;',
        'and watch GPU utilization when self-hosted.',
      ],
      capTitle: 'Hard cap',
      capTag: 'preset degradation',
      capLine: 'Degrade as designed and tell users clearly:',
      capChips: ['lightweight model', 'disable non-core', 'cap output length'],
      capNote: 'Do not change quality silently; savings return as complaints and rework.',
      footnotes: [
        'Count operations (monitoring, retraining, versions, incidents) and at least one retrain in the budget;',
        'optimize routing, caching, context compaction, and output length first, and keep budget for validation, auditing, and regression.',
      ],
    },
  )

  const factorX = [16, 334, 652]
  const factorW = [236, 236, 232]
  const chipW = lang === 'en' ? [128, 120, 128] : [88, 106, 116]
  let chipCursor = 440
  const chipPositions = chipW.map((w) => {
    const at = chipCursor
    chipCursor += w + 8
    return { x: at, w }
  })

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={512}>
      <text x={16} y={24} fontSize={11.5} fill="var(--ni-ink)">
        {L.partA}
      </text>
      <rect
        x={16}
        y={44}
        width={460.8}
        height={28}
        fill="var(--ni-mint)"
        fillOpacity={0.22}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <rect
        x={476.8}
        y={44}
        width={45}
        height={28}
        fill="var(--ni-amber)"
        fillOpacity={0.28}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <rect x={521.8} y={44} width={34.2} height={28} fill="var(--ni-ink)" fillOpacity={0.16} stroke="var(--ni-line)" />
      <text x={246.4} y={62} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
        {L.barData}
      </text>
      <path d="M 476.8 78 L 476.8 84 L 556 84 L 556 78" fill="none" stroke="var(--ni-muted)" strokeWidth={1} />
      <text x={556} y={99} textAnchor="end" fontSize={9.7} fill="var(--ni-ink)">
        {L.bracket}
      </text>

      <rect x={592} y={14} width={292} height={162} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      {L.legend.map((row, index) => {
        const y0 = 44 + index * 34
        const swatchFill =
          index === 0
            ? { fill: 'var(--ni-mint)', fillOpacity: 0.45, stroke: 'var(--ni-mint)' }
            : index === 1
              ? { fill: 'var(--ni-amber)', fillOpacity: 0.45, stroke: 'var(--ni-amber)' }
              : index === 2
                ? { fill: 'var(--ni-ink)', fillOpacity: 0.2, stroke: 'var(--ni-line)' }
                : { fill: 'none', fillOpacity: undefined, stroke: 'var(--ni-amber)' }
        return (
          <g key={row.name}>
            <rect
              x={606}
              y={y0 - 9}
              width={10}
              height={10}
              fill={swatchFill.fill}
              fillOpacity={swatchFill.fillOpacity}
              stroke={swatchFill.stroke}
              strokeDasharray={index === 3 ? '2 2' : undefined}
            />
            <text x={624} y={y0} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
              {row.name}
            </text>
            <text x={870} y={y0} textAnchor="end" fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
              {row.amount}
            </text>
            <text x={624} y={y0 + 13} fontSize={9.5} fill="var(--ni-muted)">
              {row.note}
            </text>
          </g>
        )
      })}

      <text x={16} y={196} fontSize={11.5} fill="var(--ni-ink)">
        {L.partB}
      </text>
      {L.factors.map((factor, index) => {
        const x = factorX[index]
        const w = factorW[index]
        const isResult = index === 2
        return (
          <g key={factor.title}>
            <rect
              x={x}
              y={210}
              width={w}
              height={82}
              fill={isResult ? 'var(--ni-mint)' : 'var(--ni-bg)'}
              fillOpacity={isResult ? 0.12 : undefined}
              stroke={isResult ? 'var(--ni-mint)' : 'var(--ni-line)'}
              strokeOpacity={isResult ? 0.6 : undefined}
            />
            <text x={x + 14} y={231} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
              {factor.title}
            </text>
            <text x={x + 14} y={254} fontSize={isResult ? 10.8 : 9.8} fill="var(--ni-ink)" className="art-fig-mono">
              {factor.formula}
            </text>
            <text x={x + 14} y={275} fontSize={9.9} fill={toneTimeline[factor.tone]}>
              {factor.tag}
            </text>
          </g>
        )
      })}
      <text x={293} y={258} textAnchor="middle" fontSize={17} fill="var(--ni-muted)">
        ×
      </text>
      <text x={611} y={258} textAnchor="middle" fontSize={17} fill="var(--ni-muted)">
        =
      </text>

      <text x={16} y={318} fontSize={11.5} fill="var(--ni-ink)">
        {L.partC}
      </text>

      <rect x={16} y={332} width={394} height={116} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={30} y={356} fontSize={11.2} fontWeight={500} fill="var(--ni-amber)">
        {L.alertTitle}
      </text>
      <text x={396} y={356} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.alertTag}
      </text>
      {L.alertLines.map((line, index) => (
        <text key={line} x={30} y={378 + index * 18} fontSize={9.7} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={426} y={332} width={458} height={116} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={440} y={356} fontSize={11.2} fontWeight={500} fill="var(--ni-amber)">
        {L.capTitle}
      </text>
      <text x={870} y={356} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.capTag}
      </text>
      <text x={440} y={378} fontSize={9.7} fill="var(--ni-muted)">
        {L.capLine}
      </text>
      {L.capChips.map((chip, index) => {
        const at = chipPositions[index]
        return (
          <g key={chip}>
            <rect x={at.x} y={390} width={at.w} height={24} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={at.x + at.w / 2} y={406} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
              {chip}
            </text>
          </g>
        )
      })}
      <text x={440} y={434} fontSize={9.7} fill="var(--ni-muted)">
        {L.capNote}
      </text>

      {L.footnotes.map((line, index) => (
        <text key={line} x={16} y={472 + index * 18} fontSize={10} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
