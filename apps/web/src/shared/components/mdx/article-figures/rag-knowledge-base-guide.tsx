import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for rag-knowledge-base-guide.
 *
 * 1. RagKbIngestionLimitsFigure — five ingestion stages: output, typical failure, first exposure, evidence, and the upstream range retrieval tuning cannot repair.
 * 2. RagKbGranularityRulerFigure — starting granularity ranges for six document types on a Token axis, with chunk boundaries and structures to keep.
 * 3. RagKbDeletionMapFigure — version family, v3/v2 chunks, deletion targets and mapping fields written at ingestion.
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

export function RagKbIngestionLimitsFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '入库上限',
      title: '五段流水线各自留下什么损失，在哪里第一次暴露',
      label:
        '知识库入库的五个阶段：采集、解析、切分、增强、索引；每段列出关键输出、典型失败、首次暴露位置与应留证据；采集的重复政策、解析的条款错位、切分的片段缺前提、增强的版本密级缺失属于上游损失，索引段与检索调参都无法补回',
      caption:
        '五段流水线依次交出带证据的输出：采集交出带来源登记与去重记录的去重来源清单，解析交出可与原文对照的结构化文本，切分交出可抽样的边界清晰片段，增强交出带字段覆盖率报告的元数据与权限字段，索引交出向量、别名、删除映射与重建和删除验收记录。典型失败首次暴露的位置往往晚于出错位置：采集重复与解析错位可能在检索或生成时才显现，切分的缺口同时影响检索与生成，增强缺失暴露在检索与合规，索引问题暴露在检索与运维。前四段决定模型能看到什么，索引段影响速度、一致性与更新删除的彻底性，不修正前面各段造成的错误。',
      topLeft: '五段流水线：关键输出、典型失败与首次暴露位置',
      topRight: '检索调参管不到前四段的上游损失',
      stages: [
        ['采集', '去重后的来源清单', '证据：来源与去重记录'],
        ['解析', '带层级的结构化文本', '证据：原文与解析对照'],
        ['切分', '边界清晰的片段', '证据：片段抽样记录'],
        ['增强', '元数据与权限字段', '证据：字段覆盖率报告'],
        ['索引', '向量、别名、删除映射', '证据：重建与删除验收'],
      ],
      failures: [
        ['同一制度多份并存', '版本、密级可能冲突'],
        ['条款错位、数字错误', '任务日志仍显示成功'],
        ['片段缺前提', '指代丢失'],
        ['版本、密级、责任人缺失', '过滤与清理缺少依据'],
        ['召回不稳', '旧片段残留'],
      ],
      exposures: [
        ['首次暴露：检索与生成'],
        ['首次暴露：生成'],
        ['首次暴露：检索与生成'],
        ['首次暴露：检索与合规'],
        ['首次暴露：检索与运维'],
      ],
      leftTitle: '上游损失无法在检索层补回',
      leftBody: [
        '解析丢掉的表头、切分丢掉的指代、增强缺失的版本与密级，',
        '索引选型与检索参数都无法重建；前四段共同决定模型能看到什么。',
      ],
      indexLines: [
        { text: '索引段', size: 11.5 },
        { text: '影响速度与一致性', size: 9.8 },
        { text: '决定更新与删除彻底性', size: 9.8 },
        { text: '不修正前四段错误', size: 9.8 },
      ],
    },
    {
      kicker: 'Ingestion ceiling',
      title: 'What each of the five stages loses, and where the loss first surfaces',
      label:
        'Five knowledge-base ingestion stages: collection, parsing, chunking, enrichment and indexing; each lists its key output, typical failure, first exposure point and evidence to retain; duplicate policies, misplaced clauses, missing premises and missing versions or classifications are upstream losses that indexing and retrieval tuning cannot repair',
      caption:
        'The five stages hand over outputs with evidence attached: collection delivers a deduplicated source list with a source registry and deduplication records; parsing delivers structured text comparable with the source; chunking delivers boundary-clear chunks that can be sampled; enrichment delivers metadata and permission fields with a coverage report; indexing delivers vectors, aliases and deletion mappings with rebuild and deletion acceptance records. Typical failures often surface later than where they occur: duplicates from collection and misplaced clauses from parsing may appear in retrieval or generation, chunk gaps affect both retrieval and generation, missing enrichment surfaces in retrieval and compliance, and indexing problems surface in retrieval and operations. The first four stages determine what the model can see; indexing affects speed, consistency and whether updates and deletions are thorough, and does not correct errors from earlier stages.',
      topLeft: 'FIVE STAGES: OUTPUT, TYPICAL FAILURE, FIRST EXPOSURE',
      topRight: 'RETRIEVAL TUNING CANNOT REACH STAGES 1–4',
      stages: [
        ['Collection', 'Deduped source list', 'evidence: sources'],
        ['Parsing', 'Structured text', 'with hierarchy', 'evidence: source diff'],
        ['Chunking', 'Boundary-clear chunks', 'evidence: sampling'],
        ['Enrichment', 'Metadata and', 'permission fields', 'evidence: coverage'],
        ['Indexing', 'Vectors, aliases,', 'deletion mappings', 'evidence: rebuild'],
      ],
      failures: [
        ['Duplicate policies', 'conflicting versions'],
        ['Misplaced clauses,', 'wrong numbers; logs OK'],
        ['Missing premises,', 'lost references'],
        ['Version, class, owner', 'fields missing'],
        ['Unstable recall,', 'stale chunks remain'],
      ],
      exposures: [
        ['first seen:', 'retrieval + gen'],
        ['first seen:', 'generation'],
        ['first seen:', 'retrieval + gen'],
        ['first seen:', 'compliance'],
        ['first seen:', 'ops'],
      ],
      leftTitle: 'Upstream loss cannot be repaired at retrieval',
      leftBody: [
        'Headers dropped in parsing, referents split by chunking, and missing versions',
        'or classifications cannot be rebuilt by index choice or retrieval parameters.',
      ],
      indexLines: [
        { text: 'Indexing', size: 11.5 },
        { text: 'speed and consistency,', size: 9.8 },
        { text: 'update / deletion', size: 9.8 },
        { text: 'completeness, not a fix', size: 9.8 },
      ],
    },
  )

  const xs = [16, 192, 368, 544, 720]
  const w = 160

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={342}>
      <text x={16} y={28} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={28} textAnchor="end" fontSize={9.8} fill="var(--ni-amber)" className="art-fig-mono">
        {L.topRight}
      </text>

      {xs.map((x, i) => {
        const stage = L.stages[i]
        return (
          <g key={stage[0]}>
            <Panel
              x={x}
              y={42}
              w={w}
              h={92}
              lines={stage.map((text, index) => ({
                text,
                size: index === 0 ? 13 : index === stage.length - 1 ? 9.5 : 10,
                fill: index === stage.length - 1 ? 'var(--ni-muted)' : 'var(--ni-ink)',
                mono: index === stage.length - 1,
              }))}
            />
            <line x1={x + w / 2} y1={134} x2={x + w / 2} y2={146} stroke="var(--ni-amber)" strokeOpacity={0.5} />
            <Panel
              x={x}
              y={146}
              w={w}
              h={58}
              lines={L.failures[i].map((text) => ({ text, size: 10 }))}
              fill="var(--ni-amber)"
              fillOpacity={0.12}
              stroke="var(--ni-amber)"
              strokeOpacity={0.45}
            />
            {L.exposures[i].map((text, index) => (
              <text
                key={text}
                x={x + w / 2}
                y={L.exposures[i].length === 1 ? 224 : 218 + index * 12}
                textAnchor="middle"
                fontSize={9.6}
                fill="var(--ni-muted)"
                className="art-fig-mono"
              >
                {text}
              </text>
            ))}
          </g>
        )
      })}

      <rect
        x={16}
        y={242}
        width={688}
        height={84}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={32} y={266} fontSize={11} fontWeight={500} fill="var(--ni-ink)">
        {L.leftTitle}
      </text>
      {L.leftBody.map((text, index) => (
        <text key={text} x={32} y={290 + index * 18} fontSize={10} fill="var(--ni-muted)">
          {text}
        </text>
      ))}

      <Panel
        x={720}
        y={242}
        w={160}
        h={84}
        lines={L.indexLines}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
    </FigureFrame>
  )
}

export function RagKbGranularityRulerFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '切分粒度',
      title: '六类文档的起始粒度区间与切分边界',
      label:
        '同一条 Token 轴上六类文档的起始粒度区间：制度 200–400，合同 300–600，产品手册 500–800，FAQ 100–300，代码 200–500，表格按行或按业务分组；右侧列出每类文档的切分边界与需要保留的结构',
      caption:
        '横轴是 Token，六类文档的起始粒度只是调参起点，不是行业标准。制度落在条款，合同落在条款与附件，产品手册落在功能节或步骤，FAQ 落在一问一答，代码落在函数或类；表格按行或按业务分组，不占固定 Token 区间。切分边界应落在最小完整语义单位上，并保留各自的条款编号、前置条件、问题原文、文件路径或表头列名等结构。区间最终按检索样本与片段完整率调整。',
      topLeft: '起始粒度区间（Token，调参起点）',
      topRight: '边界落在最小完整语义单位',
      axisUnit: 'Token',
      rows: [
        { doc: '制度', range: '200–400', boundary: '边界：条款、款项', keep: '保留：条款编号与章名' },
        { doc: '合同', range: '300–600', boundary: '边界：条款、附件', keep: '保留：条款号与适用阶段' },
        { doc: '产品手册', range: '500–800', boundary: '边界：功能节、步骤', keep: '保留：功能名与前置条件' },
        { doc: 'FAQ', range: '100–300', boundary: '边界：一问一答', keep: '保留：问题原文' },
        { doc: '代码', range: '200–500', boundary: '边界：函数、类', keep: '保留：文件路径与依赖' },
        { doc: '表格', range: '按行或按业务分组', boundary: '边界：行、业务维度', keep: '保留：表头、表名与列名' },
      ],
    },
    {
      kicker: 'Chunk granularity',
      title: 'Starting granularity ranges and chunk boundaries for six document types',
      label:
        'Starting granularity ranges for six document types on one Token axis: policy 200–400, contract 300–600, product manual 500–800, FAQ 100–300, code 200–500, and tables by row or business group; the right column lists chunk boundaries and structures to preserve',
      caption:
        'The axis is in tokens, and the ranges are tuning starting points, not industry standards. Policies break at clauses, contracts at clauses and attachments, product manuals at feature sections or steps, FAQs at one question and one answer, and code at functions or classes; tables split by row or business group and do not occupy a fixed token range. Boundaries should fall on the minimum complete semantic unit and preserve the structure each type needs: clause numbers, preconditions, original questions, file paths, or table headers and column names. Final values follow retrieval samples and chunk completeness rate.',
      topLeft: 'STARTING GRANULARITY RANGES (TOKENS; TUNING START POINTS)',
      topRight: 'BOUNDARIES AT THE MINIMAL COMPLETE UNIT',
      axisUnit: 'Token',
      rows: [
        { doc: 'Policy', range: '200–400', boundary: 'Boundary: clauses', keep: 'Keep: clause no., chapter' },
        { doc: 'Contract', range: '300–600', boundary: 'Boundary: clauses + annex', keep: 'Keep: clause no., stage' },
        {
          doc: 'Product manual',
          range: '500–800',
          boundary: 'Boundary: feature sections',
          keep: 'Keep: feature + preconditions',
        },
        { doc: 'FAQ', range: '100–300', boundary: 'Boundary: one Q + one A', keep: 'Keep: original question' },
        { doc: 'Code', range: '200–500', boundary: 'Boundary: functions, classes', keep: 'Keep: file path + deps' },
        {
          doc: 'Table',
          range: 'by row or business group',
          boundary: 'Boundary: rows, dimensions',
          keep: 'Keep: headers, table, columns',
        },
      ],
    },
  )

  const scale = 0.54
  const xOf = (token: number) => 128 + token * scale
  const ticks = Array.from({ length: 10 }, (_, i) => i * 100)
  const ranges: Array<[number, number] | null> = [[200, 400], [300, 600], [500, 800], [100, 300], [200, 500], null]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={414}>
      <text x={16} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={26} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.topRight}
      </text>

      {ticks.map((tick) => (
        <g key={tick}>
          {tick > 0 ? (
            <line x1={xOf(tick)} y1={64} x2={xOf(tick)} y2={392} stroke="var(--ni-line-2)" strokeOpacity={0.45} />
          ) : null}
          <line x1={xOf(tick)} y1={53} x2={xOf(tick)} y2={63} stroke="var(--ni-line)" />
          <text x={xOf(tick)} y={48} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {tick}
          </text>
        </g>
      ))}
      <line x1={128} y1={58} x2={614} y2={58} stroke="var(--ni-line)" />
      <text x={632} y={50} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.axisUnit}
      </text>

      {L.rows.map((row, index) => {
        const cy = 104 + index * 52
        const range = ranges[index]
        const barX1 = range ? xOf(range[0]) : 128
        const barX2 = range ? xOf(range[1]) : 614
        const barW = barX2 - barX1
        return (
          <g key={row.doc}>
            <text x={16} y={cy + 4} fontSize={11.5} fill="var(--ni-ink)">
              {row.doc}
            </text>
            {range ? (
              <rect
                x={barX1}
                y={cy - 12}
                width={barW}
                height={24}
                fill="var(--ni-mint)"
                fillOpacity={0.2}
                stroke="var(--ni-mint)"
                strokeOpacity={0.6}
              />
            ) : (
              <rect
                x={barX1}
                y={cy - 12}
                width={barW}
                height={24}
                fill="var(--ni-amber)"
                fillOpacity={0.12}
                stroke="var(--ni-amber)"
                strokeOpacity={0.5}
                strokeDasharray="4 4"
              />
            )}
            <text
              x={barX1 + barW / 2}
              y={cy + 3.5}
              textAnchor="middle"
              fontSize={10}
              fill="var(--ni-ink)"
              className={range ? 'art-fig-mono' : undefined}
            >
              {row.range}
            </text>
            <text x={636} y={cy - 2} fontSize={9.8} fill="var(--ni-ink)">
              {row.boundary}
            </text>
            <text x={636} y={cy + 13} fontSize={9.5} fill="var(--ni-muted)">
              {row.keep}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function RagKbDeletionMapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '删除传播',
      title: '版本族、片段映射与删除要清理的存储位置',
      label:
        '退款政策版本族 refund-policy 下挂当前有效的 v3（2026-03-01 生效，含 3 个片段）与已失效待清理的 v2（2026-03-01 失效，含 2 个片段）；每个片段记录文档 ID、版本号、片段序号、父片段 ID 与源位置，删除传播到主索引、缓存与重排服务、备份恢复流程与孤儿片段巡检',
      caption:
        '删除传播依赖入库时建立的父子映射，不能等删除发生后才根据内容反查归属。版本族 refund-policy 下，v3 自 2026-03-01 生效，挂 3 个片段；v2 同日失效、待清理，挂 2 个片段。删除整份文档时按文档 ID 找到全部版本及片段，停用某个版本时按版本号清理对应片段并保留有效版本。片段记录至少包含文档 ID、版本号、片段序号、父片段 ID 与源位置，这些字段在入库时写入，删除任务据此生成精确删除清单；主索引之外，缓存、重排服务、备份恢复流程和孤儿片段都要分别清理或验收。',
      top: '版本族 refund-policy：按文档 ID 删全部版本，按版本号删对应片段',
      root: ['退款政策', 'refund-policy', '版本族'],
      v3: ['v3 · 当前有效', '生效 2026-03-01', '3 个片段'],
      v2: ['v2 · 失效待清理', '失效 2026-03-01', '2 个片段'],
      v3Chunks: ['片段 1 · 第 1 条 适用范围', '片段 2 · 第 3 条 申请时限', '片段 3 · 附件 退款流程图'],
      v2Chunks: ['片段 1 · 旧时限 30 天', '片段 2 · 旧申请表'],
      targetsTitle: '删除传播目标',
      targets: [
        ['主索引', '按 doc_id 与版本号', '生成精确删除清单'],
        ['缓存 · 重排服务', '主索引删除后', '缓存与重排仍可能残留'],
        ['备份恢复流程', '恢复备份时', '重放删除日志或墓碑记录'],
        ['孤儿片段巡检', '没有有效文档或版本', '的片段靠定期巡检清理'],
      ],
      fieldsTitle: '每个片段入库时写下的字段',
      fields: ['文档 ID', '版本号', '片段序号', '父片段 ID', '源位置'],
      fieldsNote: '删除任务据此生成精确删除清单；孤儿片段由定期归属检查兜底。',
    },
    {
      kicker: 'Deletion propagation',
      title: 'The version family, chunk mapping and stores deletion must clean',
      label:
        'Refund policy family refund-policy holds the active v3 (effective 2026-03-01, 3 chunks) and the invalidated v2 pending cleanup (invalid 2026-03-01, 2 chunks); each chunk records document ID, version, chunk sequence, parent chunk ID and source location, and deletion propagates to the primary index, cache and reranker, backup restore flow and orphan chunk sweep',
      caption:
        'Deletion propagation depends on the parent-child mapping written at ingestion; it cannot wait until deletion happens and then look up ownership from content. In the refund-policy family, v3 has been effective since 2026-03-01 and holds 3 chunks; v2 was invalidated the same day, awaits cleanup and holds 2 chunks. Deleting a whole document finds every version and chunk by document ID; deactivating one version cleans its chunks by version number while keeping the valid version. A chunk record holds at least the document ID, version, chunk sequence, parent chunk ID and source location, all written at ingestion so the deletion task can build an exact list. Beyond the primary index, cache, reranking service, backup restore and orphan chunks each need their own cleanup or acceptance.',
      top: 'VERSION FAMILY refund-policy: delete by doc_id or by version no.',
      root: ['Refund Policy', 'refund-policy', 'version family'],
      v3: ['v3 · active', 'Effective 2026-03-01', '3 chunks'],
      v2: ['v2 · invalidated', 'Invalid 2026-03-01', '2 chunks · pending'],
      v3Chunks: ['Chunk 1 · Article 1 Scope', 'Chunk 2 · Article 3 Deadline', 'Chunk 3 · Refund flowchart'],
      v2Chunks: ['Chunk 1 · Old 30-day limit', 'Chunk 2 · Old application'],
      targetsTitle: 'DELETION TARGETS',
      targets: [
        ['Primary index', 'delete list from', 'doc_id + version'],
        ['Cache + reranker', 'may linger after', 'the index delete'],
        ['Backup restore', 'replay deletion log', 'or tombstones'],
        ['Orphan sweep', 'sweep chunks with', 'no valid document'],
      ],
      fieldsTitle: 'FIELDS WRITTEN PER CHUNK AT INGESTION',
      fields: ['doc_id', 'version', 'chunk_seq', 'parent_id', 'source_loc'],
      fieldsNote: 'Deletion builds the exact list from these; orphan chunks are caught by periodic ownership checks.',
    },
  )

  const chunkY3 = [34, 78, 122]
  const chunkY2 = [190, 234]
  const targetTop = [62, 114, 166, 218]
  const chipX = [32, 126, 220, 326, 436]
  const chipW = [84, 84, 96, 100, 100]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={410}>
      <ArrowDefs id="ragkb-deletion" />
      <text x={16} y={24} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top}
      </text>

      <Panel
        x={16}
        y={104}
        w={176}
        h={72}
        lines={L.root.map((text, i) => ({
          text,
          size: i === 0 ? 13 : i === 1 ? 9.8 : 10,
          mono: i === 1,
          fill: i === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)',
        }))}
        fill="var(--ni-panel-2)"
      />

      <line x1={192} y1={140} x2={214} y2={140} stroke="var(--ni-line)" />
      <line x1={214} y1={77} x2={214} y2={215} stroke="var(--ni-line)" />
      <SvgArrow id="ragkb-deletion" d="M 214 77 L 234 77" tone="muted" />
      <SvgArrow id="ragkb-deletion" d="M 214 215 L 234 215" tone="muted" />

      <Panel
        x={238}
        y={44}
        w={176}
        h={66}
        lines={L.v3.map((text, i) => ({
          text,
          size: i === 0 ? 12.5 : 10,
          fill: i === 0 ? 'var(--ni-mint)' : i === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)',
        }))}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <Panel
        x={238}
        y={182}
        w={176}
        h={66}
        lines={L.v2.map((text, i) => ({
          text,
          size: i === 0 ? 12.5 : 10,
          fill: i === 0 ? 'var(--ni-amber)' : i === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)',
        }))}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />

      <line x1={414} y1={77} x2={436} y2={77} stroke="var(--ni-line)" />
      <line x1={436} y1={52} x2={436} y2={140} stroke="var(--ni-line)" />
      {chunkY3.map((cy) => (
        <g key={cy}>
          <SvgArrow id="ragkb-deletion" d={`M 436 ${cy} L 452 ${cy}`} tone="muted" />
          <Panel
            x={456}
            y={cy - 18}
            w={200}
            h={36}
            lines={[{ text: L.v3Chunks[chunkY3.indexOf(cy)], size: 10.5 }]}
            fill="var(--ni-mint)"
            fillOpacity={0.12}
            stroke="var(--ni-mint)"
            strokeOpacity={0.45}
          />
        </g>
      ))}

      <line x1={414} y1={215} x2={436} y2={215} stroke="var(--ni-line)" />
      <line x1={436} y1={208} x2={436} y2={252} stroke="var(--ni-line)" />
      {chunkY2.map((cy) => (
        <g key={cy}>
          <SvgArrow id="ragkb-deletion" d={`M 436 ${cy} L 452 ${cy}`} tone="muted" />
          <Panel
            x={456}
            y={cy - 18}
            w={200}
            h={36}
            lines={[{ text: L.v2Chunks[chunkY2.indexOf(cy)], size: 10.5 }]}
            fill="var(--ni-amber)"
            fillOpacity={0.16}
            stroke="var(--ni-amber)"
            strokeOpacity={0.6}
          />
        </g>
      ))}

      <rect x={680} y={32} width={204} height={244} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={696} y={52} fontSize={9.8} fill="var(--ni-amber)" className="art-fig-mono">
        {L.targetsTitle}
      </text>
      {L.targets.map((item, i) => (
        <g key={item[0]}>
          <text x={696} y={targetTop[i] + 13} fontSize={11} fontWeight={500} fill="var(--ni-ink)">
            {item[0]}
          </text>
          <text x={696} y={targetTop[i] + 27} fontSize={9.8} fill="var(--ni-muted)">
            {item[1]}
          </text>
          <text x={696} y={targetTop[i] + 41} fontSize={9.8} fill="var(--ni-muted)">
            {item[2]}
          </text>
        </g>
      ))}

      <rect x={16} y={290} width={640} height={100} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={32} y={312} fontSize={10.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.fieldsTitle}
      </text>
      {L.fields.map((field, i) => (
        <g key={field}>
          <rect x={chipX[i]} y={324} width={chipW[i]} height={30} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
          <text x={chipX[i] + chipW[i] / 2} y={343} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
            {field}
          </text>
        </g>
      ))}
      <text x={32} y={376} fontSize={9.8} fill="var(--ni-muted)">
        {L.fieldsNote}
      </text>
    </FigureFrame>
  )
}
