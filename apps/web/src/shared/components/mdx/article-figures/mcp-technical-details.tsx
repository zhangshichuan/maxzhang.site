import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for mcp-technical-details.
 *
 * 1. McpProtoCallEraFigure — handshake-era versus stateless message exchanges for one tool call.
 * 2. McpProtoRoleTopologyFigure — Host, Client, Server and the two transports with their boundary rules.
 * 3. McpProtoErrorChannelsFigure — protocol error vs tool isError, codes, and the retry boundary.
 */

export function McpProtoCallEraFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '两代协议',
      title: '一次工具调用在握手式版本与无状态版本里怎样走完',
      label:
        '左右两栏时序图：握手式版本用 initialize、notifications/initialized 建立会话再调用 tools/list 与 tools/call；无状态版本用 server/discover 或直接请求，每个请求在 _meta 中携带版本与能力，input_required 后换新 id 重试',
      caption:
        '两栏都是 Client 与 Server 之间的消息时序。握手式版本先以 initialize 与 notifications/initialized 建立会话，后续请求复用协商结果并用 Mcp-Session-Id 维持会话，版本谈不拢就在握手阶段断开。无状态版本移除握手与协议级会话，每个请求自带版本与能力，tools/call 需要补充输入时返回 resultType 为 input_required 的结果，客户端携带 requestState 与 inputResponses 并换用新的 JSON-RPC id 重试；版本不支持则返回 -32022，由 data.supported 列出可选版本。',
      leftTitle: '握手式版本 · 2025-11-25 及更早',
      leftSub: 'initialize 建立会话，后续请求复用协商结果',
      rightTitle: '无状态版本 · 2026-07-28',
      rightSub: '每个请求自带版本与能力，没有协议级会话',
      client: 'Client',
      server: 'Server',
      leftRows: [
        { dir: 'req', tone: 'mint', l1: 'initialize', l2: 'protocolVersion · capabilities · clientInfo' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'protocolVersion · capabilities · serverInfo' },
        { dir: 'req', tone: 'amber', l1: 'notifications/initialized', l2: '无 id 的通知，服务端不回复', dashed: true },
        { dir: 'req', tone: 'mint', l1: 'tools/list', l2: 'params: {}' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'tools[] + inputSchema (JSON Schema 2020-12)' },
        { dir: 'req', tone: 'mint', l1: 'tools/call', l2: 'params.name + params.arguments' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'content[] + isError' },
      ],
      rightRows: [
        { dir: 'req', tone: 'mint', l1: 'server/discover', l2: '可选：一次取回支持的版本、能力与身份' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'supportedVersions · capabilities · serverInfo' },
        { dir: 'req', tone: 'mint', l1: 'tools/list', l2: '带 _meta 的普通请求' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'tools[] + inputSchema' },
        { dir: 'req', tone: 'mint', l1: 'tools/call', l2: '_meta: protocolVersion · clientCapabilities' },
        { dir: 'res', tone: 'amber', l1: 'result: resultType = input_required', l2: 'inputRequests + requestState' },
        { dir: 'req', tone: 'amber', l1: 'retry: new JSON-RPC id', l2: '携带 inputResponses + requestState' },
        { dir: 'res', tone: 'muted', l1: 'result: resultType = complete', l2: 'content[] + isError' },
      ],
      leftNote: [
        '握手式：Mcp-Session-Id 维持连接会话，后续请求复用协商结果',
        '版本谈不拢：客户端不支持返回版本时在握手阶段断开',
      ],
      rightNote: [
        '无状态：没有协议级会话，每个请求在 _meta 中带版本与能力',
        '版本不支持：服务端返回 -32022，data.supported 列出可选版本',
      ],
    },
    {
      kicker: 'Two eras',
      title: 'How one tool call runs under handshake and stateless versions',
      label:
        'Two-column sequence diagram: handshake-style versions open a session with initialize and notifications/initialized before tools/list and tools/call; stateless versions use server/discover or request directly, carry version and capabilities in each request _meta, and retry after input_required with a new id',
      caption:
        'Both columns show message order between Client and Server. Handshake-style versions open a session with initialize and notifications/initialized; later requests reuse the negotiated result under Mcp-Session-Id, and a version mismatch disconnects at the handshake. Stateless versions remove the handshake and the protocol session: every request carries its own version and capabilities, a tools/call that needs more input returns resultType input_required, and the client retries with requestState, inputResponses and a new JSON-RPC id. An unsupported version returns -32022 with data.supported listing acceptable revisions.',
      leftTitle: 'Handshake era · 2025-11-25 and earlier',
      leftSub: 'initialize opens a session; later requests reuse it',
      rightTitle: 'Stateless era · 2026-07-28',
      rightSub: 'each request carries version and capabilities',
      client: 'Client',
      server: 'Server',
      leftRows: [
        { dir: 'req', tone: 'mint', l1: 'initialize', l2: 'protocolVersion · capabilities · clientInfo' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'protocolVersion · capabilities · serverInfo' },
        {
          dir: 'req',
          tone: 'amber',
          l1: 'notifications/initialized',
          l2: 'notification without id; no reply',
          dashed: true,
        },
        { dir: 'req', tone: 'mint', l1: 'tools/list', l2: 'params: {}' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'tools[] + inputSchema (JSON Schema 2020-12)' },
        { dir: 'req', tone: 'mint', l1: 'tools/call', l2: 'params.name + params.arguments' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'content[] + isError' },
      ],
      rightRows: [
        { dir: 'req', tone: 'mint', l1: 'server/discover', l2: 'Optional: versions, capabilities, identity' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'supportedVersions · capabilities · serverInfo' },
        { dir: 'req', tone: 'mint', l1: 'tools/list', l2: 'ordinary request carrying _meta' },
        { dir: 'res', tone: 'muted', l1: 'result', l2: 'tools[] + inputSchema' },
        { dir: 'req', tone: 'mint', l1: 'tools/call', l2: '_meta: protocolVersion · clientCapabilities' },
        { dir: 'res', tone: 'amber', l1: 'result: resultType = input_required', l2: 'inputRequests + requestState' },
        { dir: 'req', tone: 'amber', l1: 'retry: new JSON-RPC id', l2: 'carries inputResponses + requestState' },
        { dir: 'res', tone: 'muted', l1: 'result: resultType = complete', l2: 'content[] + isError' },
      ],
      leftNote: [
        'Handshake: Mcp-Session-Id keeps the session; later requests reuse it',
        'Mismatch: disconnect at handshake if the version is unsupported',
      ],
      rightNote: [
        'Stateless: each request carries version and capabilities in _meta',
        'Unsupported version → -32022; data.supported lists available revisions',
      ],
    },
  )

  const halves = [
    {
      laneL: 84,
      laneR: 380,
      clientX: 24,
      serverX: 320,
      cx: 232,
      header: { x: 20, title: L.leftTitle, sub: L.leftSub },
      rows: L.leftRows,
      note: L.leftNote,
      noteX: 24,
    },
    {
      laneL: 520,
      laneR: 816,
      clientX: 460,
      serverX: 756,
      cx: 668,
      header: { x: 456, title: L.rightTitle, sub: L.rightSub },
      rows: L.rightRows,
      note: L.rightNote,
      noteX: 460,
    },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={462}>
      <ArrowDefs id="mcp-era" />
      {halves.map((half) => (
        <g key={half.header.title}>
          <rect x={half.header.x} y={20} width={424} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={half.header.x} y={20} width={3} height={38} fill="var(--ni-mint)" />
          <text x={half.header.x + 14} y={36} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
            {half.header.title}
          </text>
          <text x={half.header.x + 14} y={51} fontSize={9.4} fill="var(--ni-muted)">
            {half.header.sub}
          </text>
          <rect x={half.clientX} y={66} width={120} height={28} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
          <text x={half.clientX + 60} y={84.5} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
            {L.client}
          </text>
          <rect x={half.serverX} y={66} width={120} height={28} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
          <text x={half.serverX + 60} y={84.5} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
            {L.server}
          </text>
          <line x1={half.laneL} y1={94} x2={half.laneL} y2={392} stroke="var(--ni-line-2)" strokeDasharray="3 5" />
          <line x1={half.laneR} y1={94} x2={half.laneR} y2={392} stroke="var(--ni-line-2)" strokeDasharray="3 5" />
          {half.rows.map((row, index) => {
            const y = 126 + index * 36
            const req = row.dir === 'req'
            const d = req
              ? `M ${half.laneL + 4} ${y} L ${half.laneR - 5} ${y}`
              : `M ${half.laneR - 4} ${y} L ${half.laneL + 5} ${y}`
            return (
              <g key={`${half.header.title}-${index}`}>
                <text
                  x={half.cx}
                  y={y - 19}
                  textAnchor="middle"
                  fontSize={9.8}
                  fill="var(--ni-ink)"
                  className="art-fig-mono"
                >
                  {row.l1}
                </text>
                <text
                  x={half.cx}
                  y={y - 8}
                  textAnchor="middle"
                  fontSize={9.6}
                  fill={row.tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-muted)'}
                >
                  {row.l2}
                </text>
                <SvgArrow
                  id="mcp-era"
                  d={d}
                  tone={row.tone as FigureTone}
                  dashed={!req || (row as { dashed?: boolean }).dashed === true}
                  opacity={row.tone === 'muted' ? 0.65 : undefined}
                />
              </g>
            )
          })}
          <rect x={half.noteX} y={402} width={416} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
          <text x={half.noteX + 12} y={418} fontSize={9.4} fill="var(--ni-muted)">
            {half.note[0]}
          </text>
          <text x={half.noteX + 12} y={433} fontSize={9.4} fill="var(--ni-muted)">
            {half.note[1]}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function McpProtoRoleTopologyFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '角色与传输',
      title: 'Host、Client、Server 与两种传输的连接边界',
      label:
        'Host 容器内同时持有多个 Client，Client A 通过 stdio 连接本地子进程 Server A，Client B 通过 Streamable HTTP 连接远程 Server B，标出各自的分帧、取消、认证与权限边界',
      caption:
        'Host 持有用户、模型、授权与同意，并可同时持有多个 Client；每个 Client 只与一个 Server 建立协议关系。左侧连接走 stdio：Client 启动 Server 子进程，消息按换行分隔，stdout 只发 MCP 消息、stderr 可写日志，取消用 notifications/cancelled，子进程继承启动用户的权限。右侧连接走 Streamable HTTP：每个请求独立 POST，Accept 同时列出 JSON 与 SSE，事件流限定在单个请求内，长生命周期变更走单独的 subscriptions/listen 流。权限决策在 Host，工具执行与访问控制在 Server，传输层只按绑定规则送达消息。',
      hostTitle: 'Host',
      hostSub: '用户 · 模型 · 授权与同意',
      hostFoot1: '权限决策、用户确认与上下文注入',
      hostFoot2: '可同时持有多个 Client',
      serverTitle: 'Server',
      serverSub: '执行工具与访问控制',
      serverFoot1: '不直接选模型，不越过 Host 读取完整对话',
      serverFoot2: '跨调用状态用显式句柄传回',
      clientA: 'Client A · 只连 Server A',
      clientB: 'Client B · 只连 Server B',
      clientLine1: '附带 protocolVersion 与 clientCapabilities',
      clientLine2: '转发消息 · 管理订阅 · 隔离各 Server',
      serverA: 'Server A · 本地子进程',
      serverB: 'Server B · 远程服务',
      serverLine1: 'Tools · Resources · Prompts',
      serverLine2: '访问控制 · 工具在此执行',
      stdioTitle: 'stdio · 子进程',
      stdioL1: '换行分隔 JSON-RPC',
      stdioL2: 'stdout 仅发送 MCP 消息',
      stdioL3: 'stderr 可写日志，继承用户权限',
      httpTitle: 'Streamable HTTP',
      httpL1: '每个请求独立 POST',
      httpL2: 'Accept: json + text/event-stream',
      httpL3: 'SSE 限单请求 · Origin 校验',
      foot1: '权限决策在 Host · 工具执行在 Server · 传输层只送达消息，不解析工具语义',
      foot2: 'Origin 校验与认证在 HTTP 边界；工具级确认在 Host；日志分发跨层，任何一层缺失都不能由另一层补齐',
    },
    {
      kicker: 'Roles & transport',
      title: 'How Host, Client, Server and the two transports connect',
      label:
        'A Host container holding several Clients: Client A reaches a local subprocess Server A over stdio and Client B reaches a remote Server B over Streamable HTTP, with framing, cancellation, auth and permission boundaries marked',
      caption:
        'The Host holds the user, the model, consent and authorization, and can hold several Clients at once; each Client has a protocol relationship with exactly one Server. The left link is stdio: the Client launches the Server as a child process, messages are newline-delimited, stdout carries MCP only and stderr may log, cancellation uses notifications/cancelled, and the child inherits the launching user\u2019s rights. The right link is Streamable HTTP: each request is its own POST, Accept lists both JSON and SSE, the event stream is scoped to one request, and long-lived change notifications use a separate subscriptions/listen stream. Permissions are decided in the Host, tools execute under access control in the Server, and the transport only delivers messages by its binding rules.',
      hostTitle: 'Host',
      hostSub: 'User · model · consent',
      hostFoot1: 'Permission decisions, consent and context assembly',
      hostFoot2: 'Host may hold several Clients at once',
      serverTitle: 'Server',
      serverSub: 'tools & access control',
      serverFoot1: 'Never picks the model or reads the whole chat',
      serverFoot2: 'Cross-call state travels as explicit handles',
      clientA: 'Client A · one Server only',
      clientB: 'Client B · one Server only',
      clientLine1: 'Attaches protocolVersion + clientCapabilities',
      clientLine2: 'forwards messages · manages subscriptions',
      serverA: 'Server A · local subprocess',
      serverB: 'Server B · remote service',
      serverLine1: 'Tools · Resources · Prompts',
      serverLine2: 'access control · tools run here',
      stdioTitle: 'stdio · child process',
      stdioL1: 'newline-delimited JSON-RPC',
      stdioL2: 'stdout carries MCP only',
      stdioL3: 'stderr logs · inherits user rights',
      httpTitle: 'Streamable HTTP',
      httpL1: 'one POST per request',
      httpL2: 'Accept: json + text/event-stream',
      httpL3: 'request-scoped SSE · Origin check',
      foot1:
        'Host decides permissions · Server executes tools · transport only delivers messages and never parses tool semantics',
      foot2:
        "Origin check and auth at the HTTP boundary · tool consent in Host · log distribution spans layers, and one layer cannot fill another's gap",
    },
  )

  const clients = [
    { y: 86, title: L.clientA },
    { y: 194, title: L.clientB },
  ]
  const servers = [
    { y: 86, title: L.serverA },
    { y: 194, title: L.serverB },
  ]
  const channels = [
    { y: 86, title: L.stdioTitle, l1: L.stdioL1, l2: L.stdioL2, l3: L.stdioL3 },
    { y: 194, title: L.httpTitle, l1: L.httpL1, l2: L.httpL2, l3: L.httpL3 },
  ]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={448}>
      <ArrowDefs id="mcp-topo" />
      <rect x={20} y={36} width={316} height={316} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={60} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
        {L.hostTitle}
      </text>
      <text x={92} y={60} fontSize={9.6} fill="var(--ni-muted)">
        {L.hostSub}
      </text>
      <line x1={32} y1={70} x2={324} y2={70} stroke="var(--ni-line-2)" />

      <rect x={596} y={36} width={284} height={316} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={610} y={60} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
        {L.serverTitle}
      </text>
      <text x={664} y={60} fontSize={9.6} fill="var(--ni-muted)">
        {L.serverSub}
      </text>
      <line x1={610} y1={70} x2={866} y2={70} stroke="var(--ni-line-2)" />

      {clients.map((client) => (
        <g key={client.title}>
          <rect x={32} y={client.y} width={288} height={84} fill="var(--ni-bg)" stroke="var(--ni-mint)" />
          <rect x={32} y={client.y} width={3} height={84} fill="var(--ni-mint)" />
          <text x={46} y={client.y + 24} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
            {client.title}
          </text>
          <text x={46} y={client.y + 44} fontSize={9.5} fill="var(--ni-ink)">
            {L.clientLine1}
          </text>
          <text x={46} y={client.y + 60} fontSize={9.5} fill="var(--ni-muted)">
            {L.clientLine2}
          </text>
        </g>
      ))}

      {servers.map((server) => (
        <g key={server.title}>
          <rect x={608} y={server.y} width={260} height={84} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
          <rect x={608} y={server.y} width={3} height={84} fill="var(--ni-line)" />
          <text x={622} y={server.y + 24} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
            {server.title}
          </text>
          <text x={622} y={server.y + 44} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
            {L.serverLine1}
          </text>
          <text x={622} y={server.y + 60} fontSize={9.5} fill="var(--ni-muted)">
            {L.serverLine2}
          </text>
        </g>
      ))}

      {channels.map((channel) => (
        <g key={channel.title}>
          <rect x={350} y={channel.y} width={232} height={84} fill="var(--ni-bg)" stroke="var(--ni-amber)" />
          <rect x={350} y={channel.y} width={3} height={84} fill="var(--ni-amber)" />
          <text x={362} y={channel.y + 22} fontSize={11.4} fontWeight={500} fill="var(--ni-amber)">
            {channel.title}
          </text>
          <text x={362} y={channel.y + 40} fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
            {channel.l1}
          </text>
          <text x={362} y={channel.y + 56} fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
            {channel.l2}
          </text>
          <text x={362} y={channel.y + 71} fontSize={9.4} fill="var(--ni-muted)">
            {channel.l3}
          </text>
        </g>
      ))}

      <SvgArrow id="mcp-topo" d="M 322 128 L 346 128" tone="mint" />
      <SvgArrow id="mcp-topo" d="M 584 128 L 604 128" tone="mint" />
      <SvgArrow id="mcp-topo" d="M 322 236 L 346 236" tone="amber" />
      <SvgArrow id="mcp-topo" d="M 584 236 L 604 236" tone="amber" />

      <text x={32} y={304} fontSize={9.5} fill="var(--ni-muted)">
        {L.hostFoot1}
      </text>
      <text x={32} y={320} fontSize={9.5} fill="var(--ni-muted)">
        {L.hostFoot2}
      </text>
      <text x={610} y={304} fontSize={9.5} fill="var(--ni-muted)">
        {L.serverFoot1}
      </text>
      <text x={610} y={320} fontSize={9.5} fill="var(--ni-muted)">
        {L.serverFoot2}
      </text>

      <rect x={20} y={368} width={860} height={58} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={368} width={3} height={58} fill="var(--ni-mint)" />
      <text x={34} y={390} fontSize={10} fill="var(--ni-ink)">
        {L.foot1}
      </text>
      <text x={34} y={410} fontSize={9.6} fill="var(--ni-muted)">
        {L.foot2}
      </text>
    </FigureFrame>
  )
}

export function McpProtoErrorChannelsFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '两条错误通道',
      title: '协议 error 与工具结果 isError 分开走，重试之前先分类',
      label:
        '调用失败后按两条通道分流的错误处理图：协议错误走 JSON-RPC error 对象并列出 -32700、-32600、-32601、-32602、-32603、-32020、-32021、-32022 的处理方式；工具执行错误走 result 内的 isError: true；底部列出重试与幂等边界',
      caption:
        '报文或请求本身不合法时走 JSON-RPC 的 error 对象，带整数 code 与可选 data：-32700 检查序列化，-32600、-32601、-32602 修正请求本身，-32603 按退避策略有限重试，-32020 修请求头镜像，-32021 补能力声明，-32022 读取 data.supported 后重试。请求合法但工具执行失败时，错误放进合法响应的 result 并设 isError: true，可读文本交给模型调整参数，是否重试取决于工具语义。重试之前先分类：JSON-RPC id 只做请求关联，不是跨重连的幂等键，写操作需要客户端生成的业务幂等键。',
      entryTitle: '一次调用失败',
      entryLine: '先判断落在哪条通道',
      topIntro: '报文或请求本身不合法：原样重试通常不会改变结果',
      topLabel: '协议错误',
      topMono1: 'JSON-RPC',
      topMono2: 'error 对象',
      topMono3: '带整数 code',
      cards: [
        {
          title: '-32700 解析错误',
          l1: '检查序列化与换行分帧',
          l2: '修正发送端',
          l3: '',
        },
        {
          title: '-32600 / -32601 / -32602',
          l1: '信封字段 / 方法名 / 参数 schema',
          l2: '请求未改变前重试无意义',
          l3: '',
        },
        {
          title: '-32603 内部错误',
          l1: '记录日志，按退避策略有限重试',
          l2: '可能来自瞬时下游故障或代码缺陷',
          l3: '',
        },
        {
          title: '-32020 / -32021 / -32022',
          l1: '-32020 头与体不一致',
          l2: '-32021 缺客户端能力',
          l3: '-32022 读 data.supported 重试',
        },
      ],
      bottomIntro: '请求合法、工具已找到，执行未成功：放进 result 返回给模型',
      bottomLabel: '工具执行错误',
      bottomMono1: 'result',
      bottomMono2: 'isError: true',
      bottomMono3: '合法响应',
      casesTitle: '常见情形',
      casesL1: '下游 API 报错 / 目标不存在',
      casesL2: '输入校验不通过 / 业务规则拒绝',
      actionTitle: '处理方式',
      actionL1: '可读错误交给模型，由模型调整参数',
      actionL2: '是否重试取决于工具的语义',
      retry1: '重试边界：传输中断、-32603 与 input_required 有重试空间；input_required 重试要带 requestState 并换新 id',
      retry2: '-32600、-32601、-32602 在请求未改变前重试没有意义；isError 业务拒绝通常也不能靠原样重试解决',
      retry3: '写操作要带手动幂等键；JSON-RPC id 只做请求关联，不是跨重连的幂等键',
    },
    {
      kicker: 'Two error channels',
      title: 'Protocol error and tool isError stay apart; classify before retrying',
      label:
        'Error routing diagram after a failed call: protocol errors use the JSON-RPC error object with handling for -32700, -32600, -32601, -32602, -32603, -32020, -32021 and -32022; tool execution errors use isError: true inside result; the bottom strip lists retry and idempotency boundaries',
      caption:
        'A malformed message or request takes the JSON-RPC error object with an integer code and optional data: -32700 checks serialization, -32600, -32601 and -32602 fix the request itself, -32603 retries a bounded number of times with backoff, -32020 fixes header mirrors, -32021 declares missing capability, and -32022 retries after reading data.supported. When the request is valid but the tool fails, the error sits inside a valid result with isError: true, its readable text goes to the model to adjust arguments, and whether to retry depends on tool semantics. Classify before retrying: the JSON-RPC id only matches requests and is not an idempotency key across reconnects, so writes need a client-generated business key.',
      entryTitle: 'A call fails',
      entryLine: 'which channel?',
      topIntro: 'Malformed message or request: retrying unchanged rarely helps',
      topLabel: 'Protocol',
      topMono1: 'JSON-RPC',
      topMono2: 'error object',
      topMono3: 'integer code',
      cards: [
        {
          title: '-32700 Parse error',
          l1: 'check serialization and newline framing',
          l2: 'fix the sender',
          l3: '',
        },
        {
          title: '-32600 / -32601 / -32602',
          l1: 'envelope / method / parameter schema',
          l2: 'retrying unchanged is pointless',
          l3: '',
        },
        {
          title: '-32603 Internal error',
          l1: 'log it and retry with backoff, bounded',
          l2: 'transient downstream or a code defect',
          l3: '',
        },
        {
          title: '-32020 / -32021 / -32022',
          l1: '-32020 header and body disagree',
          l2: '-32021 missing capability',
          l3: '-32022 read data.supported',
        },
      ],
      bottomIntro: 'Request is valid and the tool exists, yet execution failed: returned inside result',
      bottomLabel: 'Tool error',
      bottomMono1: 'result',
      bottomMono2: 'isError: true',
      bottomMono3: 'valid result',
      casesTitle: 'Typical cases',
      casesL1: 'downstream API error / missing target',
      casesL2: 'input validation / business rule refusal',
      actionTitle: 'What to do',
      actionL1: 'hand readable errors to the model to adjust',
      actionL2: 'retry depends on tool semantics',
      retry1:
        'Retry room: transport drops, -32603 and input_required; an input_required retry carries requestState and a new id',
      retry2:
        '-32600, -32601 and -32602 do not improve on retry; a business refusal via isError usually will not either',
      retry3: 'Writes need a manual idempotency key; the JSON-RPC id only matches requests, and is not one',
    },
  )

  const cardPos = [
    { x: 336, y: 72 },
    { x: 613, y: 72 },
    { x: 336, y: 158 },
    { x: 613, y: 158 },
  ]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={476}>
      <ArrowDefs id="mcp-err" />
      <text x={212} y={54} fontSize={9.8} fill="var(--ni-muted)">
        {L.topIntro}
      </text>
      <rect x={212} y={72} width={112} height={164} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={226} y={132} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.topLabel}
      </text>
      <text x={226} y={158} fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
        {L.topMono1}
      </text>
      <text x={226} y={174} fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
        {L.topMono2}
      </text>
      <text x={226} y={190} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.topMono3}
      </text>

      {L.cards.map((card, index) => {
        const { x, y } = cardPos[index]
        return (
          <g key={card.title}>
            <rect x={x} y={y} width={267} height={78} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={y + 22} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
              {card.title}
            </text>
            <text x={x + 14} y={y + 41} fontSize={9.6} fill="var(--ni-ink)">
              {card.l1}
            </text>
            <text x={x + 14} y={y + 56} fontSize={9.4} fill="var(--ni-muted)">
              {card.l2}
            </text>
            {card.l3 ? (
              <text x={x + 14} y={y + 70} fontSize={9.4} fill="var(--ni-muted)">
                {card.l3}
              </text>
            ) : null}
          </g>
        )
      })}

      <text x={212} y={288} fontSize={9.8} fill="var(--ni-muted)">
        {L.bottomIntro}
      </text>
      <rect x={212} y={292} width={112} height={86} fill="var(--ni-mint-dim)" stroke="var(--ni-mint)" />
      <text x={226} y={314} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.bottomLabel}
      </text>
      <text x={226} y={336} fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
        {L.bottomMono1}
      </text>
      <text x={226} y={352} fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
        {L.bottomMono2}
      </text>
      <text x={226} y={367} fontSize={9.6} fill="var(--ni-muted)">
        {L.bottomMono3}
      </text>

      <rect x={336} y={292} width={267} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={350} y={314} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.casesTitle}
      </text>
      <text x={350} y={336} fontSize={9.6} fill="var(--ni-ink)">
        {L.casesL1}
      </text>
      <text x={350} y={354} fontSize={9.6} fill="var(--ni-muted)">
        {L.casesL2}
      </text>

      <rect x={613} y={292} width={267} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={627} y={314} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.actionTitle}
      </text>
      <text x={627} y={336} fontSize={9.6} fill="var(--ni-ink)">
        {L.actionL1}
      </text>
      <text x={627} y={354} fontSize={9.6} fill="var(--ni-muted)">
        {L.actionL2}
      </text>

      <rect x={20} y={138} width={140} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={164} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.entryTitle}
      </text>
      <text x={34} y={184} fontSize={9.4} fill="var(--ni-muted)">
        {L.entryLine}
      </text>
      <SvgArrow id="mcp-err" d="M 162 170 L 208 170" tone="amber" />
      <SvgArrow id="mcp-err" d="M 90 204 L 90 320 Q 90 335 105 335 L 208 335" tone="mint" />

      <rect x={20} y={394} width={860} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={394} width={3} height={62} fill="var(--ni-amber)" />
      <text x={34} y={414} fontSize={9.5} fill="var(--ni-ink)">
        {L.retry1}
      </text>
      <text x={34} y={430} fontSize={9.5} fill="var(--ni-ink)">
        {L.retry2}
      </text>
      <text x={34} y={446} fontSize={9.5} fill="var(--ni-muted)">
        {L.retry3}
      </text>
    </FigureFrame>
  )
}
