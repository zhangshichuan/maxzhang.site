import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for python-web-scraping-reverse-engineering.
 *
 * 1. PyScrapingStagesFigure — the four stages, their handoff artifacts, what a missing handoff breaks, and the completion assertion.
 * 2. PyScrapingReverseGateFigure — the four-gate judgment order with the stop line for login, CAPTCHA or risk control.
 * 3. PyScrapingScheduleStatesFigure — the five-state scheduler, lease fields, retry and crash recovery paths.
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

export function PyScrapingStagesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '四段交接',
      title: '发现、获取、解析、入库各自交出什么，丢了会怎样',
      label:
        '采集任务的四个阶段：发现、获取、解析、入库；每个阶段列出交接物、丢失后果与应留证据，底部给出可检查的完成断言：20 个列表页均已生成检查点，1,000 个唯一业务键均已 upsert，隔离区解析失败数为 0',
      caption:
        '四段之间靠交接物衔接，交接物同时也是排障检查点：发现阶段漏页时下游无法补回，需要持久化游标与分页状态；获取阶段只记成功数会混淆限流与缓存命中；解析阶段要用 parse_status 区分缺字段与选择器失效；入库阶段要对比写入数与唯一键数检查重复。底部把完成条件写成可检查的断言，比“脚本正常退出”更容易发现静默缺数。',
      topLeft: '四段流水线：交接物、丢失后果与证据',
      topRight: '下游无法补回的后果与应留证据',
      stages: [
        { num: '01', title: '发现', role: '入口与上下文' },
        { num: '02', title: '获取', role: '限速、会话与响应' },
        { num: '03', title: '解析', role: '字段与校验' },
        { num: '04', title: '入库', role: '幂等入库与对账' },
      ],
      handoffs: [
        ['URL、游标、', '父子关系与去重键'],
        ['限速、会话、状态码', '与原始响应'],
        ['字段契约、校验', '与解析告警'],
        ['唯一键 upsert、', '检查点与对账'],
      ],
      losses: [
        ['漏页无法从下游补回', '持久化游标与分页状态'],
        ['只记成功数分不清限流', '保留状态码、耗时、重试'],
        ['空值分不清缺字段', '还是选择器失效', '保留 parse_status 标记'],
        ['没有幂等会重复或丢失', '对比写入数与唯一键数'],
      ],
      assertionLabel: '可检查的完成断言',
      assertion: '20 个列表页均已生成检查点，1,000 个唯一业务键均已 upsert，隔离区解析失败数为 0',
      assertionNote: '把完成条件写成可检查的断言，比“脚本正常退出”更容易发现静默缺数。',
    },
    {
      kicker: 'Four handoffs',
      title: 'What discovery, fetching, parsing and storage hand over, and what breaks without it',
      label:
        'Four stages of a collection task: discovery, fetching, parsing and storage, each with its handoff artifact, loss consequence and evidence to keep; bottom shows a checkable completion assertion: 20 list pages checkpointed, 1,000 unique business keys upserted, 0 quarantine parse failures',
      caption:
        'Handoff artifacts connect the four stages, and they double as troubleshooting checkpoints: pages missed in discovery cannot be recovered downstream, so cursors and pagination state must be persisted; recording only success counts in fetching mixes rate limiting with cache hits; parsing needs parse_status to tell missing data from broken selectors; storage compares write counts with unique-key counts to catch duplicates. The bottom line turns completion into a checkable assertion that exposes silent data loss better than “the script exited normally.”',
      topLeft: 'FOUR STAGES: HANDOFFS, LOSSES AND EVIDENCE',
      topRight: 'CONSEQUENCE AND EVIDENCE TO KEEP',
      stages: [
        { num: '01', title: 'Discovery', role: 'entry and context' },
        { num: '02', title: 'Fetching', role: 'rate, session, response' },
        { num: '03', title: 'Parsing', role: 'fields and validation' },
        { num: '04', title: 'Storage', role: 'upsert and reconcile' },
      ],
      handoffs: [
        ['URLs, cursors,', 'parent-child, dedup keys'],
        ['Rate limits, sessions', 'status codes, raw body'],
        ['Field contracts,', 'validation, parse warnings'],
        ['Unique-key upsert', 'checkpoints, reconcile'],
      ],
      losses: [
        ['Missed pages cannot be', 'recovered downstream', 'persist cursor state'],
        ['Success count hides', 'rate limits vs cache', 'log status, latency, retry'],
        ['Nulls cannot tell missing', 'data from broken selectors', 'save the parse_status flag'],
        ['No idempotency means', 'duplicates or loss', 'diff writes vs unique keys'],
      ],
      assertionLabel: 'CHECKABLE COMPLETION ASSERTION',
      assertion: '20 list pages checkpointed, 1,000 unique business keys upserted, 0 quarantine parse failures',
      assertionNote:
        'Written as a checkable assertion, it exposes silent data loss better than “the script exited normally.”',
    },
  )

  const xs = [16, 240, 464, 688]
  const w = 186
  const centers = xs.map((x) => x + w / 2)

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={384}>
      <ArrowDefs id="py-scraping-stages" />
      <text x={16} y={28} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={28} textAnchor="end" fontSize={9.8} fill="var(--ni-amber)" className="art-fig-mono">
        {L.topRight}
      </text>

      {xs.map((x, i) => (
        <g key={L.stages[i].num}>
          <rect x={x} y={42} width={w} height={74} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={x + 14} y={61} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
            {L.stages[i].num}
          </text>
          <text x={x + 14} y={84} fontSize={14} fontWeight={500} fill="var(--ni-ink)">
            {L.stages[i].title}
          </text>
          <text x={x + 14} y={102} fontSize={10} fill="var(--ni-muted)">
            {L.stages[i].role}
          </text>
          <line x1={centers[i]} y1={116} x2={centers[i]} y2={124} stroke="var(--ni-line-2)" />
        </g>
      ))}

      {xs.slice(0, 3).map((x) => (
        <SvgArrow key={`arrow-${x}`} id="py-scraping-stages" d={`M ${x + w + 2} 79 L ${x + w + 32} 79`} tone="mint" />
      ))}

      {xs.map((x, i) => (
        <Panel
          key={`handoff-${x}`}
          x={x}
          y={124}
          w={w}
          h={54}
          lines={L.handoffs[i].map((text) => ({ text, size: 10 }))}
          fill="var(--ni-mint)"
          fillOpacity={0.12}
          stroke="var(--ni-mint)"
          strokeOpacity={0.5}
        />
      ))}

      {xs.map((x, i) => (
        <g key={`loss-${x}`}>
          <line x1={centers[i]} y1={178} x2={centers[i]} y2={190} stroke="var(--ni-amber)" strokeOpacity={0.5} />
          <Panel
            x={x}
            y={190}
            w={w}
            h={58}
            lines={L.losses[i].map((text) => ({ text, size: 10 }))}
            fill="var(--ni-amber)"
            fillOpacity={0.12}
            stroke="var(--ni-amber)"
            strokeOpacity={0.45}
          />
        </g>
      ))}

      <line x1={16} y1={264} x2={884} y2={264} stroke="var(--ni-line-2)" />
      <rect x={16} y={280} width={868} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={32} y={302} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.assertionLabel}
      </text>
      <text x={32} y={328} fontSize={11.5} fill="var(--ni-ink)">
        {L.assertion}
      </text>
      <text x={32} y={366} fontSize={10.2} fill="var(--ni-muted)">
        {L.assertionNote}
      </text>
    </FigureFrame>
  )
}

export function PyScrapingReverseGateFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '逆向判断',
      title: '四道关口与一条停止线：什么时候不该做 JS 逆向',
      label:
        '从授权与替代数据源开始的四道判断关口：官方 API 或授权数据源可用则按文档接入；接口可直接重放时停留在协议层；参数由前端脚本生成时仅在获授权且逻辑独立时按契约实现；依赖登录、验证码或风控时越过停止线，停止自动化尝试',
      caption:
        '判断从授权和替代数据源开始，不先从混淆代码入手。四个关口按成本与风险递增排列：官方 API 或授权数据源优先；接口可直接重放时停留在协议层，参数固定或仅分页、时间戳即可完成协议分析与监控；参数由前端脚本生成时，只有获授权且逻辑独立的签名逻辑才按契约实现并补固定向量测试；依赖登录、验证码或风控时越过停止线，转向官方授权、人工流程或放弃该数据源。停止来自条款、授权与法律边界，与技术能力无关。',
      top: '判断顺序：从授权与替代来源开始，成本与风险逐层递增',
      q1: '官方 API 或授权数据源可用？',
      q1sub: '先确认官方渠道是否覆盖字段、频率与用途',
      a1Title: '按文档接入',
      a1Detail: '鉴权、配额与字段契约清晰，稳定性、合规性与维护成本更优',
      a1Tag: '成本最低',
      q2: '接口可直接重放？',
      q2sub1: '不触碰前端脚本',
      q2sub2: '先看参数是否固定',
      b2a: '是：参数固定或仅分页、时间戳',
      b2aOut: '完成协议分析与监控',
      b2b: '响应缺字段或依赖渲染',
      b2bOut: '评估其他授权来源',
      q3: '参数由前端脚本生成？',
      q3sub1: '先确认已获授权',
      q3sub2: '再评估复现成本',
      b3a: '获授权且逻辑独立',
      b3aOut: '按契约实现，补固定向量测试',
      b3b: '依赖设备信息或混淆',
      b3bOut: '维护成本高，评估替代方案',
      stopLine: '停止线：以下情形不进入自动化实现',
      q4Lines: ['依赖登录、验证码', '或风控？'],
      q4note: '可能违反条款、授权或法律',
      a4Title: '停止自动化尝试',
      a4Detail: '走官方授权或人工流程；必要时放弃该数据源',
      a4Note: '停止源于条款、授权与法律边界，与技术能力无关',
    },
    {
      kicker: 'Reverse-engineering gates',
      title: 'Four gates and a stop line: when not to reverse engineer JavaScript',
      label:
        'Four judgment gates starting from authorization and alternative sources: use an official API or authorized source per documentation; stay at the protocol layer when the API can be replayed; implement script-generated parameters per contract only when authorized and self-contained; stop automated attempts at the stop line when login, CAPTCHA or risk control is involved',
      caption:
        'The judgment starts with authorization and alternative sources, not with obfuscated code. The gates are ordered by rising cost and risk: official APIs and authorized sources come first; a directly replayable API stays at the protocol layer; script-generated parameters get implemented per contract with fixed vector tests only when authorized and self-contained; dependence on login, CAPTCHA or risk control crosses the stop line toward official authorization, manual processes, or dropping the source. Stopping reflects terms, authorization and legal limits, not a capability gap.',
      top: 'JUDGMENT ORDER: START WITH AUTHORIZATION; COST AND RISK GROW DOWNWARD',
      q1: 'Official API or licensed source?',
      q1sub: 'check fields, frequency and scope first',
      a1Title: 'Integrate per documentation',
      a1Detail: 'clear auth, quotas, fields; better stability, compliance, maintenance',
      a1Tag: 'lowest cost',
      q2: 'Can the API be replayed directly?',
      q2sub1: 'without touching frontend scripts',
      q2sub2: 'params fixed or only paging?',
      b2a: 'Yes: fixed params, pagination, timestamp',
      b2aOut: 'protocol analysis + monitoring',
      b2b: 'Missing fields or needs rendering',
      b2bOut: 'evaluate other authorized sources',
      q3: 'Parameters generated by page scripts?',
      q3sub1: 'authorization confirmed first',
      q3sub2: 'then reproduction cost',
      b3a: 'Authorized, self-contained logic',
      b3aOut: 'implement per contract + fixed vectors',
      b3b: 'Device info or obfuscation',
      b3bOut: 'high maintenance, evaluate alternatives',
      stopLine: 'STOP LINE: no automated implementation beyond this gate',
      q4Lines: ['Depends on login, CAPTCHA', 'or risk control?'],
      q4note: 'may violate terms or authorization',
      a4Title: 'Stop automated attempts',
      a4Detail: 'Use official authorization or manual processes; otherwise drop the source.',
      a4Note: 'Stopping reflects terms, authorization and legal limits, not a capability gap.',
    },
  )

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={472}>
      <ArrowDefs id="py-reverse-gate" />
      <text x={52} y={30} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top}
      </text>
      <SvgArrow id="py-reverse-gate" d="M 32 48 L 32 446" tone="amber" width={1.2} opacity={0.5} />

      <rect x={52} y={46} width={280} height={72} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={68} y={66} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        01
      </text>
      <text x={68} y={86} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.q1}
      </text>
      <text x={68} y={104} fontSize={10} fill="var(--ni-muted)">
        {L.q1sub}
      </text>
      <SvgArrow id="py-reverse-gate" d="M 334 82 L 352 82" tone="mint" />
      <rect
        x={356}
        y={46}
        width={528}
        height={72}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={372} y={76} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
        {L.a1Title}
      </text>
      <text x={868} y={76} textAnchor="end" fontSize={10.5} fill="var(--ni-mint)">
        {L.a1Tag}
      </text>
      <text x={372} y={98} fontSize={10} fill="var(--ni-muted)">
        {L.a1Detail}
      </text>

      <rect x={52} y={130} width={280} height={96} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={68} y={150} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        02
      </text>
      <text x={68} y={170} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.q2}
      </text>
      <text x={68} y={188} fontSize={10} fill="var(--ni-muted)">
        {L.q2sub1}
      </text>
      <text x={68} y={204} fontSize={10} fill="var(--ni-muted)">
        {L.q2sub2}
      </text>
      <SvgArrow id="py-reverse-gate" d="M 334 178 L 352 178" tone="mint" />
      <rect
        x={356}
        y={130}
        width={528}
        height={42}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={372} y={156} fontSize={10.5} fill="var(--ni-ink)">
        {L.b2a}
      </text>
      <text x={868} y={156} textAnchor="end" fontSize={10.2} fill="var(--ni-mint)">
        {L.b2aOut}
      </text>
      <rect
        x={356}
        y={180}
        width={528}
        height={42}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={372} y={206} fontSize={10.5} fill="var(--ni-ink)">
        {L.b2b}
      </text>
      <text x={868} y={206} textAnchor="end" fontSize={10.2} fill="var(--ni-amber)">
        {L.b2bOut}
      </text>

      <rect x={52} y={238} width={280} height={96} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={68} y={258} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        03
      </text>
      <text x={68} y={278} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.q3}
      </text>
      <text x={68} y={296} fontSize={10} fill="var(--ni-muted)">
        {L.q3sub1}
      </text>
      <text x={68} y={312} fontSize={10} fill="var(--ni-muted)">
        {L.q3sub2}
      </text>
      <SvgArrow id="py-reverse-gate" d="M 334 286 L 352 286" tone="mint" />
      <rect
        x={356}
        y={238}
        width={528}
        height={42}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={372} y={264} fontSize={10.5} fill="var(--ni-ink)">
        {L.b3a}
      </text>
      <text x={868} y={264} textAnchor="end" fontSize={10.2} fill="var(--ni-mint)">
        {L.b3aOut}
      </text>
      <rect
        x={356}
        y={288}
        width={528}
        height={42}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={372} y={314} fontSize={10.5} fill="var(--ni-ink)">
        {L.b3b}
      </text>
      <text x={868} y={314} textAnchor="end" fontSize={10.2} fill="var(--ni-amber)">
        {L.b3bOut}
      </text>

      <line x1={52} y1={352} x2={884} y2={352} stroke="var(--ni-red)" strokeOpacity={0.5} strokeDasharray="4 4" />
      <text x={52} y={344} fontSize={10} fill="var(--ni-red)" className="art-fig-mono">
        {L.stopLine}
      </text>

      <rect x={52} y={362} width={280} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={68} y={380} fontSize={9.8} fill="var(--ni-red)" className="art-fig-mono">
        04
      </text>
      <text x={68} y={398} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.q4Lines[0]}
      </text>
      <text x={68} y={414} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.q4Lines[1]}
      </text>
      <text x={68} y={432} fontSize={10} fill="var(--ni-muted)">
        {L.q4note}
      </text>
      <SvgArrow id="py-reverse-gate" d="M 334 405 L 352 405" tone="red" />
      <rect
        x={356}
        y={362}
        width={528}
        height={86}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <text x={372} y={388} fontSize={12.5} fontWeight={500} fill="var(--ni-red)">
        {L.a4Title}
      </text>
      <text x={372} y={410} fontSize={10.5} fill="var(--ni-ink)">
        {L.a4Detail}
      </text>
      <text x={372} y={430} fontSize={10} fill="var(--ni-muted)">
        {L.a4Note}
      </text>
    </FigureFrame>
  )
}

export function PyScrapingScheduleStatesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '调度状态机',
      title: '五个任务状态、三项租约字段与一条崩溃回收路径',
      label:
        '调度状态机的五个状态 pending、processing、succeeded、retryable_failed、terminal_failed，processing 领取时写入 owner、lease_token 与 lease_expires_at，瞬时错误回到 pending，重试耗尽或不可重试进入 terminal_failed，进程崩溃后租约过期经 CAS 重置为可领取，人工确认后可重放',
      caption:
        '消费者领取任务时把 pending 改为 processing，并写入 owner、lease_token 与 lease_expires_at；续期和释放都要校验令牌，避免过期持有者继续提交结果。瞬时错误或限流在未达上限时进入 retryable_failed，按 next_run_at 回到 pending；不可重试或重试耗尽进入 terminal_failed，保留错误与原始响应，只有人工确认后才重放。进程崩溃时租约自然过期，其他消费者通过比较并交换把任务重新置为可领取，形成兜底回收。succeeded 与 terminal_failed 都要保留记录，分别用于增量对比与人工处理。',
      top: '任务状态、租约字段与崩溃回收',
      pending: ['pending', '待处理'],
      processing: ['processing', '处理中 · 持租约'],
      succeeded: ['succeeded', '成功 · 保留记录', '键与更新时间保留'],
      retryable: ['retryable_failed', '可重试失败', 'next_run_at + 次数'],
      terminal: ['terminal_failed', '终止失败 · 人工处理', '保留错误与原始响应'],
      leaseTitle: '领取时写入租约',
      leaseFields: 'owner · lease_token · lease_expires_at',
      leaseNote: '续期与释放都校验令牌',
      claim1: '领取任务',
      claim2: '写租约与令牌',
      done1: '校验通过',
      done2: '清除租约',
      retryLabel: '瞬时 / 限流',
      termLabel: '不可重试或重试耗尽',
      retryBack: 'next_run_at 到期回到 pending',
      leaseLabel: '进程崩溃 → 租约过期 → CAS 重置为可领取',
      manualLabel: '人工确认后重放为 pending',
    },
    {
      kicker: 'Scheduler state machine',
      title: 'Five task states, three lease fields and one crash-recovery path',
      label:
        'Five scheduler states pending, processing, succeeded, retryable_failed and terminal_failed; claiming writes owner, lease_token and lease_expires_at; transient errors return to pending, exhausted or non-retryable errors enter terminal_failed, and after a crash lease expiry resets the task to claimable through compare-and-swap, with manual replay from terminal_failed',
      caption:
        'A consumer claims a task by moving it from pending to processing and writing owner, lease_token and lease_expires_at; renewal and release both verify the token so a stale holder cannot keep submitting results. Transient errors or rate limiting below the attempt limit enter retryable_failed and return to pending when next_run_at is due; non-retryable errors or exhausted attempts enter terminal_failed, keeping the error and raw response until manual confirmation replays the task. If a process crashes, the lease expires naturally and another consumer resets the task to claimable with compare-and-swap. Both succeeded and terminal_failed keep records, for incremental comparison and manual handling respectively.',
      top: 'TASK STATES, LEASE FIELDS AND CRASH RECOVERY',
      pending: ['pending', 'waiting'],
      processing: ['processing', 'in flight · leased'],
      succeeded: ['succeeded', 'success · keep record', 'keep key + update time'],
      retryable: ['retryable_failed', 'retryable failure', 'next_run_at + attempts'],
      terminal: ['terminal_failed', 'terminal · manual only', 'keep error + raw response'],
      leaseTitle: 'Lease written on claim',
      leaseFields: 'owner · lease_token · lease_expires_at',
      leaseNote: 'token checked on renew and release',
      claim1: 'claim task',
      claim2: 'lease + token',
      done1: 'validated',
      done2: 'lease cleared',
      retryLabel: 'transient / 429',
      termLabel: 'non-retryable / exhausted',
      retryBack: 'next_run_at due → pending',
      leaseLabel: 'crash → lease expires → CAS back to claimable',
      manualLabel: 'manual replay after review',
    },
  )

  const stateLines = (lines: string[]): Line[] => [
    { text: lines[0], size: 11, mono: true },
    { text: lines[1], size: 10.5, fill: 'var(--ni-ink)' },
    ...(lines[2] ? [{ text: lines[2], size: 9.8, fill: 'var(--ni-muted)' }] : []),
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={412}>
      <ArrowDefs id="py-scraping-states" />
      <text x={16} y={28} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top}
      </text>

      <Panel x={40} y={56} w={160} h={64} lines={stateLines(L.pending)} fill="var(--ni-panel-2)" />
      <Panel
        x={330}
        y={56}
        w={170}
        h={64}
        lines={stateLines(L.processing)}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <Panel
        x={660}
        y={56}
        w={200}
        h={64}
        lines={stateLines(L.succeeded)}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <Panel
        x={660}
        y={160}
        w={200}
        h={64}
        lines={stateLines(L.retryable)}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <Panel
        x={660}
        y={290}
        w={200}
        h={64}
        lines={stateLines(L.terminal)}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />

      <rect x={52} y={162} width={308} height={76} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={68} y={184} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.leaseTitle}
      </text>
      <text x={68} y={204} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.leaseFields}
      </text>
      <text x={68} y={224} fontSize={10} fill="var(--ni-muted)">
        {L.leaseNote}
      </text>

      <SvgArrow id="py-scraping-states" d="M 202 88 L 326 88" tone="muted" />
      <text x={264} y={63} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
        {L.claim1}
      </text>
      <text x={264} y={77} textAnchor="middle" fontSize={9.8} fill="var(--ni-muted)">
        {L.claim2}
      </text>

      <SvgArrow id="py-scraping-states" d="M 502 88 L 656 88" tone="mint" />
      <text x={580} y={63} textAnchor="middle" fontSize={10.2} fill="var(--ni-mint)">
        {L.done1}
      </text>
      <text x={580} y={77} textAnchor="middle" fontSize={9.8} fill="var(--ni-mint)">
        {L.done2}
      </text>

      <SvgArrow id="py-scraping-states" d="M 500 104 L 565 104 L 565 192 L 656 192" tone="amber" />
      <text x={568} y={181} fontSize={10.2} fill="var(--ni-amber)">
        {L.retryLabel}
      </text>

      <SvgArrow id="py-scraping-states" d="M 466 120 L 466 322 L 656 322" tone="red" />
      <text x={474} y={311} fontSize={10.2} fill="var(--ni-red)">
        {L.termLabel}
      </text>

      <SvgArrow id="py-scraping-states" d="M 700 224 L 700 262 L 150 262 L 150 122" tone="amber" />
      <text x={170} y={252} fontSize={10.2} fill="var(--ni-amber)">
        {L.retryBack}
      </text>

      <SvgArrow
        id="py-scraping-states"
        d="M 400 120 L 400 344 L 110 344 L 110 122"
        tone="amber"
        dashed
        opacity={0.65}
      />
      <text x={128} y={336} fontSize={10.2} fill="var(--ni-amber)">
        {L.leaseLabel}
      </text>

      <SvgArrow id="py-scraping-states" d="M 760 354 L 760 384 L 70 384 L 70 122" tone="amber" opacity={0.65} />
      <text x={162} y={376} fontSize={10.2} fill="var(--ni-amber)">
        {L.manualLabel}
      </text>
    </FigureFrame>
  )
}
