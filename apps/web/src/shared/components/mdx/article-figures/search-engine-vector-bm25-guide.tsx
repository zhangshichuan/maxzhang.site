import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for search-engine-vector-bm25-guide.
 *
 * 1. HybridSearchQueryRoutingFigure — four query types on a precision × ambiguity map, each with input, channel, risk, plus the starting routing rules.
 * 2. HybridSearchParallelRecallFigure — analysis, two parallel recall paths, fusion and reranking, the timeout fallback, and the 20 + N ms latency budget.
 */

export function HybridSearchQueryRoutingFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '查询分工',
      title: '四类查询在精确性与语义模糊度上的位置与通道',
      label:
        '以语义模糊度为横轴、精确性要求为纵轴的定位图：左上精确型走 BM25 精确字段，中上导航型走 BM25 加点击权重，中部偏右问答型两路并行加融合，右下探索型以向量召回为主；每张卡片标出典型输入、优先通道与主要风险，底部为三条规则起点',
      caption:
        '四类查询的位置表示倾向，不构成硬规则：精确型（订单号、型号、错误码）对字面一致性要求最高，导航型还需要点击权重补拼写偏差与简称，问答型同时含主题词与表达差异，探索型语义最模糊、对字面约束最弱。底部三条规则是分类的起点：连续数字、大写字母组合、引号或编号格式进入精确通道，含疑问词的长查询追加向量通道，其余走默认混合通道；规则需要先在历史日志上回放再调阈值。',
      yAxis: '精确性要求 ↑',
      xAxis: '语义模糊度 →',
      cards: [
        {
          title: '精确型',
          input: '订单号、型号、错误码',
          channel: 'BM25 精确字段',
          risk: '分词切错、大小写与符号',
          tone: 'mint',
        },
        {
          title: '导航型',
          input: '品牌名加“官网”',
          channel: 'BM25 + 点击权重',
          risk: '山寨页面抢占首位',
          tone: 'mint',
        },
        {
          title: '问答型',
          input: '“退款多久到账”',
          channel: '两路并行 + 融合',
          risk: '否定条件与数字范围遗漏',
          tone: 'amber',
        },
        {
          title: '探索型',
          input: '“适合新手的相机”',
          channel: '向量召回为主',
          risk: '语义漂移、召回范围过宽',
          tone: 'mint',
        },
      ],
      rulesHead: '路由规则起点：先在历史日志上回放，再调阈值',
      rules: [
        { rule: '连续数字、大写字母组合、引号、编号格式', route: '→ 精确通道：BM25 精确字段' },
        { rule: '包含疑问词且长度较长', route: '→ 追加向量通道' },
        { rule: '其余查询', route: '→ 默认混合通道：两路并行 + 融合' },
      ],
      foot: '错放区域的后果：订单号走向量通道，召回编号结构相似但无关的文档；自然语言问句只走词面通道，漏掉同义表达。',
    },
    {
      kicker: 'Query routing',
      title: 'Four query types on precision and semantic ambiguity, and their channels',
      label:
        'Positioning map with semantic ambiguity on the horizontal axis and precision requirement on the vertical axis: exact queries at upper left use BM25 exact fields, navigational queries upper middle use BM25 plus click weight, question-answering queries middle right run both paths plus fusion, exploratory queries lower right rely on vector recall; each card lists typical input, preferred channel and main risk, with three starting rules at the bottom',
      caption:
        'The positions express tendencies, not hard rules: exact queries (order number, model number, error code) demand the highest literal consistency; navigational queries also need click weight to cover spelling deviations and abbreviations; question-answering queries carry both topic terms and differences in expression; exploratory queries are the most ambiguous and impose the weakest literal constraints. The three rules at the bottom are a starting point: consecutive digits, uppercase runs, quotes, or ID formats go to the exact channel; long queries with interrogative words add the vector channel; everything else uses the default hybrid channel. Replay rules on historical logs before tuning thresholds.',
      yAxis: 'precision requirement ↑',
      xAxis: 'semantic ambiguity →',
      cards: [
        {
          title: 'Exact',
          input: 'order no. / model / code',
          channel: 'BM25 exact fields',
          risk: 'tokenization, case, symbols',
          tone: 'mint',
        },
        {
          title: 'Navigational',
          input: 'brand + “official site”',
          channel: 'BM25 + click weight',
          risk: 'knockoff pages outrank',
          tone: 'mint',
        },
        {
          title: 'Q&A',
          input: '“how long until refund?”',
          channel: 'both paths + fusion',
          risk: 'negation, numeric ranges',
          tone: 'amber',
        },
        {
          title: 'Exploratory',
          input: '“camera for beginners”',
          channel: 'vector primary',
          risk: 'semantic drift, wide recall',
          tone: 'mint',
        },
      ],
      rulesHead: 'STARTING ROUTING RULES: REPLAY ON QUERY LOGS, THEN TUNE THRESHOLDS',
      rules: [
        { rule: 'digits, uppercase, quotes, ID formats', route: '→ exact channel: BM25 exact fields' },
        { rule: 'question word + long query', route: '→ add the vector channel' },
        { rule: 'everything else', route: '→ default hybrid: both paths + fusion' },
      ],
      foot: 'Misrouted: an order number in the vector channel recalls look-alike IDs; a natural question routed lexical-only misses synonyms.',
    },
  )

  const cardPos = [
    { x: 60, y: 54 },
    { x: 300, y: 118 },
    { x: 498, y: 160 },
    { x: 690, y: 238 },
  ]
  const toneColor = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
  } as const

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={504}>
      <line x1={52} y1={338} x2={52} y2={48} stroke="var(--ni-line)" />
      <line x1={52} y1={338} x2={874} y2={338} stroke="var(--ni-line)" />
      <text x={874} y={38} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <text x={874} y={356} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      {L.cards.map((card, index) => {
        const { x, y } = cardPos[index]
        const color = toneColor[card.tone as keyof typeof toneColor]
        return (
          <g key={card.title}>
            <rect x={x} y={y} width={184} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={3} height={88} fill={color} />
            <text x={x + 14} y={y + 22} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={x + 14} y={y + 41} fontSize={10} fill="var(--ni-ink)">
              {card.input}
            </text>
            <text x={x + 14} y={y + 59} fontSize={9.5} fill={color} className="art-fig-mono">
              {card.channel}
            </text>
            <text x={x + 14} y={y + 76} fontSize={10} fill="var(--ni-muted)">
              {card.risk}
            </text>
          </g>
        )
      })}

      <text x={24} y={382} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rulesHead}
      </text>

      {L.rules.map((item, index) => {
        const x = 24 + index * 286
        return (
          <g key={item.route}>
            <rect x={x} y={394} width={272} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={418} fontSize={10} fill="var(--ni-ink)">
              {item.rule}
            </text>
            <text x={x + 14} y={440} fontSize={10.5} fill="var(--ni-mint)">
              {item.route}
            </text>
          </g>
        )
      })}

      <text x={24} y={482} fontSize={10} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}

export function HybridSearchParallelRecallFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '并行链路',
      title: '两路并行召回、超时降级与 20 + N ms 的延迟预算',
      label:
        '混合检索查询链路：查询分析后分叉为 BM25 召回 12 ms 与向量召回 15 ms 两条并行分支，合并到融合去重取前 N 条，再经重排逐条打分 1 ms 输出 top M；下方标注一路超时时的降级规则，以及 N=50 时 70 ms、N=200 时 220 ms 的堆叠延迟条',
      caption:
        '查询分析后 BM25 与向量两路并行，融合节点等待较慢的一路（15 ms）或按超时降级用已返回的一路继续。融合后截取前 N 条送入重排，按 1.3 节假设（分析 2 ms、BM25 12 ms、向量 15 ms、融合 3 ms、重排 1 ms/候选）总延迟为 20 + N ms：N=50 时 70 ms，N=200 时 220 ms，多出的 150 ms 全部来自重排，因此控制候选数 N 比更换召回模型更容易守住尾延迟。',
      query: ['查询分析', '分词 · 归一化 · 字段', '查询类型判断'],
      bm25: ['BM25 召回', '词面候选 top-k', 'T_bm25 = 12 ms'],
      vector: ['向量召回', '语义候选 top-k', 'T_vec = 15 ms'],
      fusion: ['融合去重', '按文档编号去重并合并名次', '截取前 N 条'],
      rerank: ['重排模型', '对 N 条候选逐条打分', '1 ms/候选 → 输出 top M'],
      timeoutTag: '超时',
      timeoutLines: [
        '超时降级：两路并行时总召回耗时尚由较慢的一路决定',
        '一路超时，用已返回的另一路结果继续，或返回保守候选，避免整条请求失败',
      ],
      budgetHead: '延迟预算（1.3 节假设：分析 2 · BM25 12 · 向量 15 · 融合 3 · 重排 1 ms/候选）',
      fixed: '20 ms',
      rerank50: '重排 50 ms',
      rerank200: '重排 200 ms（200 候选 × 1 ms）',
      total50: '70 ms',
      total200: '220 ms',
      foot: 'T_total = 2 + max(12, 15) + 3 + N = 20 + N ms；N 从 50 增到 200，多出的 150 ms 全部来自重排。',
    },
    {
      kicker: 'Parallel recall',
      title: 'Two parallel recall paths, timeout fallback, and the 20 + N ms budget',
      label:
        'Hybrid retrieval query pipeline: query analysis forks into BM25 recall at 12 ms and vector recall at 15 ms, joins at fusion and dedupe to take top N, then reranking scores each candidate at 1 ms and outputs top M; below are the timeout fallback rule and stacked latency bars of 70 ms for N=50 and 220 ms for N=200',
      caption:
        'After query analysis, BM25 and vector recall run in parallel and fusion waits on the slower path (15 ms) or falls back on timeout to the path that returned. Fusion keeps the top N for reranking; under the Section 1.3 assumptions (analysis 2 ms, BM25 12 ms, vector 15 ms, fusion 3 ms, reranking 1 ms per candidate) total latency is 20 + N ms: 70 ms at N=50 and 220 ms at N=200, with the extra 150 ms all in reranking, so capping N protects tail latency more directly than swapping the recall model.',
      query: ['Query analysis', 'tokenize, normalize', 'field & query type'],
      bm25: ['BM25 recall', 'lexical top-k', 'T_bm25 = 12 ms'],
      vector: ['Vector recall', 'semantic top-k', 'T_vec = 15 ms'],
      fusion: ['Fusion + dedupe', 'dedupe by doc ID, merge', 'take top N'],
      rerank: ['Reranker', 'score N candidates in turn', '1 ms/cand → output top M'],
      timeoutTag: 'timeout',
      timeoutLines: [
        'Timeout fallback: parallel recall still waits on the slower path',
        'if one path times out, continue with the returned path or return conservative candidates',
      ],
      budgetHead: 'LATENCY BUDGET (1.3 ASSUMPTIONS: ANALYZE 2 · BM25 12 · VECTOR 15 · FUSE 3 · RERANK 1 ms/CANDIDATE)',
      fixed: '20 ms',
      rerank50: 'rerank 50 ms',
      rerank200: 'rerank 200 ms (N = 200 × 1 ms)',
      total50: '70 ms',
      total200: '220 ms',
      foot: 'T_total = 2 + max(12, 15) + 3 + N = 20 + N ms; raising N from 50 to 200 adds 150 ms, all in reranking.',
    },
  )

  const tX = (ms: number) => 140 + (ms / 230) * 720
  const fixedEnd = tX(20)
  const rowData = [
    { label: 'N = 50', y: 378, end: tX(70), inner: L.rerank50, total: L.total50 },
    { label: 'N = 200', y: 418, end: tX(220), inner: L.rerank200, total: L.total200 },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={486}>
      <ArrowDefs id="hybrid-recall" />

      <SvgBox
        x={24}
        y={116}
        w={140}
        h={64}
        lines={[
          { text: L.query[0], size: 12.5 },
          { text: L.query[1], size: 10, fill: 'var(--ni-muted)' },
          { text: L.query[2], size: 10, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={210}
        y={62}
        w={170}
        h={64}
        lines={[
          { text: L.bm25[0], size: 12.5 },
          { text: L.bm25[1], size: 10, fill: 'var(--ni-muted)' },
          { text: L.bm25[2], size: 9.5, fill: 'var(--ni-mint)', mono: true },
        ]}
      />
      <SvgBox
        x={210}
        y={170}
        w={170}
        h={64}
        lines={[
          { text: L.vector[0], size: 12.5 },
          { text: L.vector[1], size: 10, fill: 'var(--ni-muted)' },
          { text: L.vector[2], size: 9.5, fill: 'var(--ni-mint)', mono: true },
        ]}
      />
      <SvgBox
        x={434}
        y={116}
        w={170}
        h={64}
        lines={[
          { text: L.fusion[0], size: 12.5 },
          { text: L.fusion[1], size: 10, fill: 'var(--ni-muted)' },
          { text: L.fusion[2], size: 10, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={656}
        y={116}
        w={180}
        h={64}
        lines={[
          { text: L.rerank[0], size: 12.5 },
          { text: L.rerank[1], size: 10, fill: 'var(--ni-muted)' },
          { text: L.rerank[2], size: 9.5, fill: 'var(--ni-amber)', mono: true },
        ]}
      />

      <line x1={164} y1={148} x2={196} y2={148} stroke="var(--ni-line)" />
      <line x1={196} y1={94} x2={196} y2={202} stroke="var(--ni-line)" />
      <SvgArrow id="hybrid-recall" d="M 196 94 L 208 94" tone="mint" />
      <SvgArrow id="hybrid-recall" d="M 196 202 L 208 202" tone="mint" />
      <line x1={380} y1={94} x2={412} y2={94} stroke="var(--ni-line)" />
      <line x1={380} y1={202} x2={412} y2={202} stroke="var(--ni-line)" />
      <line x1={412} y1={94} x2={412} y2={202} stroke="var(--ni-line)" />
      <SvgArrow id="hybrid-recall" d="M 412 148 L 432 148" tone="mint" />
      <SvgArrow id="hybrid-recall" d="M 604 148 L 654 148" tone="mint" />

      <SvgArrow id="hybrid-recall" d="M 295 234 L 295 258" tone="amber" dashed opacity={0.6} />
      <text x={307} y={254} fontSize={10} fill="var(--ni-amber)">
        {L.timeoutTag}
      </text>
      <rect
        x={210}
        y={268}
        width={666}
        height={58}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={224} y={292} fontSize={10} fill="var(--ni-ink)">
        {L.timeoutLines[0]}
      </text>
      <text x={224} y={310} fontSize={10} fill="var(--ni-muted)">
        {L.timeoutLines[1]}
      </text>

      <text x={24} y={356} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.budgetHead}
      </text>

      {rowData.map((row) => (
        <g key={row.label}>
          <text x={132} y={row.y + 15} textAnchor="end" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
            {row.label}
          </text>
          <rect x={140} y={row.y} width={fixedEnd - 140} height={22} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text
            x={(140 + fixedEnd) / 2}
            y={row.y + 15}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {L.fixed}
          </text>
          <rect
            x={fixedEnd}
            y={row.y}
            width={row.end - fixedEnd}
            height={22}
            fill="var(--ni-amber)"
            fillOpacity={0.24}
            stroke="var(--ni-amber)"
            strokeOpacity={0.6}
          />
          <text x={fixedEnd + 14} y={row.y + 15} fontSize={10} fill="var(--ni-ink)">
            {row.inner}
          </text>
          <text x={row.end + 8} y={row.y + 15} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
            {row.total}
          </text>
        </g>
      ))}

      <text x={24} y={462} fontSize={10} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}
