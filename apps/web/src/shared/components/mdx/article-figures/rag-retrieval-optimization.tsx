import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for rag-retrieval-optimization.
 *
 * 1. RagRetrievalPipelineFigure — the five layers with output and failure signal, plus two cross-cutting bands for permissions and freshness.
 * 2. RagRetrievalTracebackFigure — the five-step traceback walked through the "how long does a refund take" sample, and the localization record fields.
 * 3. RagRetrievalCeilingFigure — the 100 × 0.60 × 0.90 × 0.95 = 51.3 end-to-end ceiling and the fix ladder ordered by cost and reversibility.
 */

type Line = { text: string; size?: number; fill?: string; mono?: boolean }

function Panel({
  x,
  y,
  w,
  h,
  lines,
  fill = 'var(--ni-bg)',
  stroke = 'var(--ni-line)',
  strokeWidth = 1,
  fillOpacity,
  strokeOpacity,
  dashed = false,
}: {
  x: number
  y: number
  w: number
  h: number
  lines: Line[]
  fill?: string
  stroke?: string
  strokeWidth?: number
  fillOpacity?: number
  strokeOpacity?: number
  dashed?: boolean
}) {
  const sizes = lines.map((line) => line.size ?? 10)
  const gap = 3
  const total = sizes.reduce((sum, size) => sum + size, 0) + gap * Math.max(lines.length - 1, 0)
  let cursor = y + h / 2 - total / 2
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
        strokeDasharray={dashed ? '4 4' : undefined}
      />
      {lines.map((line, index) => {
        const size = sizes[index]
        cursor += size
        const baseline = cursor - size * 0.24
        cursor += gap
        return (
          <text
            key={`${index}-${line.text}`}
            x={x + w / 2}
            y={baseline}
            textAnchor="middle"
            fontSize={size}
            fill={line.fill ?? 'var(--ni-ink)'}
            className={line.mono ? 'art-fig-mono' : undefined}
          >
            {line.text}
          </text>
        )
      })}
    </g>
  )
}

export function RagRetrievalPipelineFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '五层链路',
      title: '查询、召回、排序、片段、生成，以及压在它们上面的权限与时效',
      label:
        'RAG 回答的五层链路：查询输出可独立检索的查询，召回输出候选片段集合，排序给出名次与前 k，片段决定进入上下文的片段，生成给出带引用或拒答的答案；每层标出典型失败信号；上方权限横带作用于召回，下方时效横带作用于召回与排序',
      caption:
        '五层链路依次传递：查询层把用户原话转成可独立检索的查询，召回层从索引取出候选片段，排序层决定候选集内的名次与前 k，片段层决定哪些片段以什么边界和顺序进入上下文，生成层写出答案或选择拒答。权限与时效不在这五环之内，却改变每一环能看到的内容：权限过滤需前移到召回之前，时效过滤同时出现在召回与排序阶段；两者都不靠向量相似度，也不会因为更换嵌入模型自动生效，误诊为某层参数问题只会让调参空转。',
      permLabel: '权限 · 谁能检索哪些文档和片段',
      permNote: '过滤前移到召回之前',
      freshLabel: '时效 · 哪个版本、哪份修订在当下有效',
      freshNote: '召回与排序都按版本过滤',
      layers: [
        ['查询', '可独立检索的查询', '答得通顺却答非所问'],
        ['召回', '候选片段集合', '说没找到，文档却在库里'],
        ['排序', '名次与前 k', '引用了旧版本或无关内容'],
        ['片段', '进入上下文的片段', '方向对，细节错'],
        ['生成', '带引用或拒答的答案', '答案与上下文矛盾'],
      ],
      note1: '错误沿链路传递，任一层断裂都会表现为答案不对或答非所问。',
      note2: '回溯顺序：答案 → 上下文 → 正确片段 → 候选集 → 查询',
    },
    {
      kicker: 'Five layers, two conditions',
      title: 'Query, recall, ranking, chunk and generation, with permissions and freshness across them',
      label:
        'Five layers of a RAG answer: query yields a standalone query, recall yields the candidate chunk set, ranking sets order and top k, chunk decides what enters the context, generation writes an answer with citations or refuses; each layer shows its typical failure signal; a permissions band above acts on recall, and a freshness band below acts on recall and ranking',
      caption:
        'The five layers pass information in order: query turns the user’s words into a retrievable query, recall pulls candidates from the index, ranking sets order and top k inside the candidate set, chunk decides which fragments enter the context with what boundaries and order, and generation writes an answer or refuses. Permissions and freshness sit outside these five layers yet change what each one can see: permission filtering must move ahead of recall, and freshness filtering appears in both recall and ranking. Neither relies on vector similarity or starts working because the embedding model was swapped; misdiagnosing them as a layer parameter problem only sends tuning in circles.',
      permLabel: 'PERMISSIONS · which documents and chunks a user can retrieve',
      permNote: 'filter before recall',
      freshLabel: 'FRESHNESS · which version and revision are currently in effect',
      freshNote: 'filter versions in recall + ranking',
      layers: [
        ['Query', 'standalone query', 'fluent, off-topic'],
        ['Recall', 'candidate chunks', 'not found; it exists'],
        ['Ranking', 'order and top k', 'old version cited'],
        ['Chunk', 'chunks in context', 'right, missing detail'],
        ['Generation', 'answer + citations', 'contradicts context'],
      ],
      note1: 'Errors propagate along the chain; any break surfaces as a wrong or off-topic answer.',
      note2: 'traceback: answer → context → correct chunk → candidates → query',
    },
  )

  const xs = [16, 194, 372, 550, 728]
  const w = 156

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={288}>
      <ArrowDefs id="rag-retrieval-pipeline" />

      <rect
        x={16}
        y={22}
        width={868}
        height={30}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={30} y={42} fontSize={10.5} fill="var(--ni-ink)">
        {L.permLabel}
      </text>
      <text x={870} y={42} textAnchor="end" fontSize={9.8} fill="var(--ni-amber)">
        {L.permNote}
      </text>
      <SvgArrow id="rag-retrieval-pipeline" d="M 272 52 L 272 72" tone="amber" width={1.3} />

      {xs.map((x, i) => (
        <Panel
          key={L.layers[i][0]}
          x={x}
          y={76}
          w={w}
          h={94}
          fill="var(--ni-panel-2)"
          lines={[
            { text: L.layers[i][0], size: 13 },
            { text: L.layers[i][1], size: 10 },
            { text: L.layers[i][2], size: 9.8, fill: 'var(--ni-amber)' },
          ]}
        />
      ))}

      {xs.slice(0, 4).map((x) => (
        <SvgArrow
          key={`link-${x}`}
          id="rag-retrieval-pipeline"
          d={`M ${x + w + 2} 123 L ${x + w + 18} 123`}
          tone="muted"
        />
      ))}

      <rect
        x={16}
        y={190}
        width={868}
        height={30}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={30} y={210} fontSize={10.5} fill="var(--ni-ink)">
        {L.freshLabel}
      </text>
      <text x={870} y={210} textAnchor="end" fontSize={9.8} fill="var(--ni-mint)">
        {L.freshNote}
      </text>
      <SvgArrow id="rag-retrieval-pipeline" d="M 272 190 L 272 174" tone="mint" width={1.3} />
      <SvgArrow id="rag-retrieval-pipeline" d="M 450 190 L 450 174" tone="mint" width={1.3} />

      <text x={16} y={246} fontSize={10.2} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={16} y={264} fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.note2}
      </text>
    </FigureFrame>
  )
}

export function RagRetrievalTracebackFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '五步回溯',
      title: '一条失败样本怎样走到断点，以及要留下哪些记录',
      label:
        '五步回溯流程与“退款多久到账”示例：原文有答案，新政策 3 个工作日、旧政策 7 个工作日；片段完整；新旧片段都在候选集；新政策排第 12 位而生成只读前 5 位，断点在排序层，后续检查暂停；下方列出样本标识、原问题、改写问题、送检查询、命中片段及名次、候选集标识、索引版本、嵌入模型版本、生成模型快照、断点层、修复动作与复测结果共 12 项定位记录字段',
      caption:
        '五步回溯用五个是非题逐层排除，第一个“否”就是断点：示例里原文有答案、片段完整、候选集也没有漏，但新政策排在第 12 位，生成只读前 5 位，因此断点落在排序层，后续的上下文检查先暂停，修复生效日期特征与废止版本硬过滤后回到同一样本复测。记录要留下样本标识、原问题、改写问题、送检查询、命中片段及名次、候选集标识、索引版本、嵌入模型版本、生成模型快照、断点层、修复动作与复测结果；缺少这些字段，三个月后无法复现同一失败，也无法判断修复是否真的改变了断点。',
      top: '五步回溯 · 例：“退款多久到账”回答引用了旧政策',
      titles: ['原文有答案？', '片段完整？', '在候选集？', '进入前 k？', '上下文可用？'],
      verdicts: ['是', '是', '是', '否', '暂停'],
      details: [
        ['新政策 3 个工作日', '旧政策 7 个工作日'],
        ['未跨页、未断句', '可独立阅读'],
        ['新旧片段都在', '召回没有漏'],
        ['新政策排第 12 位', '生成只读前 5 位'],
        ['修复断点后', '回到同一样本复测'],
      ],
      status: ['通过 · 继续下一步', '通过 · 继续下一步', '通过 · 继续下一步', '断点：排序层', '暂停 · 暂不检查'],
      recordTitle: '定位记录（可重放）',
      recordNote: '断点：排序层 · 修法：生效日期入排序特征 + 废止版本硬过滤',
      fields: [
        '样本标识',
        '用户原问题',
        '改写后问题',
        '送检查询',
        '命中片段及名次',
        '候选集标识',
        '索引版本',
        '嵌入模型版本',
        '生成模型快照',
        '断点层',
        '修复动作',
        '复测结果',
      ],
    },
    {
      kicker: 'Five-step traceback',
      title: 'How one failed sample reaches its breakpoint, and what to record',
      label:
        'Five-step traceback walked through the “how long does a refund take” sample: the source has an answer (new policy 3 business days, old policy 7); the chunk is intact; both chunks are in the candidate set; the new policy ranks 12th while generation reads only the top 5, so the breakpoint is ranking and later checks pause; the lower strip lists 12 localization record fields: sample ID, original question, rewritten question, sent query, hit chunk and rank, candidate set ID, index version, embedding model, generation model snapshot, breakpoint layer, fix action and retest result',
      caption:
        'Five-step traceback eliminates layer by layer with five yes/no questions, and the first “no” is the breakpoint. In the example the source has the answer, the chunk is intact and recall missed nothing, yet the new policy ranks 12th while generation reads only the top 5, so the breakpoint falls in ranking, the context check pauses, and after adding the effective-date feature and a hard filter on deprecated versions the same sample is retested. Keep the sample identifier, original question, rewritten question, sent query, hit chunk and rank, candidate set ID, index version, embedding model version, generation model snapshot, breakpoint layer, fix action and retest result; without them you cannot reproduce the failure three months later or tell whether the fix really moved the breakpoint.',
      top: 'FIVE-STEP TRACEBACK · EXAMPLE: “HOW LONG DOES A REFUND TAKE” CITES THE OLD POLICY',
      titles: ['Answer in source?', 'Chunk intact?', 'In candidate set?', 'In top k?', 'Context usable?'],
      verdicts: ['YES', 'YES', 'YES', 'NO', 'PAUSED'],
      details: [
        ['new policy: 3 days', 'old policy: 7 days'],
        ['no page break,', 'no split sentence'],
        ['both old + new chunks', 'recall missed none'],
        ['new policy rank 12', 'generation reads top 5'],
        ['retest the same', 'sample after the fix'],
      ],
      status: ['pass · continue', 'pass · continue', 'pass · continue', 'break: ranking', 'paused · fix first'],
      recordTitle: 'LOCALIZATION RECORD (REPLAYABLE)',
      recordNote: 'break: ranking · fix: effective date feature + hard filter on deprecated versions',
      fields: [
        'Sample ID',
        'Original question',
        'Rewritten question',
        'Sent query',
        'Hit chunk + rank',
        'Candidate set ID',
        'Index version',
        'Embedding model',
        'Gen. model snapshot',
        'Breakpoint layer',
        'Fix action',
        'Retest result',
      ],
    },
  )

  const xs = [16, 194, 372, 550, 728]
  const w = 156
  const arrowTone = ['mint', 'mint', 'amber', 'muted'] as const

  const cardStyle = (i: number) => {
    if (i < 3) {
      return {
        fill: 'var(--ni-mint)',
        fillOpacity: 0.12,
        stroke: 'var(--ni-mint)',
        strokeOpacity: 0.45,
        dashed: false,
        badge: 'var(--ni-mint)',
        title: 'var(--ni-ink)',
        verdict: 'var(--ni-mint)',
        detail: 'var(--ni-ink)',
        status: 'var(--ni-mint)',
      }
    }
    if (i === 3) {
      return {
        fill: 'var(--ni-amber)',
        fillOpacity: 0.16,
        stroke: 'var(--ni-amber)',
        strokeOpacity: 0.65,
        dashed: false,
        badge: 'var(--ni-amber)',
        title: 'var(--ni-ink)',
        verdict: 'var(--ni-red)',
        detail: 'var(--ni-ink)',
        status: 'var(--ni-red)',
      }
    }
    return {
      fill: 'var(--ni-panel-2)',
      fillOpacity: 1,
      stroke: 'var(--ni-line-2)',
      strokeOpacity: 0.6,
      dashed: true,
      badge: 'var(--ni-muted)',
      title: 'var(--ni-muted)',
      verdict: 'var(--ni-muted)',
      detail: 'var(--ni-muted)',
      status: 'var(--ni-muted)',
    }
  }

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={312}>
      <ArrowDefs id="rag-retrieval-trace" />
      <text x={16} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top}
      </text>

      {xs.map((x, i) => {
        const s = cardStyle(i)
        return (
          <g key={L.titles[i]}>
            <rect
              x={x}
              y={48}
              width={w}
              height={112}
              fill={s.fill}
              fillOpacity={s.fillOpacity}
              stroke={s.stroke}
              strokeOpacity={s.strokeOpacity}
              strokeDasharray={s.dashed ? '4 4' : undefined}
            />
            <text x={x + 14} y={66} fontSize={9.8} fill={s.badge} className="art-fig-mono">
              {String(i + 1).padStart(2, '0')}
            </text>
            <text x={x + w - 14} y={66} textAnchor="end" fontSize={10.2} fontWeight={500} fill={s.verdict}>
              {L.verdicts[i]}
            </text>
            <text x={x + 14} y={86} fontSize={11.5} fontWeight={500} fill={s.title}>
              {L.titles[i]}
            </text>
            <text x={x + 14} y={106} fontSize={9.8} fill={s.detail}>
              {L.details[i][0]}
            </text>
            <text x={x + 14} y={121} fontSize={9.8} fill={s.detail}>
              {L.details[i][1]}
            </text>
            <text x={x + 14} y={140} fontSize={9.6} fill={s.status}>
              {L.status[i]}
            </text>
          </g>
        )
      })}

      {xs.slice(0, 4).map((x, i) => (
        <SvgArrow
          key={`trace-link-${x}`}
          id="rag-retrieval-trace"
          d={`M ${x + w + 2} 104 L ${x + w + 18} 104`}
          tone={arrowTone[i]}
          dashed={i === 3}
          opacity={i === 3 ? 0.5 : undefined}
        />
      ))}

      <rect x={16} y={182} width={868} height={112} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={32} y={204} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.recordTitle}
      </text>
      <text x={868} y={204} textAnchor="end" fontSize={9.8} fill="var(--ni-amber)">
        {L.recordNote}
      </text>
      {L.fields.map((field, i) => {
        const col = i % 6
        const row = Math.floor(i / 6)
        const cx = 32 + col * 140
        const cy = 216 + row * 34
        return (
          <g key={field}>
            <rect x={cx} y={cy} width={134} height={26} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <text x={cx + 67} y={cy + 17} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
              {field}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function RagRetrievalCeilingFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '上限与顺序',
      title: '100 条查询的上限怎样被 recall@5 截断，修复又该按什么顺序排队',
      label:
        '左侧为 100 条查询的端到端上限算例：全部 100 条查询，recall@5 = 60% 得到 60 条进入上下文，乘以 0.90 得到 54 条被正确使用，乘以 0.95 得到 51.3 条约 51 条完整回答，上限虚线停在 60 条；右侧按成本与可逆性列出四类修复：查询改写、切分与过滤、增加重排、更换嵌入模型',
      caption:
        '左侧按文中参数算例展示上限传递：100 条查询经 recall@5 = 60% 后只有 60 条进入上下文，即使 90% 被正确使用、其中 95% 形成完整回答，端到端也只有约 51 条；把前 5 命中率提高 10 个百分点越不过 60 条上限，因为召回决定排序的上限，排序决定生成能看到什么。右侧按成本与可逆性给出修复顺序：查询改写只改在线服务的一小段逻辑、规则可回退；切分与过滤需要重跑入库并可能重建索引；增加重排多一次推理调用与延迟；更换嵌入模型需要全量重新编码片段并切换索引，验证周期最长，适合放在其他手段验证之后。',
      leftHeader: '100 条查询的端到端上限（文中参数算例）',
      rightHeader: '修复顺序：成本与可逆性由低到高',
      rowLabels: ['全部查询', '进入上下文', '正确使用', '完整回答'],
      bar1: '100 条查询',
      bar2: '60 条',
      bar3: '54 条',
      bar4: '51.3 条',
      ceilingNote: '上限 60 条',
      mul2: '× 0.90 = 54',
      mul3: '≈ 51 条',
      f1: '× 0.60 · recall@5 = 60%',
      f2: '× 0.90 · 正确使用',
      f3: '× 0.95 · 形成完整回答',
      note1: '把前 5 命中率提高 10 个百分点，端到端也越不过 60 条上限。',
      note2: '召回决定排序的上限，排序决定生成能看到什么。',
      rungs: [
        ['1 查询改写', '改在线一小段逻辑，规则可回退', '成本最低 · 可逆'],
        ['2 切分与过滤', '重跑入库，可能重建索引', '中等成本 · 需重新入库'],
        ['3 增加重排', '增加一次推理调用与延迟', '成本上升 · 延迟增加'],
        ['4 更换嵌入模型', '全量重新编码片段并切换索引', '成本最高 · 验证周期最长'],
      ],
    },
    {
      kicker: 'Ceiling and order',
      title: 'How recall@5 caps 100 queries, and the order in which fixes should queue',
      label:
        'Left: end-to-end ceiling for 100 queries. 100 queries at recall@5 = 60% put 60 into context, times 0.90 gives 54 used correctly, times 0.95 gives 51.3, about 51 complete answers, with a dashed ceiling at 60. Right: four fixes ordered by cost and reversibility: query rewriting, chunking and filtering, adding reranking, switching the embedding model',
      caption:
        'The left side shows how the ceiling propagates with the article’s parameters: of 100 queries, recall@5 = 60% puts only 60 into context; even with 90% used correctly and 95% of those forming a complete answer, end-to-end success is about 51. Raising the top-5 hit rate by 10 percentage points cannot pass the ceiling of 60, because recall caps ranking and ranking caps what generation can see. The right side orders fixes by cost and reversibility: query rewriting changes a small piece of online logic and its rules can be rolled back; chunking and filtering require re-ingestion and may rebuild the index; reranking adds an inference call and latency; switching the embedding model re-encodes all chunks and switches the index, has the longest validation cycle, and belongs after other approaches are validated.',
      leftHeader: 'END-TO-END CEILING FOR 100 QUERIES (ARTICLE PARAMETERS)',
      rightHeader: 'FIX ORDER: COST AND REVERSIBILITY, LOW TO HIGH',
      rowLabels: ['All queries', 'In context', 'Used correctly', 'Complete answer'],
      bar1: '100 queries',
      bar2: '60',
      bar3: '54',
      bar4: '51.3',
      ceilingNote: 'ceiling 60',
      mul2: '× 0.90 = 54',
      mul3: '≈ 51',
      f1: '× 0.60 · recall@5 = 60%',
      f2: '× 0.90 · used correctly',
      f3: '× 0.95 · complete answer',
      note1: 'Raising top-5 hit rate by 10 points still cannot pass the 60-query ceiling.',
      note2: 'Recall caps ranking; ranking caps what generation can see.',
      rungs: [
        ['1 Query rewriting', 'small online change, rollback rules', 'cheapest · reversible'],
        ['2 Chunking and filtering', 're-ingest; may rebuild the index', 'medium cost · index rebuild'],
        ['3 Add reranking', 'one more inference call + latency', 'higher cost · more latency'],
        ['4 Switch embedding model', 're-encode all chunks, switch index', 'highest cost · longest validation'],
      ],
    },
  )

  const rows = [
    {
      y: 46,
      w: 300,
      label: L.rowLabels[0],
      value: L.bar1,
      fill: 'var(--ni-panel-2)',
      stroke: 'var(--ni-line)',
      fillOpacity: 1,
      strokeOpacity: 1,
    },
    {
      y: 100,
      w: 180,
      label: L.rowLabels[1],
      value: L.bar2,
      fill: 'var(--ni-mint)',
      stroke: 'var(--ni-mint)',
      fillOpacity: 0.2,
      strokeOpacity: 0.6,
    },
    {
      y: 154,
      w: 162,
      label: L.rowLabels[2],
      value: L.bar3,
      fill: 'var(--ni-mint)',
      stroke: 'var(--ni-mint)',
      fillOpacity: 0.16,
      strokeOpacity: 0.5,
    },
    {
      y: 208,
      w: 154,
      label: L.rowLabels[3],
      value: L.bar4,
      fill: 'var(--ni-mint)',
      stroke: 'var(--ni-mint)',
      fillOpacity: 0.24,
      strokeOpacity: 0.65,
    },
  ]
  const rungY = [42, 100, 158, 216]
  const rungStyle = [
    { fill: 'var(--ni-mint)', fillOpacity: 0.12, stroke: 'var(--ni-mint)', strokeOpacity: 0.45, tag: 'var(--ni-mint)' },
    { fill: 'var(--ni-panel-2)', fillOpacity: 1, stroke: 'var(--ni-line)', strokeOpacity: 1, tag: 'var(--ni-muted)' },
    {
      fill: 'var(--ni-amber)',
      fillOpacity: 0.12,
      stroke: 'var(--ni-amber)',
      strokeOpacity: 0.45,
      tag: 'var(--ni-amber)',
    },
    {
      fill: 'var(--ni-amber)',
      fillOpacity: 0.16,
      stroke: 'var(--ni-amber)',
      strokeOpacity: 0.6,
      tag: 'var(--ni-amber)',
    },
  ]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={306}>
      <ArrowDefs id="rag-retrieval-ceiling" />
      <text x={16} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftHeader}
      </text>
      <text x={524} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightHeader}
      </text>

      {rows.map((row) => (
        <g key={row.label}>
          <text x={16} y={row.y + 19} fontSize={11.5} fill="var(--ni-ink)">
            {row.label}
          </text>
          <rect
            x={146}
            y={row.y}
            width={row.w}
            height={30}
            fill={row.fill}
            fillOpacity={row.fillOpacity}
            stroke={row.stroke}
            strokeOpacity={row.strokeOpacity}
          />
          <text x={146 + row.w / 2} y={row.y + 19} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
            {row.value}
          </text>
        </g>
      ))}

      <text x={154} y={91} fontSize={9.8} fill="var(--ni-muted)">
        {L.f1}
      </text>
      <text x={154} y={145} fontSize={9.8} fill="var(--ni-muted)">
        {L.f2}
      </text>
      <text x={154} y={199} fontSize={9.8} fill="var(--ni-muted)">
        {L.f3}
      </text>

      <line x1={326} y1={96} x2={326} y2={248} stroke="var(--ni-amber)" strokeOpacity={0.65} strokeDasharray="4 4" />
      <text x={334} y={118} fontSize={10.2} fill="var(--ni-mint)">
        {L.ceilingNote}
      </text>
      <text x={334} y={172} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        {L.mul2}
      </text>
      <text x={334} y={226} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        {L.mul3}
      </text>

      <text x={16} y={264} fontSize={10.2} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={16} y={282} fontSize={10.2} fill="var(--ni-muted)">
        {L.note2}
      </text>

      <SvgArrow id="rag-retrieval-ceiling" d="M 540 44 L 540 266" tone="amber" width={1.2} opacity={0.5} />
      {L.rungs.map((rung, i) => {
        const s = rungStyle[i]
        return (
          <Panel
            key={rung[0]}
            x={560}
            y={rungY[i]}
            w={324}
            h={48}
            lines={[
              { text: rung[0], size: 11.8 },
              { text: rung[1], size: 9.8, fill: 'var(--ni-muted)' },
              { text: rung[2], size: 9.6, fill: s.tag },
            ]}
            fill={s.fill}
            fillOpacity={s.fillOpacity}
            stroke={s.stroke}
            strokeOpacity={s.strokeOpacity}
          />
        )
      })}
    </FigureFrame>
  )
}
