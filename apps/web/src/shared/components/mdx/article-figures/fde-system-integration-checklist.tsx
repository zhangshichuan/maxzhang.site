import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-system-integration-checklist.
 *
 * 1. FdeIntegIntegrationFlowFigure — AI app → integration adapter/gateway → legacy systems across API, read-only DB, SFTP, MQ, webhook and MCP tool modes, with the five per-hop controls and a human-confirmed, dry-run write path (FIG. 1.1).
 * 2. FdeIntegTrustBoundaryFigure — browser → SSO → AI app → service identity → legacy API / read-only DB with token boundaries, PDP, row-level filter, audit sink, secret store, and the boundary where the model never decides authorization (FIG. 3.1).
 */

interface IntegSystemRow {
  name: string
  mode: string
}

interface WriteStep {
  title: string
  lines: [string, string, string]
}

interface HopRow {
  tag: string
  value: string
}

interface TrustStation {
  title: string
  lines: [string, string, string]
}

export function FdeIntegIntegrationFlowFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '集成调用流',
      title: 'AI 应用经适配层访问旧系统：读路径与人工确认的写路径',
      label:
        '集成调用流图：左侧 AI 应用通过 MCP 工具调用中间的集成适配层，适配层在每次调用上执行认证、超时与重试、幂等键、权限过滤与审计事件，再按 API、只读数据库、SFTP、消息队列、Webhook 与 MCP 工具等模式访问右侧的 ERP、CRM、OA、MES、WMS、数据库、文件共享与消息队列。下方琥珀色写路径依次经过写操作草稿、预演 dry-run、人工确认与幂等写回加审计，红色区域列出被阻断的做法。',
      caption:
        '上半部分是读路径：AI 应用经 MCP 工具调用适配层，适配层完成认证、超时与重试、幂等键、权限过滤与审计后再访问旧系统，每个旧系统标注了对接模式。下半部分是写路径：模型只产出写操作草稿，经预演与人工确认后带幂等键写回并留下审计；模型绕过网关直接写旧系统、共享管理员密钥、无人工确认的批量更新与无审计写操作都被阻断。',
      legendRead: '只读路径',
      legendWrite: '写路径（人工确认 + 预演）',
      legendBlocked: '阻断',
      topNote: '示意配置 · 假设示例',
      aiTitle: 'AI 应用 / Agent',
      aiLines: ['模型生成工具参数', '工具层只做转发', '不做授权判断', '不持有数据库凭据'],
      modeMcp: 'MCP 工具',
      writeDraft: '写草稿',
      gwTitle: '集成适配层 / 网关',
      gwSub: '每次调用都经过五道检查',
      hops: [
        { tag: '认证', value: 'OAuth2 客户端凭证 / 服务账号' },
        { tag: '超时 · 重试', value: '3 s 超时 · 最多重试 2 次' },
        { tag: '幂等键', value: 'Idempotency-Key（写操作必填）' },
        { tag: '权限过滤', value: 'RBAC + ABAC · 行级 / 文档级过滤' },
        { tag: '审计事件', value: 'actor · tool · 参数哈希 · 结果' },
      ] as HopRow[],
      readTag: '只读',
      writeTag: '写回',
      systems: [
        { name: 'ERP', mode: 'REST API' },
        { name: 'CRM', mode: 'Webhook + API' },
        { name: 'OA', mode: 'MCP 工具' },
        { name: 'MES', mode: '只读 DB 副本' },
        { name: 'WMS', mode: 'SFTP 文件' },
        { name: '数据库', mode: '只读 SQL 账号' },
        { name: '文件共享', mode: 'SFTP / 文件投递' },
        { name: '消息队列', mode: 'MQ 异步事件' },
      ] as IntegSystemRow[],
      writeLaneTitle: '写路径：预演 → 人工确认 → 幂等写回（与读路径共用鉴权、权限过滤与审计）',
      writeSteps: [
        { title: '① 写操作草稿', lines: ['模型只产出参数与理由', '不直接提交写请求', '草稿不触发下游'] },
        { title: '② 预演 dry-run', lines: ['校验 schema 与权限', '返回影响行数与差异', '差异附在审批单'] },
        { title: '③ 人工确认', lines: ['审批人核对差异', '高风险操作双人复核', '确认结果写入审计'] },
        { title: '④ 幂等写回 + 审计', lines: ['Idempotency-Key 去重', '回执与审计事件落库', '失败进入补偿流程'] },
      ] as WriteStep[],
      confirmBack: '确认后经网关写回',
      blocked: '阻断：模型绕过网关直接写旧系统 · 共享管理员密钥 · 无人工确认的批量更新 · 无审计写操作',
      notes: [
        '读路径：AI 应用经 MCP 工具调用适配层，适配层按 RBAC / ABAC 过滤后访问旧系统，每次调用写一条审计事件。',
        '写路径：草稿 → 预演 → 人工确认 → 带幂等键写回；高风险操作双人复核，失败进入补偿流程。',
        '超时、重试与限流数值为示意（假设示例），按上游 SLA 与压测结果调整。',
      ],
    },
    {
      kicker: 'Integration flow',
      title: 'AI app through the adapter to legacy systems: read path and human-confirmed write path',
      label:
        'Integration flow diagram: the AI app on the left calls the integration adapter in the middle through MCP tools; on every call the adapter applies authentication, timeout and retry, idempotency key, permission filter, and audit event, then reaches ERP, CRM, OA, MES, WMS, database, file share, and message queue on the right through API, read-only database, SFTP, message queue, webhook, and MCP tool modes. The amber write path below runs through a write draft, dry-run, human confirmation, and idempotent write-back with audit; the red box lists blocked practices.',
      caption:
        'The top half is the read path: the AI app calls the adapter through MCP tools; the adapter applies authentication, timeout and retry, idempotency key, permission filter, and audit before reaching legacy systems, and each system is tagged with its integration mode. The bottom half is the write path: the model only drafts a write, which runs through dry-run and human confirmation before an idempotent write-back with audit. A model writing directly to legacy systems, shared admin keys, bulk updates without confirmation, and writes without audit are blocked.',
      legendRead: 'Read path',
      legendWrite: 'Write path (confirm + dry-run)',
      legendBlocked: 'Blocked',
      topNote: 'Illustrative · hypothetical example',
      aiTitle: 'AI app / Agent',
      aiLines: ['Model drafts tool params', 'Tool layer only forwards', 'No access decisions', 'No DB credentials'],
      modeMcp: 'MCP tool',
      writeDraft: 'Write draft',
      gwTitle: 'Integration adapter / gateway',
      gwSub: 'Five checks on every tool call',
      hops: [
        { tag: 'AUTH', value: 'OAuth2 client creds / service account' },
        { tag: 'TIMEOUT · RETRY', value: '3 s timeout · up to 2 retries' },
        { tag: 'IDEMPOTENCY', value: 'Idempotency-Key (required for writes)' },
        { tag: 'PERMISSION FILTER', value: 'RBAC + ABAC · row / doc filter' },
        { tag: 'AUDIT EVENT', value: 'actor · tool · params hash · outcome' },
      ] as HopRow[],
      readTag: 'Read',
      writeTag: 'Write',
      systems: [
        { name: 'ERP', mode: 'REST API' },
        { name: 'CRM', mode: 'Webhook + API' },
        { name: 'OA', mode: 'MCP tool' },
        { name: 'MES', mode: 'read-only DB replica' },
        { name: 'WMS', mode: 'SFTP files' },
        { name: 'Database', mode: 'read-only SQL role' },
        { name: 'File share', mode: 'SFTP / file drop' },
        { name: 'Message queue', mode: 'MQ async events' },
      ] as IntegSystemRow[],
      writeLaneTitle:
        'Write path: dry-run → human confirmation → idempotent write-back (same auth, permission filter, and audit as reads)',
      writeSteps: [
        {
          title: '① Write draft',
          lines: ['Model drafts params and reason', 'Never submits directly', 'Draft touches no downstream'],
        },
        {
          title: '② Dry-run',
          lines: ['Validates schema and permission', 'Returns row count and diff', 'Diff attached to approval'],
        },
        {
          title: '③ Human confirmation',
          lines: ['Approver reviews the diff', 'Dual approval for high risk', 'Decision recorded in audit'],
        },
        {
          title: '④ Idempotent write + audit',
          lines: ['Idempotency-Key dedupe', 'Receipt and audit persisted', 'Failures enter compensation'],
        },
      ] as WriteStep[],
      confirmBack: 'write via gateway after OK',
      blocked:
        'Blocked: model writing directly to legacy systems · shared admin keys · bulk updates without confirmation · writes without audit',
      notes: [
        'Read path: the AI app calls the adapter through MCP tools; the adapter filters by RBAC / ABAC, calls legacy systems, and writes one audit event per call.',
        'Write path: draft → dry-run → human confirmation → idempotent write-back; high-risk actions need two approvers and failures enter compensation.',
        'Timeout, retry, and rate-limit values are illustrative (hypothetical example); tune them to upstream SLAs and load tests.',
      ],
    },
  )

  const stepXs = [24, 238, 452, 666]
  const stepWs = [192, 192, 192, 210]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={628}>
      <ArrowDefs id="fde-integ-flow" />

      <rect
        x={24}
        y={16}
        width={14}
        height={12}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={44} y={26} fontSize={10} fill="var(--ni-mint)">
        {L.legendRead}
      </text>
      <rect
        x={176}
        y={16}
        width={14}
        height={12}
        fill="var(--ni-amber)"
        fillOpacity={0.2}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={196} y={26} fontSize={10} fill="var(--ni-amber)">
        {L.legendWrite}
      </text>
      <rect
        x={392}
        y={16}
        width={14}
        height={12}
        fill="var(--ni-red)"
        fillOpacity={0.2}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={412} y={26} fontSize={10} fill="var(--ni-red)">
        {L.legendBlocked}
      </text>
      <text x={876} y={26} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)">
        {L.topNote}
      </text>

      <SvgBox
        x={24}
        y={104}
        w={146}
        h={140}
        lines={[
          { text: L.aiTitle, size: 12.5 },
          { text: L.aiLines[0], size: 9.8, fill: 'var(--ni-muted)' },
          { text: L.aiLines[1], size: 9.8, fill: 'var(--ni-muted)' },
          { text: L.aiLines[2], size: 9.8, fill: 'var(--ni-red)' },
          { text: L.aiLines[3], size: 9.8, fill: 'var(--ni-muted)' },
        ]}
      />

      <SvgArrow id="fde-integ-flow" d="M 172 158 L 230 158" tone="mint" width={1.3} />
      <SvgArrow id="fde-integ-flow" d="M 172 196 L 230 196" tone="amber" width={1.3} dashed />
      <text x={201} y={146} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.modeMcp}
      </text>
      <text x={201} y={216} fontSize={9.5} textAnchor="middle" fill="var(--ni-amber)">
        {L.writeDraft}
      </text>

      <rect x={232} y={52} width={246} height={268} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={246} y={78} fontSize={12.5} fill="var(--ni-ink)">
        {L.gwTitle}
      </text>
      <text x={246} y={96} fontSize={9.5} fill="var(--ni-muted)">
        {L.gwSub}
      </text>
      {L.hops.map((hop, i) => (
        <g key={hop.tag}>
          <text x={246} y={126 + i * 36} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
            {hop.tag}
          </text>
          <text x={246} y={142 + i * 36} fontSize={9.6} fill="var(--ni-ink)">
            {hop.value}
          </text>
        </g>
      ))}

      <SvgArrow id="fde-integ-flow" d="M 480 186 L 538 186" tone="mint" width={1.3} />
      <text x={509} y={174} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.readTag}
      </text>
      <text x={509} y={204} fontSize={9.5} textAnchor="middle" fill="var(--ni-amber)">
        {L.writeTag}
      </text>
      <line x1={540} y1={67} x2={540} y2={312} stroke="var(--ni-mint)" strokeWidth={1.2} strokeOpacity={0.5} />

      {L.systems.map((sys, i) => {
        const y = 52 + i * 35
        return (
          <g key={sys.name}>
            <SvgArrow
              id="fde-integ-flow"
              d={`M 540 ${y + 15} L 648 ${y + 15}`}
              tone="mint"
              width={1.1}
              opacity={0.65}
            />
            <rect x={650} y={y} width={226} height={30} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={660} y={y + 19} fontSize={10.5} fill="var(--ni-ink)">
              {sys.name}
            </text>
            <text x={866} y={y + 19} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)" className="art-fig-mono">
              {sys.mode}
            </text>
          </g>
        )
      })}

      <text x={24} y={360} fontSize={11} fill="var(--ni-amber)">
        {L.writeLaneTitle}
      </text>
      {L.writeSteps.map((step, i) => {
        const x = stepXs[i]
        const w = stepWs[i]
        return (
          <g key={step.title}>
            <rect
              x={x}
              y={376}
              width={w}
              height={96}
              fill="var(--ni-amber)"
              fillOpacity={0.12}
              stroke="var(--ni-amber)"
              strokeOpacity={0.45}
            />
            <text x={x + 12} y={400} fontSize={11} fill="var(--ni-ink)">
              {step.title}
            </text>
            {step.lines.map((line, li) => (
              <text key={line} x={x + 12} y={424 + li * 18} fontSize={9.6} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
          </g>
        )
      })}
      <SvgArrow id="fde-integ-flow" d="M 216 424 L 236 424" tone="amber" width={1.3} />
      <SvgArrow id="fde-integ-flow" d="M 430 424 L 450 424" tone="amber" width={1.3} />
      <SvgArrow id="fde-integ-flow" d="M 644 424 L 664 424" tone="amber" width={1.3} />
      <SvgArrow id="fde-integ-flow" d="M 548 376 L 548 344 L 347 344 L 347 322" tone="amber" width={1.3} dashed />
      <text x={448} y={338} fontSize={9.5} textAnchor="middle" fill="var(--ni-amber)">
        {L.confirmBack}
      </text>

      <rect
        x={24}
        y={492}
        width={852}
        height={44}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <text x={38} y={519} fontSize={9.8} fill="var(--ni-ink)">
        {L.blocked}
      </text>

      {L.notes.map((line, i) => (
        <text key={line} x={24} y={566 + i * 18} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function FdeIntegTrustBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '信任边界',
      title: '从浏览器到旧系统：令牌边界、策略点、行级过滤与审计',
      label:
        '信任边界图：用户浏览器经 SSO（OIDC/SAML）登录 AI 应用，AI 应用校验令牌后通过服务身份（OAuth2 客户端凭证或限定权限服务账号）访问旧系统 API 或只读数据库。图中标出用户令牌、服务令牌与数据边界三道令牌边界，策略决策点按 RBAC 与 ABAC 输出允许或拒绝及行级过滤条件，行级与文档级过滤在数据进入模型上下文之前执行，密钥存储向服务身份注入凭证，审计汇只追加记录每次决策与调用，红色区域标明模型不做授权决定。',
      caption:
        '浏览器只把用户身份交给 SSO；AI 应用校验签发者、受众与过期时间，调用工具前查询策略决策点，并用服务身份以最小权限访问旧系统。策略决策点按 RBAC 与 ABAC 输出允许、拒绝或行级过滤条件，行级与文档级过滤在数据进入模型上下文之前完成。模型只生成工具参数与查询意图，授权判断由策略点与数据层执行；所有决策与调用写入只追加的审计汇，凭据由密钥存储注入。',
      topNote: '令牌边界 ①②③：用户令牌 → 服务令牌 → 数据访问',
      step1: '登录',
      step2: '① 用户令牌',
      step3: '② 服务令牌',
      step4: '③ 数据边界',
      stations: [
        { title: '用户浏览器', lines: ['登录 SSO', '持有用户会话', '不持有服务凭证'] },
        { title: 'SSO 身份提供方', lines: ['OIDC / SAML', '签发 ID Token', '角色 · 部门 · 租户'] },
        { title: 'AI 应用', lines: ['校验签发者 / 受众', '调用前查 PDP', '模型只产出参数'] },
        { title: '服务身份', lines: ['OAuth2 客户端凭证', '或限定权限服务账号', 'scope 只读最小集'] },
        { title: '旧系统 / 只读库', lines: ['最小权限账号', '行级策略生效', '返回受限结果'] },
      ] as TrustStation[],
      pdpTitle: '策略决策点 PDP',
      pdpLines: [
        'RBAC：角色 → 权限',
        'ABAC：部门 · 租户 · 数据密级',
        '输入：用户声明 + 服务身份 + 动作',
        '输出：允许 / 拒绝 + 行级过滤条件',
      ],
      filterTitle: '行级 / 文档级过滤（进模型前）',
      filterSql1: 'SQL: WHERE tenant_id = ?',
      filterSql2: '     AND dept IN (:depts)',
      filterLines: ['检索：按 ACL 元数据先过滤再召回', '过滤后的行才进入模型上下文'],
      secretTitle: '密钥存储 Secret Store',
      secretLines: ['OAuth2 客户端密钥', '只读数据库账号口令', '挂载注入，不写入代码', '定期轮换 · 访问留痕'],
      pdpCheck: '查 PDP：角色 + 属性',
      filterToModel: '过滤后的行进入模型上下文',
      credsInjected: '注入凭证',
      eventsLabel: '决策与调用事件',
      redTitle: '模型不做授权决定',
      redLines: ['不判断“能不能看”，不决定角色', '只生成工具参数与查询意图', '授权由 PDP 与数据层执行'],
      auditTitle: '审计汇（只追加存储）',
      auditLines: [
        '每次决策与调用：actor · 动作 · 工具 · 参数哈希',
        '数据范围 · 审批人 · 结果 · 时间戳 · trace_id',
        '防篡改存储 · 按保留期归档 · 异常访问告警',
      ],
      notes: [
        '读图：浏览器只把用户身份交给 SSO；AI 应用校验令牌后，以服务身份用最小权限访问旧系统。',
        '授权由 PDP 按 RBAC + ABAC 决定；行级与文档级过滤在数据进入模型上下文之前完成。',
        '模型只生成工具参数与查询意图，不做授权决定；所有决策与调用写入只追加的审计汇。',
      ],
    },
    {
      kicker: 'Trust boundaries',
      title: 'From browser to legacy system: token boundaries, policy point, row filter, and audit',
      label:
        'Trust boundary diagram: the user browser signs in to the AI application through SSO (OIDC/SAML); the AI app validates tokens and reaches legacy APIs or read-only databases through a service identity (OAuth2 client credentials or a scoped service account). Three token boundaries are marked: user token, service token, and data boundary. A policy decision point applies RBAC and ABAC and outputs allow or deny plus row-level filter conditions; row- and document-level filtering runs before data enters model context; a secret store injects credentials into the service identity; an append-only audit sink records every decision and call; a red box marks that the model never makes authorization decisions.',
      caption:
        'The browser hands user identity only to SSO. The AI app validates issuer, audience, and expiry, queries the policy decision point before each tool call, and reaches legacy systems as a service identity with least privilege. The policy decision point applies RBAC and ABAC and returns allow, deny, or row-level filter conditions; row- and document-level filters run before data enters model context. The model emits tool parameters and query intent only, while authorization is enforced by the policy point and data layer. Every decision and call lands in the append-only audit sink, and credentials are injected from the secret store.',
      topNote: 'Token boundaries ①②③: user token → service token → data access',
      step1: 'Login',
      step2: '① User token',
      step3: '② Service token',
      step4: '③ Data boundary',
      stations: [
        { title: 'User browser', lines: ['Signs in via SSO', 'Holds user session', 'No service keys'] },
        { title: 'SSO provider', lines: ['OIDC / SAML', 'Issues ID Token', 'Role, dept, tenant'] },
        { title: 'AI application', lines: ['Checks iss / aud / exp', 'Calls PDP for access', 'Model only drafts'] },
        { title: 'Service identity', lines: ['OAuth2 client creds', 'or scoped account', 'read-only scope only'] },
        { title: 'Legacy API / DB', lines: ['Minimal role', 'Row policy applied', 'Scoped rows only'] },
      ] as TrustStation[],
      pdpTitle: 'Policy decision point (PDP)',
      pdpLines: [
        'RBAC: role → permission',
        'ABAC: dept · tenant · data class',
        'In: user claims + service ID + action',
        'Out: allow / deny + row filter',
      ],
      filterTitle: 'Row / document filter (before model)',
      filterSql1: 'SQL: WHERE tenant_id = ?',
      filterSql2: '     AND dept IN (:depts)',
      filterLines: ['Retrieval: ACL filter before recall', 'Filtered rows only enter model context'],
      secretTitle: 'Secret store',
      secretLines: [
        'OAuth2 client secret',
        'Read-only DB password',
        'Mounted, never in code',
        'Rotated · access logged',
      ],
      pdpCheck: 'PDP check: role + attributes',
      filterToModel: 'Filtered rows enter context',
      credsInjected: 'creds injected',
      eventsLabel: 'decision + call events',
      redTitle: 'The model never decides authorization',
      redLines: [
        'No access decisions, no role grants',
        'Emits tool parameters and intent only',
        'PDP and data layer enforce access',
      ],
      auditTitle: 'Audit sink (append-only)',
      auditLines: [
        'Each decision and call: actor, action, tool, params hash',
        'Data scope, approver, outcome, timestamp, trace_id',
        'Tamper-evident store, retention, anomaly alerts',
      ],
      notes: [
        'Read: the browser hands user identity only to SSO; the AI app validates tokens and calls legacy systems as a service identity with least privilege.',
        'Authorization is decided by the PDP with RBAC + ABAC; row- and document-level filters run before data enters model context.',
        'The model emits tool parameters and intent only, never authorization decisions; every decision and call lands in the append-only audit sink.',
      ],
    },
  )

  const stationXs = [24, 190, 376, 566, 754]
  const stationWs = [118, 138, 142, 140, 122]
  const stepLabels = [L.step1, L.step2, L.step3, L.step4]
  const stepCenters = [166, 352, 542, 730]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={564}>
      <ArrowDefs id="fde-integ-trust" />

      <text x={24} y={26} fontSize={9.5} fill="var(--ni-muted)">
        {L.topNote}
      </text>

      {L.stations.map((station, i) => (
        <SvgBox
          key={station.title}
          x={stationXs[i]}
          y={64}
          w={stationWs[i]}
          h={92}
          lines={[
            { text: station.title, size: 11.5 },
            { text: station.lines[0], size: 9.8, fill: 'var(--ni-muted)' },
            { text: station.lines[1], size: 9.8, fill: 'var(--ni-muted)' },
            { text: station.lines[2], size: 9.8, fill: 'var(--ni-muted)' },
          ]}
        />
      ))}

      {stepCenters.map((cx, i) => (
        <g key={stepLabels[i]}>
          <text x={cx} y={50} fontSize={9.5} textAnchor="middle" fill={i === 0 ? 'var(--ni-muted)' : 'var(--ni-mint)'}>
            {stepLabels[i]}
          </text>
          <SvgArrow id="fde-integ-trust" d={`M ${cx - 22} 110 L ${cx + 22} 110`} tone="mint" width={1.3} />
        </g>
      ))}

      <rect x={24} y={184} width={280} height={132} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={38} y={208} fontSize={11.5} fill="var(--ni-ink)">
        {L.pdpTitle}
      </text>
      {L.pdpLines.map((line, i) => (
        <text
          key={line}
          x={38}
          y={234 + i * 20}
          fontSize={9.8}
          fill={i === 3 ? 'var(--ni-mint)' : i === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={328} y={184} width={284} height={132} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={342} y={208} fontSize={11.5} fill="var(--ni-ink)">
        {L.filterTitle}
      </text>
      <text x={342} y={234} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.filterSql1}
      </text>
      <text x={342} y={254} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.filterSql2}
      </text>
      <text x={342} y={274} fontSize={9.8} fill="var(--ni-muted)">
        {L.filterLines[0]}
      </text>
      <text x={342} y={294} fontSize={9.8} fill="var(--ni-mint)">
        {L.filterLines[1]}
      </text>

      <rect x={636} y={184} width={240} height={132} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={650} y={208} fontSize={11.5} fill="var(--ni-ink)">
        {L.secretTitle}
      </text>
      {L.secretLines.map((line, i) => (
        <text key={line} x={650} y={234 + i * 20} fontSize={9.8} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <SvgArrow id="fde-integ-trust" d="M 400 156 L 400 166 L 164 166 L 164 182" tone="mint" width={1.3} />
      <text x={282} y={160} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.pdpCheck}
      </text>
      <SvgArrow id="fde-integ-trust" d="M 306 250 L 326 250" tone="mint" width={1.3} />
      <SvgArrow id="fde-integ-trust" d="M 460 184 L 460 158" tone="mint" width={1.3} />
      <text x={468} y={170} fontSize={9.5} fill="var(--ni-muted)">
        {L.filterToModel}
      </text>
      <SvgArrow id="fde-integ-trust" d="M 680 184 L 680 158" tone="amber" width={1.3} dashed />
      <text x={688} y={170} fontSize={9.5} fill="var(--ni-amber)">
        {L.credsInjected}
      </text>

      <rect
        x={24}
        y={360}
        width={320}
        height={116}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <line x1={42} y1={382} x2={58} y2={398} stroke="var(--ni-red)" strokeWidth={1.6} />
      <line x1={42} y1={398} x2={58} y2={382} stroke="var(--ni-red)" strokeWidth={1.6} />
      <text x={68} y={394} fontSize={11.5} fill="var(--ni-red)">
        {L.redTitle}
      </text>
      {L.redLines.map((line, i) => (
        <text key={line} x={40} y={420 + i * 20} fontSize={9.8} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect x={368} y={360} width={508} height={116} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={384} y={386} fontSize={11.5} fill="var(--ni-ink)">
        {L.auditTitle}
      </text>
      {L.auditLines.map((line, i) => (
        <text key={line} x={384} y={412 + i * 20} fontSize={9.8} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <SvgArrow id="fde-integ-trust" d="M 160 316 L 160 338 L 430 338 L 430 358" tone="mint" width={1.2} dashed />
      <SvgArrow id="fde-integ-trust" d="M 500 316 L 500 358" tone="mint" width={1.2} dashed />
      <text x={300} y={332} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.eventsLabel}
      </text>

      {L.notes.map((line, i) => (
        <text key={line} x={24} y={504 + i * 18} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
