import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for from-coding-agent-to-living-agent.
 *
 * 1. LivingAgentStateLifespanFigure — four state classes on a lifespan track,
 *    with consistency requirements, carriers, and the limits of context/JSON.
 * 2. LivingAgentToolApprovalFigure — five action types on a delegation rail,
 *    with approval requirement, notes, per-tool credentials and the audit chain.
 * 3. LivingAgentRetryBudgetFigure — worst-case backoff replay (134s) and the
 *    three simultaneous caps: retries, wall clock and Token per run.
 */

export function LivingAgentStateLifespanFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '状态分类',
      title: '四类状态各自要活多久，由谁保存',
      label:
        '四类状态在寿命轴上的条形对比：任务状态至少跨一次运行，事件状态覆盖重放与复盘周期，语义状态可能长期有效但需要过期，运行状态严格覆盖一次运行；右侧列出一致性要求与常见载体，底部对比上下文窗口和单一 JSON 文件的局限。',
      caption:
        '横轴表示状态需要存活的时间范围。任务状态与运行状态要求强一致，事件状态依赖唯一索引作为防重复写入的最后防线，语义状态需要来源与过期时间；把四类状态合进一个 JSON 文件会在结构变更、并发写入与清理迁移时同时出问题，上下文窗口随会话关闭丢弃，也不能替代这些存储。',
      topLeft: '寿命要求：从一次运行到长期有效',
      topRight: '分类让不同寿命的数据分开存储',
      colLeft: '状态类别 · 示例',
      colRight: '一致性要求 · 常见载体',
      m1: '一次运行',
      m2: '跨一次运行',
      m3: '重放 / 复盘',
      m4: '长期 + 过期',
      r1Name: '任务状态',
      r1Ex: ['当前游标、进行中草稿'],
      r1Bar: '至少跨一次运行',
      r1Consist: '与检查点一起原子写入',
      r1Carrier: '关系库',
      r2Name: '事件状态',
      r2Ex: ['已处理指纹、去重窗口'],
      r2Bar: '覆盖重放与复盘周期',
      r2Consist: '唯一约束，防重复写入',
      r2Carrier: '关系库',
      r3Name: '语义状态',
      r3Ex: ['负责人、故障结论', '服务说明'],
      r3Bar: '可能长期有效，需要过期',
      r3Consist: '可更新，保留来源',
      r3Carrier: '关系库或文档',
      r4Name: '运行状态',
      r4Ex: ['预算、锁、重试、审批'],
      r4Bar: '一次运行',
      r4Consist: '强一致，带持有者信息',
      r4Carrier: '关系库或锁服务',
      boxATitle: '上下文窗口不能替代这些存储',
      boxA1: '随会话关闭丢弃，无法跨运行延续',
      boxA2: '数月事件明细全塞入，既昂贵也不稳定',
      boxA3: '上下文越长，边际收益递减、注意力分散 [2]',
      boxBTitle: '把四类状态合进一个 JSON 文件',
      boxB1: '改一个字段的结构，可能让整个文件无法读取',
      boxB2: '两个进程同时写入，后写者覆盖先写者的全部内容',
      boxB3: '清理、并发与迁移都会变得棘手',
    },
    {
      kicker: 'State lifespans',
      title: 'Four state classes, how long each lives and who stores it',
      label:
        'Lifespan bars for four state classes: task state lasts at least across a run, event state covers the replay and postmortem cycle, semantic state may live long but needs expiry, runtime state covers exactly one run; the right column lists consistency requirements and carriers, and the bottom compares the context window and a single JSON file.',
      caption:
        'The horizontal track shows how long each state class must live. Task and runtime state need strong consistency, event state relies on a unique index as the last defense against duplicate writes, and semantic state needs provenance and an expiry time. Merging all four into one JSON file breaks on schema changes, concurrent writes, cleanup and migration, and the context window is dropped when the session closes, so it cannot replace these stores.',
      topLeft: 'Lifespan requirement: from one run to long-lived facts',
      topRight: 'Four classes, separate stores',
      colLeft: 'Class · examples',
      colRight: 'Consistency · carrier',
      m1: 'end of a run',
      m2: 'across a run',
      m3: 'replay window',
      m4: 'long-lived',
      r1Name: 'Task state',
      r1Ex: ['Current cursor,', 'in-progress draft'],
      r1Bar: 'at least across one run',
      r1Consist: 'atomic with checkpoint',
      r1Carrier: 'relational DB',
      r2Name: 'Event state',
      r2Ex: ['Processed fingerprints,', 'dedup window'],
      r2Bar: 'covers replay and postmortem cycle',
      r2Consist: 'unique index, no dup writes',
      r2Carrier: 'relational DB',
      r3Name: 'Semantic state',
      r3Ex: ['Owners, failure notes,', 'service descriptions'],
      r3Bar: 'may be long-lived, needs expiry',
      r3Consist: 'updatable, keeps provenance',
      r3Carrier: 'relational DB or docs',
      r4Name: 'Runtime state',
      r4Ex: ['Budget, locks, retries,', 'pending approvals'],
      r4Bar: 'one run',
      r4Consist: 'strong, carries holder info',
      r4Carrier: 'relational DB or lock service',
      boxATitle: 'The context window cannot replace these stores',
      boxA1: 'Dropped when the session closes; cannot span runs',
      boxA2: 'Months of event detail are costly and unstable to stuff in',
      boxA3: 'Longer context brings diminishing returns and distraction [2]',
      boxBTitle: 'Merging all four into one JSON file',
      boxB1: 'Changing one field’s shape can make the whole file unreadable',
      boxB2: 'Two concurrent writers: the later one overwrites the earlier one',
      boxB3: 'Cleanup, concurrency and migration all become awkward',
    },
  )

  const rows = [
    {
      name: L.r1Name,
      ex: L.r1Ex,
      bar: L.r1Bar,
      barEnd: 414,
      consist: L.r1Consist,
      carrier: L.r1Carrier,
      tone: 'mint',
    },
    {
      name: L.r2Name,
      ex: L.r2Ex,
      bar: L.r2Bar,
      barEnd: 518,
      consist: L.r2Consist,
      carrier: L.r2Carrier,
      tone: 'mint',
    },
    {
      name: L.r3Name,
      ex: L.r3Ex,
      bar: L.r3Bar,
      barEnd: 600,
      consist: L.r3Consist,
      carrier: L.r3Carrier,
      tone: 'amber',
    },
    {
      name: L.r4Name,
      ex: L.r4Ex,
      bar: L.r4Bar,
      barEnd: 300,
      consist: L.r4Consist,
      carrier: L.r4Carrier,
      tone: 'muted',
    },
  ] as const

  const toneColor: Record<string, string> = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    muted: 'var(--ni-muted)',
  }

  const guides = [
    { x: 300, label: L.m1 },
    { x: 414, label: L.m2 },
    { x: 518, label: L.m3 },
    { x: 600, label: L.m4 },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={414}>
      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={28} fontSize={9.6} fill="var(--ni-muted)" textAnchor="end">
        {L.topRight}
      </text>
      <text x={20} y={60} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colLeft}
      </text>
      <text x={644} y={60} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colRight}
      </text>

      {guides.map((guide) => (
        <g key={guide.x}>
          <text x={guide.x} y={60} fontSize={9.4} fill="var(--ni-muted)" textAnchor="middle" className="art-fig-mono">
            {guide.label}
          </text>
        </g>
      ))}

      {rows.map((row, index) => {
        const rowY = 72 + index * 56
        const color = toneColor[row.tone]
        return (
          <g key={row.name}>
            <text x={20} y={rowY + 16} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
              {row.name}
            </text>
            {row.ex.map((line, lineIndex) =>
              row.ex.length > 1 ? (
                <text key={line} x={20} y={rowY + 28 + lineIndex * 12} fontSize={9.5} fill="var(--ni-muted)">
                  {line}
                </text>
              ) : (
                <text key={line} x={20} y={rowY + 33} fontSize={9.5} fill="var(--ni-muted)">
                  {line}
                </text>
              ),
            )}
            <rect
              x={204}
              y={rowY + 5}
              width={row.barEnd - 204}
              height={36}
              fill={color}
              fillOpacity={0.16}
              stroke={color}
              strokeOpacity={0.45}
            />
            <text x={218} y={rowY + 26.5} fontSize={10} fill="var(--ni-ink)">
              {row.bar}
            </text>
            <text x={644} y={rowY + 17} fontSize={9.7} fill="var(--ni-ink)">
              {row.consist}
            </text>
            <text x={644} y={rowY + 34} fontSize={9.6} fill="var(--ni-muted)">
              {row.carrier}
            </text>
          </g>
        )
      })}

      <rect x={20} y={310} width={420} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={331} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.boxATitle}
      </text>
      <text x={34} y={350} fontSize={9.7} fill="var(--ni-ink)">
        {L.boxA1}
      </text>
      <text x={34} y={366} fontSize={9.7} fill="var(--ni-muted)">
        {L.boxA2}
      </text>
      <text x={34} y={382} fontSize={9.7} fill="var(--ni-muted)">
        {L.boxA3}
      </text>

      <rect x={452} y={310} width={432} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={452} y={310} width={3} height={86} fill="var(--ni-amber)" />
      <text x={468} y={331} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.boxBTitle}
      </text>
      <text x={468} y={350} fontSize={9.7} fill="var(--ni-ink)">
        {L.boxB1}
      </text>
      <text x={468} y={366} fontSize={9.7} fill="var(--ni-muted)">
        {L.boxB2}
      </text>
      <text x={468} y={382} fontSize={9.7} fill="var(--ni-muted)">
        {L.boxB3}
      </text>
    </FigureFrame>
  )
}

export function LivingAgentToolApprovalFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '工具与权限',
      title: '五类动作的委托层级、凭证与审计链',
      label:
        '五类动作按错误代价排列的委托层级：读日志指标仓库为自主且无审批，创建对外 issue 一次确认，发送对外消息逐条确认，修改配置权限与删除资源合并代码为禁用并由人工执行；每张卡片列出说明与凭证，底部是追加写的审计链。',
      caption:
        '白名单外默认拒绝，工具集带版本号，凭证按工具分发、短有效期、可单独吊销。审批点随错误代价升级：读操作自主放行，创建对外 issue 一次确认，发送对外消息逐条确认；修改配置与权限、删除资源与合并代码由人工执行，代理只给建议，也不下发对应凭证。审计按追加写记录运行标识、输入摘要、工具与参数、返回结果、审批决定与状态写入。',
      topLeft: '工具白名单 + 按工具分发的短效凭证',
      topRight: 'Deny by default · validate tool versions at startup',
      rail1: '自主（代理直接执行）',
      rail2: '审批（执行前请求确认）',
      rail3: '禁用（人工执行，代理只提建议）',
      lvAutonomous: '自主',
      lvApproval: '审批',
      lvDisabled: '禁用 · 人工执行',
      lblApproval: '审批要求',
      lblNotes: '说明',
      lblCred: '凭证',
      vNone: '无',
      vOnce: '一次确认',
      vEach: '逐条确认',
      vHuman: '人工执行',
      c1Title: ['读日志、指标、仓库'],
      c1Approval: '无',
      c1Notes: ['只读，错误可即时发现', '遗漏一次读取的损失有限'],
      c1Cred: '只读令牌',
      c2Title: ['创建对外 issue'],
      c2Approval: '一次确认',
      c2Notes: ['可关闭，但会通知他人', '需要额外清理'],
      c2Cred: '仅写 issue 令牌',
      c3Title: ['发送对外消息'],
      c3Approval: '逐条确认',
      c3Notes: ['发出后不可撤回'],
      c3Cred: '独立短效令牌',
      c4Title: ['修改配置、权限'],
      c4Approval: '人工执行',
      c4Notes: ['影响后续运行范围', '代理只提供建议'],
      c4Cred: '不下发',
      c5Title: ['删除资源、合并代码'],
      c5Approval: '人工执行',
      c5Notes: ['不可逆或回滚代价高', '代理只提供建议'],
      c5Cred: '不下发',
      auditTitle: '审计：追加写，代理可读不可改',
      auditNote: '写完后定期导出到独立存储',
      chip1: '运行标识',
      chip2: '输入摘要',
      chip3: '工具与参数',
      chip4: '返回结果',
      chip5: '审批决定',
      chip6: '状态写入',
    },
    {
      kicker: 'Tools & permissions',
      title: 'Delegation, credentials and audit for five action classes',
      label:
        'Five action classes ordered by cost of error on a delegation rail: reading logs, metrics and repos is autonomous with no approval; creating an external issue takes one confirmation; sending an external message takes per-item confirmation; modifying config or permissions and deleting resources or merging code are disabled and executed by humans; each card lists notes and credential scope, above an append-only audit chain.',
      caption:
        'Anything outside the allowlist is denied by default, the tool set is versioned, and credentials are issued per tool with short lifetimes and separate revocation. Approval escalates with the cost of error: reads run autonomously, creating an external issue needs one confirmation, sending an external message needs per-item confirmation; modifying config or permissions, deleting resources and merging code are executed by humans, with the agent only advising and never receiving that credential. Audit is append-only and chains run ID, input digest, tool and arguments, result, approval decision and state write.',
      topLeft: 'Tool allowlist + per-tool short-lived credentials',
      topRight: 'Deny by default · validate tool versions at startup',
      rail1: 'Autonomous (runs)',
      rail2: 'Approval (confirm first)',
      rail3: 'Disabled (human runs it; agent advises)',
      lvAutonomous: 'Autonomous',
      lvApproval: 'Approval',
      lvDisabled: 'Disabled · human',
      lblApproval: 'Approval',
      lblNotes: 'Notes',
      lblCred: 'Credential',
      vNone: 'None',
      vOnce: 'One confirmation',
      vEach: 'Per-item confirmation',
      vHuman: 'Human executes',
      c1Title: ['Read logs, metrics,', 'repos'],
      c1Approval: 'None',
      c1Notes: ['Read-only; errors are', 'visible immediately;', 'a missed read is cheap'],
      c1Cred: 'read-only token',
      c2Title: ['Create external', 'issue'],
      c2Approval: 'One confirmation',
      c2Notes: ['Reversible, but others', 'see it; needs extra', 'cleanup'],
      c2Cred: 'issue-write token',
      c3Title: ['Send external', 'message'],
      c3Approval: 'Per-item confirmation',
      c3Notes: ['Cannot be recalled', 'once sent'],
      c3Cred: 'separate token',
      c4Title: ['Modify config,', 'permissions'],
      c4Approval: 'Human executes',
      c4Notes: ['Changes the scope of', 'later runs; agent only', 'advises'],
      c4Cred: 'not issued',
      c5Title: ['Delete resources,', 'merge code'],
      c5Approval: 'Human executes',
      c5Notes: ['Irreversible or costly', 'to roll back; agent', 'only advises'],
      c5Cred: 'not issued',
      auditTitle: 'Audit: append-only, readable, never edited',
      auditNote: 'Export to separate storage periodically',
      chip1: 'run_id',
      chip2: 'input digest',
      chip3: 'tool + args',
      chip4: 'result',
      chip5: 'approval',
      chip6: 'state write',
    },
  )

  const rails = [
    { x: 20, w: 164, text: L.rail1, color: 'var(--ni-mint)' },
    { x: 195, w: 339, text: L.rail2, color: 'var(--ni-amber)' },
    { x: 545, w: 339, text: L.rail3, color: 'var(--ni-red)' },
  ]

  const cards = [
    {
      level: L.lvAutonomous,
      tone: 'var(--ni-mint)',
      title: L.c1Title,
      approval: L.c1Approval,
      notes: L.c1Notes,
      cred: L.c1Cred,
    },
    {
      level: L.lvApproval,
      tone: 'var(--ni-amber)',
      title: L.c2Title,
      approval: L.c2Approval,
      notes: L.c2Notes,
      cred: L.c2Cred,
    },
    {
      level: L.lvApproval,
      tone: 'var(--ni-amber)',
      title: L.c3Title,
      approval: L.c3Approval,
      notes: L.c3Notes,
      cred: L.c3Cred,
    },
    {
      level: L.lvDisabled,
      tone: 'var(--ni-red)',
      title: L.c4Title,
      approval: L.c4Approval,
      notes: L.c4Notes,
      cred: L.c4Cred,
    },
    {
      level: L.lvDisabled,
      tone: 'var(--ni-red)',
      title: L.c5Title,
      approval: L.c5Approval,
      notes: L.c5Notes,
      cred: L.c5Cred,
    },
  ]

  const chips = [L.chip1, L.chip2, L.chip3, L.chip4, L.chip5, L.chip6]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={390}>
      <ArrowDefs id="living-tool-approval" />
      <text x={20} y={28} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={28} fontSize={9.7} fill="var(--ni-muted)" textAnchor="end">
        {L.topRight}
      </text>

      {rails.map((rail) => (
        <g key={rail.text}>
          <rect
            x={rail.x}
            y={46}
            width={rail.w}
            height={22}
            fill={rail.color}
            fillOpacity={0.16}
            stroke={rail.color}
            strokeOpacity={0.45}
          />
          <text x={rail.x + 14} y={60.5} fontSize={9.8} fill="var(--ni-ink)">
            {rail.text}
          </text>
        </g>
      ))}

      {cards.map((card, index) => {
        const x = 20 + index * 175
        const cx = x + 82
        return (
          <g key={card.level + index}>
            <rect x={x} y={82} width={164} height={200} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect
              x={x}
              y={82}
              width={164}
              height={26}
              fill={card.tone}
              fillOpacity={0.16}
              stroke={card.tone}
              strokeOpacity={0.45}
            />
            <text x={cx} y={99.5} textAnchor="middle" fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
              {card.level}
            </text>
            {card.title.length > 1 ? (
              <>
                <text x={cx} y={126} textAnchor="middle" fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
                  {card.title[0]}
                </text>
                <text x={cx} y={140} textAnchor="middle" fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
                  {card.title[1]}
                </text>
              </>
            ) : (
              <text x={cx} y={135} textAnchor="middle" fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
                {card.title[0]}
              </text>
            )}
            <line x1={x + 14} y1={152} x2={x + 150} y2={152} stroke="var(--ni-line-2)" />
            <text x={x + 14} y={167} fontSize={9.3} fill="var(--ni-muted)">
              {L.lblApproval}
            </text>
            <text x={x + 14} y={182} fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
              {card.approval}
            </text>
            <text x={x + 14} y={199} fontSize={9.3} fill="var(--ni-muted)">
              {L.lblNotes}
            </text>
            {card.notes.map((note, noteIndex) => (
              <text
                key={note}
                x={x + 14}
                y={213 + noteIndex * 13}
                fontSize={9.4}
                fill={noteIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {note}
              </text>
            ))}
            <text x={x + 14} y={256} fontSize={9.3} fill="var(--ni-muted)">
              {L.lblCred}
            </text>
            <text x={x + 14} y={270} fontSize={9.3} fill="var(--ni-ink)" className="art-fig-mono">
              {card.cred}
            </text>
          </g>
        )
      })}

      <rect x={20} y={300} width={864} height={72} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={318} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.auditTitle}
      </text>
      <text x={868} y={318} fontSize={9.6} fill="var(--ni-muted)" textAnchor="end">
        {L.auditNote}
      </text>
      {chips.map((chip, index) => {
        const x = 124 + index * 126
        return (
          <g key={chip}>
            <rect x={x} y={330} width={106} height={28} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 53} y={347.5} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
              {chip}
            </text>
            {index < chips.length - 1 ? (
              <SvgArrow id="living-tool-approval" d={`M ${x + 109} 344 L ${x + 123} 344`} tone="muted" width={1.1} />
            ) : null}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function LivingAgentRetryBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '重试预算',
      title: '最坏 134 秒的回放，以及同时生效的三道上限',
      label:
        '按上界绘制的重试时间线：首次请求加 3 次重试共 4 次尝试，每次超时上限 30 秒，三段等待上界 2 秒、4 秒、8 秒，最坏合计 134 秒；下方三张卡片列出 3 次重试、10 分钟墙钟与 60,000 Token 三道同时生效的上限。',
      caption:
        '第 n 次重试的等待取 0 到 2^n × 1 秒之间的随机值，图中按上界绘制：2 秒、4 秒、8 秒合计 14 秒，加上 4 次尝试各 30 秒超时共 120 秒，最坏 134 秒，仍在单次运行 10 分钟墙钟上限内。重试同时受次数、墙钟时间与 Token 三个上限约束，任一条件触发即停止并保存进度；仅限次数时慢请求会把重试拖过一小时，仅限时间时高频小请求仍可能耗尽 Token。',
      topLeft: '最坏情况回放：4 次尝试 + 3 段等待 = 134s',
      topRight: '等待取 0 到 2^n × 1 秒随机值，图中按上界绘制',
      w1: '等待 ≤ 2s',
      w2: '等待 ≤ 4s',
      w3: '等待 ≤ 8s',
      att1: '首次请求',
      att2: '重试 1',
      att3: '重试 2',
      att4: '重试 3',
      attSub: '超时上限 30s',
      axis0: '0s',
      axis60: '60s',
      axis120: '120s',
      axis134: '134s',
      formula:
        '第 n 次重试等待 U(0, 2^n × 1s)：n = 1, 2, 3 上界 2s / 4s / 8s，合计 14s；4 次尝试超时 4 × 30s = 120s，最坏 134s。',
      cap1: '3 次',
      cap1Sub: '重试上限（首次 + 3 次重试 = 4 次尝试）',
      cap1Line1: '仅限制次数时，慢请求会把三次重试',
      cap1Line2: '拖成超过一小时',
      cap2: '10 分钟',
      cap2Sub: '墙钟上限；实例最坏 134 秒，占 22%',
      cap2Line1: '仅限时间时，高频小请求仍会耗尽 Token',
      cap2Line2: '4 × 30s = 120s，加上 14s 等待',
      cap3: '60,000 Token',
      cap3Sub: '单次运行共享；按运行累计，不按单次调用',
      cap3Line1: '每次模型调用前检查剩余 Token 与截止时间',
      cap3Line2: '预算耗尽即停止新的调用并写回进度',
      note: '三个上限同时约束：次数、墙钟时间与 Token；任一条件触发即停止并保存进度。',
    },
    {
      kicker: 'Retry budget',
      title: 'A 134-second worst case, and three caps that hold together',
      label:
        'Retry timeline drawn at its upper bounds: first request plus 3 retries make 4 attempts, each with a 30-second timeout cap, and three waits bounded by 2, 4 and 8 seconds total 134 seconds at worst; three cards list the simultaneous caps of 3 retries, 10 minutes wall clock and 60,000 Tokens.',
      caption:
        'Retry n waits a random value between 0 and 2^n × 1 seconds, drawn here at its upper bound: 2, 4 and 8 seconds total 14 seconds, plus 4 attempts × 30-second timeouts = 120 seconds, so the worst case is 134 seconds, still inside the 10-minute wall-clock cap for one run. Retries are bounded at once by count, wall-clock time and Token consumption; when any one trips, the run stops and saves progress. Limiting only the count lets slow requests drag retries past an hour, while limiting only the time still lets many small calls exhaust the Token budget.',
      topLeft: 'Worst case: 4 attempts + 3 waits = 134s',
      topRight: 'Waits are random in [0, 2^n] s; upper bounds shown',
      w1: 'wait ≤ 2s',
      w2: 'wait ≤ 4s',
      w3: 'wait ≤ 8s',
      att1: 'First request',
      att2: 'Retry 1',
      att3: 'Retry 2',
      att4: 'Retry 3',
      attSub: 'timeout cap 30s',
      axis0: '0s',
      axis60: '60s',
      axis120: '120s',
      axis134: '134s',
      formula:
        'Wait for retry n is U(0, 2^n × 1s): bounds 2s / 4s / 8s = 14s; 4 timeouts = 4 × 30s = 120s; worst case 134s.',
      cap1: '3 retries',
      cap1Sub: 'Retry cap: first + 3 = 4 attempts',
      cap1Line1: 'Count only: slow calls stretch',
      cap1Line2: '3 retries past an hour',
      cap2: '10 minutes',
      cap2Sub: 'Wall-clock cap; example 134s = 22%',
      cap2Line1: 'Time only: many small calls',
      cap2Line2: 'still drain the Token budget',
      cap3: '60,000 Token',
      cap3Sub: 'Shared per run; counts across calls',
      cap3Line1: 'Token budget counts across a run,',
      cap3Line2: 'not per call; saved on stop',
      note: 'Count, wall clock and Token all cap the run; when any one trips, stop and save progress.',
    },
  )

  const attempts = [
    { x: 60, w: 120, label: L.att1 },
    { x: 188, w: 120, label: L.att2 },
    { x: 324, w: 120, label: L.att3 },
    { x: 476, w: 120, label: L.att4 },
  ]
  const waits = [
    { x: 180, w: 8, mid: 184, label: L.w1 },
    { x: 308, w: 16, mid: 316, label: L.w2 },
    { x: 444, w: 32, mid: 460, label: L.w3 },
  ]
  const caps = [
    { x: 20, value: L.cap1, sub: L.cap1Sub, line1: L.cap1Line1, line2: L.cap1Line2 },
    { x: 316, value: L.cap2, sub: L.cap2Sub, line1: L.cap2Line1, line2: L.cap2Line2 },
    { x: 612, value: L.cap3, sub: L.cap3Sub, line1: L.cap3Line1, line2: L.cap3Line2 },
  ]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={342}>
      <ArrowDefs id="living-retry-budget" />
      <text x={20} y={28} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={28} fontSize={9.6} fill="var(--ni-muted)" textAnchor="end">
        {L.topRight}
      </text>

      {waits.map((wait) => (
        <g key={wait.label}>
          <text x={wait.mid} y={56} textAnchor="middle" fontSize={9.6} fill="var(--ni-amber)">
            {wait.label}
          </text>
          <line
            x1={wait.mid}
            y1={62}
            x2={wait.mid}
            y2={72}
            stroke="var(--ni-amber)"
            strokeDasharray="2 2"
            strokeOpacity={0.6}
          />
          <rect
            x={wait.x}
            y={72}
            width={wait.w}
            height={40}
            fill="var(--ni-amber)"
            fillOpacity={0.24}
            stroke="var(--ni-amber)"
            strokeOpacity={0.5}
          />
        </g>
      ))}

      {attempts.map((attempt) => (
        <g key={attempt.label}>
          <rect
            x={attempt.x}
            y={72}
            width={attempt.w}
            height={40}
            fill="var(--ni-mint)"
            fillOpacity={0.16}
            stroke="var(--ni-mint)"
            strokeOpacity={0.45}
          />
          <text x={attempt.x + 60} y={90} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
            {attempt.label}
          </text>
          <text x={attempt.x + 60} y={104} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
            {L.attSub}
          </text>
        </g>
      ))}

      <line x1={60} y1={126} x2={596} y2={126} stroke="var(--ni-line)" />
      {[
        { x: 60, label: L.axis0 },
        { x: 300, label: L.axis60 },
        { x: 540, label: L.axis120 },
      ].map((tick) => (
        <g key={tick.label}>
          <line x1={tick.x} y1={122} x2={tick.x} y2={130} stroke="var(--ni-line)" />
          <text x={tick.x} y={141} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {tick.label}
          </text>
        </g>
      ))}
      <line x1={596} y1={122} x2={596} y2={130} stroke="var(--ni-amber)" />
      <text x={596} y={141} textAnchor="end" fontSize={9.4} fill="var(--ni-amber)" className="art-fig-mono">
        {L.axis134}
      </text>

      <text x={20} y={170} fontSize={9.7} fill="var(--ni-ink)">
        {L.formula}
      </text>

      {caps.map((cap) => (
        <g key={cap.value}>
          <rect x={cap.x} y={188} width={272} height={100} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={cap.x} y={188} width={3} height={100} fill="var(--ni-mint)" />
          <text x={cap.x + 16} y={221} fontSize={14.5} fontWeight={500} fill="var(--ni-ink)">
            {cap.value}
          </text>
          <text x={cap.x + 16} y={241} fontSize={10.4} fill="var(--ni-ink)">
            {cap.sub}
          </text>
          <text x={cap.x + 16} y={261} fontSize={9.6} fill="var(--ni-muted)">
            {cap.line1}
          </text>
          <text x={cap.x + 16} y={277} fontSize={9.6} fill="var(--ni-muted)">
            {cap.line2}
          </text>
        </g>
      ))}

      <text x={20} y={312} fontSize={9.7} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
