import { ArrowDefs, FIGURE_COLOR, FigureFrame, arrowUrl, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for nextjs-jwt-auth-guide.
 *
 * 1. JwtSessionSequenceFigure — login, access, refresh and revoke across four lifelines.
 * 2. JwtRotationReuseFigure — refresh rotation, the grace window, and reuse revocation.
 * 3. JwtCookieStorageFigure — mutually exclusive cookie options and per-client storage.
 */

export function JwtSessionSequenceFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '会话链路',
      title: '登录、访问、刷新与撤销分别经过谁',
      label:
        '浏览器、认证服务、会话库与资源接口四条生命线上的登录、访问、刷新和撤销消息，标出访问令牌 15 分钟、刷新令牌空闲 7 天与家族上限 30 天、宽限窗口 30 秒',
      caption:
        '四条生命线把一次会话拆成四段：登录时认证服务校验慢哈希并把会话家族写进会话库；访问时资源接口只做本地验签与声明校验；访问令牌过期后用刷新令牌轮换出新的一对令牌，30 秒宽限窗口从旧令牌的 used_at 起算；登出、改密或封禁时撤销家族或递增版本号，并清除两枚 Cookie。',
      lanes: ['浏览器', '认证服务', '会话库', '资源接口'],
      phases: ['01 登录与签发', '02 访问资源', '03 刷新与轮换', '04 撤销与登出'],
      login: 'POST /login：邮箱 + 密码',
      lookup: '按邮箱取哈希、版本号与会话家族',
      userBack: '返回用户记录',
      writeFamily: '写会话家族 + 刷新令牌哈希',
      setCookie: 'Set-Cookie：at 15m · rt 7d / 30d',
      access: '请求携带 at Cookie',
      verifyTitle: '本地校验',
      verifyLines: ['签名 · kid · aud/iss', 'exp · ver'],
      accessBack: '200 或 401',
      refresh: '401 → POST /refresh：携带 rt',
      rotate: ['行锁查哈希，标记 used_at', '写入子令牌（轮换后的新 rt）'],
      refreshBack: ['新 at + 新 rt', '30s 宽限内重放返回同一枚'],
      revoke: '登出 / 改密 / 封禁',
      revokeFamily: '撤销会话家族，或 ver + 1',
      clearCookie: '清除两枚 Cookie',
    },
    {
      kicker: 'Session chain',
      title: 'Who handles login, access, refresh and revoke',
      label:
        'Login, access, refresh and revoke messages across browser, auth API, session database and resource API lifelines, marking access token 15 minutes, refresh idle 7 days and family cap 30 days, and the 30-second grace window',
      caption:
        'Four lifelines split a session into four exchanges: login verifies the slow hash and stores the session family; resource access verifies the signature and claims locally; when the access token expires, the refresh token rotates a new pair and the 30-second grace window counts from the old token’s used_at; logout, password change or a ban revokes the family or bumps the version and clears both Cookies.',
      lanes: ['Browser', 'Auth API', 'Session DB', 'Resource API'],
      phases: ['01 LOGIN & ISSUE', '02 ACCESS', '03 REFRESH & ROTATE', '04 REVOKE & LOGOUT'],
      login: 'POST /login: email + password',
      lookup: 'Load hash, token version and session family',
      userBack: 'Return user record',
      writeFamily: 'Insert session family + refresh token hash',
      setCookie: 'Set-Cookie: at 15m · rt 7d / 30d',
      access: 'Request carries the at Cookie',
      verifyTitle: 'Local verification',
      verifyLines: ['signature · kid · aud/iss', 'exp · ver'],
      accessBack: '200 or 401',
      refresh: '401 → POST /refresh: send rt',
      rotate: ['Row lock: read hash, set used_at', 'Insert child token (the rotated new rt)'],
      refreshBack: ['New at + new rt', 'Replay within 30s returns the same pair'],
      revoke: 'Logout / password change / ban',
      revokeFamily: 'Revoke session family, or ver + 1',
      clearCookie: 'Clear both Cookies',
    },
  )

  const lanes = [
    { x: 84, w: 132 },
    { x: 316, w: 142 },
    { x: 566, w: 132 },
    { x: 806, w: 148 },
  ]

  const phase = (index: number, y: number) => (
    <g key={`phase-${index}`}>
      <text x={16} y={y} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.phases[index]}
      </text>
      <line x1={96} y1={y - 3} x2={884} y2={y - 3} stroke="var(--ni-line-2)" />
    </g>
  )

  const msg = (
    from: number,
    to: number,
    y: number,
    text: string | string[],
    tone: FigureTone = 'muted',
    dashed = false,
  ) => {
    const x1 = lanes[from].x
    const x2 = lanes[to].x
    const lines = Array.isArray(text) ? text : [text]
    const mid = (x1 + x2) / 2
    return (
      <g key={`${from}-${to}-${y}`}>
        <line
          x1={x1 + (to > from ? 2 : -2)}
          y1={y}
          x2={x2 - (to > from ? 4 : -4)}
          y2={y}
          stroke={FIGURE_COLOR[tone]}
          strokeWidth={1.15}
          strokeDasharray={dashed ? '4 4' : undefined}
          markerEnd={arrowUrl('jwt-seq', tone)}
        />
        {lines.map((line, lineIndex) => (
          <text
            key={line}
            x={mid}
            y={y - 8 - (lines.length - 1 - lineIndex) * 11}
            textAnchor="middle"
            fontSize={10}
            fill={tone === 'mint' ? 'var(--ni-mint)' : tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-ink)'}
          >
            {line}
          </text>
        ))}
      </g>
    )
  }

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={578}>
      <ArrowDefs id="jwt-seq" />
      {lanes.map((lane, index) => (
        <g key={L.lanes[index]}>
          <rect
            x={lane.x - lane.w / 2}
            y={22}
            width={lane.w}
            height={36}
            fill="var(--ni-panel-2)"
            stroke="var(--ni-line)"
          />
          <text x={lane.x} y={44} textAnchor="middle" fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
            {L.lanes[index]}
          </text>
          <line x1={lane.x} y1={58} x2={lane.x} y2={562} stroke="var(--ni-line-2)" strokeDasharray="3 5" />
        </g>
      ))}

      {phase(0, 86)}
      {msg(0, 1, 110, L.login, 'mint')}
      {msg(1, 2, 134, L.lookup)}
      {msg(2, 1, 158, L.userBack, 'muted', true)}
      {msg(1, 2, 182, L.writeFamily)}
      {msg(1, 0, 208, L.setCookie, 'mint', true)}

      {phase(1, 236)}
      {msg(0, 3, 262, L.access, 'mint')}
      <g>
        <rect x={594} y={270} width={204} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
        <line x1={806} y1={296} x2={798} y2={296} stroke="var(--ni-line)" strokeWidth={1} />
        <text x={696} y={289} textAnchor="middle" fontSize={10} fontWeight={500} fill="var(--ni-ink)">
          {L.verifyTitle}
        </text>
        {L.verifyLines.map((line, index) => (
          <text
            key={line}
            x={696}
            y={304 + index * 12}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {line}
          </text>
        ))}
      </g>
      {msg(3, 0, 342, L.accessBack, 'muted', true)}

      {phase(2, 368)}
      {msg(0, 1, 392, L.refresh, 'mint')}
      {msg(1, 2, 422, L.rotate, 'mint')}
      {msg(1, 0, 460, L.refreshBack, 'mint', true)}

      {phase(3, 486)}
      {msg(0, 1, 510, L.revoke, 'amber')}
      {msg(1, 2, 534, L.revokeFamily, 'amber')}
      {msg(1, 0, 558, L.clearCookie, 'amber', true)}
    </FigureFrame>
  )
}

export function JwtRotationReuseFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '刷新轮换',
      title: '一枚旧刷新令牌的三种下场',
      label: '刷新令牌家族的轮换链、30 秒宽限窗口内重放返回缓存新令牌、超过窗口后重放撤销整个会话家族的对比图',
      caption:
        '正常轮换每次作废旧令牌并签发新令牌，旧令牌记下 used_at；30 秒宽限窗口内旧令牌再次出现，服务端从短 TTL 缓存返回同一枚新令牌，不触发撤销；超过窗口即判定为重用，整个会话家族作废并清除 Cookie。每次刷新都会重置 7 天空闲期，但不能越过 30 天的家族绝对上限。',
      row1: '01 正常轮换',
      row2: '02 宽限窗口内重放（≤ 30 秒）',
      row3: '03 超过宽限窗口的重用（> 30 秒）',
      loginIssue: '登录签发',
      refreshAt15: 't = 15m 刷新',
      refreshAt30: 't = 30m 刷新',
      refreshAt45: 't = 45m 刷新',
      more: '…',
      refresh: '刷新',
      usedAt: 'used_at',
      idle: '空闲 7 天',
      cap: '家族绝对上限 30 天（每次刷新重置空闲期，但不能越过上限）',
      replayA: 'RT1 再次提交',
      within: '距 used_at ≤ 30 秒',
      cacheHit: '命中短 TTL 缓存',
      cacheNote: '取回轮换时的同一枚 RT2',
      sameBack: '返回 RT2，不写新记录',
      familyAlive: '会话家族保持有效',
      graceNote: '并发标签页、响应丢失后的重试走这条路径，不触发重用撤销。',
      replayB: 'RT1 再次提交',
      beyond: '距 used_at > 30 秒',
      reuse: '判定为重用',
      revokeFamily: '撤销整个会话家族',
      dead: 'RT2 … RTn 全部作废',
      relogin: '清除 Cookie，要求重新登录',
      whoFirst: '谁先使用旧令牌无法区分：先拿到的 RT2 也会作废，撤销同时影响双方。',
      tradeoff: '窗口越长，并发容错越高，可被重放的时间也越长；30 秒是起点，需要写入威胁模型。',
    },
    {
      kicker: 'Refresh rotation',
      title: 'Three fates of one old refresh token',
      label:
        'Comparison of a refresh token family rotation chain, replay within the 30-second grace window returning the cached new token, and replay beyond the window revoking the whole session family',
      caption:
        'Normal rotation voids the old token and issues a new one, stamping the old token with used_at. If the old token reappears within the 30-second grace window, the server returns the same new token from a short-TTL cache without revoking; beyond the window it is treated as reuse, the whole session family is revoked and Cookies are cleared. Each refresh resets the 7-day idle limit but cannot pass the 30-day absolute family cap.',
      row1: '01 NORMAL ROTATION',
      row2: '02 REPLAY WITHIN GRACE (≤ 30 s)',
      row3: '03 REUSE BEYOND GRACE (> 30 s)',
      loginIssue: 'Issued at login',
      refreshAt15: 'refreshed at t = 15m',
      refreshAt30: 'refreshed at t = 30m',
      refreshAt45: 'refreshed at t = 45m',
      more: '…',
      refresh: 'refresh',
      usedAt: 'used_at',
      idle: 'idle 7 days',
      cap: 'absolute family cap 30 days (refresh resets idle, never the cap)',
      replayA: 'RT1 submitted again',
      within: '≤ 30 s after used_at',
      cacheHit: 'Hits the short-TTL cache',
      cacheNote: 'returns the same RT2 from rotation',
      sameBack: 'Returns RT2, writes no record',
      familyAlive: 'session family stays valid',
      graceNote: 'Concurrent tabs and retries after a lost response take this path; no reuse revocation.',
      replayB: 'RT1 submitted again',
      beyond: '> 30 s after used_at',
      reuse: 'Treated as reuse',
      revokeFamily: 'Revoke the whole session family',
      dead: 'RT2 … RTn all invalid',
      relogin: 'Clear Cookies, require a new login',
      whoFirst: 'The server cannot tell who used the old token first: a token already issued to someone else dies too.',
      tradeoff:
        'A wider window tolerates more concurrency and also gives attackers longer to replay; 30 s is a starting point for the threat model.',
    },
  )

  const color = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    muted: 'var(--ni-muted)',
    red: 'var(--ni-red)',
  } as const
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    note: string,
    tone: 'mint' | 'amber' | 'muted' | 'red',
  ) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="var(--ni-panel-2)" stroke={color[tone]} strokeWidth={1} />
      <text x={x + 12} y={y + 21} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {title}
      </text>
      <text x={x + 12} y={y + 38} fontSize={9.7} fill={tone === 'red' ? 'var(--ni-red)' : 'var(--ni-muted)'}>
        {note}
      </text>
    </g>
  )

  const link = (x1: number, x2: number, y: number, tone: 'mint' | 'amber' | 'muted' | 'red' = 'muted') => (
    <line
      x1={x1 + 3}
      y1={y}
      x2={x2 - 5}
      y2={y}
      stroke={color[tone]}
      strokeWidth={1.15}
      markerEnd={arrowUrl('jwt-rotate', tone)}
    />
  )

  const tokens = [
    { x: 20, title: 'RT1', note: L.loginIssue },
    { x: 250, title: 'RT2', note: L.refreshAt15 },
    { x: 480, title: 'RT3', note: L.refreshAt30 },
    { x: 710, title: 'RT4', note: L.refreshAt45 },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={444}>
      <ArrowDefs id="jwt-rotate" />

      <text x={20} y={26} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.row1}
      </text>
      {tokens.map((token, index) => (
        <g key={token.title}>
          {box(token.x, 42, 150, 48, token.title, token.note, index === 0 ? 'muted' : 'mint')}
          {index < tokens.length - 1 ? (
            <>
              {link(token.x + 150, token.x + 250, 66, 'mint')}
              <text x={token.x + 200} y={58} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
                {L.refresh}
              </text>
            </>
          ) : null}
        </g>
      ))}
      <line x1={862} y1={66} x2={884} y2={66} stroke="var(--ni-line)" strokeWidth={1.1} strokeDasharray="3 3" />
      <text x={874} y={56} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
        {L.more}
      </text>

      {tokens.slice(0, 3).map((token) => (
        <g key={`used-${token.title}`}>
          <line x1={token.x + 75} y1={90} x2={token.x + 75} y2={98} stroke="var(--ni-line)" strokeWidth={1} />
          <text
            x={token.x + 75}
            y={110}
            textAnchor="middle"
            fontSize={9.4}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {L.usedAt}
          </text>
        </g>
      ))}

      <rect x={20} y={124} width={190} height={14} fill="var(--ni-mint-dim)" stroke="var(--ni-mint)" strokeWidth={1} />
      <rect
        x={210}
        y={124}
        width={650}
        height={14}
        fill="var(--ni-amber-dim)"
        stroke="var(--ni-amber)"
        strokeWidth={1}
      />
      <text x={28} y={134.5} fontSize={9.5} fill="var(--ni-ink)">
        {L.idle}
      </text>
      <text x={220} y={134.5} fontSize={9.5} fill="var(--ni-ink)">
        {L.cap}
      </text>

      <text x={20} y={172} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.row2}
      </text>
      {box(20, 188, 200, 50, L.replayA, L.within, 'mint')}
      {link(220, 300, 213, 'mint')}
      {box(300, 188, 220, 50, L.cacheHit, L.cacheNote, 'mint')}
      {link(520, 600, 213, 'mint')}
      {box(600, 188, 260, 50, L.sameBack, L.familyAlive, 'mint')}
      <text x={20} y={258} fontSize={9.8} fill="var(--ni-muted)">
        {L.graceNote}
      </text>

      <text x={20} y={288} fontSize={9.4} fill="var(--ni-red)" className="art-fig-mono">
        {L.row3}
      </text>
      {box(20, 304, 200, 50, L.replayB, L.beyond, 'amber')}
      {link(220, 280, 329, 'red')}
      {box(280, 304, 210, 50, L.reuse, L.revokeFamily, 'red')}
      {link(490, 550, 329, 'red')}
      {box(550, 304, 310, 50, L.dead, L.relogin, 'red')}
      <text x={20} y={378} fontSize={9.8} fill="var(--ni-muted)">
        {L.whoFirst}
      </text>
      <text x={20} y={404} fontSize={9.8} fill="var(--ni-muted)">
        {L.tradeoff}
      </text>
    </FigureFrame>
  )
}

export function JwtCookieStorageFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '存储位置',
      title: '两种互斥的浏览器方案，四类客户端的选择',
      label:
        '窄 Path 与 __Host- 前缀两种互斥 Cookie 方案对比，以及同站、跨站、移动端原生应用与 WebView 四类客户端的存储选择',
      caption:
        '浏览器里的刷新令牌有两种不能同时满足的方案：窄 Path 让令牌只在认证端点出现，代价是放弃 __Host- 前缀；__Host- 用 Path=/ 换取浏览器强制的子域隔离，代价是每个请求都携带令牌并需要日志脱敏。跨站部署另需 SameSite=None、Secure、CSRF token 与 Origin 校验；移动端使用 Keychain 或 Keystore，WebView 沿用宿主策略并实测回传。',
      leftTitle: '01 浏览器：两种互斥的 Cookie 方案',
      rightTitle: '02 按客户端与部署选择',
      cardA: '窄 Path：只在认证端点发送',
      cardAAttr: 'Path=/api/auth · httpOnly · Secure · SameSite=Lax',
      cardAPlus: '+ 刷新令牌不随其他接口、日志与代理出现',
      cardAMinus: '− 不能使用 __Host- 前缀（它要求 Path=/）',
      cardAUse: '适用：更在意令牌暴露面，且子域可控',
      cardB: '__Host- 前缀：换取浏览器强制的子域隔离',
      cardBAttr: '__Host-rt · Path=/ · httpOnly · Secure · SameSite=Lax',
      cardBPlus: '+ 浏览器强制不带 Domain，子域无法覆盖同名 Cookie',
      cardBMinus: '− 每个请求都携带，服务端与网关需对 Cookie 脱敏',
      cardBUse: '适用：更担心子域被攻陷后覆盖会话凭证',
      conflict: ['两者不能同时满足：__Host- 要求 Path=/，', '窄路径则以放弃前缀为代价。'],
      rows: [
        {
          title: '浏览器 · 同站前后端',
          line1: 'httpOnly Cookie + Secure + SameSite=Lax',
          line2: '窄 Path 或 __Host- 二选一',
          tone: 'mint',
        },
        {
          title: '浏览器 · 跨站前后端',
          line1: 'SameSite=None + Secure + CSRF token + Origin 校验',
          line2: 'Cookie 仍需 httpOnly；SameSite 只是纵深防御',
          tone: 'mint',
        },
        {
          title: '移动端 · 原生应用',
          line1: 'iOS Keychain / Android Keystore',
          line2: '普通偏好存储不放长期凭证',
          tone: 'amber',
        },
        {
          title: '移动端 · WebView',
          line1: '沿用宿主应用的 Cookie 策略',
          line2: '第三方限制与 SameSite=None 需在目标版本实测',
          tone: 'amber',
        },
      ],
      note1: 'Domain 不应设为父域，否则所有子域都会收到这枚 Cookie。',
      note2: 'localStorage / sessionStorage 会被任意 XSS 读取，刷新令牌不应放进去。',
    },
    {
      kicker: 'Storage',
      title: 'Two exclusive browser options, four client choices',
      label:
        'Two mutually exclusive Cookie options, narrow Path versus __Host- prefix, and storage choices for same-site, cross-site, native mobile, and WebView clients',
      caption:
        'A browser refresh token has two options that cannot both hold: a narrow Path restricts the token to auth endpoints but gives up the __Host- prefix; __Host- trades Path=/ for browser-enforced subdomain isolation, at the cost of sending the token on every request and redacting it from logs. Cross-site deployment also needs SameSite=None, Secure, a CSRF token and Origin validation; mobile uses Keychain or Keystore, and WebView follows the host policy and must test round-trip delivery.',
      leftTitle: '01 BROWSER: TWO EXCLUSIVE COOKIE OPTIONS',
      rightTitle: '02 CHOOSE BY CLIENT AND DEPLOYMENT',
      cardA: 'Narrow Path: sent only to auth endpoints',
      cardAAttr: 'Path=/api/auth · httpOnly · Secure · SameSite=Lax',
      cardAPlus: '+ refresh token stays out of other APIs, logs and proxies',
      cardAMinus: '− cannot use the __Host- prefix (it requires Path=/)',
      cardAUse: 'Use when exposure surface matters and subdomains are controlled',
      cardB: '__Host- prefix: browser-enforced subdomain isolation',
      cardBAttr: '__Host-rt · Path=/ · httpOnly · Secure · SameSite=Lax',
      cardBPlus: '+ no Domain attribute, so subdomains cannot override the Cookie',
      cardBMinus: '− sent on every request; redact Cookie in servers and gateways',
      cardBUse: 'Use when a compromised subdomain overriding the session is the bigger risk',
      conflict: ['They cannot both hold: __Host- requires Path=/,', 'while a narrow Path gives up the prefix.'],
      rows: [
        {
          title: 'Browser · same-site',
          line1: 'httpOnly Cookie + Secure + SameSite=Lax',
          line2: 'choose either narrow Path or __Host-',
          tone: 'mint',
        },
        {
          title: 'Browser · cross-site',
          line1: 'SameSite=None + Secure + CSRF token + Origin check',
          line2: 'keep httpOnly; SameSite is only defense in depth',
          tone: 'mint',
        },
        {
          title: 'Mobile · native app',
          line1: 'iOS Keychain / Android Keystore',
          line2: 'no long-lived credential in plain preferences',
          tone: 'amber',
        },
        {
          title: 'Mobile · WebView',
          line1: 'Follow the host app Cookie policy',
          line2: 'test third-party limits and SameSite=None on target versions',
          tone: 'amber',
        },
      ],
      note1: 'Never set Domain to a parent domain; every subdomain would receive this Cookie.',
      note2: 'localStorage and sessionStorage are readable by any XSS; never store the refresh token there.',
    },
  )

  const color = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)', muted: 'var(--ni-muted)' } as const

  const card = (
    y: number,
    tone: 'mint' | 'amber',
    title: string,
    attr: string,
    plus: string,
    minus: string,
    use: string,
  ) => (
    <g>
      <rect x={20} y={y} width={404} height={116} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={y} width={3} height={116} fill={color[tone]} />
      <text x={36} y={y + 22} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {title}
      </text>
      <text x={36} y={y + 40} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {attr}
      </text>
      <text x={36} y={y + 60} fontSize={9.7} fill="var(--ni-mint)">
        {plus}
      </text>
      <text x={36} y={y + 76} fontSize={9.7} fill="var(--ni-amber)">
        {minus}
      </text>
      <text x={36} y={y + 96} fontSize={9.6} fill="var(--ni-muted)">
        {use}
      </text>
    </g>
  )

  return (
    <FigureFrame fig="FIG. 4.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <text x={20} y={28} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftTitle}
      </text>
      <text x={456} y={28} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightTitle}
      </text>

      {card(42, 'mint', L.cardA, L.cardAAttr, L.cardAPlus, L.cardAMinus, L.cardAUse)}
      {card(172, 'amber', L.cardB, L.cardBAttr, L.cardBPlus, L.cardBMinus, L.cardBUse)}

      <rect
        x={20}
        y={300}
        width={404}
        height={44}
        fill="var(--ni-amber-dim)"
        stroke="var(--ni-amber)"
        strokeWidth={1}
      />
      {L.conflict.map((line, index) => (
        <text key={line} x={30} y={318 + index * 15} fontSize={9.6} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      {L.rows.map((row, index) => {
        const y = 42 + index * 68
        const tone = row.tone as 'mint' | 'amber'
        return (
          <g key={row.title}>
            <rect x={456} y={y} width={424} height={62} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={456} y={y} width={3} height={62} fill={color[tone]} />
            <text x={472} y={y + 20} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={472} y={y + 36} fontSize={9.5} fill="var(--ni-ink)">
              {row.line1}
            </text>
            <text x={472} y={y + 51} fontSize={9.4} fill="var(--ni-muted)">
              {row.line2}
            </text>
          </g>
        )
      })}

      <rect x={20} y={356} width={860} height={44} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={356} width={3} height={44} fill="var(--ni-amber)" />
      <text x={34} y={374} fontSize={9.7} fill="var(--ni-ink)">
        {L.note1}
      </text>
      <text x={34} y={390} fontSize={9.7} fill="var(--ni-ink)">
        {L.note2}
      </text>
    </FigureFrame>
  )
}
