import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for agent-tool-runtime-registry-mcp.
 *
 * 1. ToolRuntimeBoundaryLoopFigure — the four responsibility boundaries, the
 *    artifact each one hands over, and the triage entry point for each.
 * 2. ToolRuntimeSchemaBudgetFigure — schema tokens against the 32,768-token
 *    window and the 32-to-12 tool daily cost comparison.
 * 3. ToolRuntimeStageFilterFigure — the document-assistant registry and its
 *    per-stage visible sets (6 retrieval tools, 2 writing tools, cap 12).
 */

export function ToolRuntimeBoundaryLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '四段职责边界',
      title: '一次工具调用穿过四个职责边界，以及每段的排障落点',
      label:
        '模型返回 tool_use 后，调用依次穿过注册、筛选、执行、结果四个职责边界：注册产出 ToolSpec，筛选产出 visible_tools 与过滤原因，执行产出 ToolResult，结果按 tool_call_id 回填模型；每个边界给出排障时应先检查的对象',
      caption:
        '四段按调用顺序排列：注册产出 ToolSpec，筛选按权限、阶段、租户配置与上下文预算决定本次可见集合，执行只接收通过校验的参数并受超时、并发与幂等约束，结果段负责截断、脱敏与错误分类后按 tool_call_id 回填。排障时按症状落到对应边界：候选列表少了工具先查筛选，参数不符先查 schema 描述与校验是否同源。',
      entry1: '模型返回 tool_use：name · arguments · call_id',
      entry2: '下一轮把 tool_result 按 tool_call_id 回填',
      checkTag: '先查',
      stations: [
        {
          title: '01 注册',
          body1: '来源 · 权限层 · schema 哈希',
          body2: '超时 · 副作用 · 配置版本',
          artifact: '产出 ToolSpec',
          check1: 'schema 描述与校验规则',
          check2: '是否来自同一份定义',
        },
        {
          title: '02 筛选',
          body1: '权限 · 阶段 · 租户配置',
          body2: '上下文预算决定暴露集合',
          artifact: 'visible_tools + 过滤原因',
          check1: '可见集合与过滤原因',
          check2: '（权限 · 阶段 · 预算）',
        },
        {
          title: '03 执行',
          body1: '参数校验 · 权限 · 超时 · 并发',
          body2: '副作用控制与幂等键',
          artifact: 'ToolResult（结果或错误码）',
          check1: '工具实现与下游依赖',
          check2: '（参数已通过校验）',
        },
        {
          title: '04 结果',
          body1: '统一结构 · 截断 · 脱敏',
          body2: '分类错误码 · 关联 tool_call_id',
          artifact: '→ tool_result 回填模型',
          check1: '序列化、截断与回填',
          check2: '（执行已成功）',
        },
      ],
      backTitle: '回到模型：tool_result',
      backNote: '按 tool_call_id 与调用匹配',
      foot1: '同一轮多个调用并发返回时，按 tool_call_id 匹配，不按完成顺序。',
      foot2: '四段可同进程，也可按调用量、团队边界与故障隔离拆分。',
      foot3: '修改权限策略不动 schema 生成；调整截断预算不影响执行逻辑。',
    },
    {
      kicker: 'Four responsibility boundaries',
      title: 'One tool call across four boundaries, and where triage starts in each',
      label:
        'After the model returns tool_use, a call passes through registration, filtering, execution, and result: registration emits ToolSpec, filtering produces visible_tools and filter reasons, execution produces ToolResult, and the result stage writes back by tool_call_id; each boundary names the object to check first when triaging',
      caption:
        'The four stages run in call order: registration emits ToolSpec; filtering decides the visible set from permissions, stage, tenant configuration, and context budget; execution only accepts validated arguments under timeout, concurrency, and idempotency; the result stage truncates, redacts, classifies errors, and writes back by tool_call_id. Triage follows the symptom to its boundary: a missing candidate points at filtering, while mismatched arguments point at whether the schema description and validation share one definition.',
      entry1: 'Model returns tool_use: name · arguments · call_id',
      entry2: 'Next turn: tool_result written back by tool_call_id',
      checkTag: 'CHECK FIRST',
      stations: [
        {
          title: '01 REGISTER',
          body1: 'Built-in · MCP · A2A sources',
          body2: 'unique name · one schema',
          artifact: 'emits ToolSpec',
          check1: 'schema description vs',
          check2: 'validation: same source',
        },
        {
          title: '02 FILTER',
          body1: 'permissions · stage · tenant',
          body2: 'context budget caps the set',
          artifact: 'visible_tools + reasons',
          check1: 'visible set and filter reason',
          check2: '(permission · stage · budget)',
        },
        {
          title: '03 EXECUTE',
          body1: 'validate · policy · timeout',
          body2: 'side effects · idempotency',
          artifact: 'ToolResult · ok / code',
          check1: 'tool implementation and',
          check2: 'downstream dependencies',
        },
        {
          title: '04 RESULT',
          body1: 'shape · truncate · redact',
          body2: 'error codes · tool_call_id',
          artifact: '→ tool_result to the model',
          check1: 'serialization, truncation,',
          check2: 'and write-back message',
        },
      ],
      backTitle: 'Back to the model: tool_result',
      backNote: 'matched by tool_call_id',
      foot1: 'Concurrent results in one turn match by tool_call_id, not completion order.',
      foot2: 'Stages can share one process or split by volume, team boundary, or isolation.',
      foot3: 'Changing permission policy never touches schema generation or truncation budget.',
    },
  )

  const tones: FigureTone[] = ['mint', 'muted', 'amber', 'mint']

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={404}>
      <ArrowDefs id="tool-boundary" />

      <rect x={20} y={20} width={470} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={20} width={3} height={48} fill="var(--ni-mint)" />
      <text x={34} y={39} fontSize={10.4} fill="var(--ni-ink)">
        {L.entry1}
      </text>
      <text x={34} y={56} fontSize={9.5} fill="var(--ni-muted)">
        {L.entry2}
      </text>
      <SvgArrow id="tool-boundary" d="M 115 68 L 115 94" tone="mint" />

      {L.stations.map((station, index) => {
        const x = 20 + index * 220
        const tone = tones[index]
        const yTop = 96
        return (
          <g key={station.title}>
            <rect x={x} y={yTop} width={190} height={192} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={yTop} width={190} height={3} fill={FIGURE_COLOR[tone]} />
            <text x={x + 14} y={yTop + 25} fontSize={12.4} fontWeight={500} fill="var(--ni-ink)">
              {station.title}
            </text>
            <text x={x + 14} y={yTop + 54} fontSize={9.7} fill="var(--ni-ink)">
              {station.body1}
            </text>
            <text x={x + 14} y={yTop + 71} fontSize={9.7} fill="var(--ni-ink)">
              {station.body2}
            </text>
            <rect
              x={x + 14}
              y={yTop + 85}
              width={162}
              height={26}
              fill="var(--ni-panel-2)"
              stroke={FIGURE_COLOR[tone]}
              strokeOpacity={0.6}
            />
            <text x={x + 95} y={yTop + 101.3} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
              {station.artifact}
            </text>
            <line x1={x + 14} y1={yTop + 122} x2={x + 176} y2={yTop + 122} stroke="var(--ni-line-2)" />
            <text x={x + 14} y={yTop + 139} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {L.checkTag}
            </text>
            <text x={x + 14} y={yTop + 156} fontSize={9.6} fill="var(--ni-ink)">
              {station.check1}
            </text>
            <text x={x + 14} y={yTop + 172} fontSize={9.6} fill="var(--ni-muted)">
              {station.check2}
            </text>
          </g>
        )
      })}

      {[0, 1, 2].map((index) => {
        const x1 = 20 + index * 220 + 190
        return <SvgArrow key={index} id="tool-boundary" d={`M ${x1 + 3} 192 L ${x1 + 25} 192`} tone="mint" />
      })}

      <SvgArrow id="tool-boundary" d="M 775 288 L 775 306 L 160 306 L 160 320" tone="muted" dashed />
      <rect x={20} y={322} width={280} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={322} width={3} height={62} fill={FIGURE_COLOR.mint} />
      <text x={34} y={346} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
        {L.backTitle}
      </text>
      <text x={34} y={365} fontSize={9.6} fill="var(--ni-muted)">
        {L.backNote}
      </text>

      <text x={324} y={340} fontSize={9.8} fill="var(--ni-ink)">
        {L.foot1}
      </text>
      <text x={324} y={357} fontSize={9.8} fill="var(--ni-muted)">
        {L.foot2}
      </text>
      <text x={324} y={374} fontSize={9.8} fill="var(--ni-muted)">
        {L.foot3}
      </text>
    </FigureFrame>
  )
}

export function ToolRuntimeSchemaBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '上下文成本',
      title: '工具 schema 占掉多少 32K 窗口，以及从 32 个筛到 12 个的费用差',
      label:
        '在每工具 160 Token、窗口 32,768 Token 的假设下，8、16、32、64 个工具分别占 1,280、2,560、5,120、10,240 Token，占窗口 3.9%、7.8%、15.6%、31.3%；按每天 30,000 次请求、每百万 Token 2 元计算，32 个工具每天 307.2 元，筛到 12 个后 115.2 元，下降 62.5%',
      caption:
        '按每工具 schema 平均 160 Token 的假设，32 个工具占掉 32,768 Token 窗口的 15.6%，64 个就接近三分之一，还没算系统提示、对话历史与工具结果。同样 30,000 次/天与 2 元/百万 Token 的假设下，把可见工具从 32 个筛到 12 个，每日 schema 费用从 307.2 元降到 115.2 元，降幅 62.5% 来自 1 − 12 ÷ 32。',
      section1: '01 每请求 160 Token × 暴露工具数 ÷ 32,768 Token 窗口',
      windowNote: '32,768 Token 窗口（不计系统提示、历史与工具结果）',
      rows: [
        { label: '8 个工具', value: '1,280 Token · 3.9%' },
        { label: '16 个工具', value: '2,560 Token · 7.8%' },
        { label: '32 个工具', value: '5,120 Token · 15.6%' },
        { label: '64 个工具', value: '10,240 Token · 31.3%' },
      ],
      rowNote: '接近三分之一窗口',
      section2: '02 每日 schema 费用：32 个可见工具 vs 12 个可见工具',
      cost1Label: '32 个工具 · 5,120 Token/次',
      cost1Value: '307.2 元/天 · 153.6M Token',
      cost2Label: '12 个工具 · 1,920 Token/次',
      cost2Value: '115.2 元/天 · 57.6M Token',
      costDelta: '下降 62.5%（1 − 12 ÷ 32）',
      note1:
        '参数假设：每工具 schema 平均 160 Token · 每天 30,000 次请求 · 输入 Token 2 元/百万 Token（便于复算，不代表供应商报价）。',
      note2: '降幅 62.5% 来自 1 − 12 ÷ 32，与请求量和单价无关；系统提示、对话历史与工具结果尚未计入。',
    },
    {
      kicker: 'Context cost',
      title: 'How much of the 32K window tool schemas take, and the cost of filtering 32 down to 12',
      label:
        'Assuming 160 tokens per tool schema and a 32,768-token window, 8, 16, 32, and 64 tools take 1,280, 2,560, 5,120, and 10,240 tokens, or 3.9%, 7.8%, 15.6%, and 31.3% of the window; at 30,000 requests per day and 2 CNY per million tokens, 32 tools cost 307.2 CNY per day and filtering to 12 costs 115.2 CNY, a 62.5% drop',
      caption:
        'At an assumed 160 tokens per tool schema, 32 tools take 15.6% of a 32,768-token window and 64 tools take nearly one third, before counting the system prompt, history, or tool results. Under the same 30,000 requests/day and 2 CNY per million tokens, filtering visible tools from 32 to 12 cuts the daily schema cost from 307.2 CNY to 115.2 CNY; the 62.5% drop is 1 − 12 ÷ 32.',
      section1: '01 160 TOKENS PER TOOL × EXPOSED TOOLS ÷ 32,768-TOKEN WINDOW',
      windowNote: '32,768-token window (system prompt, history, tool results excluded)',
      rows: [
        { label: '8 tools', value: '1,280 tokens · 3.9%' },
        { label: '16 tools', value: '2,560 tokens · 7.8%' },
        { label: '32 tools', value: '5,120 tokens · 15.6%' },
        { label: '64 tools', value: '10,240 tokens · 31.3%' },
      ],
      rowNote: 'nearly one third of the window',
      section2: '02 DAILY SCHEMA COST: 32 VISIBLE TOOLS VS 12 VISIBLE TOOLS',
      cost1Label: '32 tools · 5,120 tokens/req',
      cost1Value: '307.2 CNY/day · 153.6M tokens',
      cost2Label: '12 tools · 1,920 tokens/req',
      cost2Value: '115.2 CNY/day · 57.6M tokens',
      costDelta: '−62.5% vs 32 tools (1 − 12 ÷ 32)',
      note1:
        'Assumptions: 160 tokens per tool schema · 30,000 requests/day · 2 CNY per million input tokens (for arithmetic only, not a vendor quote).',
      note2:
        'The 62.5% drop is 1 − 12 ÷ 32, independent of volume and price; system prompt, history, and tool results are excluded.',
    },
  )

  const tokenValues = [1280, 2560, 5120, 10240]
  const windowW = 748
  const windowTokens = 32768

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={400}>
      <text x={20} y={26} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.section1}
      </text>
      <text x={880} y={38} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.windowNote}
      </text>

      {L.rows.map((row, index) => {
        const y = 50 + index * 36
        const barW = (tokenValues[index] / windowTokens) * windowW
        const tone = index === 3 ? 'amber' : 'mint'
        return (
          <g key={row.label}>
            <text x={20} y={y + 16.5} fontSize={10.2} fill="var(--ni-ink)">
              {row.label}
            </text>
            <rect x={132} y={y} width={windowW} height={24} fill="none" stroke="var(--ni-line)" strokeOpacity={0.5} />
            <rect
              x={132}
              y={y}
              width={barW}
              height={24}
              fill={FIGURE_COLOR[tone]}
              fillOpacity={0.22}
              stroke={FIGURE_COLOR[tone]}
              strokeOpacity={0.6}
            />
            <text x={132 + barW + 10} y={y + 16.5} fontSize={9.7} fill="var(--ni-ink)">
              {row.value}
            </text>
            {index === 3 ? (
              <text x={132 + barW + 156} y={y + 16.5} fontSize={9.5} fill="var(--ni-amber)">
                {L.rowNote}
              </text>
            ) : null}
          </g>
        )
      })}

      <text x={20} y={210} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.section2}
      </text>

      <text x={20} y={247} fontSize={9.8} fill="var(--ni-ink)">
        {L.cost1Label}
      </text>
      <rect
        x={204}
        y={226}
        width={620}
        height={34}
        fill={FIGURE_COLOR.amber}
        fillOpacity={0.22}
        stroke={FIGURE_COLOR.amber}
        strokeOpacity={0.6}
      />
      <text x={216} y={247.5} fontSize={9.9} fill="var(--ni-ink)">
        {L.cost1Value}
      </text>

      <text x={20} y={291} fontSize={9.8} fill="var(--ni-ink)">
        {L.cost2Label}
      </text>
      <rect
        x={204}
        y={270}
        width={232.5}
        height={34}
        fill={FIGURE_COLOR.mint}
        fillOpacity={0.22}
        stroke={FIGURE_COLOR.mint}
        strokeOpacity={0.6}
      />
      <text x={216} y={291.5} fontSize={9.9} fill="var(--ni-ink)">
        {L.cost2Value}
      </text>
      <text x={452} y={292} fontSize={9.8} fill="var(--ni-mint)">
        {L.costDelta}
      </text>

      <rect x={20} y={326} width={860} height={54} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={346} fontSize={9.5} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={34} y={363} fontSize={9.5} fill="var(--ni-muted)">
        {L.note2}
      </text>
    </FigureFrame>
  )
}

export function ToolRuntimeStageFilterFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '注册与筛选',
      title: '文档助手的 8 个工具，怎样变成检索 6 个与写作 2 个',
      label:
        '文档助手启动时登记的 8 个工具：内置 search_docs、read_doc、write_file、send_message，MCP 的 kb_search、kb_fetch、repo_search，以及 A2A 的 research_agent；检索阶段暴露 6 个只读工具，写作阶段暴露 write_file 与 send_message 两个写工具，均在单次 12 个上限内',
      caption:
        '启动时登记的 8 个工具分别来自内置函数、两个 MCP server 与一个 A2A 远程 Agent，注册表记录来源、权限层、超时、副作用、schema 哈希与配置版本。检索阶段暴露 6 个只读工具，写作阶段只暴露 write_file 与 send_message 两个写工具；两处都在 12 个上限内，无需按优先级裁剪。可见集合按名称排序并计算整体哈希，阶段名、过滤原因与裁剪记录写入调用记录；配置版本在任务启动时固定，阶段切换在该快照内重算。',
      regHead: '01 注册表：启动时登记 8 个工具',
      regSub: '来源 · 权限层 · 超时 · 副作用 · schema 哈希',
      tools: [
        { name: 'search_docs', source: '内置', meta: 'read · 15 s · 无副作用', tone: 'mint' },
        { name: 'read_doc', source: '内置', meta: 'read · 15 s · 无副作用', tone: 'mint' },
        { name: 'kb_search', source: 'MCP', meta: 'read · 20 s · 无副作用', tone: 'mint' },
        { name: 'kb_fetch', source: 'MCP', meta: 'read · 20 s · 无副作用', tone: 'mint' },
        { name: 'repo_search', source: 'MCP', meta: 'read · 20 s · 无副作用', tone: 'mint' },
        {
          name: 'research_agent',
          source: 'A2A',
          meta: 'read 默认→write · 90 s · 默认无',
          tone: 'amber',
        },
        { name: 'write_file', source: '内置', meta: 'write · 10 s · 写文件', tone: 'amber' },
        { name: 'send_message', source: '内置', meta: 'write · 10 s · 对外发送', tone: 'amber' },
      ],
      filterHead: '02 按权限与任务阶段筛选（单次请求上限 12 个）',
      stageA: '检索阶段',
      stageACount: '6 / 12 · 无需裁剪',
      stageAItems: ['search_docs', 'read_doc', 'kb_search', 'kb_fetch', 'repo_search', 'research_agent'],
      stageB: '写作阶段',
      stageBCount: '2 / 12 · 无需裁剪',
      stageBItems: ['write_file', 'send_message'],
      stageBNote: 'write_file 需任务授权；send_message 需用户确认',
      log1: '按名称排序 · 逐工具 schema 哈希 → 可见集合哈希',
      log2: '阶段名与筛选原因写入调用记录；候选 >12 时按权限与阶段裁剪',
      log3: '阶段切换时重算；配置版本在任务启动时固定，筛选在该快照内进行',
    },
    {
      kicker: 'Registration & filtering',
      title: 'Eight registered tools, six for retrieval and two for writing',
      label:
        'The document assistant registers eight tools at startup: built-in search_docs, read_doc, write_file, and send_message; MCP kb_search, kb_fetch, and repo_search; and A2A research_agent. The retrieval stage exposes six read tools, and the writing stage exposes write_file and send_message, both within the 12-tool cap',
      caption:
        'The eight tools registered at startup come from built-in functions, two MCP servers, and one A2A remote agent; the registry records each tool’s source, permission tier, timeout, side effects, schema hash, and configuration version. The retrieval stage exposes six read tools, and the writing stage exposes only write_file and send_message; both stay under the 12-tool cap, so no priority trim applies. The visible set is sorted by name and hashed as a whole, and the stage name, filter reason, and any trim record go to the call log; the configuration version is pinned at task start and stages recompute inside that snapshot.',
      regHead: '01 REGISTRY: 8 TOOLS REGISTERED AT STARTUP',
      regSub: 'source · tier · timeout · effects · schema hash',
      tools: [
        { name: 'search_docs', source: 'built-in', meta: 'read · 15 s · no side effect', tone: 'mint' },
        { name: 'read_doc', source: 'built-in', meta: 'read · 15 s · no side effect', tone: 'mint' },
        { name: 'kb_search', source: 'MCP', meta: 'read · 20 s · no side effect', tone: 'mint' },
        { name: 'kb_fetch', source: 'MCP', meta: 'read · 20 s · no side effect', tone: 'mint' },
        { name: 'repo_search', source: 'MCP', meta: 'read · 20 s · no side effect', tone: 'mint' },
        {
          name: 'research_agent',
          source: 'A2A',
          meta: 'read → write · 90 s · none by default',
          tone: 'amber',
        },
        { name: 'write_file', source: 'built-in', meta: 'write · 10 s · writes files', tone: 'amber' },
        {
          name: 'send_message',
          source: 'built-in',
          meta: 'write · 10 s · sends externally',
          tone: 'amber',
        },
      ],
      filterHead: '02 FILTER BY PERMISSION + STAGE (cap 12 per request)',
      stageA: 'Retrieval stage',
      stageACount: '6 / 12 · no trimming',
      stageAItems: ['search_docs', 'read_doc', 'kb_search', 'kb_fetch', 'repo_search', 'research_agent'],
      stageB: 'Writing stage',
      stageBCount: '2 / 12 · no trimming',
      stageBItems: ['write_file', 'send_message'],
      stageBNote: 'write_file needs task authorization; send_message needs user confirmation',
      log1: 'sorted by name · per-tool schema hash → visible-set hash',
      log2: 'stage + reason logged; >12 trimmed by tier and stage',
      log3: 'recomputed on stage change; config version pinned at task start',
    },
  )

  const chip = (x: number, y: number, w: number, label: string, tone: FigureTone) => (
    <g key={`${x}-${y}-${label}`}>
      <rect
        x={x}
        y={y}
        width={w}
        height={28}
        fill={tone === 'amber' ? 'var(--ni-amber-dim)' : 'var(--ni-mint-dim)'}
        stroke={FIGURE_COLOR[tone]}
        strokeOpacity={0.6}
      />
      <text x={x + w / 2} y={y + 18.3} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)" className="art-fig-mono">
        {label}
      </text>
    </g>
  )

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={450}>
      <ArrowDefs id="tool-filter" />

      <text x={20} y={26} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.regHead}
      </text>
      <text x={20} y={44} fontSize={9.5} fill="var(--ni-muted)">
        {L.regSub}
      </text>

      {L.tools.map((tool, index) => {
        const y = 56 + index * 43
        const tone = tool.tone as FigureTone
        return (
          <g key={tool.name}>
            <rect x={20} y={y} width={360} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={38} fill={FIGURE_COLOR[tone]} />
            <text x={34} y={y + 16} fontSize={10.2} fill="var(--ni-ink)" className="art-fig-mono">
              {tool.name}
            </text>
            <text x={368} y={y + 16} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
              {tool.source}
            </text>
            <text x={34} y={y + 31} fontSize={9.5} fill="var(--ni-muted)">
              {tool.meta}
            </text>
          </g>
        )
      })}

      <text x={420} y={26} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.filterHead}
      </text>

      <rect x={420} y={44} width={460} height={162} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={420} y={44} width={3} height={162} fill={FIGURE_COLOR.mint} />
      <text x={434} y={68} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
        {L.stageA}
      </text>
      <text x={866} y={68} textAnchor="end" fontSize={9.5} fill="var(--ni-mint)">
        {L.stageACount}
      </text>
      <line x1={434} y1={78} x2={866} y2={78} stroke="var(--ni-line-2)" />
      {L.stageAItems.map((item, index) => {
        const col = index % 2
        const row = Math.floor(index / 2)
        return chip(col === 0 ? 434 : 660, 88 + row * 34, col === 0 ? 212 : 206, item, 'mint')
      })}

      <rect x={420} y={218} width={460} height={124} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={420} y={218} width={3} height={124} fill={FIGURE_COLOR.amber} />
      <text x={434} y={242} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
        {L.stageB}
      </text>
      <text x={866} y={242} textAnchor="end" fontSize={9.5} fill="var(--ni-mint)">
        {L.stageBCount}
      </text>
      <line x1={434} y1={252} x2={866} y2={252} stroke="var(--ni-line-2)" />
      {chip(434, 262, 212, L.stageBItems[0], 'amber')}
      {chip(660, 262, 206, L.stageBItems[1], 'amber')}
      <text x={434} y={320} fontSize={9.5} fill="var(--ni-muted)">
        {L.stageBNote}
      </text>

      <SvgArrow id="tool-filter" d="M 382 121 L 416 121" tone="muted" />
      <SvgArrow id="tool-filter" d="M 382 244 L 416 244" tone="muted" />

      <rect x={420} y={356} width={460} height={74} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={420} y={356} width={3} height={74} fill={FIGURE_COLOR.muted} />
      <text x={434} y={376} fontSize={9.5} fill="var(--ni-ink)">
        {L.log1}
      </text>
      <text x={434} y={393} fontSize={9.5} fill="var(--ni-muted)">
        {L.log2}
      </text>
      <text x={434} y={410} fontSize={9.5} fill="var(--ni-muted)">
        {L.log3}
      </text>
    </FigureFrame>
  )
}
