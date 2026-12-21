import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for function-call-and-mcp.
 *
 * 1. FnCallMcpSideEffectBoundaryFigure — six stages, the side-effect boundary, and where a timeout lands.
 * 2. FnCallMcpExtensionSurfaceFigure — the three MCP 2026-07-28 extensions, their new exposure, and the four-role trust chain.
 * 3. FnCallMcpToolGranularityFigure — coarse, medium, and fine tool granularity plus the default automation ladder.
 */

export function FnCallMcpSideEffectBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '副作用分界',
      title: '六个阶段，一条分界，一次超时落在哪边',
      label:
        '一次工具调用的六个阶段：契约、参数、权限位于副作用分界之前，执行、响应、审计位于分界之后；时间轴标出请求发出、下游开始执行、提交写入与响应超时，说明分界在下游开始执行那一刻',
      caption:
        '前三个阶段失败只标记 failed，模型可以修正后重新调用；越过分界后，响应丢失或审计写入失败都会留下 unknown，因为下游可能已经提交写入。时间轴上“发出请求”在分界左侧，“下游开始执行”才跨过分界：此前的超时是安全失败，此后的超时要先查幂等记录或下游状态。',
      laneBefore: '分界之前：无外部副作用，失败可安全重试',
      laneAfter: '分界之后：后果可能已发生，重试前先确认',
      boundary: ['副作用分界'],
      stages: [
        { no: '01', title: '契约', lines: ['名称、描述与', '参数 schema'], tone: 'muted' as FigureTone },
        { no: '02', title: '参数', lines: ['格式、范围与', '业务校验'], tone: 'mint' as FigureTone },
        { no: '03', title: '权限', lines: ['身份、作用域', '与受众'], tone: 'muted' as FigureTone },
        { no: '04', title: '执行', lines: ['跨过副作用分界', '发起下游写入'], tone: 'amber' as FigureTone },
        { no: '05', title: '响应', lines: ['可能超时或', '丢失响应'], tone: 'red' as FigureTone },
        { no: '06', title: '审计', lines: ['记录与回放', '依据'], tone: 'muted' as FigureTone },
      ],
      failedTitle: '标记 failed：修复后可重新调用',
      failedNote: '参数错误、权限拒绝、业务拒绝都不产生副作用',
      unknownTitle: '标记 unknown：不能当作失败直接重发',
      unknownNote: '执行可能已成功：重试前先查幂等记录或下游状态',
      timelineTitle: '把一次超时放到时间轴上：分界在下游开始执行那一刻',
      ticks: ['发出请求', '下游开始执行', '提交写入', '响应到达或超时'],
      safeTimeout: '超时 = 安全失败，可重试',
      unknownTimeout: '超时 = 未知，先查幂等记录或下游状态',
    },
    {
      kicker: 'Side-effect boundary',
      title: 'Six stages, one boundary, and which side a timeout lands on',
      label:
        'Six stages of a tool call: contract, parameters, and permissions sit before the side-effect boundary, while execution, response, and audit sit after it; a timeline marks request sent, downstream starts, write commits, and response or timeout, showing that the boundary is when downstream starts executing',
      caption:
        'Failures in the first three stages are marked failed, and the model can fix them and call again; past the boundary, a lost response or a failed audit write leaves unknown, because downstream may already have committed the write. On the timeline, "request sent" sits left of the boundary and "downstream starts" is what crosses it: a timeout before that is a safe failure, while a timeout after it must check the idempotency record or downstream state first.',
      laneBefore: 'Before the boundary: no external side effect, retry is safe',
      laneAfter: 'After the boundary: consequences may exist, confirm first',
      boundary: ['Side-effect', 'boundary'],
      stages: [
        { no: '01', title: 'Contract', lines: ['Name, description', 'and schema'], tone: 'muted' as FigureTone },
        { no: '02', title: 'Parameters', lines: ['Format, range,', 'business checks'], tone: 'mint' as FigureTone },
        { no: '03', title: 'Permissions', lines: ['Identity, scope', 'and audience'], tone: 'muted' as FigureTone },
        { no: '04', title: 'Execution', lines: ['Crosses boundary', 'writes downstream'], tone: 'amber' as FigureTone },
        { no: '05', title: 'Response', lines: ['May time out', 'or be lost'], tone: 'red' as FigureTone },
        { no: '06', title: 'Audit', lines: ['Replayable', 'audit record'], tone: 'muted' as FigureTone },
      ],
      failedTitle: 'Mark failed: fix and call again',
      failedNote: 'Parameter, permission and business rejections: no side effects',
      unknownTitle: 'Mark unknown: do not resend it as a failure',
      unknownNote: 'Execution may have succeeded: check idempotency or state first',
      timelineTitle: 'Place a timeout on the timeline: the boundary is when downstream starts',
      ticks: ['Request sent', 'Downstream starts', 'Write commits', 'Response or timeout'],
      safeTimeout: 'Timeout = safe failure, retryable',
      unknownTimeout: 'Timeout = unknown; check idempotency or state first',
    },
  )

  const cardX = (index: number) => (index < 3 ? 30 + index * 132 : 486 + (index - 3) * 132)
  const ticks = [246, 450, 624, 786]
  const tickTones: FigureTone[] = ['mint', 'amber', 'amber', 'red']

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <ArrowDefs id="fncall-boundary" />

      <text x={30} y={86} fontSize={10} fill="var(--ni-mint)">
        {L.laneBefore}
      </text>
      <line x1={30} y1={100} x2={414} y2={100} stroke="var(--ni-mint)" strokeOpacity={0.5} />
      <text x={486} y={86} fontSize={10} fill="var(--ni-amber)">
        {L.laneAfter}
      </text>
      <line x1={486} y1={100} x2={870} y2={100} stroke="var(--ni-amber)" strokeOpacity={0.5} />

      {L.boundary.map((line, index) => (
        <text
          key={line}
          x={450}
          y={44 - (L.boundary.length - 1 - index) * 13}
          textAnchor="middle"
          fontSize={10.4}
          fontWeight={500}
          fill="var(--ni-amber)"
        >
          {line}
        </text>
      ))}
      <line x1={450} y1={52} x2={450} y2={324} stroke="var(--ni-amber)" strokeDasharray="4 4" strokeOpacity={0.65} />

      {L.stages.map((stage, index) => {
        const x = cardX(index)
        return (
          <g key={stage.no}>
            <rect x={x} y={112} width={120} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={112} width={120} height={3} fill={FIGURE_COLOR[stage.tone]} />
            <text x={x + 10} y={128} fontSize={9.2} fill="var(--ni-muted-2)" className="art-fig-mono">
              {stage.no}
            </text>
            <text x={x + 10} y={146} fontSize={12.4} fontWeight={500} fill="var(--ni-ink)">
              {stage.title}
            </text>
            {stage.lines.map((line, lineIndex) => (
              <text key={line} x={x + 10} y={164 + lineIndex * 14.5} fontSize={9.3} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect
        x={30}
        y={222}
        width={384}
        height={68}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={46} y={246} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.failedTitle}
      </text>
      <text x={46} y={267} fontSize={9.7} fill="var(--ni-muted)">
        {L.failedNote}
      </text>

      <rect
        x={486}
        y={222}
        width={384}
        height={68}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={502} y={246} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.unknownTitle}
      </text>
      <text x={502} y={267} fontSize={9.7} fill="var(--ni-muted)">
        {L.unknownNote}
      </text>

      <text x={30} y={318} fontSize={9.9} fontWeight={500} fill="var(--ni-ink)">
        {L.timelineTitle}
      </text>
      <line x1={180} y1={352} x2={840} y2={352} stroke="var(--ni-line)" strokeWidth={1.2} />
      {ticks.map((x, index) => (
        <g key={x}>
          <line x1={x} y1={346} x2={x} y2={358} stroke="var(--ni-line)" strokeWidth={1.1} />
          <circle cx={x} cy={352} r={index === 1 ? 4.2 : 3.2} fill={FIGURE_COLOR[tickTones[index]]} />
          <text x={x} y={340} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
            {L.ticks[index]}
          </text>
        </g>
      ))}

      <line x1={246} y1={375} x2={246} y2={381} stroke="var(--ni-mint)" strokeOpacity={0.6} />
      <line x1={246} y1={380} x2={450} y2={380} stroke="var(--ni-mint)" strokeOpacity={0.6} />
      <line x1={450} y1={375} x2={450} y2={381} stroke="var(--ni-mint)" strokeOpacity={0.6} />
      <text x={348} y={396} textAnchor="middle" fontSize={9.8} fill="var(--ni-mint)">
        {L.safeTimeout}
      </text>

      <line x1={450} y1={375} x2={450} y2={381} stroke="var(--ni-amber)" strokeOpacity={0.6} />
      <line x1={450} y1={380} x2={786} y2={380} stroke="var(--ni-amber)" strokeOpacity={0.6} />
      <line x1={786} y1={375} x2={786} y2={381} stroke="var(--ni-amber)" strokeOpacity={0.6} />
      <text x={618} y={396} textAnchor="middle" fontSize={9.8} fill="var(--ni-amber)">
        {L.unknownTimeout}
      </text>
    </FigureFrame>
  )
}

type FnCallMcpExtLine = { text: string; mono?: boolean }
type FnCallMcpExtRow = {
  title: string
  tone: FigureTone
  lines: FnCallMcpExtLine[]
  main: string
  detail1: string
  detail2: string
}

export function FnCallMcpExtensionSurfaceFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '扩展与信任边界',
      title: '三个扩展各自扩大的副作用面，与四个角色的边界',
      label:
        'MCP 2026-07-28 的三个扩展 Tasks、Skills over MCP、MCP Apps 各自扩大的副作用面，以及主机、客户端、服务器、第三方工具四个角色之间的信任边界与每启用一个扩展要重做的三个威胁模型问题',
      caption:
        '上半部分逐行对照三个扩展与它们扩大的副作用面：Tasks 的持久句柄与 tasks/update 中途输入让副作用持续更久并打开新的输入通道，Skills over MCP 的结构化指令进入上下文后要按不可信输入对待，MCP Apps 的会话内界面把渲染层风险与可读数据范围带到台前。下半部分是主机、客户端、服务器与第三方工具的信任边界，协议层本身不强制执行同意、授权与访问控制。',
      h1: '01 三个官方扩展与各自扩大的副作用面',
      h2: '02 信任边界：四个角色在每条边界重新校验',
      exposureHead: '新暴露的副作用面',
      rows: [
        {
          title: 'Tasks',
          tone: 'amber' as FigureTone,
          lines: [
            { text: 'io.modelcontextprotocol/tasks', mono: true },
            { text: '异步长任务 · 轮询 · 中途输入 · 持久句柄' },
            { text: 'tasks/get 轮询 · tasks/update 接收输入' },
          ],
          main: '副作用持续更久，中途出现新的输入通道',
          detail1: '持久句柄跨请求存活：重评失败恢复与幂等窗口',
          detail2: 'tasks/update 的输入可能改写服务器状态',
        },
        {
          title: 'Skills over MCP',
          tone: 'mint' as FigureTone,
          lines: [
            { text: '面向 Agent 工作流的结构化指令' },
            { text: '指令进入调用上下文，' },
            { text: '与工具描述一样要按不可信输入检查' },
          ],
          main: '结构化指令进入调用上下文，成为新的注入入口',
          detail1: '按不可信输入对待：确认指令由谁维护、',
          detail2: '谁能在中途改写指令',
        },
        {
          title: 'MCP Apps',
          tone: 'amber' as FigureTone,
          lines: [{ text: '在会话内渲染交互界面' }, { text: '界面能读到哪些数据，' }, { text: '必须在启用前写明范围' }],
          main: '会话内渲染交互界面，打开渲染层风险',
          detail1: '启用前写明界面能读取的数据范围，并决定沙箱边界',
          detail2: '',
        },
      ],
      roles: [
        {
          name: '主机',
          tone: 'muted' as FigureTone,
          lines: ['用户同意、工具选择', '与调用决策'],
        },
        {
          name: '客户端',
          tone: 'mint' as FigureTone,
          lines: ['连接管理、按请求能力', '声明与结果转发'],
        },
        {
          name: '服务器',
          tone: 'amber' as FigureTone,
          lines: ['身份校验、权限、幂等', '与状态句柄'],
        },
        {
          name: '第三方工具',
          tone: 'red' as FigureTone,
          lines: ['描述与返回不可信', '凭证按受众隔离'],
        },
      ],
      strip: [
        'MCP 本身无法在协议层强制执行这些安全原则：同意、授权与访问控制需要实现者自行构建。',
        '每启用一个扩展，重做一次威胁模型：副作用持续多久、谁能中途输入、界面能读到什么。',
        '三个答案决定确认点、凭证时效、审计字段与沙箱边界；扩展能力不应绕过既有策略。',
      ],
    },
    {
      kicker: 'Extensions & trust boundary',
      title: 'What each extension expands, and the edge between four roles',
      label:
        'Three MCP 2026-07-28 extensions—Tasks, Skills over MCP, MCP Apps—and the side-effect surface each expands, plus the trust boundary between host, client, server, and third-party tools and the three threat-model questions to redo for every extension',
      caption:
        'The top half pairs each extension with the side-effect surface it expands: Tasks adds persistent handles and mid-task input through tasks/update, so effects last longer and a new input channel opens; Skills over MCP brings structured instructions into the context, to be treated as untrusted input; MCP Apps renders an interactive interface in the session and surfaces rendering-layer risk and the readable data range. The lower half is the trust boundary across host, client, server, and third-party tools; the protocol layer itself does not enforce consent, authorization, or access control.',
      h1: '01 THREE OFFICIAL EXTENSIONS AND THE SURFACE EACH EXPANDS',
      h2: '02 TRUST BOUNDARY: RE-VERIFY AT EVERY EDGE BETWEEN FOUR ROLES',
      exposureHead: 'NEW EXPOSURE',
      rows: [
        {
          title: 'Tasks',
          tone: 'amber' as FigureTone,
          lines: [
            { text: 'io.modelcontextprotocol/tasks', mono: true },
            { text: 'Async tasks · polling · mid-task input · handles' },
            { text: 'tasks/get polls · tasks/update collects input' },
          ],
          main: 'Side effects last longer; a new input channel opens mid-task',
          detail1: 'Persistent handles outlive the request: re-evaluate recovery and idempotency',
          detail2: 'tasks/update input can alter server state',
        },
        {
          title: 'Skills over MCP',
          tone: 'mint' as FigureTone,
          lines: [
            { text: 'Structured instructions for agent workflows' },
            { text: 'Instructions enter the call context;' },
            { text: 'treat them as untrusted input too' },
          ],
          main: 'Structured workflow instructions enter the call context',
          detail1: 'Treat as untrusted input: who maintains the instructions,',
          detail2: 'and who can change them mid-task?',
        },
        {
          title: 'MCP Apps',
          tone: 'amber' as FigureTone,
          lines: [
            { text: 'Renders an interactive UI in the session' },
            { text: 'State which data the interface can read' },
            { text: 'before the extension is enabled' },
          ],
          main: 'Interactive UI rendered in-session opens rendering-layer risk',
          detail1: 'State which data the interface can read and set the sandbox boundary',
          detail2: '',
        },
      ],
      roles: [
        {
          name: 'Host',
          tone: 'muted' as FigureTone,
          lines: ['User consent, tool', 'selection, invocation'],
        },
        {
          name: 'Client',
          tone: 'mint' as FigureTone,
          lines: ['Connection, per-request', 'capabilities, forwarding'],
        },
        {
          name: 'Server',
          tone: 'amber' as FigureTone,
          lines: ['Identity checks, policy,', 'idempotency, state handles'],
        },
        {
          name: 'Third-party tools',
          tone: 'red' as FigureTone,
          lines: ['Untrusted descriptions,', 'returns; scoped creds'],
        },
      ],
      strip: [
        'MCP itself cannot enforce these principles at the protocol layer; implementers must build consent, authorization, and access control.',
        'Each extension re-runs the threat model: how long do side effects last · who can provide mid-task input · what can the interface read.',
        'The answers set confirmation points, credential lifetime, audit fields, and sandbox boundaries; extensions must not bypass existing policy.',
      ],
    },
  )

  const rows: FnCallMcpExtRow[] = L.rows
  const rowTops = [42, 146, 250]
  const roleX = [20, 236, 452, 668]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={548}>
      <ArrowDefs id="fncall-ext" />

      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.h1}
      </text>

      {rows.map((row, index) => {
        const y = rowTops[index]
        return (
          <g key={row.title}>
            <rect x={20} y={y} width={300} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={92} fill={FIGURE_COLOR[row.tone]} />
            <text x={36} y={y + 23} fontSize={12.4} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            {row.lines.map((line, lineIndex) => (
              <text
                key={line.text}
                x={36}
                y={y + 43 + lineIndex * 16}
                fontSize={line.mono ? 9.2 : 9.6}
                fill={line.mono ? 'var(--ni-amber)' : lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
                className={line.mono ? 'art-fig-mono' : undefined}
              >
                {line.text}
              </text>
            ))}

            <SvgArrow id="fncall-ext" d={`M 324 ${y + 46} L 348 ${y + 46}`} tone="amber" />

            <rect x={352} y={y} width={528} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={368} y={y + 22} fontSize={9.2} fill="var(--ni-amber)" className="art-fig-mono">
              {L.exposureHead}
            </text>
            <text x={368} y={y + 44} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
              {row.main}
            </text>
            <text x={368} y={y + 63} fontSize={9.6} fill="var(--ni-muted)">
              {row.detail1}
            </text>
            {row.detail2 ? (
              <text x={368} y={y + 78} fontSize={9.6} fill="var(--ni-muted)">
                {row.detail2}
              </text>
            ) : null}
          </g>
        )
      })}

      <text x={20} y={368} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.h2}
      </text>

      {L.roles.map((role, index) => {
        const x = roleX[index]
        return (
          <g key={role.name}>
            <rect x={x} y={380} width={198} height={72} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={380} width={198} height={3} fill={FIGURE_COLOR[role.tone]} />
            <text x={x + 99} y={404} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {role.name}
            </text>
            {role.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 99}
                y={425 + lineIndex * 15}
                textAnchor="middle"
                fontSize={9.4}
                fill="var(--ni-muted)"
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}
      {[218, 434, 650].map((edge) => (
        <g key={edge}>
          <SvgArrow id="fncall-ext" d={`M ${edge + 2} 408 L ${edge + 14} 408`} tone="mint" width={1.1} />
          <SvgArrow id="fncall-ext" d={`M ${edge + 16} 424 L ${edge + 4} 424`} tone="muted" width={1.1} dashed />
        </g>
      ))}

      <rect x={20} y={466} width={860} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={466} width={3} height={64} fill="var(--ni-mint)" />
      {L.strip.map((line, index) => (
        <text
          key={line}
          x={36}
          y={486 + index * 17}
          fontSize={9.6}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function FnCallMcpToolGranularityFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '工具粒度',
      title: '粗、中、细三种粒度，与四类工具的默认自动化',
      label:
        '同一个退款任务按粗、中、细三种粒度暴露的对比：execute_sql、按任务动词切分的三个工具，以及拆成读余额、写流水、改状态三步；下方是只读查询、可逆写入、通知发送、资金操作四类工具随后果不可逆程度下降的默认自动化程度',
      caption:
        '上方三栏用同一个退款任务对照粒度：粗粒度把字段权限、审计与校验都推给模型；中等粒度按任务动词暴露 check_order、refund_order、change_address，把校验、幂等与返回结构封装在工具内；细粒度让模型自行编排三步原子操作。下方四类工具按后果不可逆程度降低默认自动化：只读查询自动执行并限流记录，可逆写入自动执行并配撤销与幂等，通知发送确认后执行，资金操作保留人工审批与对账。',
      h1: '01 三种粒度：同一个退款任务怎么暴露',
      h2: '02 默认自动化：后果越难撤回，自动化越少',
      legend: '格数 = 默认自动化程度（4 格最高）',
      panels: [
        {
          tag: '粗 · 少数大工具',
          tone: 'amber' as FigureTone,
          tools: ['execute_sql'],
          lines: [
            '查订单、退款、改地址塞进同一',
            '条 SQL；字段权限、审计粒度、',
            '结果校验都难收窄',
            '开放式扩展，OWASP 建议避免',
          ],
        },
        {
          tag: '中 · 任务动词（更稳）',
          tone: 'mint' as FigureTone,
          tools: ['check_order · refund_order', 'change_address'],
          lines: [
            '按用户任务动词切分，模型只需',
            '选任务；金额校验、权限检查、',
            '幂等键与返回结构封装在工具内',
            '工具名对应能说出口的意图',
          ],
        },
        {
          tag: '细 · 多步原子工具',
          tone: 'amber' as FigureTone,
          tools: ['读余额 → 写流水', '→ 改状态'],
          lines: [
            '退款拆成读余额、写流水、改状态',
            '三步，模型自行编排；任一步选',
            '错都会让任务偏离',
            '需要额外括号解释的名字偏细',
          ],
        },
      ],
      cards: [
        {
          level: 4,
          tag: 'L0',
          tone: 'mint' as FigureTone,
          title: '只读查询',
          example: '例：查订单、读日历',
          policy: '自动执行，限流与日志',
        },
        {
          level: 3,
          tag: 'L1',
          tone: 'mint' as FigureTone,
          title: '可逆写入',
          example: '例：改备注、加标签',
          policy: '自动执行，提供撤销与幂等',
        },
        {
          level: 2,
          tag: 'L2',
          tone: 'amber' as FigureTone,
          title: '通知发送',
          example: '例：发通知、删除数据',
          policy: '确认后执行，不自动重试',
        },
        {
          level: 1,
          tag: 'L3',
          tone: 'red' as FigureTone,
          title: '资金操作',
          example: '例：退款、转账、签约',
          policy: '人工审批与对账，不自动重试',
        },
      ],
      note: '粒度决定权限与审计能否收窄；后果等级决定默认自动化与确认方式，两者一起决定工具怎么暴露。',
    },
    {
      kicker: 'Tool granularity',
      title: 'Coarse, medium, and fine granularity, and four default automation levels',
      label:
        'The same refund task exposed at coarse, medium, and fine granularity: execute_sql, three task-verb tools, and three atomic steps; below, the default automation of read-only queries, reversible writes, notification sends, and financial operations as consequences become harder to undo',
      caption:
        'The top three panels compare granularity on one refund task: coarse granularity pushes field permissions, audit, and validation onto the model; medium granularity exposes check_order, refund_order, and change_address as task verbs and keeps validation, idempotency, and the return shape inside the tool; fine granularity makes the model orchestrate three atomic steps. The four categories below lower default automation as consequences become harder to undo: read-only queries run automatically with rate limits and logs, reversible writes run automatically with undo and idempotency, notification sends run after confirmation, and financial operations keep human approval and reconciliation.',
      h1: '01 THREE GRANULARITIES FOR THE SAME REFUND TASK',
      h2: '02 DEFAULT AUTOMATION: THE HARDER TO UNDO, THE LESS AUTOMATED',
      legend: 'filled blocks = default automation (4 = highest)',
      panels: [
        {
          tag: 'COARSE · FEW BIG TOOLS',
          tone: 'amber' as FigureTone,
          tools: ['execute_sql'],
          lines: [
            'Order lookup, refund and address',
            'change in one SQL surface; field',
            'permissions, audit granularity and',
            'result checks are hard to narrow',
          ],
        },
        {
          tag: 'MEDIUM · TASK VERBS (STEADIER)',
          tone: 'mint' as FigureTone,
          tools: ['check_order · refund_order', 'change_address'],
          lines: [
            'Split by task verb: the model picks',
            'a task; amount checks, permission',
            'checks, idempotency key and return',
            'shape stay inside the tool',
          ],
        },
        {
          tag: 'FINE · MANY SMALL STEPS',
          tone: 'amber' as FigureTone,
          tools: ['read balance → write ledger', '→ change status'],
          lines: [
            'A refund split into read balance,',
            'write ledger, change status: the',
            'model orchestrates; one wrong pick',
            'derails the task',
          ],
        },
      ],
      cards: [
        {
          level: 4,
          tag: 'L0',
          tone: 'mint' as FigureTone,
          title: 'Read-only query',
          example: 'e.g. order lookup, calendar',
          policy: 'Auto-run; rate limit + log',
        },
        {
          level: 3,
          tag: 'L1',
          tone: 'mint' as FigureTone,
          title: 'Reversible write',
          example: 'e.g. edit note, add tag',
          policy: 'Auto-run; undo + idempotency',
        },
        {
          level: 2,
          tag: 'L2',
          tone: 'amber' as FigureTone,
          title: 'Notification send',
          example: 'e.g. send notice, delete data',
          policy: 'Confirm first; no auto-retry',
        },
        {
          level: 1,
          tag: 'L3',
          tone: 'red' as FigureTone,
          title: 'Financial operation',
          example: 'e.g. refund, transfer, contract',
          policy: 'Human approval + reconciliation',
        },
      ],
      note: 'Granularity decides how far permissions and audit can narrow; consequence level decides default automation and confirmation.',
    },
  )

  const panelX = [20, 314, 608]
  const cardX = [20, 238, 456, 674]

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={376}>
      <ArrowDefs id="fncall-granularity" />

      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.h1}
      </text>

      {L.panels.map((panel, index) => {
        const x = panelX[index]
        const highlight = panel.tone === 'mint'
        return (
          <g key={panel.tag}>
            <rect
              x={x}
              y={44}
              width={272}
              height={136}
              fill="var(--ni-panel-2)"
              stroke={highlight ? 'var(--ni-mint)' : 'var(--ni-line)'}
              strokeOpacity={highlight ? 0.6 : undefined}
            />
            <rect x={x} y={44} width={272} height={3} fill={FIGURE_COLOR[panel.tone]} />
            <text
              x={x + 14}
              y={64}
              fontSize={9.3}
              fill={highlight ? 'var(--ni-mint)' : 'var(--ni-amber)'}
              className="art-fig-mono"
            >
              {panel.tag}
            </text>
            {panel.tools.length === 1 ? (
              <text x={x + 14} y={90} fontSize={11.2} fill="var(--ni-ink)" className="art-fig-mono">
                {panel.tools[0]}
              </text>
            ) : (
              panel.tools.map((tool, toolIndex) => (
                <text
                  key={tool}
                  x={x + 14}
                  y={83 + toolIndex * 14}
                  fontSize={9.6}
                  fill="var(--ni-ink)"
                  className="art-fig-mono"
                >
                  {tool}
                </text>
              ))
            )}
            {panel.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 14}
                y={116 + lineIndex * 15}
                fontSize={9.5}
                fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={20} y={208} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.h2}
      </text>
      <text x={880} y={208} textAnchor="end" fontSize={9.3} fill="var(--ni-muted)">
        {L.legend}
      </text>

      {L.cards.map((card, index) => {
        const x = cardX[index]
        return (
          <g key={card.tag}>
            <rect x={x} y={224} width={206} height={94} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={224} width={206} height={3} fill={FIGURE_COLOR[card.tone]} />
            {[0, 1, 2, 3].map((segment) => (
              <rect
                key={segment}
                x={x + 14 + segment * 34}
                y={238}
                width={30}
                height={6}
                fill={segment < card.level ? FIGURE_COLOR[card.tone] : 'var(--ni-line-2)'}
              />
            ))}
            <text x={x + 192} y={246} textAnchor="end" fontSize={9.2} fill="var(--ni-muted-2)" className="art-fig-mono">
              {card.tag}
            </text>
            <text x={x + 14} y={266} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={x + 14} y={282} fontSize={9.4} fill="var(--ni-muted)">
              {card.example}
            </text>
            <text x={x + 14} y={302} fontSize={9.6} fill="var(--ni-ink)">
              {card.policy}
            </text>
          </g>
        )
      })}

      <text x={20} y={346} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
