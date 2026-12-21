import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-large-model-fundamentals-guide.
 *
 * 1. LlmBasicsTrainingFigure — data, stages and what each changes, plus evaluation feedback and post-training limits (FIG. 4.1).
 * 2. LlmBasicsContextBudgetFigure — a 32,000 Token window split into line items, with an 8,000 Token overflow and eviction order (FIG. 5.1).
 * 3. LlmBasicsTaskMapFigure — five example tasks on task value and verifiability, with verification means and next actions (FIG. 8.1).
 */

const llmTone = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
} as const

export function LlmBasicsTrainingFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '训练流水线',
      title: '数据、阶段与改变的对象，以及失败样本的回流',
      label:
        '现代大模型训练流水线图：语料与配比、指令数据、偏好数据与可验证奖励分别进入预训练、监督微调、偏好对齐与推理强化，下方标出每个阶段改变的对象；右侧评测与部署把失败样本回流到监督微调数据、偏好数据与检索系统，底部列出后训练没有改变的内容',
      caption:
        '预训练用自监督下一 Token 预测形成语言、知识与模式底座；监督微调用指令—回答对校准行为格式；偏好对齐用 RLHF / DPO 调整偏好与风格；推理强化只在部分模型中出现，用可验证奖励提升可验证领域的解题策略。评测与部署贯穿训练与部署前后，失败样本回流到监督微调数据、偏好数据与检索系统。后训练没有改变知识截止时间、实时信息、事实准确与单次推理算力成本。',
      topTag: '数据 → 阶段 → 改变的对象',
      data: [
        { title: '语料与配比', l1: '网页 · 书籍', l2: '代码 · 论文' },
        { title: '指令数据', l1: '指令—回答对', l2: '高质量样本' },
        { title: '偏好数据', l1: '人类排序', l2: '偏好对' },
        { title: '可验证奖励', l1: '数学答案', l2: '代码测试' },
      ],
      stages: [
        { title: '01 预训练', l1: '自监督', l2: '预测下一 Token' },
        { title: '02 监督微调', l1: '监督学习', l2: '指令—回答对' },
        { title: '03 偏好对齐', l1: 'RLHF / DPO', l2: '人类排序 / 偏好对' },
        { title: '04 推理强化*', l1: '强化学习', l2: '可验证奖励' },
      ],
      changeTag: '改变',
      changes: [
        { l1: '语言 · 知识', l2: '与模式底座' },
        { l1: '行为格式', l2: '指令遵循、字段结构' },
        { l1: '偏好与风格', l2: '有用性、安全性' },
        { l1: '可验证领域', l2: '解题策略与自查' },
      ],
      evalTitle: '评测与部署',
      evalL1: '离线任务集 · 安全性测试',
      evalL2: '灰度观察 · 线上监控',
      evalL3: '评测贯穿训练与部署前后',
      evalL4: '失败样本回流到：',
      evalL5: '监督微调数据 / 偏好数据 / 检索系统',
      loopNote: '失败样本回流：监督微调数据 / 偏好数据 / 检索系统 → 下一轮迭代',
      limitTitle: '后训练没有改变什么',
      limitL1: '知识截止时间 · 实时信息 · 事实准确 · 单次推理算力成本',
      limitL2: '按问题类型选手段：知识缺失用检索与工具，格式用 SFT，偏好用 RLHF / DPO，可验证推理用强化学习。',
      foot: '* 推理强化只在部分模型中出现；评测贯穿训练与部署前后。',
    },
    {
      kicker: 'Training pipeline',
      title: 'Data, stages and what each changes, with failures flowing back',
      label:
        'Modern large-model training pipeline: corpus, instruction data, preference data and verifiable rewards feed pretraining, supervised fine-tuning, preference alignment and reasoning reinforcement, with what each stage changes beneath it; evaluation and deployment on the right send failure samples back to SFT data, preference data and retrieval, and a strip lists what post-training does not change',
      caption:
        'Pretraining uses self-supervised next-token prediction to build the language, knowledge and pattern base; supervised fine-tuning uses instruction–answer pairs to shape behaviour format; preference alignment uses RLHF / DPO to adjust preferences and style; reasoning reinforcement appears only in some models and uses verifiable rewards to improve problem-solving in verifiable domains. Evaluation and deployment run before, during and after training, and failures flow back into SFT data, preference data and retrieval. Post-training does not change the knowledge cutoff, real-time information, factual accuracy or the compute cost of a single inference.',
      topTag: 'DATA → STAGE → WHAT CHANGES',
      data: [
        { title: 'Corpus & mixing', l1: 'Web · books', l2: 'code · papers' },
        { title: 'Instruction data', l1: 'instruction–answer', l2: 'high-quality pairs' },
        { title: 'Preference data', l1: 'human rankings', l2: 'preference pairs' },
        { title: 'Verifiable rewards', l1: 'math answers', l2: 'code tests' },
      ],
      stages: [
        { title: '01 Pretraining', l1: 'Self-supervised', l2: 'next token' },
        { title: '02 SFT', l1: 'Supervised', l2: 'instruction pairs' },
        { title: '03 Alignment', l1: 'RLHF / DPO', l2: 'rankings / pairs' },
        { title: '04 RLVR*', l1: 'RL with', l2: 'verifiable rewards' },
      ],
      changeTag: 'CHANGES',
      changes: [
        { l1: 'Language, knowledge', l2: 'and patterns' },
        { l1: 'Behaviour format', l2: 'instructions, fields' },
        { l1: 'Preferences, style', l2: 'helpfulness, safety' },
        { l1: 'Verifiable domains', l2: 'solving strategy' },
      ],
      evalTitle: 'Evaluation & deployment',
      evalL1: 'Offline sets · safety tests',
      evalL2: 'Canary · online monitoring',
      evalL3: 'Before, during and after training',
      evalL4: 'Failures feed back into:',
      evalL5: 'SFT · preference · retrieval data',
      loopNote: 'Failure samples flow back: SFT / preference / retrieval data → next iteration',
      limitTitle: 'What post-training does not change',
      limitL1: 'Knowledge cutoff · real-time information · factual accuracy · per-request compute',
      limitL2:
        'Pick by problem type: retrieval for knowledge, SFT for format, RLHF / DPO for preference, RL for verifiable reasoning.',
      foot: '* Reasoning reinforcement appears only in some models; evaluation runs before, during and after deployment.',
    },
  )

  const colX = [20, 180, 340, 500]
  const colCenter = [92, 252, 412, 572]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={462}>
      <ArrowDefs id="llm-training" />

      <text x={20} y={30} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topTag}
      </text>

      {L.data.map((item, index) => (
        <g key={item.title}>
          <rect x={colX[index]} y={44} width={144} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={colX[index] + 72} y={63} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
            {item.title}
          </text>
          <text x={colX[index] + 72} y={78} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
            {item.l1}
          </text>
          <text x={colX[index] + 72} y={92} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
            {item.l2}
          </text>
        </g>
      ))}

      {L.stages.map((item, index) => (
        <SvgBox
          key={item.title}
          x={colX[index]}
          y={112}
          w={144}
          h={76}
          fill="var(--ni-panel-2)"
          stroke={index === 3 ? 'var(--ni-amber)' : 'var(--ni-line)'}
          strokeWidth={index === 3 ? 1.3 : 1}
          lines={[
            { text: item.title, size: 11.4, fill: index === 3 ? 'var(--ni-amber)' : 'var(--ni-ink)' },
            { text: item.l1, size: 9.5, fill: 'var(--ni-mint)' },
            { text: item.l2, size: 9.5, fill: 'var(--ni-muted)' },
          ]}
        />
      ))}

      {L.changes.map((item, index) => (
        <g key={item.l1}>
          <rect x={colX[index]} y={200} width={144} height={62} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text x={colX[index] + 14} y={217} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
            {L.changeTag}
          </text>
          <text x={colX[index] + 14} y={235} fontSize={9.8} fill="var(--ni-ink)">
            {item.l1}
          </text>
          <text x={colX[index] + 14} y={251} fontSize={9.8} fill="var(--ni-muted)">
            {item.l2}
          </text>
        </g>
      ))}

      {colCenter.map((cx) => (
        <g key={cx}>
          <SvgArrow id="llm-training" d={`M ${cx} 100 L ${cx} 110`} tone="muted" />
          <SvgArrow id="llm-training" d={`M ${cx} 188 L ${cx} 198`} tone="muted" />
        </g>
      ))}
      <SvgArrow id="llm-training" d="M 164 150 L 178 150" tone="mint" />
      <SvgArrow id="llm-training" d="M 324 150 L 338 150" tone="mint" />
      <SvgArrow id="llm-training" d="M 484 150 L 498 150" tone="mint" />
      <SvgArrow id="llm-training" d="M 644 150 L 662 150" tone="mint" />

      <rect x={664} y={44} width={220} height={160} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={680} y={68} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.evalTitle}
      </text>
      <text x={680} y={92} fontSize={9.6} fill="var(--ni-ink)">
        {L.evalL1}
      </text>
      <text x={680} y={108} fontSize={9.6} fill="var(--ni-ink)">
        {L.evalL2}
      </text>
      <line x1={680} y1={120} x2={868} y2={120} stroke="var(--ni-line)" />
      <text x={680} y={140} fontSize={9.6} fill="var(--ni-mint)">
        {L.evalL3}
      </text>
      <text x={680} y={158} fontSize={9.6} fill="var(--ni-muted)">
        {L.evalL4}
      </text>
      <text x={680} y={176} fontSize={9.4} fill="var(--ni-ink)">
        {L.evalL5}
      </text>

      <SvgArrow id="llm-training" d="M 774 204 L 774 290 L 252 290 L 252 266" tone="mint" width={1.3} />
      <text x={264} y={282} fontSize={9.6} fill="var(--ni-muted)">
        {L.loopNote}
      </text>

      <rect x={20} y={336} width={864} height={74} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={336} width={3} height={74} fill="var(--ni-amber)" />
      <text x={34} y={358} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.limitTitle}
      </text>
      <text x={34} y={380} fontSize={9.8} fill="var(--ni-ink)">
        {L.limitL1}
      </text>
      <text x={34} y={398} fontSize={9.5} fill="var(--ni-muted)">
        {L.limitL2}
      </text>

      <text x={20} y={432} fontSize={9.6} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}

export function LlmBasicsContextBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '上下文预算',
      title: '32,000 Token 窗口怎么分配，再加一条文档会怎样',
      label:
        '32,000 Token 预算条：系统提示 1,200、工具定义 1,800、输出预留 4,000、第 1 轮 3,000、第 2 轮 4,500、退款政策 v3 6,400、旧版政策 v2 3,200，合计 24,100，余量 7,900；再插入一条 8,000 Token 文档后总量 32,100，超出 100 Token，下方给出历史淘汰与检索过滤两种处理',
      caption:
        '固定开销是系统提示 1,200 与工具定义 1,800，合计 3,000；输出预留 4,000 为回答保留空间；两轮历史 7,500 与两条检索片段 9,600 相加，总计 24,100，占 32,000 窗口约 75.3%，还剩 7,900。再插入一条 8,000 Token 文档会达到 32,100，超出 100；淘汰第 1 轮或过滤低分旧版政策 v2 都能回到上限内。上下文管理有两条顺序：历史从最早一轮淘汰，检索按相关度保留并先过滤低分片段。',
      rowATag: 'A · 当前请求：24,100 / 32,000 Token（75.3%）',
      sys: '系统提示 1,200',
      tools: '工具定义 1,800',
      segOut1: '输出预留',
      segOut2: '4,000',
      segT1a: '第 1 轮',
      segT1b: '3,000',
      segT2a: '第 2 轮',
      segT2b: '4,500',
      segR1a: '退款政策 v3 / 4.2',
      segR1b: '6,400 · 分数 0.94',
      segR2a: '旧版 v2',
      segR2b: '3,200',
      segHeadA: '余量 7,900',
      segHeadB: '还剩 24.7%',
      tick0: '0',
      tick8: '8K',
      tick16: '16K',
      tick24: '24K',
      tick32: '32K',
      rule1Title: '历史：从最早一轮淘汰',
      rule1Note: '先移除第 1 轮（3,000），再考虑第 2 轮（4,500）',
      rule2Title: '检索：按相关度保留',
      rule2Note: '先过滤低分片段：旧版政策 v2 分数 0.42，仍占 3,200',
      rowBTag: 'B · 再插入一条 8,000 Token 文档：24,100 + 8,000 = 32,100（超出 100）',
      existing: '已有 24,100',
      newDoc: '新文档 8,000',
      over: '超出 100',
      limit: '32,000 上限',
      fixes: '回到上限内的两个动作：① 淘汰第 1 轮（−3,000）→ 29,100；② 过滤旧版 v2（−3,200）→ 28,900。',
      note: '输出预留 4,000 不挤占；固定开销为系统提示 1,200 + 工具定义 1,800 = 3,000。',
      foot: '数字取自 5.4 节的示例预算；实际请求需按分词器重新计数。',
    },
    {
      kicker: 'Context budget',
      title: 'How a 32,000 Token window is spent, and what one more document does',
      label:
        '32,000 Token budget bar: system prompt 1,200, tool definitions 1,800, output reserve 4,000, Turn 1 3,000, Turn 2 4,500, refund policy v3 6,400, legacy policy v2 3,200, totaling 24,100 with 7,900 headroom; adding an 8,000 Token document reaches 32,100, 100 over the limit, with history eviction and retrieval filtering shown below',
      caption:
        'Fixed overhead is the system prompt 1,200 plus tool definitions 1,800, totaling 3,000; the output reserve of 4,000 keeps room for the answer; two history turns at 7,500 and two retrieval snippets at 9,600 bring the total to 24,100, about 75.3% of the 32,000 window, leaving 7,900. Adding an 8,000 Token document reaches 32,100, 100 over the limit; evicting Turn 1 or filtering the low-relevance legacy policy v2 both get back under the limit. Context management keeps two orders: history is evicted from the earliest turn, retrieval keeps high-relevance snippets and filters low scores first.',
      rowATag: 'A · CURRENT REQUEST: 24,100 / 32,000 TOKENS (75.3%)',
      sys: 'System prompt 1,200',
      tools: 'Tool definitions 1,800',
      segOut1: 'Output reserve',
      segOut2: '4,000',
      segT1a: 'Turn 1',
      segT1b: '3,000',
      segT2a: 'Turn 2',
      segT2b: '4,500',
      segR1a: 'Refund policy v3 / 4.2',
      segR1b: '6,400 · score 0.94',
      segR2a: 'Legacy v2',
      segR2b: '3,200',
      segHeadA: 'Headroom 7,900',
      segHeadB: '24.7% left',
      tick0: '0',
      tick8: '8K',
      tick16: '16K',
      tick24: '24K',
      tick32: '32K',
      rule1Title: 'History: evict the earliest turn',
      rule1Note: 'Remove Turn 1 first (3,000), then consider Turn 2 (4,500)',
      rule2Title: 'Retrieval: keep by relevance',
      rule2Note: 'Filter low scores first: legacy v2 scores 0.42 yet takes 3,200',
      rowBTag: 'B · ADD AN 8,000-TOKEN DOCUMENT: 24,100 + 8,000 = 32,100 (100 TOKENS OVER)',
      existing: 'Existing 24,100',
      newDoc: 'New document 8,000',
      over: '100 over',
      limit: '32,000 limit',
      fixes:
        'Two moves back under the limit: (1) evict Turn 1 (−3,000) → 29,100; (2) filter legacy v2 (−3,200) → 28,900.',
      note: 'Output reserve 4,000 is never squeezed; fixed overhead is 1,200 + 1,800 = 3,000.',
      foot: 'Numbers follow the example budget in Section 5.4; real requests must be recounted with the tokenizer.',
    },
  )

  const barX = 40
  const scale = 0.025
  const barY = 80
  const barH = 48
  const segs = [
    { tokens: 1200, start: 0, fill: 'var(--ni-muted)', opacity: 0.24, stroke: 'var(--ni-muted)' },
    { tokens: 1800, start: 1200, fill: 'var(--ni-muted)', opacity: 0.24, stroke: 'var(--ni-muted)' },
    { tokens: 4000, start: 3000, fill: 'var(--ni-amber)', opacity: 0.2, stroke: 'var(--ni-amber)' },
    { tokens: 3000, start: 7000, fill: 'var(--ni-mint)', opacity: 0.2, stroke: 'var(--ni-mint)' },
    { tokens: 4500, start: 10000, fill: 'var(--ni-mint)', opacity: 0.2, stroke: 'var(--ni-mint)' },
    { tokens: 6400, start: 14500, fill: 'var(--ni-mint)', opacity: 0.36, stroke: 'var(--ni-mint)' },
    { tokens: 3200, start: 20900, fill: 'var(--ni-amber)', opacity: 0.28, stroke: 'var(--ni-amber)' },
  ]
  const ticks: Array<[number, string]> = [
    [0, L.tick0],
    [8000, L.tick8],
    [16000, L.tick16],
    [24000, L.tick24],
    [32000, L.tick32],
  ]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={424}>
      <ArrowDefs id="llm-context" />

      <text x={20} y={34} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rowATag}
      </text>

      <text x={40} y={64} fontSize={9.5} fill="var(--ni-ink)">
        {L.sys}
      </text>
      <text x={200} y={64} fontSize={9.5} fill="var(--ni-ink)">
        {L.tools}
      </text>
      <line x1={55} y1={68} x2={55} y2={77} stroke="var(--ni-muted)" strokeOpacity={0.6} />
      <circle cx={55} cy={79} r={2} fill="var(--ni-muted)" />
      <line x1={200} y1={68} x2={92} y2={77} stroke="var(--ni-muted)" strokeOpacity={0.6} />
      <circle cx={92} cy={79} r={2} fill="var(--ni-muted)" />

      {segs.map((seg) => (
        <rect
          key={seg.start}
          x={barX + seg.start * scale}
          y={barY}
          width={seg.tokens * scale}
          height={barH}
          fill={seg.fill}
          fillOpacity={seg.opacity}
          stroke={seg.stroke}
          strokeOpacity={0.5}
        />
      ))}
      <rect
        x={barX + 24100 * scale}
        y={barY}
        width={7900 * scale}
        height={barH}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-line)"
        strokeDasharray="4 4"
      />
      <line x1={barX} y1={barY + barH} x2={barX + 32000 * scale} y2={barY + barH} stroke="var(--ni-line)" />

      {ticks.map(([tokens, label]) => {
        const x = barX + tokens * scale
        return (
          <g key={tokens}>
            <line x1={x} y1={barY + barH} x2={x} y2={barY + barH + 6} stroke="var(--ni-line)" />
            <text
              x={x}
              y={barY + barH + 18}
              textAnchor="middle"
              fontSize={9.2}
              fill="var(--ni-muted)"
              className="art-fig-mono"
            >
              {label}
            </text>
          </g>
        )
      })}

      <text x={165} y={101} textAnchor="middle" fontSize={9.5} fontWeight={500} fill="var(--ni-ink)">
        {L.segOut1}
      </text>
      <text x={165} y={116} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.segOut2}
      </text>
      <text x={252.5} y={101} textAnchor="middle" fontSize={9.4} fontWeight={500} fill="var(--ni-ink)">
        {L.segT1a}
      </text>
      <text x={252.5} y={116} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.segT1b}
      </text>
      <text x={346.25} y={101} textAnchor="middle" fontSize={9.4} fontWeight={500} fill="var(--ni-ink)">
        {L.segT2a}
      </text>
      <text x={346.25} y={116} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.segT2b}
      </text>
      <text x={482.5} y={101} textAnchor="middle" fontSize={9.5} fontWeight={500} fill="var(--ni-ink)">
        {L.segR1a}
      </text>
      <text x={482.5} y={116} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.segR1b}
      </text>
      <text x={602.5} y={101} textAnchor="middle" fontSize={9.4} fontWeight={500} fill="var(--ni-ink)">
        {L.segR2a}
      </text>
      <text x={602.5} y={116} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.segR2b}
      </text>
      <text x={741.25} y={101} textAnchor="middle" fontSize={9.6} fontWeight={500} fill="var(--ni-ink)">
        {L.segHeadA}
      </text>
      <text x={741.25} y={116} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
        {L.segHeadB}
      </text>

      <rect x={20} y={164} width={420} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={164} width={3} height={62} fill="var(--ni-mint)" />
      <text x={34} y={186} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.rule1Title}
      </text>
      <text x={34} y={206} fontSize={9.5} fill="var(--ni-muted)">
        {L.rule1Note}
      </text>

      <rect x={456} y={164} width={428} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={456} y={164} width={3} height={62} fill="var(--ni-amber)" />
      <text x={470} y={186} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.rule2Title}
      </text>
      <text x={470} y={206} fontSize={9.5} fill="var(--ni-amber)">
        {L.rule2Note}
      </text>

      <text x={20} y={252} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rowBTag}
      </text>
      <text x={836} y={262} textAnchor="end" fontSize={9.6} fill="var(--ni-red)">
        {L.over}
      </text>

      <rect
        x={40}
        y={272}
        width={602.5}
        height={32}
        fill="var(--ni-muted)"
        fillOpacity={0.24}
        stroke="var(--ni-muted)"
        strokeOpacity={0.5}
      />
      <rect
        x={642.5}
        y={272}
        width={197.5}
        height={32}
        fill="var(--ni-amber)"
        fillOpacity={0.24}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <rect x={840} y={272} width={2.5} height={32} fill="var(--ni-red)" />
      <text x={341.25} y={292} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
        {L.existing}
      </text>
      <text x={741.25} y={292} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.newDoc}
      </text>
      <line x1={840} y1={266} x2={840} y2={312} stroke="var(--ni-red)" strokeWidth={1.2} strokeDasharray="4 3" />
      <text x={836} y={326} textAnchor="middle" fontSize={9.2} fill="var(--ni-red)" className="art-fig-mono">
        {L.limit}
      </text>

      <text x={20} y={350} fontSize={9.6} fill="var(--ni-ink)">
        {L.fixes}
      </text>
      <text x={20} y={370} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
      <text x={20} y={396} fontSize={9.4} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}

export function LlmBasicsTaskMapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '任务排序',
      title: '五个示例任务落在价值与可验证性的哪里',
      label:
        '任务价值与可验证性任务图：代码补全位于高价值高可验证性，客服问答位于中部偏右，发票字段抽取位于中低价值较高可验证性，合同审阅位于高价值低可验证性，创意命名位于低价值低可验证性；右侧列出每个任务的验证手段与下一步动作，并用箭头标出补验收或加工具后的移动方向',
      caption:
        '位置是示例判断，不给模型打分。代码补全由编译器、单元测试与类型检查提供低价反馈，适合优先放量；客服问答可检索政策并核对订单，适合在人工兜底与引用下扩大；发票字段抽取用 Schema 校验，规则或小模型往往足够；合同审阅依赖法务逐条核对，先补验收机制；创意命名偏好主观，暂缓或维持人工。模型或工具升级改变验证成本时，任务位置会移动。',
      yAxis: '任务价值（低 → 高）↑',
      xAxis: '可验证性（专家主观 → 规则 / 工具 / 自动化测试）',
      qTL: '高价值 · 难验证',
      qTR: '高价值 · 易验证',
      qBL: '低价值 · 难验证',
      qBR: '低价值 · 易验证',
      t1: '代码补全',
      t2: '客服问答',
      t3: '发票字段抽取',
      t4: '合同审阅',
      t5: '创意命名',
      moveAccept: '补验收后右移',
      moveTools: '加工具核对',
      rightTag: '验证手段与下一步动作',
      cards: [
        {
          title: '01 代码补全',
          l1: '编译器 · 单元测试 · 类型检查',
          l2: '优先放量：价值高，错误能快速暴露',
          tone: 'mint' as const,
        },
        {
          title: '02 客服问答',
          l1: '政策条款 · 订单状态可检索核对',
          l2: '在人工兜底与引用下扩大范围',
          tone: 'mint' as const,
        },
        {
          title: '03 发票字段抽取',
          l1: 'Schema 可校验，输出受约束',
          l2: '规则或小模型往往已经足够',
          tone: 'muted' as const,
        },
        {
          title: '04 合同审阅',
          l1: '法务逐条核对，验收依赖专家',
          l2: '先补验收机制：',
          l3: '检查清单 · 引用回原文 · 专家抽样 · 责任人签字',
          tone: 'amber' as const,
        },
        {
          title: '05 创意命名',
          l1: '偏好主观，难以稳定验证',
          l2: '暂缓或维持人工处理',
          tone: 'muted' as const,
        },
      ],
      note: '位置是示例判断，不给模型打分；模型或工具升级改变验证成本时，任务位置移动，台账与图一起更新。',
    },
    {
      kicker: 'Task ordering',
      title: 'Where five example tasks land on value and verifiability',
      label:
        'Task value versus verifiability map: code completion sits at high value and high verifiability, customer service Q&A mid-right, invoice field extraction mid-low value with high verifiability, contract review high value with low verifiability, and creative naming low on both; the right side lists each task’s verification means and next action, with arrows showing movement after adding acceptance or tools',
      caption:
        'Positions are example judgments, not model scores. Code completion gets cheap feedback from compilers, unit tests and type checks, so it suits scaling first; customer service Q&A can retrieve policies and check orders, so it suits expansion with human fallback and citations; invoice field extraction is validated by Schema, where rules or a small model often suffice; contract review depends on lawyer line-by-line review, so add acceptance mechanisms first; creative naming is subjective, so defer or keep manual. When model or tool upgrades change verification cost, task positions move.',
      yAxis: 'Task value (low → high) ↑',
      xAxis: 'Verifiability (expert judgement → rules / tools / automated tests)',
      qTL: 'High value · hard to verify',
      qTR: 'High value · easy to verify',
      qBL: 'Low value · hard to verify',
      qBR: 'Low value · easy to verify',
      t1: 'Code completion',
      t2: 'Customer Q&A',
      t3: 'Invoice extraction',
      t4: 'Contract review',
      t5: 'Creative naming',
      moveAccept: 'after acceptance',
      moveTools: 'add tools',
      rightTag: 'VERIFICATION MEANS AND NEXT ACTION',
      cards: [
        {
          title: '01 Code completion',
          l1: 'Compiler · tests · type checks',
          l2: 'Scale first: high value, errors surface fast',
          tone: 'mint' as const,
        },
        {
          title: '02 Customer Q&A',
          l1: 'Policy clauses · order state checkable',
          l2: 'Expand with human fallback and citations',
          tone: 'mint' as const,
        },
        {
          title: '03 Invoice extraction',
          l1: 'Schema validation, constrained output',
          l2: 'Rules or a small model often suffice',
          tone: 'muted' as const,
        },
        {
          title: '04 Contract review',
          l1: 'Lawyer line-by-line review',
          l2: 'Add acceptance first:',
          l3: 'Checklist · citations · sampling · sign-off',
          tone: 'amber' as const,
        },
        {
          title: '05 Creative naming',
          l1: 'Subjective taste, hard to verify',
          l2: 'Defer or keep manual',
          tone: 'muted' as const,
        },
      ],
      note: 'Positions are example judgments, not model scores; when model or tool upgrades change verification cost, positions move and the ledger and this map update together.',
    },
  )

  const cardLayout = [
    { y: 52, h: 60 },
    { y: 118, h: 60 },
    { y: 184, h: 60 },
    { y: 250, h: 80 },
    { y: 336, h: 60 },
  ]
  const dot = (x: number, y: number, tone: 'mint' | 'amber' | 'muted') => ({
    cx: 84 + x * 476,
    cy: 372 - y * 302,
    tone,
  })
  const dots = [
    dot(0.86, 0.82, 'mint'),
    dot(0.7, 0.62, 'mint'),
    dot(0.76, 0.38, 'muted'),
    dot(0.28, 0.86, 'amber'),
    dot(0.24, 0.3, 'muted'),
  ]

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={452}>
      <ArrowDefs id="llm-task-map" />

      <text x={84} y={48} fontSize={10.5} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <text x={322} y={396} textAnchor="middle" fontSize={10.5} fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      <rect x={84} y={70} width={476} height={302} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <line x1={322} y1={70} x2={322} y2={372} stroke="var(--ni-line-2)" strokeDasharray="4 5" />
      <line x1={84} y1={221} x2={560} y2={221} stroke="var(--ni-line-2)" strokeDasharray="4 5" />

      <text x={94} y={84} fontSize={9.4} fill="var(--ni-muted)">
        {L.qTL}
      </text>
      <text x={550} y={84} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)">
        {L.qTR}
      </text>
      <text x={94} y={360} fontSize={9.4} fill="var(--ni-muted)">
        {L.qBL}
      </text>
      <text x={550} y={360} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)">
        {L.qBR}
      </text>

      <SvgArrow id="llm-task-map" d="M 228 112 L 298 112" tone="amber" width={1.2} dashed />
      <circle
        cx={314}
        cy={112}
        r={4.5}
        fill="var(--ni-bg)"
        stroke="var(--ni-amber)"
        strokeWidth={1.3}
        strokeDasharray="2 2"
      />
      <text x={270} y={127} textAnchor="middle" fontSize={9.5} fill="var(--ni-amber)">
        {L.moveAccept}
      </text>

      <SvgArrow id="llm-task-map" d="M 426 185 L 458 185" tone="mint" width={1.2} dashed />
      <circle
        cx={472}
        cy={185}
        r={4.5}
        fill="var(--ni-bg)"
        stroke="var(--ni-mint)"
        strokeWidth={1.3}
        strokeDasharray="2 2"
      />
      <text x={444} y={176} textAnchor="middle" fontSize={9.5} fill="var(--ni-mint)">
        {L.moveTools}
      </text>

      {dots.map((item) => (
        <circle
          key={item.cx}
          cx={item.cx}
          cy={item.cy}
          r={6}
          fill={llmTone[item.tone]}
          fillOpacity={0.36}
          stroke={llmTone[item.tone]}
          strokeWidth={1.6}
        />
      ))}
      <text x={482} y={128} textAnchor="end" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.t1}
      </text>
      <text x={417} y={208} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.t2}
      </text>
      <text x={436} y={261} textAnchor="end" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.t3}
      </text>
      <text x={206} y={116} textAnchor="end" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.t4}
      </text>
      <text x={209} y={285} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.t5}
      </text>

      <text x={590} y={40} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightTag}
      </text>
      {L.cards.map((card, index) => {
        const { y, h } = cardLayout[index]
        const titleColor = card.tone === 'muted' ? 'var(--ni-ink)' : llmTone[card.tone]
        return (
          <g key={card.title}>
            <rect x={590} y={y} width={294} height={h} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={590} y={y} width={3} height={h} fill={llmTone[card.tone]} />
            <text x={604} y={y + 20} fontSize={10.8} fontWeight={500} fill={titleColor}>
              {card.title}
            </text>
            <text x={604} y={y + 36} fontSize={9.5} fill="var(--ni-muted)">
              {card.l1}
            </text>
            <text x={604} y={y + 51} fontSize={9.5} fill="var(--ni-ink)">
              {card.l2}
            </text>
            {'l3' in card && card.l3 ? (
              <text x={604} y={y + 66} fontSize={9.5} fill="var(--ni-ink)">
                {card.l3}
              </text>
            ) : null}
          </g>
        )
      })}

      <text x={20} y={428} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
