import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-private-rag-agent-sample.
 *
 * 1. FdeSampleArchitectureFigure — intranet trust boundary, ingestion and request paths, sidecar and API-edge acceptance boundary (FIG. 1.1).
 * 2. FdeSampleDataFlowFigure — offline ingestion and online query lanes with checks and failure points (FIG. 2.1).
 * 3. FdeSampleDeployTopologyFigure — single-host Docker Compose topology, network segments, volumes, offline bundle and rollback path (FIG. 4.1).
 */

interface ToneLine {
  text: string
  size?: number
  fill?: string
}

function TonePanel({
  x,
  y,
  w,
  h,
  tone,
  lines,
}: {
  x: number
  y: number
  w: number
  h: number
  tone: 'amber' | 'mint' | 'red'
  lines: ToneLine[]
}) {
  const color = `var(--ni-${tone})`
  const gap = 3
  const total = lines.reduce((sum, line) => sum + (line.size ?? 11), 0) + gap * Math.max(lines.length - 1, 0)
  let cursor = y + h / 2 - total / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={0.12} stroke={color} strokeOpacity={0.45} />
      {lines.map((line, index) => {
        const size = line.size ?? 11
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
          >
            {line.text}
          </text>
        )
      })}
    </g>
  )
}

export function FdeSampleArchitectureFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '样板架构',
      title: '内网样板的分层架构、信任边界与 API 验收边界',
      label:
        '内网企业 RAG/Agent 样板架构图：内网信任边界内，上方为离线数据通路，文件共享、Wiki 导出与只读数据库经接入管道进入 BM25 全文、向量（pgvector）与元数据权限索引；下方为在线请求通路，Web UI 与内网 API 渠道经 API 边缘进入编排层，编排层包含 LLM 网关、工具注册表、MCP 工具与人工确认，并连接混合检索、重排与索引存储；底部为评测与可观测旁路；右侧互联网方向以红色虚线阻断，标注无出口；橙色虚线为验收边界，指标在渠道与编排层之间的 API 边缘测量',
      caption:
        '所有服务都位于内网信任边界内，互联网方向没有出口，离线包、模型权重与数据只在边界内流转。虚线标出验收边界：任务成功率、引用忠实度、拒答正确率与 p95 时延都在渠道与编排层之间的 API 边缘测量。编排层统一接入 LLM 网关、工具注册表、MCP 工具与人工确认，并把调用、确认与结果写入审计日志；评测与可观测旁路采集两侧的评测集、指标、追踪与告警。',
      boundaryTitle: '内网信任边界 · 无互联网出口',
      internet: ['互联网', 'Internet'],
      noEgress: '无出口',
      apiEdge: '验收边界',
      sources: ['数据源', '文件共享 · Wiki 导出', '只读数据库'],
      ingestion: ['接入管道', '解析 · 清洗 · 切分', '嵌入 · 权限标签'],
      index: ['索引与存储', 'BM25 全文 + 向量索引（pgvector）', '元数据 · 权限标签 · 版本'],
      channels: ['渠道', 'Web UI', '内网 API'],
      orchestration: '编排层 · Orchestration',
      chips: ['LLM 网关', '工具注册表', 'MCP 工具', '人工确认'],
      audit: '审计日志：记录调用、确认与结果',
      retrieval: ['混合检索', 'BM25 + 向量', '重排 Rerank'],
      sidecarTitle: '评测与可观测旁路',
      sidecarSub: '120 条评测集 · 指标 · 追踪 · 告警',
      acceptance1: '验收边界：任务成功率 · 引用忠实度 · 拒答正确率 · p95 时延',
      acceptance2: '全部在 API 边缘测量，取渠道与编排层之间的请求与响应',
    },
    {
      kicker: 'Sample architecture',
      title: 'Intranet sample architecture, trust boundary, and API-edge acceptance boundary',
      label:
        'Intranet enterprise RAG/Agent sample architecture: inside the intranet trust boundary, the upper lane is offline ingestion where the file share, Wiki export, and read-only database feed the ingestion pipeline and then the BM25 full-text, vector (pgvector), and metadata/permission index; the lower lane is the online request path where the Web UI and intranet API channels cross the API edge into orchestration, which contains the LLM gateway, tool registry, MCP tools, and human confirmation and connects to hybrid retrieval, reranking, and the index store; a monitoring and evaluation sidecar runs along the bottom; the internet on the right is blocked with a red dashed arrow and marked no egress; an amber dashed line marks the acceptance boundary, with metrics measured at the API edge between channels and orchestration',
      caption:
        'Every service sits inside the intranet trust boundary, the internet direction has no egress, and offline bundles, model weights, and data move only inside the boundary. The dashed line marks the acceptance boundary: task success, citation faithfulness, refusal correctness, and p95 latency are all measured at the API edge between channels and orchestration. The orchestration layer fronts the LLM gateway, tool registry, MCP tools, and human confirmation, and writes calls, confirmations, and outcomes to the audit log. The evaluation and observability sidecar collects the eval set, metrics, traces, and alerts from both lanes.',
      boundaryTitle: 'Intranet trust boundary · no internet egress',
      internet: ['Internet', 'outside'],
      noEgress: 'No egress',
      apiEdge: 'API edge',
      sources: ['Data sources', 'File share · Wiki export', 'Read-only database'],
      ingestion: ['Ingestion pipeline', 'Parse · clean · chunk', 'Embed · tag permissions'],
      index: ['Index and store', 'BM25 full-text + vector index (pgvector)', 'Metadata · ACL tags · versions'],
      channels: ['Channels', 'Web UI', 'Intranet API'],
      orchestration: 'Orchestration',
      chips: ['LLM gateway', 'Tool registry', 'MCP tools', 'Human confirmation'],
      audit: 'Audit log: calls, confirmations, outcomes',
      retrieval: ['Hybrid retrieval', 'BM25 + vector', 'Rerank top 8'],
      sidecarTitle: 'Evaluation and observability sidecar',
      sidecarSub: '120-case eval set · metrics · traces · alerts',
      acceptance1: 'Acceptance boundary: task success · citation faithfulness · refusal · p95 latency',
      acceptance2: 'All measured at the API edge, between channels and orchestration',
    },
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={456}>
      <ArrowDefs id="fde-sample-arch" />
      <rect
        x={16}
        y={40}
        width={776}
        height={396}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.65}
      />
      <text x={30} y={60} fontSize={10.5} fill="var(--ni-muted)">
        {L.boundaryTitle}
      </text>

      <SvgBox
        x={32}
        y={74}
        w={212}
        h={72}
        lines={[
          { text: L.sources[0], size: 12 },
          { text: L.sources[1], size: 10.2, fill: 'var(--ni-muted)' },
          { text: L.sources[2], size: 10.2, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="fde-sample-arch" d="M 244 110 L 280 110" tone="mint" width={1.4} />
      <SvgBox
        x={280}
        y={74}
        w={184}
        h={72}
        lines={[
          { text: L.ingestion[0], size: 12 },
          { text: L.ingestion[1], size: 10.2, fill: 'var(--ni-muted)' },
          { text: L.ingestion[2], size: 10.2, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="fde-sample-arch" d="M 464 110 L 500 110" tone="mint" width={1.4} />
      <SvgBox
        x={500}
        y={74}
        w={276}
        h={72}
        lines={[
          { text: L.index[0], size: 12 },
          { text: L.index[1], size: 10.2 },
          { text: L.index[2], size: 10, fill: 'var(--ni-muted)' },
        ]}
      />

      <SvgBox
        x={32}
        y={186}
        w={138}
        h={98}
        lines={[
          { text: L.channels[0], size: 12 },
          { text: L.channels[1], size: 10.5, fill: 'var(--ni-muted)' },
          { text: L.channels[2], size: 10.5, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="fde-sample-arch" d="M 170 235 L 208 235" tone="mint" width={1.4} />
      <line x1={190} y1={172} x2={190} y2={296} stroke="var(--ni-amber)" strokeOpacity={0.65} strokeDasharray="4 4" />
      <text x={190} y={162} fontSize={9.8} textAnchor="middle" fill="var(--ni-amber)">
        {L.apiEdge}
      </text>

      <rect
        x={208}
        y={172}
        width={356}
        height={126}
        fill="var(--ni-mint-dim)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.65}
      />
      <text x={222} y={188} fontSize={10.5} fill="var(--ni-muted)">
        {L.orchestration}
      </text>
      <SvgBox x={222} y={196} w={154} h={32} lines={[{ text: L.chips[0], size: 10.5 }]} />
      <SvgBox x={386} y={196} w={162} h={32} lines={[{ text: L.chips[1], size: 10.5 }]} />
      <SvgBox x={222} y={232} w={154} h={32} lines={[{ text: L.chips[2], size: 10.5 }]} />
      <TonePanel x={386} y={232} w={162} h={32} tone="amber" lines={[{ text: L.chips[3], size: 10.5 }]} />
      <text x={222} y={284} fontSize={10} fill="var(--ni-muted)">
        {L.audit}
      </text>

      <SvgArrow id="fde-sample-arch" d="M 564 235 L 602 235" tone="mint" width={1.4} />
      <SvgBox
        x={602}
        y={186}
        w={174}
        h={98}
        lines={[
          { text: L.retrieval[0], size: 12 },
          { text: L.retrieval[1], size: 10.5, fill: 'var(--ni-muted)' },
          { text: L.retrieval[2], size: 10.5, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="fde-sample-arch" d="M 689 186 L 689 146" tone="mint" width={1.4} />

      <SvgArrow id="fde-sample-arch" d="M 386 298 L 386 318" tone="muted" dashed opacity={0.65} />
      <rect x={32} y={318} width={744} height={46} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={46} y={337} fontSize={11} fill="var(--ni-ink)">
        {L.sidecarTitle}
      </text>
      <text x={46} y={354} fontSize={9.8} fill="var(--ni-muted)">
        {L.sidecarSub}
      </text>

      <rect
        x={32}
        y={376}
        width={744}
        height={46}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={46} y={394} fontSize={10.5} fill="var(--ni-ink)">
        {L.acceptance1}
      </text>
      <text x={46} y={410} fontSize={9.8} fill="var(--ni-muted)">
        {L.acceptance2}
      </text>

      <TonePanel
        x={806}
        y={74}
        w={78}
        h={52}
        tone="red"
        lines={[
          { text: L.internet[0], size: 10.2 },
          { text: L.internet[1], size: 10.2 },
        ]}
      />
      <SvgArrow id="fde-sample-arch" d="M 792 100 L 806 100" tone="red" dashed opacity={0.65} />
      <text x={845} y={144} fontSize={9.8} textAnchor="middle" fill="var(--ni-red)">
        {L.noEgress}
      </text>
    </FigureFrame>
  )
}

export function FdeSampleDataFlowFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '数据流与失败点',
      title: '从 600 份文档到带引用的回答：两条通路、五个检查点',
      label:
        '企业 RAG 数据流图：上半部分为离线接入，文档 600 份、18,000 页依次经过解析、清洗、切分（500–800 tokens，重叠 80–120）、元数据与权限标签、嵌入入库；下半部分为在线查询，提问依次经过权限过滤、混合检索（BM25 与向量合并去重到 40 条）、重排（截断到 8 条）、引用组装、提示与回答；中间为离线构建、查询时只读的索引条；图上标出五个检查与失败点：OCR 抽检、表格切碎、重复与过期版本、召回前过滤、证据不足；全部数字标注为假设示例与待实测默认值',
      caption:
        '上半部分离线接入把 600 份、约 18,000 页文档处理成带元数据与权限标签的片段并写入索引，下半部分在线查询先按用户身份过滤权限，再合并 BM25 与向量召回、重排到 8 条并组装引用。五个检查与失败点分别落在对应环节：解析后抽检 OCR 质量；切分时防止跨页表格被切碎；入库前按哈希与生效日去除重复和过期版本；权限过滤必须在召回之前；证据不足时拒答或转人工。图中 600 份、18,000 页、1,024 维、40→8 与切分参数均为假设示例与待验证默认值。',
      headerIngest: '离线接入 / OFFLINE INGESTION',
      headerQuery: '在线查询 / ONLINE QUERY',
      assumption: '假设示例 · 默认参数待实测',
      ingest: [
        ['文档', '600 份', '18,000 页'],
        ['解析', '文本层 / 版式', '扫描件走 OCR'],
        ['清洗', '页眉页脚 · 乱码', '表格按行重建'],
        ['切分', '500–800 tokens', '重叠 80–120'],
        ['元数据与权限', '部门 · 密级 · 版本', '检索前过滤'],
        ['嵌入入库', '1,024 维向量', '内容哈希去重'],
      ],
      checks: ['检查：OCR 抽检', '失败点：表格切碎', '失败点：重复/过期'],
      indexBar: '索引：BM25 全文 + 向量（pgvector）+ 元数据/权限标签 · 离线构建，查询时只读',
      query: [
        ['提问', '问题 + 身份', '会话与部门'],
        ['权限过滤', '先过滤，再召回', '越权片段不进入'],
        ['混合检索', 'BM25 + 向量', '合并去重 → 40 条'],
        ['重排', '交叉编码器打分', '截断到 8 条'],
        ['引用组装', '片段编号 + 来源', '原文可回溯'],
        ['提示与回答', '仅据证据作答', '不足则拒答/转人工'],
      ],
      queryChecks: ['检查：召回前过滤', '失败点：证据不足'],
      bottomNote: '假设示例：600 份文档、18,000 页、1,024 维、40→8 为待验证默认值，需用试点数据替换。',
    },
    {
      kicker: 'Data flow and failure points',
      title: 'From 600 documents to a cited answer: two lanes and five checkpoints',
      label:
        'Enterprise RAG data flow: the upper lane is offline ingestion where 600 documents and 18,000 pages pass through parse, clean, chunk (500–800 tokens, overlap 80–120), metadata and ACL tags, and embed and upsert; the lower lane is online query where a question passes through ACL filter, hybrid retrieve (BM25 and vectors merged to top 40), rerank (cut to top 8), citation assembly, and prompt and answer; the middle bar is the index, built offline and read-only at query time; five checks and failure points are marked: OCR sampling, table splitting, stale duplicates, pre-retrieval filtering, and insufficient evidence; all numbers are marked as hypothetical example defaults to test',
      caption:
        'Offline ingestion turns 600 documents and about 18,000 pages into chunks with metadata and ACL tags and writes them to the index. Online query filters permissions by user identity first, merges BM25 and vector recall, reranks to 8 passages, and assembles citations. Five checks and failure points sit on their stages: sample OCR quality after parsing; prevent tables split across pages during chunking; remove duplicate and stale versions by hash and effective date before upsert; filter permissions before recall; refuse or hand off when evidence is insufficient. The 600 documents, 18,000 pages, 1,024 dimensions, 40→8 funnel, and chunk parameters are all hypothetical example defaults to test.',
      headerIngest: 'OFFLINE INGESTION',
      headerQuery: 'ONLINE QUERY',
      assumption: 'Hypothetical example · defaults to test',
      ingest: [
        ['Documents', '600 docs', '18,000 pages'],
        ['Parse', 'Text layer / layout', 'OCR for scans'],
        ['Clean', 'Headers · noise', 'Rebuild tables'],
        ['Chunk', '500–800 tokens', 'overlap 80–120'],
        ['Metadata & ACL', 'Dept · level · date', 'Pre-filter'],
        ['Embed & upsert', '1,024-d vectors', 'Hash dedupe'],
      ],
      checks: ['Check: sample OCR', 'Failure: table split', 'Failure: stale dupes'],
      indexBar:
        'Index: BM25 full-text + vectors (pgvector) + metadata/ACL tags · built offline, read-only at query time',
      query: [
        ['Question', 'Query + identity', 'Session & dept'],
        ['ACL filter', 'Filter before recall', 'No leaked passages'],
        ['Hybrid retrieve', 'BM25 + vector', 'merge → top 40'],
        ['Rerank', 'Cross-encoder scores', 'keep top 8'],
        ['Citations', 'Numbered passages', 'Traceable to source'],
        ['Prompt & answer', 'Answer from evidence', 'or refuse / hand off'],
      ],
      queryChecks: ['Check: pre-filter', 'Fail: no evidence'],
      bottomNote:
        'Hypothetical example: 600 docs, 18,000 pages, 1,024-d, 40→8 are defaults to test and replace with pilot data.',
    },
  )

  const xs = [16, 164, 312, 460, 608, 756]
  const w = 128
  const topY = 42
  const bottomY = 232
  const boxH = 72

  const renderLane = (stages: string[][], y: number) =>
    stages.map((stage, i) => (
      <SvgBox
        key={stage[0]}
        x={xs[i]}
        y={y}
        w={w}
        h={boxH}
        lines={[
          { text: stage[0], size: 11.3 },
          { text: stage[1], size: 9.8, fill: 'var(--ni-muted)' },
          { text: stage[2], size: 9.8, fill: 'var(--ni-muted)' },
        ]}
      />
    ))

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={392}>
      <ArrowDefs id="fde-sample-flow" />
      <text x={16} y={30} fontSize={10.5} fill="var(--ni-muted)">
        {L.headerIngest}
      </text>
      <text x={884} y={30} fontSize={10} textAnchor="end" fill="var(--ni-amber)">
        {L.assumption}
      </text>
      {renderLane(L.ingest, topY)}
      {[0, 1, 2, 3, 4].map((i) => (
        <SvgArrow
          key={`top-${i}`}
          id="fde-sample-flow"
          d={`M ${xs[i] + w} 78 L ${xs[i + 1]} 78`}
          tone="mint"
          width={1.4}
        />
      ))}
      {[
        { x: 164, text: L.checks[0] },
        { x: 460, text: L.checks[1] },
        { x: 608, text: L.checks[2] },
      ].map((chip) => (
        <g key={chip.text}>
          <line x1={chip.x + 64} y1={114} x2={chip.x + 64} y2={124} stroke="var(--ni-amber)" strokeOpacity={0.45} />
          <SvgBox
            x={chip.x}
            y={124}
            w={w}
            h={28}
            fill="var(--ni-amber)"
            stroke="var(--ni-amber)"
            lines={[{ text: chip.text, size: 9.8 }]}
          />
        </g>
      ))}

      <rect x={16} y={168} width={868} height={32} fill="var(--ni-panel)" stroke="var(--ni-line)" />
      <text x={450} y={188} fontSize={10.2} textAnchor="middle" fill="var(--ni-ink)">
        {L.indexBar}
      </text>
      <SvgArrow id="fde-sample-flow" d="M 820 114 L 820 168" tone="mint" width={1.4} />
      <SvgArrow id="fde-sample-flow" d="M 524 200 L 524 232" tone="mint" width={1.4} />

      <text x={16} y={222} fontSize={10.5} fill="var(--ni-muted)">
        {L.headerQuery}
      </text>
      {renderLane(L.query, bottomY)}
      {[0, 1, 2, 3, 4].map((i) => (
        <SvgArrow
          key={`bottom-${i}`}
          id="fde-sample-flow"
          d={`M ${xs[i] + w} 268 L ${xs[i + 1]} 268`}
          tone="mint"
          width={1.4}
        />
      ))}
      {[
        { x: 164, text: L.queryChecks[0] },
        { x: 756, text: L.queryChecks[1] },
      ].map((chip) => (
        <g key={chip.text}>
          <line x1={chip.x + 64} y1={304} x2={chip.x + 64} y2={314} stroke="var(--ni-amber)" strokeOpacity={0.45} />
          <SvgBox
            x={chip.x}
            y={314}
            w={w}
            h={28}
            fill="var(--ni-amber)"
            stroke="var(--ni-amber)"
            lines={[{ text: chip.text, size: 9.8 }]}
          />
        </g>
      ))}
      <text x={16} y={372} fontSize={9.8} fill="var(--ni-muted)">
        {L.bottomNote}
      </text>
    </FigureFrame>
  )
}

export function FdeSampleDeployTopologyFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '部署拓扑',
      title: '单机 Docker Compose 拓扑：只有反向代理暴露端口',
      label:
        '内网主机 Docker Compose 部署拓扑图：左侧内网客户端经 HTTPS 进入主机，主机内分为 edge、backend 与监控三个网络段；edge 段包含反向代理（443 与 80 端口）与应用，应用同时加入 edge 与 backend；backend 段包含 PostgreSQL 16 与 pgvector、MinIO 对象存储、Redis 缓存、嵌入与重排服务、接入 Worker、可选 GPU 推理与模型网关；监控段包含 Prometheus、Grafana、Loki、OTel Collector 与数据卷；主机右侧为离线包与镜像库、备份与回滚路径；顶部标注为假设示例',
      caption:
        '反向代理是唯一映射宿主端口的服务，只暴露 443 与 80；应用同时接入 edge 与 backend，其余服务只留在 backend 或监控段内，不映射宿主端口。离线包与镜像库通过校验后的归档导入镜像与模型权重；主机把每日备份写到备份目录，回滚时切回上一版本镜像并恢复备份。数据卷 pgdata、minio、models 与监控数据保存在主机内，模型卷只读挂载。顶部标注为假设示例。',
      topLeft: '假设示例：单机 Docker Compose 拓扑',
      topRight: '仅代理暴露端口，其余服务仅内网可达',
      hostTitle: '内网主机 · Docker Compose',
      clients: ['内网客户端', '浏览器 · HTTPS', '内网 API'],
      edgeLabel: 'edge 网络 · 仅反向代理暴露 :443 / :80',
      proxy: ['反向代理', ':443 / :80 · TLS', '唯一暴露端口'],
      app: ['应用 App', 'FastAPI :8000', '检索 · 编排 API'],
      appNote: ['app 同时加入', 'edge 与 backend'],
      backendLabel: 'backend 网络 · 内部可达，不映射宿主端口',
      pg: ['PostgreSQL 16', 'pgvector + 全文', '元数据/权限/审计'],
      minio: ['对象存储', 'MinIO :9000', '原文与解析件'],
      redis: ['缓存', 'Redis :6379', '会话 · 限流'],
      embed: ['嵌入 / 重排', 'bge-m3 · rerank', 'CPU 或 GPU'],
      worker: ['接入 Worker', '解析·切分·嵌入', '幂等重试'],
      gpu: ['可选 GPU 推理', 'vLLM · 量化模型', '24 GB 显存 · 可关闭'],
      gateway: ['模型网关', '内网网关或本地模型', '超时 · 重试 · 配额'],
      monitorLabel: '监控与日志 · 仅内部访问',
      prom: ['Prometheus · Grafana · Loki', '指标 · 日志 · 告警'],
      otel: ['OTel Collector', 'trace_id 贯穿'],
      volumes: ['数据卷 Volumes', 'pgdata · minio · models'],
      bundle: ['离线包与镜像库', 'docker save 归档', '镜像 + 模型权重', 'SHA-256 校验'],
      backup: ['备份与回滚', '每日 pg_dump', '卷快照保留 7 天', '上一版本镜像 + 回滚脚本'],
    },
    {
      kicker: 'Deployment topology',
      title: 'Single-host Docker Compose topology: only the reverse proxy exposes ports',
      label:
        'Intranet host Docker Compose deployment topology: intranet clients on the left enter the host over HTTPS; the host is split into edge, backend, and monitoring network segments; edge holds the reverse proxy on ports 443 and 80 plus the app, and the app joins both edge and backend; backend holds PostgreSQL 16 with pgvector, MinIO object storage, Redis cache, the embedding and rerank service, the ingestion worker, optional GPU inference, and the model gateway; monitoring holds Prometheus, Grafana, Loki, the OTel Collector, and volumes; to the right of the host sit the offline bundle and registry plus the backup and rollback path; the top label marks the diagram as a hypothetical example',
      caption:
        'The reverse proxy is the only service that maps host ports, exposing just 443 and 80. The app joins both edge and backend; every other service stays inside backend or monitoring and maps no host ports. The offline bundle and registry import images and model weights from a verified archive; the host writes daily backups to the backup directory, and rollback switches back to the previous image and restores the backup. Data volumes pgdata, minio, models, and monitoring data stay on the host, and the models volume is mounted read-only. The top label marks the diagram as a hypothetical example.',
      topLeft: 'Hypothetical example: single-host Docker Compose topology',
      topRight: 'Only the proxy exposes ports; everything else stays internal',
      hostTitle: 'INTRANET HOST · DOCKER COMPOSE',
      clients: ['Intranet clients', 'Browser · HTTPS', 'Internal API'],
      edgeLabel: 'edge network · only the reverse proxy exposes :443 / :80',
      proxy: ['Reverse proxy', ':443 / :80 · TLS', 'only exposed port'],
      app: ['App', 'FastAPI :8000', 'Retrieval & agent API'],
      appNote: ['app joins both', 'edge & backend'],
      backendLabel: 'backend network · internal only, no host ports',
      pg: ['PostgreSQL 16', 'pgvector + FTS', 'Metadata/ACL/audit'],
      minio: ['Object storage', 'MinIO :9000', 'Raw & parsed files'],
      redis: ['Cache', 'Redis :6379', 'Session, limits'],
      embed: ['Embed / rerank', 'bge-m3 · rerank', 'CPU or GPU'],
      worker: ['Ingestion worker', 'Parse·chunk·embed', 'Idempotent retries'],
      gpu: ['Optional GPU inference', 'vLLM · quantized model', '24 GB VRAM · optional'],
      gateway: ['Model gateway', 'Intranet gateway or local', 'timeouts · retries · quota'],
      monitorLabel: 'Monitoring and logs · internal only',
      prom: ['Prometheus · Grafana · Loki', 'Metrics · logs · alerts'],
      otel: ['OTel Collector', 'trace_id end to end'],
      volumes: ['Volumes', 'pgdata · minio · models'],
      bundle: ['Offline bundle', 'docker save archive', 'images + weights', 'SHA-256 checks'],
      backup: ['Backup & rollback', 'Daily pg_dump', 'volume snapshots 7d', 'previous image + rollback'],
    },
  )

  const boxLines = (lines: string[], titleSize = 11, bodySize = 9.8) =>
    lines.map((text, i) => ({
      text,
      size: i === 0 ? titleSize : bodySize,
      fill: i === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)',
    }))

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={462}>
      <ArrowDefs id="fde-sample-deploy" />
      <text x={16} y={28} fontSize={10} fill="var(--ni-amber)">
        {L.topLeft}
      </text>
      <text x={884} y={28} fontSize={10} textAnchor="end" fill="var(--ni-muted)">
        {L.topRight}
      </text>

      <SvgBox
        x={16}
        y={104}
        w={118}
        h={62}
        lines={[
          { text: L.clients[0], size: 11 },
          { text: L.clients[1], size: 9.8, fill: 'var(--ni-muted)' },
          { text: L.clients[2], size: 9.8, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="fde-sample-deploy" d="M 134 125 L 176 125" tone="mint" width={1.4} />

      <rect
        x={150}
        y={44}
        width={560}
        height={396}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.65}
      />
      <text x={164} y={68} fontSize={10.5} fill="var(--ni-muted)">
        {L.hostTitle}
      </text>

      <rect x={164} y={80} width={532} height={78} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={176} y={95} fontSize={9.8} fill="var(--ni-muted)">
        {L.edgeLabel}
      </text>
      <SvgBox x={176} y={104} w={170} h={42} lines={boxLines(L.proxy)} />
      <SvgArrow id="fde-sample-deploy" d="M 346 125 L 372 125" tone="mint" width={1.4} />
      <SvgBox x={372} y={104} w={170} h={42} lines={boxLines(L.app)} />
      <text x={556} y={121} fontSize={9.8} fill="var(--ni-muted)">
        {L.appNote[0]}
      </text>
      <text x={556} y={136} fontSize={9.8} fill="var(--ni-muted)">
        {L.appNote[1]}
      </text>

      <rect x={164} y={172} width={532} height={162} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={176} y={188} fontSize={9.8} fill="var(--ni-muted)">
        {L.backendLabel}
      </text>
      <SvgBox x={176} y={198} w={132} h={52} lines={boxLines(L.pg)} />
      <SvgBox x={318} y={198} w={126} h={52} lines={boxLines(L.minio)} />
      <SvgBox x={454} y={198} w={104} h={52} lines={boxLines(L.redis)} />
      <SvgBox x={568} y={198} w={116} h={52} lines={boxLines(L.embed)} />
      <SvgBox x={176} y={264} w={136} h={54} lines={boxLines(L.worker)} />
      <TonePanel
        x={327}
        y={264}
        w={170}
        h={54}
        tone="amber"
        lines={[
          { text: L.gpu[0], size: 11 },
          { text: L.gpu[1], size: 9.8, fill: 'var(--ni-muted)' },
          { text: L.gpu[2], size: 9.8, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox x={512} y={264} w={172} h={54} lines={boxLines(L.gateway)} />

      <rect x={164} y={348} width={532} height={76} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={176} y={364} fontSize={9.8} fill="var(--ni-muted)">
        {L.monitorLabel}
      </text>
      <SvgBox x={176} y={374} w={200} h={40} lines={boxLines(L.prom)} />
      <SvgBox x={385} y={374} w={140} h={40} lines={boxLines(L.otel)} />
      <SvgBox x={534} y={374} w={150} h={40} lines={boxLines(L.volumes)} />

      <SvgBox x={726} y={100} w={158} h={80} lines={boxLines(L.bundle)} />
      <SvgArrow id="fde-sample-deploy" d="M 726 140 L 710 140" tone="muted" dashed opacity={0.65} />
      <SvgBox x={726} y={224} w={158} h={96} lines={boxLines(L.backup)} />
      <SvgArrow id="fde-sample-deploy" d="M 710 272 L 726 272" tone="amber" dashed opacity={0.65} />
    </FigureFrame>
  )
}
