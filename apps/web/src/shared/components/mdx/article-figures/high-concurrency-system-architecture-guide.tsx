import { FigureFrame, tr, type FigureLang } from './frame'

/**
 * Article figures for high-concurrency-system-architecture-guide.
 *
 * 1. HighConcLatencyPathFigure — the 5 / 20 / 3 / 40 ms read path on a real millisecond axis:
 *    a cache hit returns at 28 ms, a miss runs to 68 ms and the database owns 58.8% of the path.
 * 2. HighConcConsistencyWindowFigure — the four consistency tiers from the Section 3.5 table
 *    with their staleness windows, strategies and scenarios, plus the five screening candidates.
 */

const toneText = (tone: 'mint' | 'amber' | 'muted' | 'ink' | 'red') =>
  tone === 'mint'
    ? 'var(--ni-mint)'
    : tone === 'amber'
      ? 'var(--ni-amber)'
      : tone === 'red'
        ? 'var(--ni-red)'
        : tone === 'ink'
          ? 'var(--ni-ink)'
          : 'var(--ni-muted)'

const toneStroke = (tone: 'mint' | 'amber' | 'muted' | 'ink' | 'red') =>
  tone === 'mint'
    ? 'var(--ni-mint)'
    : tone === 'amber'
      ? 'var(--ni-amber)'
      : tone === 'red'
        ? 'var(--ni-red)'
        : tone === 'ink'
          ? 'var(--ni-line)'
          : 'var(--ni-muted)'

export function HighConcLatencyPathFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '分层耗时',
      title: '一次读请求的 68 ms：数据库占了 40 ms，命中在 28 ms 提前返回',
      label:
        '按毫秒时间轴画出的缓存未命中读请求：入口与网关 5 ms、应用编排 20 ms、Redis 3 ms、数据库查询 40 ms，串行总计 68 ms，数据库占 40 ÷ 68 ≈ 58.8%；缓存命中路径在 Redis 之后约 28 ms 返回，并对比分位数与平均值的读法',
      caption:
        '把缓存未命中读请求的四段耗时按真实毫秒数画在同一条时间轴上：入口与网关 5 ms、应用编排 20 ms、Redis 3 ms、数据库查询 40 ms，串行总计 68 ms，其中数据库段占 40 ÷ 68 ≈ 58.8%，是这条路径上优先级最高的优化对象。缓存命中时请求在 28 ms 处提前返回，省掉整整 40 ms 的数据库段；命中流量占多数时，慢查询会被平均值掩盖，需要切到未命中路径或看尾部分位。',
      missRow: '未命中',
      hitRow: '命中路径',
      entry: '入口与网关 5 ms',
      app: '应用编排 20 ms',
      redis: 'Redis 3 ms',
      dbTitle: '数据库查询 40 ms',
      dbShare: '40 ÷ 68 ≈ 58.8%',
      hitSkip: '命中在缓存层提前返回，不走这一段（省 40 ms）',
      hitTotal: '≈ 28 ms',
      ticks: ['0', '5', '25', '28', '68 ms'],
      rules: [
        {
          tag: '规则 01',
          title: '串行相加，并行取最大',
          lines: ['各段耗时按同一请求的关键路径统计', '并行段只取最大值，不直接累加'],
        },
        {
          tag: '规则 02',
          title: '分位数不能直接相加',
          lines: ['各层 P99 之和 ≠ 端到端 P99', '跨服务耗时看同一请求的父子跨度'],
        },
        {
          tag: '规则 03',
          title: '命中占多数时，慢查询被平均值掩盖',
          lines: ['命中约 28 ms，未命中约 68 ms', '切到未命中路径或看尾部分位'],
        },
      ],
      footnote: '定位目标：最先持续饱和的那一层，并把下游被动等待单独拆出来。',
    },
    {
      kicker: 'Layered latency',
      title: 'One 68 ms read: the database owns 40 ms, a hit returns at 28 ms',
      label:
        'A cache-miss read request drawn on a millisecond axis: entry and gateway 5 ms, application orchestration 20 ms, Redis 3 ms, database query 40 ms, serial total 68 ms, database 40 ÷ 68 ≈ 58.8%; the cache-hit path returns after Redis at about 28 ms, with notes on percentiles and averages',
      caption:
        'The four segments of a cache-miss read request are drawn to scale on one millisecond axis: entry and gateway 5 ms, application orchestration 20 ms, Redis 3 ms, database query 40 ms, a serial total of 68 ms in which the database owns 40 ÷ 68 ≈ 58.8% and is the top optimization priority. On a hit the request returns at 28 ms and skips the whole 40 ms database segment; when hits are the majority, slow queries hide behind the average, so switch to the miss path or read tail percentiles.',
      missRow: 'Miss',
      hitRow: 'Hit path',
      entry: 'Entry + gateway 5 ms',
      app: 'Application 20 ms',
      redis: 'Redis 3 ms',
      dbTitle: 'Database query 40 ms',
      dbShare: '40 ÷ 68 ≈ 58.8%',
      hitSkip: 'A hit returns at the cache: this segment is skipped (40 ms saved)',
      hitTotal: '≈ 28 ms',
      ticks: ['0', '5', '25', '28', '68 ms'],
      rules: [
        {
          tag: 'RULE 01',
          title: 'Serial adds, parallel takes max',
          lines: ["Sum spans on one request's critical path;", 'take only the max across parallel spans'],
        },
        {
          tag: 'RULE 02',
          title: 'Percentiles do not add up',
          lines: ['Sum of layer P99 ≠ end-to-end P99', 'Use parent-child spans of one trace'],
        },
        {
          tag: 'RULE 03',
          title: 'High hit rate hides slow queries',
          lines: ['Hit ≈ 28 ms, miss ≈ 68 ms', 'Use the miss path or tail percentiles'],
        },
      ],
      footnote: 'Goal: find the layer that saturates first and stays saturated, then separate passive downstream wait.',
    },
  )

  const rules = [
    { x: 16, tone: 'mint' as const },
    { x: 310, tone: 'amber' as const },
    { x: 604, tone: 'ink' as const },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={326}>
      <text x={16} y={59} fontSize={10.5} fill="var(--ni-muted)">
        {L.missRow}
      </text>

      <rect x={80} y={36} width={55} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={135} y={36} width={220} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={355} y={36} width={33} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect
        x={388}
        y={36}
        width={440}
        height={40}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />

      <text x={64} y={28} fontSize={11} fill="var(--ni-ink)">
        {L.entry}
      </text>
      <text x={245} y={28} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
        {L.app}
      </text>
      <text x={371.5} y={28} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
        {L.redis}
      </text>
      <text x={608} y={54} textAnchor="middle" fontSize={11.5} fill="var(--ni-ink)">
        {L.dbTitle}
      </text>
      <text x={608} y={68} textAnchor="middle" fontSize={9.8} fill="var(--ni-amber)" className="art-fig-mono">
        {L.dbShare}
      </text>

      {[80, 135, 355, 388, 828].map((x, index) => (
        <g key={x}>
          <line x1={x} y1={76} x2={x} y2={82} stroke="var(--ni-line)" />
          <text x={x} y={95} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
            {L.ticks[index]}
          </text>
        </g>
      ))}

      <text x={16} y={140} fontSize={10.5} fill="var(--ni-muted)">
        {L.hitRow}
      </text>
      <rect
        x={80}
        y={124}
        width={55}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <rect
        x={135}
        y={124}
        width={220}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <rect
        x={355}
        y={124}
        width={33}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <rect x={388} y={124} width={440} height={24} fill="none" stroke="var(--ni-line)" strokeDasharray="4 4" />
      <text x={608} y={140} textAnchor="middle" fontSize={9.8} fill="var(--ni-muted)">
        {L.hitSkip}
      </text>
      <text x={876} y={140} textAnchor="end" fontSize={11} fill="var(--ni-mint)">
        {L.hitTotal}
      </text>

      {L.rules.map((rule, index) => {
        const box = rules[index]
        return (
          <g key={rule.tag}>
            <rect x={box.x} y={178} width={270} height={100} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={box.x + 16} y={200} fontSize={9.5} fill={toneText(box.tone)} className="art-fig-mono">
              {rule.tag}
            </text>
            <text x={box.x + 16} y={222} fontSize={11.5} fill="var(--ni-ink)">
              {rule.title}
            </text>
            {rule.lines.map((line, lineIndex) => (
              <text key={line} x={box.x + 16} y={246 + lineIndex * 18} fontSize={9.8} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={16} y={304} fontSize={10} fill="var(--ni-muted)">
        {L.footnote}
      </text>
    </FigureFrame>
  )
}

export function HighConcConsistencyWindowFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '一致性窗口',
      title: '四档一致性要求对应的陈旧窗口、可用策略与候选数据',
      label:
        '强一致、读己之写、最终一致、弱一致四档一致性要求的陈旧窗口量级、可用策略与适用场景，下方把商品详情、库存、订单状态、配置与日志查询五个候选数据按一致性要求与缓存收益给出初筛结论',
      caption:
        '上面四列对应 3.5 节的一致性表：强一致不走缓存，仍有读写竞争；读己之写的窗口从百毫秒级到复制延迟；最终一致为秒级，取决于重试与传播延迟；弱一致为分钟级，上限与 TTL 或刷新周期相关。下方五张卡片是同一批候选数据的初筛：商品详情读多写少，适合多级缓存与较短本地 TTL；库存收益高却受强一致约束，仍要短 TTL、版本校验或直接读库；日志查询数据量大、查询条件多变，投入多级缓存往往不划算。窗口长度为量级参考，列首刻度条只示意相对大小。',
      tiers: [
        {
          name: '强一致',
          tone: 'amber' as const,
          gauge: 10,
          window: ['无缓存陈旧窗口', '仍有读写竞争'],
          strategies: ['不经缓存、事务与锁', '版本号校验'],
          scenario: '适用：库存扣减、支付',
        },
        {
          name: '读己之写',
          tone: 'mint' as const,
          gauge: 46,
          window: ['百毫秒级', '到复制延迟'],
          strategies: ['写后短时读主库', '按用户粘滞、等待位点'],
          scenario: '适用：订单、个人资料',
        },
        {
          name: '最终一致',
          tone: 'mint' as const,
          gauge: 92,
          window: ['秒级，取决于重试', '与传播延迟'],
          strategies: ['更新数据库后删缓存并重试', '延迟双删、变更日志订阅'],
          scenario: '适用：商品、评论',
        },
        {
          name: '弱一致',
          tone: 'muted' as const,
          gauge: 140,
          window: ['分钟级，上限与 TTL', '或刷新周期相关'],
          strategies: ['固定 TTL、逻辑过期', '后台刷新'],
          scenario: '适用：榜单、推荐、统计',
        },
      ],
      screenTitle: '候选数据初筛：一致性要求 × 缓存收益',
      screenNote: '放进同一张图讨论，不替代定量计算',
      candidates: [
        {
          name: '商品详情',
          tone: 'mint' as const,
          note: ['读多写少', '可接受秒级陈旧'],
          verdict: ['多级缓存', '+ 较短本地 TTL'],
        },
        {
          name: '库存',
          tone: 'amber' as const,
          note: ['强一致要求', '缓存收益高'],
          verdict: ['短 TTL、版本校验', '或直接读数据库'],
        },
        {
          name: '订单状态',
          tone: 'ink' as const,
          note: ['读己之写', '按用户粘滞主库'],
          verdict: ['短时读主库', '或按用户粘滞'],
        },
        {
          name: '配置',
          tone: 'muted' as const,
          note: ['变更少', '本地缓存即可'],
          verdict: ['本地缓存即可'],
        },
        {
          name: '日志查询',
          tone: 'muted' as const,
          note: ['数据量大', '缓存收益低'],
          verdict: ['权衡查询条件变化', '与数据量'],
        },
      ],
      footnote: '陈旧窗口为量级参考，需按链路实测；列首刻度条只示意窗口的相对量级。',
    },
    {
      kicker: 'Consistency windows',
      title: 'Four consistency tiers: staleness window, strategies and candidate data',
      label:
        'Staleness windows, strategies and scenarios for strong consistency, read-your-writes, eventual consistency and weak consistency, with a screening row below for product details, inventory, order status, configuration and log queries by consistency requirement and cache benefit',
      caption:
        'The four columns follow the consistency table in Section 3.5: strong consistency bypasses the cache and still has read-write races; read-your-writes spans hundreds of milliseconds to replication lag; eventual consistency is seconds, driven by retries and propagation; weak consistency is minutes, capped by TTL or refresh cycle. The five cards below screen the candidate data: product details are read-heavy and accept seconds of staleness, so multi-tier caching with a short local TTL fits; inventory has high cache benefit but strong consistency constraints, so it still needs short TTLs, version checks or direct database reads; log queries have large volume and changing query shapes, so multi-tier caching rarely pays. Windows are order-of-magnitude references and the header bars only show relative scale.',
      tiers: [
        {
          name: 'Strong consistency',
          tone: 'amber' as const,
          gauge: 10,
          window: ['no cache staleness;', 'read-write races remain'],
          strategies: ['Bypass cache; transactions', 'and locks; version checks'],
          scenario: 'Suits: inventory, payments',
        },
        {
          name: 'Read-your-writes',
          tone: 'mint' as const,
          gauge: 46,
          window: ['hundreds of ms to', 'replication lag'],
          strategies: ['Read primary right after write', 'Pin user, wait for position'],
          scenario: 'Suits: orders, profiles',
        },
        {
          name: 'Eventual consistency',
          tone: 'mint' as const,
          gauge: 92,
          window: ['seconds; driven by retries', 'and propagation delay'],
          strategies: ['Delete cache after DB update,', 'retry; delayed double delete,', 'change-log subscription'],
          scenario: 'Suits: products, comments',
        },
        {
          name: 'Weak consistency',
          tone: 'muted' as const,
          gauge: 140,
          window: ['minutes; capped by TTL', 'or refresh cycle'],
          strategies: ['Fixed TTL, logical expiry,', 'background refresh'],
          scenario: 'Suits: leaderboards, stats',
        },
      ],
      screenTitle: 'Screening candidate data: consistency × cache benefit',
      screenNote: 'one chart for discussion, not a substitute for math',
      candidates: [
        {
          name: 'Product details',
          tone: 'mint' as const,
          note: ['Read-heavy, accepts', 'seconds of staleness'],
          verdict: ['Multi-tier cache', '+ short local TTL'],
        },
        {
          name: 'Inventory',
          tone: 'amber' as const,
          note: ['Strong consistency;', 'high cache benefit'],
          verdict: ['Short TTL, version check', 'or read the DB directly'],
        },
        {
          name: 'Order status',
          tone: 'ink' as const,
          note: ['Read-your-writes;', 'pin to the primary'],
          verdict: ['Read primary briefly,', 'or pin the user'],
        },
        {
          name: 'Configuration',
          tone: 'muted' as const,
          note: ['Rarely changes;', 'a local cache suffices'],
          verdict: ['A local cache suffices'],
        },
        {
          name: 'Log queries',
          tone: 'muted' as const,
          note: ['Large data volume;', 'low cache benefit'],
          verdict: ['Weigh changing queries', 'and data volume'],
        },
      ],
      footnote: 'Staleness windows are order-of-magnitude references; header gauges only show relative scale.',
    },
  )

  const tierX = [16, 236, 456, 676]
  const chipX = [16, 192, 368, 544, 720]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={362}>
      {L.tiers.map((tier, index) => {
        const x = tierX[index]
        return (
          <g key={tier.name}>
            <rect x={x} y={14} width={208} height={164} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x + 16} y={38} fontSize={9.6} fill={toneText(tier.tone)} className="art-fig-mono">
              {String(index + 1).padStart(2, '0')}
            </text>
            <text x={x + 40} y={38} fontSize={12.8} fontWeight={500} fill="var(--ni-ink)">
              {tier.name}
            </text>
            {tier.window.map((line, lineIndex) => (
              <text key={line} x={x + 16} y={56 + lineIndex * 12} fontSize={9.5} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            <rect x={x + 16} y={76} width={176} height={6} fill="var(--ni-line-2)" />
            <rect x={x + 16} y={76} width={tier.gauge} height={6} fill={toneText(tier.tone)} fillOpacity={0.45} />
            <line x1={x + 16} y1={92} x2={x + 192} y2={92} stroke="var(--ni-line-2)" />
            {tier.strategies.map((line, lineIndex) => (
              <text key={line} x={x + 16} y={110 + lineIndex * 15} fontSize={10.2} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            <text x={x + 16} y={160} fontSize={10} fill={toneText(tier.tone)}>
              {tier.scenario}
            </text>
          </g>
        )
      })}

      <text x={16} y={198} fontSize={11.2} fill="var(--ni-ink)">
        {L.screenTitle}
      </text>
      <text x={876} y={198} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.screenNote}
      </text>

      {L.candidates.map((item, index) => {
        const x = chipX[index]
        return (
          <g key={item.name}>
            <rect
              x={x}
              y={210}
              width={164}
              height={114}
              fill="var(--ni-panel-2)"
              stroke={toneStroke(item.tone)}
              strokeOpacity={0.5}
            />
            <text x={x + 14} y={234} fontSize={11.3} fontWeight={500} fill="var(--ni-ink)">
              {item.name}
            </text>
            {item.note.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={253 + lineIndex * 14} fontSize={9.5} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            <line x1={x + 14} y1={278} x2={x + 150} y2={278} stroke="var(--ni-line-2)" />
            {item.verdict.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={295 + lineIndex * 14} fontSize={9.6} fill={toneText(item.tone)}>
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={16} y={342} fontSize={9.4} fill="var(--ni-muted)">
        {L.footnote}
      </text>
    </FigureFrame>
  )
}
