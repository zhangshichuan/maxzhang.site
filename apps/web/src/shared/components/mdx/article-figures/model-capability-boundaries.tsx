import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for model-capability-boundaries.
 *
 * 1. ModelBoundsContextChainFigure — the four checks from source to position, with the article's own block examples.
 * 2. ModelBoundsGradeLedgerFigure — detectability, reversibility and accountability graded separately, overall = max.
 * 3. ModelBoundsTriageLadderFigure — the five-layer dependency chain and the symptom-to-layer backtrack.
 */

export function ModelBoundsContextChainFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '上下文过滤链',
      title: '上下文进入模型前的四道检查',
      label:
        '上下文从四类来源进入，依次经过来源、权限、时效、位置四道检查；每道检查下方给出文中的阻断例，底部是长输入中间位置的利用下降曲线与放置建议',
      caption:
        '四类来源的可得性与失效方式不同。进入模型前依次检查来源（材料是否存在、可信）、权限（能读什么、能读多少，在检索之前按用户身份过滤）、时效（版本是否现行，在组装之前核对生效时间）与位置（材料放在开头、中间还是结尾）。任一检查不通过，后面的生成都无法补救：薪酬问答未过滤权限会把主管版比例答给普通员工，v3 与 v5 退款政策并存会让模型引用旧版，证据埋在长输入中间时模型利用率明显下降。',
      sourceLabel1: '四类上下文来源',
      sourceLabel2: '按可得性取数',
      sources: [
        { title: '用户输入', sub: '可得性 高 · 缺失、模糊' },
        { title: '企业知识库', sub: '可得性 中 · 过期、冲突' },
        { title: '业务系统', sub: '可得性 中低 · 权限、延迟' },
        { title: '公开网页', sub: '可得性 高 · 内容不可信' },
      ],
      gates: [
        { title: '01 来源', l1: '材料是否存在、可信', l2: '用户输入 · 知识库 · 业务系统 · 公网' },
        { title: '02 权限', l1: '能读什么、能读多少', l2: '检索之前按用户身份过滤' },
        { title: '03 时效', l1: '版本是否现行、是否废止', l2: '组装之前核对生效时间' },
        { title: '04 位置', l1: '材料放在哪里更容易被注意', l2: '上下文组装阶段调整顺序' },
      ],
      blocks: [
        { l1: '阻断 · 字段缺失或延迟', l2: '公开网页不可信、时效不稳', l3: '→ 补接口回读或来源校验' },
        { l1: '阻断 · 薪酬问答未过滤权限', l2: '主管版比例答给普通员工', l3: '→ 检索层绑定身份与权限范围' },
        { l1: '阻断 · v3 与 v5 同时存在', l2: '模型可能引用旧版退款政策', l3: '→ 按权威级别与生效时间裁决' },
        { l1: '阻断 · 证据埋在长输入中间', l2: '开头结尾较好，中间显著下降', l3: '→ 问题放开头，证据放结尾附近' },
      ],
      posTitle: '位置效应：同一份证据放在哪里',
      posMid: '中间显著下降',
      posStart: '开头',
      posMiddle: '中间',
      posEnd: '结尾',
      posNote: 'Liu 等：多文档问答与键值检索；2023 年左右模型，幅度需在现模型复验',
      rulesTitle: '怎么放（仍需私有样本验证）',
      rules: [
        '· 结论或问题放开头',
        '· 最相关的证据放结尾附近',
        '· 背景材料放中间并标为参考',
        '· 同一证据分放三处做对照测试',
      ],
      panelFoot: '权限与时效在检索、组装之前完成；位置在组装阶段调整。',
    },
    {
      kicker: 'Context filter chain',
      title: 'Four checks before context reaches the model',
      label:
        'Context enters from four sources and passes four checks in order: source, permissions, freshness and position; each check has a blocked example from the article, and the bottom panel shows the drop in utilization for evidence placed mid-input plus placement rules',
      caption:
        'The four sources differ in availability and failure modes. Before generation, the chain checks source (does the material exist and hold up), permissions (what and how much can be read, filtered by identity before retrieval), freshness (is the version current, checked before assembly) and position (is the material at the start, middle or end). If any check fails, later generation cannot repair it: payroll Q&A without a permission filter gives the manager ratio to an ordinary employee, v3 and v5 refund policies both live lets the model cite the old one, and evidence buried mid-input sees a clear drop in utilization.',
      sourceLabel1: 'Context sources',
      sourceLabel2: 'by availability',
      sources: [
        { title: 'User input', sub: 'High · missing or vague' },
        { title: 'Knowledge base', sub: 'Med · stale or conflicting' },
        { title: 'Business systems', sub: 'Med-low · access, latency' },
        { title: 'Public web', sub: 'High · untrusted content' },
      ],
      gates: [
        { title: '01 Source', l1: 'Exists and trustworthy?', l2: 'Input · KB · business · web' },
        { title: '02 Permissions', l1: 'Read what, and how much?', l2: 'Filter by identity at retrieval' },
        { title: '03 Freshness', l1: 'Current version, deprecated?', l2: 'Check effective time on assembly' },
        { title: '04 Position', l1: 'Where is it noticed?', l2: 'Reorder during context assembly' },
      ],
      blocks: [
        {
          l1: 'Blocked · missing fields or lag',
          l2: 'untrusted, unstable web pages',
          l3: '→ add read-back or source checks',
        },
        {
          l1: 'Blocked · payroll Q&A without',
          l2: 'permission filter: manager ratio',
          l3: '→ bind identity before retrieval',
        },
        {
          l1: 'Blocked · v3 and v5 both live',
          l2: 'model may cite the old policy',
          l3: '→ rank by authority, then date',
        },
        {
          l1: 'Blocked · key evidence in middle',
          l2: 'ends work, the middle drops',
          l3: '→ question first, evidence last',
        },
      ],
      posTitle: 'Position effect: where the same evidence sits',
      posMid: 'middle drops',
      posStart: 'start',
      posMiddle: 'middle',
      posEnd: 'end',
      posNote: 'Liu et al.: multi-doc QA & key-value retrieval (2023 models; re-verify)',
      rulesTitle: 'How to place it (verify with private samples)',
      rules: [
        '· put the conclusion or question first',
        '· put the most relevant evidence near the end',
        '· keep background in the middle, marked as reference',
        '· test the same evidence in all three positions',
      ],
      panelFoot: 'Permissions & freshness before retrieval; position during assembly.',
    },
  )

  const colX = [20, 240, 460, 680]
  const chipX = [132, 320, 508, 696]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={496}>
      <ArrowDefs id="model-context" />
      <text x={20} y={50} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.sourceLabel1}
      </text>
      <text x={20} y={66} fontSize={9.4} fill="var(--ni-muted)">
        {L.sourceLabel2}
      </text>
      {L.sources.map((source, index) => (
        <g key={source.title}>
          <rect x={chipX[index]} y={30} width={183} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={chipX[index] + 12} y={51} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
            {source.title}
          </text>
          <text x={chipX[index] + 12} y={67} fontSize={9.3} fill="var(--ni-muted)">
            {source.sub}
          </text>
        </g>
      ))}
      <SvgArrow id="model-context" d="M 120 84 L 120 114" tone="mint" />

      {L.gates.map((gate, index) => {
        const tones: FigureTone[] = ['muted', 'mint', 'muted', 'amber']
        return (
          <g key={gate.title}>
            <rect x={colX[index]} y={118} width={200} height={100} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={colX[index]} y={118} width={3} height={100} fill={FIGURE_COLOR[tones[index]]} />
            <text x={colX[index] + 14} y={143} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
              {gate.title}
            </text>
            <text x={colX[index] + 14} y={167} fontSize={9.8} fill="var(--ni-ink)">
              {gate.l1}
            </text>
            <text x={colX[index] + 14} y={185} fontSize={9.4} fill="var(--ni-muted)">
              {gate.l2}
            </text>
            {index < L.gates.length - 1 ? (
              <SvgArrow id="model-context" d={`M ${colX[index] + 202} 168 L ${colX[index + 1] - 4} 168`} tone="mint" />
            ) : null}
          </g>
        )
      })}

      {L.blocks.map((block, index) => (
        <g key={block.l1}>
          <rect x={colX[index]} y={232} width={200} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
          <text x={colX[index] + 13} y={254} fontSize={9.4} fontWeight={500} fill="var(--ni-red)">
            {block.l1}
          </text>
          <text x={colX[index] + 13} y={274} fontSize={9.4} fill="var(--ni-ink)">
            {block.l2}
          </text>
          <text x={colX[index] + 13} y={290} fontSize={9.4} fill="var(--ni-mint)">
            {block.l3}
          </text>
        </g>
      ))}

      <rect x={20} y={336} width={860} height={138} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <line x1={462} y1={346} x2={462} y2={464} stroke="var(--ni-line-2)" />

      <text x={34} y={358} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.posTitle}
      </text>
      <line x1={56} y1={374} x2={56} y2={424} stroke="var(--ni-line)" />
      <line x1={50} y1={424} x2={430} y2={424} stroke="var(--ni-line)" />
      <line x1={240} y1={374} x2={240} y2={424} stroke="var(--ni-line-2)" strokeDasharray="3 4" />
      <path
        d="M 62 380 C 130 380 172 416 240 416 C 308 416 350 380 424 380"
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <text x={240} y={404} textAnchor="middle" fontSize={9.6} fill="var(--ni-mint)">
        {L.posMid}
      </text>
      <text x={74} y={440} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.posStart}
      </text>
      <text x={240} y={440} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.posMiddle}
      </text>
      <text x={408} y={440} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.posEnd}
      </text>
      <text x={34} y={460} fontSize={9.2} fill="var(--ni-muted)">
        {L.posNote}
      </text>

      <text x={476} y={358} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.rulesTitle}
      </text>
      {L.rules.map((rule, index) => (
        <text key={rule} x={476} y={380 + index * 20} fontSize={9.9} fill="var(--ni-ink)">
          {rule}
        </text>
      ))}
      <text x={476} y={460} fontSize={9.3} fill="var(--ni-muted)">
        {L.panelFoot}
      </text>
    </FigureFrame>
  )
}

type Grade = 'low' | 'mid' | 'high'

interface GradeCell {
  grade: Grade
  text: string
}

export function ModelBoundsGradeLedgerFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '三维分级',
      title: '三个维度各判高、中、低，整体取最高项',
      label:
        '四类错误在可发现性、可逆性、追责性三个维度上的定级账本：格式错误、事实错误、引用错误、资金操作各自的低中高判定，以及取最高项后对应的处理方式和记录要求',
      caption:
        '三个维度分别判定低、中、高，再取其中最高风险作为整体等级，不做加权求和。按第 6.4 节判据给出的定性示意：格式错误三维皆低，全自动并保留日志；事实错误与引用错误各有一项为中，需要抽检或自动回滚；资金操作可发现性、可逆性与追责性都偏高，需要人工确认，无法兜底时不做。分级记录至少写明哪一维判高、依据、由谁认定、何时复核。',
      tableTitle: '定性示例',
      tableSub: '按第 6.4 节判据',
      grade: { low: '低', mid: '中', high: '高' },
      overall: '整体',
      maxTitle: '整体取最高项',
      maxSub: '不求和、不平均',
      columns: ['格式错误', '事实错误', '引用错误', '资金操作'],
      dimensions: [
        {
          name: '可发现性',
          cells: [
            { grade: 'low', text: '规则一眼可见' },
            { grade: 'mid', text: '需要核对来源' },
            { grade: 'mid', text: '需要核对原文' },
            { grade: 'high', text: '用户难以发现' },
          ] as GradeCell[],
        },
        {
          name: '可逆性',
          cells: [
            { grade: 'low', text: '修改成本低' },
            { grade: 'mid', text: '部分可修正' },
            { grade: 'low', text: '替换即可更正' },
            { grade: 'high', text: '下游撤回困难' },
          ] as GradeCell[],
        },
        {
          name: '追责性',
          cells: [
            { grade: 'low', text: '内部返工' },
            { grade: 'mid', text: '客户投诉' },
            { grade: 'mid', text: '客户投诉' },
            { grade: 'high', text: '法律或资金责任' },
          ] as GradeCell[],
        },
      ],
      overallGrades: ['low', 'mid', 'mid', 'high'] as Grade[],
      actions: ['全自动 + 保留日志', '抽检或自动回滚', '抽检或自动回滚', '人工确认，无法兜底时不做'],
      notes: [
        '三个维度分别判定，整体取最高项；高风险不能靠其他维度的低分抵消。',
        '记录至少写明：哪一维判高、依据是什么、由谁认定、何时复核。',
      ],
    },
    {
      kicker: 'Three-dimension grading',
      title: 'Grade each dimension, then take the highest',
      label:
        'A grading ledger of four error types across detectability, reversibility and accountability: low, medium or high for format, factual, citation and financial errors, then the handling that follows from taking the highest grade',
      caption:
        'Each dimension is graded low, medium or high separately, and the highest risk becomes the overall grade; there is no weighted sum. As a qualitative illustration under the section 6.4 criteria: a format error is low on all three and can be fully automated with logs; factual and citation errors each have one medium dimension and need spot checks or automatic rollback; a financial operation is high on detectability, reversibility and accountability, so it needs human confirmation or should not be done without a fallback. The record names which dimension is high, the basis, who decided and when to review.',
      tableTitle: 'Qualitative',
      tableSub: 'examples',
      grade: { low: 'Low', mid: 'Med', high: 'High' },
      overall: 'Overall',
      maxTitle: 'take the highest',
      maxSub: 'no sum, no average',
      columns: ['Format error', 'Factual error', 'Citation error', 'Financial action'],
      dimensions: [
        {
          name: 'Detectability',
          cells: [
            { grade: 'low', text: 'rules catch it' },
            { grade: 'mid', text: 'verify sources' },
            { grade: 'mid', text: 'check original' },
            { grade: 'high', text: 'users miss it' },
          ] as GradeCell[],
        },
        {
          name: 'Reversibility',
          cells: [
            { grade: 'low', text: 'easy to fix' },
            { grade: 'mid', text: 'partly fixable' },
            { grade: 'low', text: 'swap citation' },
            { grade: 'high', text: 'hard to undo' },
          ] as GradeCell[],
        },
        {
          name: 'Accountability',
          cells: [
            { grade: 'low', text: 'internal rework' },
            { grade: 'mid', text: 'customer complaint' },
            { grade: 'mid', text: 'customer complaint' },
            { grade: 'high', text: 'legal / financial' },
          ] as GradeCell[],
        },
      ],
      overallGrades: ['low', 'mid', 'mid', 'high'] as Grade[],
      actions: [
        'Fully automated, keep logs',
        'Spot checks or rollback',
        'Spot checks or rollback',
        'Human confirm / skip',
      ],
      notes: [
        'Judge each dimension separately and take the highest; low scores elsewhere never offset a high risk.',
        'The record states which dimension is high, the basis, who decided, and when to review.',
      ],
    },
  )

  const gradeTone: Record<Grade, FigureTone> = { low: 'mint', mid: 'amber', high: 'red' }
  const cols = [132, 321, 510, 699]
  const rowY = [84, 126, 168]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={442}>
      <ArrowDefs id="model-grade" />
      <text x={20} y={52} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.tableTitle}
      </text>
      <text x={20} y={68} fontSize={9.2} fill="var(--ni-muted)">
        {L.tableSub}
      </text>

      {L.columns.map((column, index) => (
        <g key={column}>
          <rect x={cols[index]} y={32} width={181} height={44} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={cols[index] + 14} y={59} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
            {column}
          </text>
        </g>
      ))}

      {L.dimensions.map((dimension, rowIndex) => (
        <g key={dimension.name}>
          <rect x={20} y={rowY[rowIndex]} width={104} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text
            x={72}
            y={rowY[rowIndex] + 23.5}
            textAnchor="middle"
            fontSize={10.2}
            fontWeight={500}
            fill="var(--ni-ink)"
          >
            {dimension.name}
          </text>
          {dimension.cells.map((cell, colIndex) => (
            <g key={`${dimension.name}-${colIndex}`}>
              <rect
                x={cols[colIndex]}
                y={rowY[rowIndex]}
                width={181}
                height={38}
                fill="var(--ni-panel-2)"
                stroke="var(--ni-line)"
              />
              <text
                x={cols[colIndex] + 13}
                y={rowY[rowIndex] + 23.5}
                fontSize={9.4}
                fill={FIGURE_COLOR[gradeTone[cell.grade]]}
              >
                {L.grade[cell.grade]} · {cell.text}
              </text>
            </g>
          ))}
        </g>
      ))}

      <text x={20} y={228} fontSize={9.8} fontWeight={500} fill="var(--ni-ink)">
        {L.maxTitle}
      </text>
      <text x={20} y={244} fontSize={9.2} fill="var(--ni-muted)">
        {L.maxSub}
      </text>
      {cols.map((col) => (
        <SvgArrow
          key={col}
          id="model-grade"
          d={`M ${col + 90.5} 208 L ${col + 90.5} 248`}
          tone="muted"
          dashed
          opacity={0.65}
        />
      ))}

      {cols.map((col, index) => {
        const grade = L.overallGrades[index]
        return (
          <g key={`${col}-overall`}>
            <rect x={col} y={252} width={181} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={col + 13} y={277.5} fontSize={11.4} fontWeight={500} fill={FIGURE_COLOR[gradeTone[grade]]}>
              {L.overall} {L.grade[grade]}
            </text>
            <rect x={col} y={296} width={181} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={col + 13} y={325} fontSize={9.9} fill="var(--ni-ink)">
              {L.actions[index]}
            </text>
          </g>
        )
      })}

      <rect x={20} y={364} width={860} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={364} width={3} height={56} fill="var(--ni-amber)" />
      <text x={34} y={386} fontSize={9.7} fill="var(--ni-ink)">
        {L.notes[0]}
      </text>
      <text x={34} y={404} fontSize={9.7} fill="var(--ni-muted)">
        {L.notes[1]}
      </text>
    </FigureFrame>
  )
}

export function ModelBoundsTriageLadderFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '先层后症状',
      title: '五层依赖与反向排查：症状先回到对应的层',
      label:
        '任务定义、私有样本、验证器、成本、决策五层的依赖关系，以及每层对应的排查问题、线上症状与修复方向；底部是 POC 很好但上线变差的典型误判',
      caption:
        '左侧五层按依赖排列，上一层不成立时，下一层的验证与成本结论都不可靠；右侧把常见症状指回对应的层：换了更强的模型却没变化，瓶颈多在任务定义或上下文；POC 很好而上线变差，通常是样本比线上干净；错误没有被发现，检查验证器覆盖与后果是否可见；成本超预算，复算含重试与接管的有效单位成本；争论不休，则逐层填决策矩阵。排查的第一步是定位层，调整提示或更换模型往后放。',
      leftHead: '依赖方向：上一层不成立，下一层结论不可靠',
      rightHead: '排查方向：症状先回到对应的层',
      layers: [
        {
          title: '01 任务定义',
          detail: '输入、输出、成功标准写到可判定',
          evidence: '证据：任务契约六个字段 · 人工基线',
        },
        { title: '02 私有样本', detail: '覆盖常见、边界与失败情形', evidence: '证据：样本来源与时间窗，对照线上分布' },
        { title: '03 验证器', detail: '规则 / 测试 / 工具回读 / 人工', evidence: '证据：覆盖范围与两类误判方向' },
        { title: '04 成本', detail: '输入、输出、重试与人工接管', evidence: '证据：有效单位成本（含重试与接管）' },
        { title: '05 决策', detail: '上线 / 兜底 / 重定义 / 不做', evidence: '证据：四层结论、否决项与退出条件' },
      ],
      symptoms: [
        { title: '换了更强的模型，效果没变', note: '瓶颈多在任务定义或上下文；先修瓶颈层再评估换模型' },
        { title: 'POC 很好，上线后效果变差', note: '样本比线上干净：比对来源与时间窗，补真实流量重测' },
        { title: '错误没有被发现，没人敢用', note: '验证器缺失或后果不可发现；补覆盖、引用、确认点与回滚' },
        { title: '成本远超预算', note: '漏算重试与人工接管；复算有效单位成本' },
        { title: '团队对能否做争论不休', note: '四层判断没有写下来；逐层填决策矩阵对齐证据' },
      ],
      stripTitle: '典型误判：POC 用整理过的文档，线上输入含扫描件、截图与错别字；分布变了，模型没变。',
      stripNote: '先补真实流量样本并重测；调整提示或更换模型往后放。',
    },
    {
      kicker: 'Layer before symptom',
      title: 'Five dependencies, traced backward from symptom to layer',
      label:
        'The dependency chain of task definition, private samples, verifier, cost and decision, with the triage question, online symptom and fix direction for each layer; the bottom strip explains the POC-good, launch-worse misread',
      caption:
        'The five layers on the left are ordered by dependency: if an earlier layer does not hold, the verification and cost conclusions below are unreliable. On the right, common symptoms point back to their layer: a stronger model changes nothing, so the bottleneck is task definition or context; a great POC gets worse in production, usually because samples were cleaner than online traffic; errors go undetected, so check verifier coverage and whether consequences are visible; cost exceeds budget, so recompute effective unit cost with retries and handoff; endless debate means filling the decision matrix layer by layer. Troubleshooting locates the layer first; prompt edits and model swaps come later.',
      leftHead: 'DEPENDENCY: an earlier layer must hold first',
      rightHead: 'TRIAGE: a symptom points back to its layer',
      layers: [
        {
          title: '01 Task definition',
          detail: 'Inputs, outputs, success criteria',
          evidence: 'Evidence: task contract, human baseline',
        },
        {
          title: '02 Private samples',
          detail: 'Common, boundary and failure cases',
          evidence: 'Evidence: sample source & window vs online mix',
        },
        {
          title: '03 Verifier',
          detail: 'Rules / tests / tool read-back / human',
          evidence: 'Evidence: coverage and both error directions',
        },
        {
          title: '04 Cost',
          detail: 'Input, output, retries, human handoff',
          evidence: 'Evidence: effective unit cost incl. retries',
        },
        {
          title: '05 Decision',
          detail: 'Launch / fallback / redefine / do not build',
          evidence: 'Evidence: four-layer record, veto, exit conditions',
        },
      ],
      symptoms: [
        { title: 'A stronger model changed nothing', note: 'Bottleneck is task definition or context; fix it first' },
        {
          title: 'POC was great, launch got worse',
          note: 'Samples were cleaner than online traffic; add real traffic and retest',
        },
        {
          title: 'Errors undetected, nobody dares use it',
          note: 'Verifier gaps or hidden consequences; add citations and checkpoints',
        },
        { title: 'Cost far over budget', note: 'Retries and human handoff missed; recompute effective unit cost' },
        {
          title: 'Team argues over whether to build',
          note: 'Four-layer judgments were never written down; fill the matrix together',
        },
      ],
      stripTitle:
        'Typical misread: the POC used curated documents; online traffic has scans, screenshots and typos. The distribution changed, not the model.',
      stripNote: 'Add real traffic samples and retest first; prompt tweaks and model swaps come later.',
    },
  )

  const rowY = [48, 124, 200, 276, 352]

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={510}>
      <ArrowDefs id="model-triage" />
      <text x={20} y={26} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftHead}
      </text>
      <text x={468} y={26} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightHead}
      </text>

      {L.layers.map((layer, index) => {
        const y = rowY[index]
        return (
          <g key={layer.title}>
            <rect x={20} y={y} width={410} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={62} fill="var(--ni-mint)" />
            <text x={36} y={y + 22} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
              {layer.title}
            </text>
            <text x={36} y={y + 39} fontSize={9.6} fill="var(--ni-ink)">
              {layer.detail}
            </text>
            <text x={36} y={y + 54} fontSize={9.3} fill="var(--ni-muted)">
              {layer.evidence}
            </text>
            {index < L.layers.length - 1 ? (
              <SvgArrow
                id="model-triage"
                d={`M 225 ${y + 63} L 225 ${rowY[index + 1] - 2}`}
                tone="mint"
                opacity={0.65}
              />
            ) : null}
          </g>
        )
      })}

      {L.symptoms.map((symptom, index) => {
        const y = rowY[index]
        return (
          <g key={symptom.title}>
            <rect x={468} y={y} width={412} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={468} y={y} width={3} height={62} fill="var(--ni-amber)" />
            <text x={484} y={y + 24} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
              {symptom.title}
            </text>
            <text x={484} y={y + 43} fontSize={9.4} fill="var(--ni-muted)">
              {symptom.note}
            </text>
            <SvgArrow id="model-triage" d={`M 466 ${y + 31} L 434 ${y + 31}`} tone="amber" />
          </g>
        )
      })}

      <rect x={20} y={436} width={860} height={54} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <rect x={20} y={436} width={3} height={54} fill="var(--ni-amber)" />
      <text x={34} y={458} fontSize={9.8} fill="var(--ni-ink)">
        {L.stripTitle}
      </text>
      <text x={34} y={476} fontSize={9.8} fill="var(--ni-muted)">
        {L.stripNote}
      </text>
    </FigureFrame>
  )
}
