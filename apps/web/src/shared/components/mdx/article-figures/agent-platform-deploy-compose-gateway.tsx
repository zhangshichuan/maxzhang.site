import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for agent-platform-deploy-compose-gateway.
 *
 * 1. AgentDeployRequestRoutesFigure — six Nginx locations, their upstreams and per-route knobs (FIG. 1.1).
 * 2. AgentDeployNetworkZonesFigure — edge/data/sandbox networks, the API as the only cross-zone container,
 *    plus per-zone reachability, failure scope and shared environment definition (FIG. 1.2).
 */

export function AgentDeployRequestRoutesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '请求路由',
      title: '六个 location 把请求分给三个上游',
      label: '浏览器经网关的六个 location 分流到 Web、API 与网关本地，每条路径标出关键网关配置与失配表现',
      caption:
        '网关按六个 location 分流：页面交给 web:3000；普通接口、上传、事件流与 VNC 都指向 api:8000，却各自采用不同的缓冲、读超时与升级头；/healthz 由网关本地返回。最长前缀匹配让 /api/uploads/ 先于 /api/ 命中，上传请求因此走关闭请求缓冲、读写 300s 的那一行，普通 JSON 仍留在 30s 缓冲的 /api/ 路由上。',
      browser: '浏览器',
      browserNote: 'HTTPS / WSS',
      gateway: '网关',
      gatewayNote: 'nginx · 80 / 443',
      prefix: '最长前缀匹配',
      r1cfg: '静态资源长缓存，入口 HTML 每次回源',
      r1fail: '失配：发布后页面引用旧资源',
      r1up: 'web:3000',
      r2cfg: '读超时 30s，保持请求缓冲',
      r2fail: '失配：504 或超时中断',
      r2up: 'api:8000',
      r3cfg: '关闭请求缓冲，读写超时 300s，体积上限 50m',
      r3fail: '失配：413 或上传中断',
      r3up: 'api:8000',
      r4cfg: '关闭缓冲、缓存与 gzip，读超时 3600s · 心跳 15s',
      r4fail: '失配：事件批量到达或中途断开',
      r4up: 'api:8000',
      r5cfg: '传递 Upgrade 与 Connection，读超时 3600s',
      r5fail: '失配：握手 502 或空闲时画面冻结',
      r5up: 'api:8000',
      r6cfg: '网关本地返回，关闭访问日志',
      r6fail: '失配：探活误判',
      r6up: '网关本地',
      note: '最长前缀匹配：/api/uploads/ 先于 /api/ 命中；普通接口保持缓冲与 30s 读超时，事件流与 VNC 放宽到 3600s。',
    },
    {
      kicker: 'Request routing',
      title: 'Six locations fan requests out to three upstreams',
      label:
        'Six gateway locations routing the browser to Web, API and the gateway itself, with each route’s gateway settings and mismatch symptom',
      caption:
        'The gateway splits traffic across six locations: pages go to web:3000; ordinary APIs, uploads, the event stream and VNC all point at api:8000 with different buffering, read timeouts and upgrade headers; /healthz is answered locally. Longest-prefix matching picks /api/uploads/ before /api/, so uploads take the unbuffered 300s row while ordinary JSON stays on the buffered 30s /api/ route.',
      browser: 'Browser',
      browserNote: 'HTTPS / WSS',
      gateway: 'Gateway',
      gatewayNote: 'nginx · 80 / 443',
      prefix: 'longest prefix wins',
      r1cfg: 'Long cache for hashed assets, HTML revalidated',
      r1fail: 'Risk: stale asset refs after deploy',
      r1up: 'web:3000',
      r2cfg: '30s read timeout, request buffering kept',
      r2fail: 'Risk: 504 or timeout mid-request',
      r2up: 'api:8000',
      r3cfg: 'Request buffering off, 300s I/O timeout, 50m body cap',
      r3fail: 'Risk: 413 or upload cut off',
      r3up: 'api:8000',
      r4cfg: 'Buffering, cache and gzip off; 3600s read timeout; 15s heartbeat',
      r4fail: 'Risk: batched events or mid-stream drops',
      r4up: 'api:8000',
      r5cfg: 'Forward Upgrade + Connection; 3600s read timeout',
      r5fail: 'Risk: 502 handshake or frozen idle view',
      r5up: 'api:8000',
      r6cfg: 'Answered by the gateway, access log off',
      r6fail: 'Risk: false health-check alarms',
      r6up: 'gateway local',
      note: 'Longest-prefix match puts /api/uploads/ before /api/; JSON keeps buffering and a 30s read timeout, while SSE and VNC extend to 3600s.',
    },
  )

  const routes = [
    { path: '/', cfg: L.r1cfg, fail: L.r1fail, up: L.r1up, tone: 'muted' as FigureTone },
    { path: '/api/', cfg: L.r2cfg, fail: L.r2fail, up: L.r2up, tone: 'mint' as FigureTone },
    { path: '/api/uploads/', cfg: L.r3cfg, fail: L.r3fail, up: L.r3up, tone: 'amber' as FigureTone },
    { path: '/events', cfg: L.r4cfg, fail: L.r4fail, up: L.r4up, tone: 'amber' as FigureTone },
    { path: '/vnc/', cfg: L.r5cfg, fail: L.r5fail, up: L.r5up, tone: 'amber' as FigureTone },
    { path: '/healthz', cfg: L.r6cfg, fail: L.r6fail, up: L.r6up, tone: 'muted' as FigureTone },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={452}>
      <ArrowDefs id="agent-deploy-routes" />

      <SvgBox
        x={20}
        y={18}
        w={156}
        h={46}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.browser, size: 11.5 },
          { text: L.browserNote, size: 9.5, mono: true, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-deploy-routes" d="M 98 64 L 98 78" tone="muted" />

      <rect x={20} y={80} width={156} height={326} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={98} y={102} textAnchor="middle" fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
        {L.gateway}
      </text>
      <text x={98} y={116} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.gatewayNote}
      </text>

      {routes.map((route, index) => {
        const chipY = 132 + index * 42
        const cy = chipY + 15
        const color = FIGURE_COLOR[route.tone]
        return (
          <g key={route.path}>
            <rect x={32} y={chipY} width={132} height={30} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={98} y={cy + 3.6} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
              {route.path}
            </text>
            <SvgArrow id="agent-deploy-routes" d={`M 180 ${cy} L 738 ${cy}`} tone={route.tone} />
            <text x={198} y={cy - 9} fontSize={10} fill="var(--ni-ink)">
              {route.cfg}
            </text>
            <text
              x={198}
              y={cy + 17}
              fontSize={9.5}
              fill={route.tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-muted)'}
            >
              {route.fail}
            </text>
            <rect x={744} y={cy - 16} width={138} height={32} fill="var(--ni-panel-2)" stroke={color} strokeWidth={1} />
            <text x={813} y={cy + 3.4} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)" className="art-fig-mono">
              {route.up}
            </text>
          </g>
        )
      })}

      <text x={98} y={392} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
        {L.prefix}
      </text>
      <text x={20} y={430} fontSize={9.7} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}

export function AgentDeployNetworkZonesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '部署边界',
      title: '三张网络隔开服务，故障与清理按边界核对',
      label:
        '三张网络与网关、Web、API、Postgres、Redis、沙箱的连接关系：API 唯一跨越 edge、data 与 sandbox；右侧标注每层的可达范围与失效表现，底部说明共享 compose 与只给 API 的敏感变量',
      caption:
        '三张网络分开可达范围：网关与 Web 只接入 edge，Postgres 与 Redis 留在 internal 的 data 网络，沙箱按任务接入 sandbox，API 是唯一跨越三张网络的容器。右侧列出每一层的可达与失效范围；底部是开发与生产共享的 compose 基础文件、覆盖文件改动的项，以及只注入 API 的敏感变量。',
      zoneEdge: '外部请求进入 · 仅网关映射公网端口',
      zoneData: '无外网出口 · 仅 API 可达',
      zoneSandbox: '按任务创建与销毁 · 不进入备份',
      gateway: '网关',
      gatewayPorts: '80 · 443 公网',
      gatewayNote: 'TLS · 路由 · 限流',
      web: 'Web',
      webNote: '页面 · SSR',
      apiSpan: '唯一跨三张网络',
      apiEdge: 'edge 监听 :8000',
      apiPg: '→ postgres:5432',
      apiRedis: '→ redis:6379',
      apiSandbox: '→ sandbox',
      apiPorts: '8080 · 9222 · 5901',
      apiPort: 'api:8000',
      gatewayToApi: 'gateway → api:8000',
      postgres: 'Postgres',
      postgresNote: '任务 · 会话 · 审计',
      redis: 'Redis',
      redisNote: '事件流 · 锁 · 缓存',
      sandbox: '沙箱 · 按任务',
      sandboxNote: '临时容器 · 独立网络',
      sandboxPorts: '调试端口仅绑回环',
      edgeTitle: '可达与失效',
      edge1: '仅网关发布 80 / 443',
      edge2: 'Web 只调 API，不直连数据库',
      edge3: 'Web 重建不打断正在执行的任务',
      edge4: '网关只接入 edge，不创建沙箱',
      dataTitle: '数据只留 data 网络',
      data1: 'internal: true，无外网出口',
      data2: '持久化放命名卷，独立备份与恢复',
      data3: 'Postgres 不可用：API 不就绪，页面照常',
      data4: 'API 是唯一跨越三张网络的容器',
      sandboxTitle: '按任务创建，随任务回收',
      sandbox1: '临时容器，任务结束即销毁，不进入备份',
      sandbox2: '启动失败只影响执行类工具',
      sandbox3: '调试端口记录随容器元数据清理',
      sandbox4: '跨层访问依赖明确端口与凭据',
      note: '开发与生产共用基础 compose，只有覆盖文件改端口、副本、资源与密钥；DATABASE_URL、REDIS_URL、MODEL_API_KEY 只给 API。',
    },
    {
      kicker: 'Deployment boundaries',
      title: 'Three networks separate services; failures and cleanup follow the edges',
      label:
        'Three networks and how gateway, Web, API, Postgres, Redis and sandbox connect: the API alone spans edge, data and sandbox; the right column gives reachability and failure scope per zone, the bottom note covers the shared compose file and API-only secrets',
      caption:
        'Three networks split reachability: the gateway and Web join only edge, Postgres and Redis stay on the internal data network, sandboxes join sandbox per task, and the API is the only container spanning all three. The right column lists reachability and failure scope per zone; the note at the bottom covers the base compose file shared by development and production, what the override changes, and the secrets injected only into the API.',
      zoneEdge: 'public entry · only the gateway publishes ports',
      zoneData: 'no outbound exit · API only',
      zoneSandbox: 'created and destroyed per task · no backups',
      gateway: 'Gateway',
      gatewayPorts: '80 / 443 public',
      gatewayNote: 'TLS · routing · limits',
      web: 'Web',
      webNote: 'pages · SSR',
      apiSpan: 'spans all 3 networks',
      apiEdge: 'edge listener :8000',
      apiPg: '→ postgres:5432',
      apiRedis: '→ redis:6379',
      apiSandbox: '→ sandbox',
      apiPorts: '8080 · 9222 · 5901',
      apiPort: 'api:8000',
      gatewayToApi: 'gateway → api:8000',
      postgres: 'Postgres',
      postgresNote: 'tasks · sessions · audit',
      redis: 'Redis',
      redisNote: 'events · locks · cache',
      sandbox: 'Sandbox',
      sandboxNote: 'ephemeral · own network',
      sandboxPorts: 'debug ports: loopback only',
      edgeTitle: 'Reachability & failure',
      edge1: 'Only the gateway publishes 80/443',
      edge2: 'Web calls API, never the database',
      edge3: 'A Web rebuild leaves running tasks alone',
      edge4: 'Gateway is edge-only; no sandbox creation',
      dataTitle: 'Data stays on the data network',
      data1: 'internal: true, no outbound internet',
      data2: 'Named volumes with their own backups',
      data3: 'Postgres down: API unready, Web still serves',
      data4: 'API is the only service crossing all three',
      sandboxTitle: 'Created per task, reclaimed per task',
      sandbox1: 'ephemeral; never enters backups',
      sandbox2: 'a failed start affects execution tools only',
      sandbox3: 'debug-port records go with container metadata',
      sandbox4: 'cross-zone calls use declared ports and creds',
      note: 'Dev and prod share the base compose file; only the override changes ports, replicas, limits and secrets. API-only vars: DATABASE_URL, REDIS_URL, MODEL_API_KEY.',
    },
  )

  const cards = [
    { y: 36, title: L.edgeTitle, lines: [L.edge1, L.edge2, L.edge3, L.edge4] },
    { y: 208, title: L.dataTitle, lines: [L.data1, L.data2, L.data3, L.data4] },
    { y: 377, title: L.sandboxTitle, lines: [L.sandbox1, L.sandbox2, L.sandbox3, L.sandbox4] },
  ]

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={540}>
      <ArrowDefs id="agent-deploy-zones" />

      {[20, 172, 364].map((y, index) => (
        <rect
          key={y}
          x={20}
          y={y}
          width={588}
          height={[138, 178, 132][index]}
          fill="none"
          stroke="var(--ni-line-2)"
          strokeDasharray="5 5"
        />
      ))}

      <text x={32} y={38} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        edge
      </text>
      <text x={64} y={38} fontSize={9.5} fill="var(--ni-muted)">
        {L.zoneEdge}
      </text>
      <text x={32} y={190} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        data · internal: true
      </text>
      <text x={164} y={190} fontSize={9.5} fill="var(--ni-muted)">
        {L.zoneData}
      </text>
      <text x={32} y={384} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        sandbox
      </text>
      <text x={86} y={384} fontSize={9.5} fill="var(--ni-muted)">
        {L.zoneSandbox}
      </text>

      <SvgBox
        x={32}
        y={52}
        w={156}
        h={72}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.gateway, size: 12 },
          { text: L.gatewayPorts, size: 9.6, mono: true },
          { text: L.gatewayNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={224}
        y={52}
        w={144}
        h={72}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.web, size: 12 },
          { text: 'web:3000', size: 9.6, mono: true },
          { text: L.webNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-deploy-zones" d="M 188 88 L 220 88" tone="muted" />
      <SvgArrow id="agent-deploy-zones" d="M 368 88 L 442 88" tone="mint" />
      <text x={405} y={80} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.apiPort}
      </text>
      <SvgArrow id="agent-deploy-zones" d="M 110 124 L 110 146 L 442 146" tone="mint" />
      <text x={277} y={138} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.gatewayToApi}
      </text>

      <rect
        x={446}
        y={42}
        width={150}
        height={440}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
        strokeWidth={1.1}
      />
      <text x={460} y={64} fontSize={13} fontWeight={600} fill="var(--ni-ink)">
        API
      </text>
      <text x={460} y={80} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.apiPort}
      </text>
      <text x={460} y={97} fontSize={9.5} fill="var(--ni-mint)">
        {L.apiSpan}
      </text>
      <text x={460} y={130} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.apiEdge}
      </text>
      <text x={460} y={236} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.apiPg}
      </text>
      <text x={460} y={308} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.apiRedis}
      </text>
      <text x={460} y={432} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.apiSandbox}
      </text>
      <text x={460} y={448} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.apiPorts}
      </text>

      <SvgBox
        x={190}
        y={200}
        w={204}
        h={62}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.postgres, size: 11.8 },
          { text: 'postgres:5432', size: 9.6, mono: true, fill: 'var(--ni-muted)' },
          { text: L.postgresNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={190}
        y={274}
        w={204}
        h={62}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.redis, size: 11.8 },
          { text: 'redis:6379', size: 9.6, mono: true, fill: 'var(--ni-muted)' },
          { text: L.redisNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-deploy-zones" d="M 446 231 L 398 231" tone="mint" />
      <SvgArrow id="agent-deploy-zones" d="M 446 305 L 398 305" tone="mint" />

      <SvgBox
        x={190}
        y={406}
        w={204}
        h={62}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.sandbox, size: 11.8 },
          { text: L.sandboxNote, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.sandboxPorts, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-deploy-zones" d="M 446 437 L 398 437" tone="mint" />

      {cards.map((card) => (
        <g key={card.title}>
          <rect x={622} y={card.y} width={260} height={106} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={636} y={card.y + 22} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
            {card.title}
          </text>
          {card.lines.map((line, index) => (
            <text key={line} x={636} y={card.y + 42 + index * 15} fontSize={9.5} fill="var(--ni-muted)">
              {line}
            </text>
          ))}
        </g>
      ))}

      <text x={20} y={518} fontSize={9.7} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
