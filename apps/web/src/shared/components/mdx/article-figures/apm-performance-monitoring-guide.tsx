import { FigureFrame, tr, type FigureLang } from './frame'

/**
 * Article figures for apm-performance-monitoring-guide.
 *
 * 1. ApmSignalZoomFigure — metrics, traces and logs zoomed onto the same slow checkout request.
 * 2. ApmRequestPathFigure — five instrumentation points on an illustrative 1.4 s request and the failure-branch gap.
 * 3. ApmBurnRateFigure — 30-day error budget, three burn-rate tiers, long/short windows and error-rate thresholds.
 */

const toneColor = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
} as const

export function ApmSignalZoomFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '三类信号',
      title: '同一次慢请求，三类信号各看到哪一层',
      label:
        '指标、追踪与日志三类信号分别回答的问题、典型数据、成本驱动、常见误用与查询方式，并用同一次结算慢请求的 P95 曲线、采样调用树与日志行对照三者的粒度',
      caption:
        '指标把许多请求聚合成曲线与分位数，查询成本低，适合先缩小范围；追踪保留一条被采样请求的调用树，能指出慢在哪一段；日志记录离散事件的参数、错误与 trace_id，上下文最丰富但数据量最大。任何一层缺失，排查路径都会断在中间；排查顺序按成本递增，先用指标缩小范围，再用追踪与日志收窄原因。',
      tags: ['01 指标', '02 追踪', '03 日志'],
      questions: [
        ['有多少、是否越线', '趋势怎样'],
        ['慢在哪一段', '谁调用了谁'],
        ['当时发生了什么', '参数与错误是什么'],
      ],
      footers: ['聚合数值 · 丢失单条请求', '保留一条被采样请求的调用树', '离散事件：参数、错误与上下文'],
      metricSpark: 'P95 180 ms → 1.4 s',
      traceId: 'trace_id 7f3a…',
      traceRows: ['入口', '应用', '下游', '存储'],
      logLines: [
        '14:02:11.238 WARN checkout',
        'trace_id=7f3a… action=refund',
        'status=timeout retry=1',
        'error=ETIMEDOUT',
      ],
      factLabels: ['典型数据', '成本驱动', '常见误用', '查询方式'],
      facts: [
        [
          '计数、耗时分布、饱和度',
          '时间序列数量、采集频率、保留周期',
          '平均值代替分位数、高基数标签',
          '时间序列、标签与函数',
        ],
        [
          'trace、span、属性、事件',
          'span 数量、属性大小、采样与保留',
          '全量采集，缺少采样与尾部保留',
          'trace_id、服务名、耗时或属性',
        ],
        ['结构化事件、堆栈、业务字段', '写入量、索引、保留周期', '当文本堆积，缺少关联字段', '全文与结构化字段过滤'],
      ],
      zoomNote: '按成本递增排查：指标先缩小范围 → 追踪定位到 span → 日志查看参数与错误上下文',
    },
    {
      kicker: 'Three signals',
      title: 'One slow request, three resolutions of signal',
      label:
        'The questions, typical data, cost drivers, common misuses, and query methods of metrics, traces, and logs, set against the P95 curve of the same slow checkout request, a sampled call tree, and log lines',
      caption:
        'Metrics aggregate many requests into curves and quantiles; they are cheap to query and suited to narrowing the scope first. Traces keep the call tree of one sampled request and show which segment is slow. Logs record discrete events with parameters, errors, and trace_id—the richest context and the largest data volume. Missing any layer breaks the troubleshooting path; troubleshoot in rising cost order, using metrics to narrow, then traces and logs to pin down the cause.',
      tags: ['01 METRICS', '02 TRACES', '03 LOGS'],
      questions: [
        ['How many, over threshold,', 'what is the trend?'],
        ['Which segment is slow,', 'who called whom?'],
        ['What happened then?', 'Which params and errors?'],
      ],
      footers: [
        'aggregate: loses the individual request',
        "one sampled request's call tree",
        'discrete events: params, errors, context',
      ],
      metricSpark: 'P95 180 ms → 1.4 s',
      traceId: 'trace_id 7f3a…',
      traceRows: ['ingress', 'app', 'HTTP', 'DB'],
      logLines: [
        '14:02:11.238 WARN checkout',
        'trace_id=7f3a… action=refund',
        'status=timeout retry=1',
        'error=ETIMEDOUT',
      ],
      factLabels: ['Typical data', 'Cost driver', 'Common misuse', 'Query'],
      facts: [
        [
          'counts, latency, saturation',
          'series count, scrape rate, retention',
          'mean for quantiles, high cardinality',
          'time series, labels, functions',
        ],
        [
          'trace, span, attributes, events',
          'span count, attribute size, sampling',
          'collect all, no sampling or tail policy',
          'trace_id, service, duration, attributes',
        ],
        [
          'events, stack traces, business fields',
          'write volume, indexing, retention',
          'pile of text, no correlation fields',
          'full text and structured fields',
        ],
      ],
      zoomNote:
        'Troubleshoot in rising cost order: metrics narrow → traces isolate a span → logs add params and errors',
    },
  )

  const colX = [20, 312, 604]
  const spark = [0.15, 0.2, 0.18, 0.24, 0.22, 0.3, 0.28, 0.42, 0.55, 0.5, 0.78, 1]
  const traceBars = [
    { from: 0, to: 0.42, kind: 'plain' as const },
    { from: 0.06, to: 0.98, kind: 'mint' as const },
    { from: 0.24, to: 0.6, kind: 'plain' as const },
    { from: 0.62, to: 0.95, kind: 'amber' as const },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={400}>
      <line x1={304} y1={24} x2={304} y2={332} stroke="var(--ni-line-2)" />
      <line x1={596} y1={24} x2={596} y2={332} stroke="var(--ni-line-2)" />

      {colX.map((col, index) => (
        <g key={L.tags[index]}>
          <text x={col + 12} y={30} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
            {L.tags[index]}
          </text>
          {L.questions[index].map((line, lineIndex) => (
            <text key={line} x={col + 12} y={52 + lineIndex * 16} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
              {line}
            </text>
          ))}

          {index === 0 ? (
            <g>
              <text x={col + 16} y={94} fontSize={9.4} fill="var(--ni-amber)" className="art-fig-mono">
                {L.metricSpark}
              </text>
              {[104, 136, 168].map((y) => (
                <line key={y} x1={col + 16} y1={y} x2={col + 252} y2={y} stroke="var(--ni-line-2)" />
              ))}
              <polyline
                points={spark
                  .map((value, pointIndex) => {
                    const px = col + 16 + (pointIndex * 236) / (spark.length - 1)
                    const py = 168 - value * 64
                    return `${px.toFixed(1)},${py.toFixed(1)}`
                  })
                  .join(' ')}
                fill="none"
                stroke="var(--ni-mint)"
                strokeWidth={1.6}
              />
              <circle cx={col + 252} cy={104} r={3.3} fill="var(--ni-amber)" />
            </g>
          ) : null}

          {index === 1 ? (
            <g>
              <text x={col + 16} y={96} fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
                {L.traceId}
              </text>
              {traceBars.map((bar, rowIndex) => {
                const rowY = 114 + rowIndex * 16
                const bx = col + 58 + bar.from * 194
                const bw = (bar.to - bar.from) * 194
                const fill =
                  bar.kind === 'mint'
                    ? 'var(--ni-mint)'
                    : bar.kind === 'amber'
                      ? 'var(--ni-amber)'
                      : 'var(--ni-panel-2)'
                const stroke =
                  bar.kind === 'mint' ? 'var(--ni-mint)' : bar.kind === 'amber' ? 'var(--ni-amber)' : 'var(--ni-line)'
                return (
                  <g key={L.traceRows[rowIndex]}>
                    <text x={col + 12} y={rowY} fontSize={9.2} fill="var(--ni-muted)">
                      {L.traceRows[rowIndex]}
                    </text>
                    <rect
                      x={bx}
                      y={rowY - 8}
                      width={bw}
                      height={11}
                      fill={fill}
                      fillOpacity={bar.kind === 'plain' ? undefined : 0.24}
                      stroke={stroke}
                      strokeOpacity={bar.kind === 'plain' ? undefined : 0.5}
                    />
                  </g>
                )
              })}
            </g>
          ) : null}

          {index === 2 ? (
            <g>
              <rect x={col + 12} y={88} width={252} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
              {L.logLines.map((line, lineIndex) => (
                <text
                  key={line}
                  x={col + 22}
                  y={106 + lineIndex * 18}
                  fontSize={9.1}
                  fill={lineIndex === 0 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
                  className="art-fig-mono"
                >
                  {line}
                </text>
              ))}
            </g>
          ) : null}

          <text x={col + 12} y={190} fontSize={9.5} fill="var(--ni-muted)">
            {L.footers[index]}
          </text>

          {L.factLabels.map((factLabel, factIndex) => (
            <g key={factLabel}>
              <text
                x={col + 12}
                y={216 + factIndex * 30}
                fontSize={9.3}
                fill="var(--ni-muted-2)"
                className="art-fig-mono"
              >
                {factLabel}
              </text>
              <text x={col + 12} y={230 + factIndex * 30} fontSize={10.1} fill="var(--ni-ink)">
                {L.facts[index][factIndex]}
              </text>
            </g>
          ))}
        </g>
      ))}

      <rect x={20} y={340} width={860} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={340} width={3} height={40} fill="var(--ni-mint)" />
      <text x={36} y={364} fontSize={10.2} fill="var(--ni-ink)">
        {L.zoomNote}
      </text>
    </FigureFrame>
  )
}

export function ApmRequestPathFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '观测点',
      title: '一次慢请求经过的五个观测点，缺一个就断链',
      label:
        '一次 1.4 秒结算请求在入口、应用、下游、存储与出口五个观测点上的 span 嵌套示意，包含下游重试、连接池 95% 场景标注，以及只埋成功响应时失败分支缺少 span 的缺口与按故障代价乘出现频率的建设顺序',
      caption:
        '条带按文中 P95 1.4 s 的慢请求分段示意，不是实测耗时。入口创建 trace_id 并记录进入时间与排队；应用记录路由与处理器；下游记录远端耗时与重试；存储记录语句执行与连接等待；出口记录响应写出与异步延续。每个点至少保存开始时间、耗时、状态与可关联标识；只埋成功分支时，超时与重试在调用树里看起来很短。观测点按故障代价乘出现频率建设，入口与数据库先做。',
      timelineTitle: '单请求时间轴（示意）',
      tickLabels: ['0', '350', '700', '1,050', '1,400 ms'],
      rows: [
        { title: '入口', sub: ['网关 / 负载均衡', '进入时间与排队'] },
        { title: '应用', sub: ['中间件 / 路由', '处理耗时与状态'] },
        { title: '下游', sub: ['HTTP / gRPC 客户端', '远端耗时与重试'] },
        { title: '存储', sub: ['数据库 / 缓存驱动', '语句执行与等待'] },
        { title: '出口', sub: ['响应 / 消息队列', '离开与异步延续'] },
      ],
      rootSpan: '根 span · trace_id',
      appBar: '应用处理',
      downBar1: '下游调用',
      downBar2: '重试',
      dbBar: '数据库执行与连接等待',
      poolNote: '连接池 95%',
      egressNote: '响应写出 / 异步延续起点',
      failTag: '失败分支',
      failLines: [
        '只埋成功响应时，超时、连接拒绝与重试没有 span，',
        '调用树看起来很矮，请求实际在失败分支里等了很久。',
      ],
      buildTag: '建设顺序',
      buildText: '按 故障代价 × 出现频率 排序：① 入口  ② 数据库 → ③ 缓存 / 队列 / 第三方 API → ④ 内部管理后台',
    },
    {
      kicker: 'Instrumentation',
      title: 'Five instrumentation points on one slow request; one gap breaks the chain',
      label:
        'Nested spans of an illustrative 1.4 s checkout request at five instrumentation points—ingress, application, downstream, storage, and egress—including a downstream retry, a pool 95% scenario label, the missing-span gap when only successful responses are instrumented, and build order by failure cost times frequency',
      caption:
        'Bars are illustrative segments of the article’s P95 1.4 s slow request, not measured durations. Ingress creates trace_id and records entry time and queueing; application records routing and handler time; downstream records remote latency and retries; storage records statement execution and connection waits; egress records response writes and async continuation. Each point stores at least start time, duration, status, and a correlatable identifier; instrumenting only success branches makes timeouts and retries look short in the call tree. Build by failure cost times frequency: ingress and database first.',
      timelineTitle: 'timeline (illustrative)',
      tickLabels: ['0', '350', '700', '1,050', '1,400 ms'],
      rows: [
        { title: 'Ingress', sub: ['gateway / load balancer', 'entry time and queueing'] },
        { title: 'Application', sub: ['middleware / routing', 'handler time and status'] },
        { title: 'Downstream', sub: ['HTTP / gRPC client', 'remote latency, retries'] },
        { title: 'Storage', sub: ['database / cache driver', 'statement run and waits'] },
        { title: 'Egress', sub: ['response / message queue', 'exit and async continuation'] },
      ],
      rootSpan: 'root span · trace_id',
      appBar: 'handler',
      downBar1: 'downstream call',
      downBar2: 'retry',
      dbBar: 'query run + pool wait',
      poolNote: 'pool 95%',
      egressNote: 'response write → async consumer',
      failTag: 'FAILURE BRANCH',
      failLines: [
        'Instrumenting only 2xx leaves timeout, refused and retry branches without spans:',
        'the tree looks short while the request waited in a failure branch.',
      ],
      buildTag: 'BUILD ORDER',
      buildText:
        'Sort by failure cost × frequency: ① ingress  ② database → ③ cache / queue / third-party API → ④ internal admin',
    },
  )

  const tx = (ms: number) => Math.round(214 + (ms * 640) / 1400)
  const rowY = [92, 142, 192, 242, 292]
  const ticks = [0, 350, 700, 1050, 1400]
  const bars = [
    { x: 214, w: 640, tone: 'line' as const, text: L.rootSpan, textX: 222 },
    { x: 264, w: 585, tone: 'mint' as const, text: L.appBar, textX: 273 },
  ]
  const downBars = [
    { x: 319, w: 151, text: L.downBar1, textX: 327 },
    { x: 479, w: 146, text: L.downBar2, textX: 487 },
  ]

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={462}>
      <text x={20} y={34} fontSize={10.2} fill="var(--ni-muted)">
        {L.timelineTitle}
      </text>
      <line x1={214} y1={44} x2={854} y2={44} stroke="var(--ni-line)" />
      {ticks.map((ms, index) => (
        <g key={ms}>
          <line x1={tx(ms)} y1={40} x2={tx(ms)} y2={50} stroke="var(--ni-line)" />
          <text
            x={index === ticks.length - 1 ? 854 : tx(ms)}
            y={34}
            textAnchor={index === ticks.length - 1 ? 'end' : 'middle'}
            fontSize={9.4}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {L.tickLabels[index]}
          </text>
        </g>
      ))}

      {rowY.map((y, index) => (
        <g key={L.rows[index].title}>
          <text x={20} y={y - 12} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
            {L.rows[index].title}
          </text>
          <text x={20} y={y + 2} fontSize={9.4} fill="var(--ni-muted)">
            {L.rows[index].sub[0]}
          </text>
          <text x={20} y={y + 14} fontSize={9.4} fill="var(--ni-muted)">
            {L.rows[index].sub[1]}
          </text>
        </g>
      ))}

      {bars.map((bar, index) => (
        <g key={bar.text}>
          <rect
            x={bar.x}
            y={rowY[index] - 9}
            width={bar.w}
            height={18}
            fill={bar.tone === 'mint' ? 'var(--ni-mint)' : 'var(--ni-panel-2)'}
            fillOpacity={bar.tone === 'mint' ? 0.16 : undefined}
            stroke={bar.tone === 'mint' ? 'var(--ni-mint)' : 'var(--ni-line)'}
            strokeOpacity={bar.tone === 'mint' ? 0.5 : undefined}
          />
          <text
            x={bar.textX}
            y={rowY[index] + 3.4}
            fontSize={9.4}
            fill="var(--ni-ink)"
            className={index === 0 ? 'art-fig-mono' : undefined}
          >
            {bar.text}
          </text>
        </g>
      ))}

      {downBars.map((bar) => (
        <g key={bar.text}>
          <rect x={bar.x} y={rowY[2] - 9} width={bar.w} height={18} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={bar.textX} y={rowY[2] + 3.4} fontSize={9.4} fill="var(--ni-ink)">
            {bar.text}
          </text>
        </g>
      ))}

      <rect
        x={635}
        y={rowY[3] - 9}
        width={187}
        height={18}
        fill="var(--ni-amber)"
        fillOpacity={0.2}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={643} y={rowY[3] + 3.4} fontSize={9.4} fill="var(--ni-ink)">
        {L.dbBar}
      </text>
      <text x={822} y={272} textAnchor="end" fontSize={9.3} fill="var(--ni-amber)" className="art-fig-mono">
        {L.poolNote}
      </text>

      <rect x={827} y={rowY[4] - 9} width={27} height={18} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={819} y={rowY[4] + 3.4} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.egressNote}
      </text>

      <rect
        x={20}
        y={318}
        width={860}
        height={64}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <rect x={20} y={318} width={3} height={64} fill="var(--ni-amber)" />
      <text x={36} y={338} fontSize={9.4} fill="var(--ni-amber)" className="art-fig-mono">
        {L.failTag}
      </text>
      {L.failLines.map((line, index) => (
        <text key={line} x={36} y={356 + index * 16} fontSize={10.1} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect x={20} y={394} width={860} height={44} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={394} width={3} height={44} fill="var(--ni-mint)" />
      <text x={36} y={411} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.buildTag}
      </text>
      <text x={36} y={428} fontSize={10.1} fill="var(--ni-ink)">
        {L.buildText}
      </text>
    </FigureFrame>
  )
}

export function ApmBurnRateFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '多窗口告警',
      title: '30 天预算 720 小时：三档燃烧率与长短窗口',
      label:
        '99.9% SLO 的 30 天错误预算 720 小时消耗 2%、5%、10%，对应燃烧率 14.4、6、1，长窗口 1 小时、6 小时、3 天与短窗口 5 分钟、30 分钟、6 小时，错误率阈值 1.44%、0.6%、0.1%，以及分页与工单两级通知',
      caption:
        '以 99.9% SLO、30 天窗口 720 小时计算：1 小时烧掉 2% 的预算对应燃烧率 14.4、错误率阈值 1.44%；6 小时烧掉 5% 对应 6 倍、0.6%；3 天烧掉 10% 对应 1 倍、0.1%。长窗口确认预算在持续消耗，短窗口取长窗口的十二分之一，确认问题当前仍在发生；两个窗口同时超过阈值才触发分页或工单。',
      header: '30 天窗口 = 720 小时，99.9% SLO 允许 0.1% 失败',
      barLabel: '30 天错误预算 = 720 小时',
      legend: ['2% = 14.4 h', '5% = 36 h', '10% = 72 h'],
      fullBudget: '100% = 720 h',
      rates: ['14.4×', '6×', '1×'],
      subs: ['1 小时烧掉 2% 预算', '6 小时烧掉 5% 预算', '3 天烧掉 10% 预算'],
      longs: ['长窗口 1 小时', '长窗口 6 小时', '长窗口 3 天'],
      shorts: ['短窗口 5 分钟', '短窗口 30 分钟', '短窗口 6 小时'],
      thresholds: ['两个窗口同时超 1.44% 错误率', '两个窗口同时超 0.6% 错误率', '两个窗口同时超 0.1% 错误率'],
      page: '分页 PAGE',
      ticket: '工单 TICKET',
      notes: [
        '长窗口确认预算在持续消耗；短窗口取长窗口的 1/12，确认问题当前仍在发生。',
        '只查长窗口，恢复后告警仍在高位停留；只查短窗口，偶发抖动会频繁通知。',
      ],
    },
    {
      kicker: 'Multi-window alerting',
      title: '720-hour budget, 30 days: three burn rates, long and short windows',
      label:
        'A 99.9% SLO over 30 days gives a 720-hour error budget; consuming 2%, 5%, and 10% gives burn rates 14.4, 6, and 1 with long windows of 1 hour, 6 hours, and 3 days, short windows of 5 minutes, 30 minutes, and 6 hours, error-rate thresholds 1.44%, 0.6%, and 0.1%, and page versus ticket alert levels',
      caption:
        'With a 99.9% SLO and a 30-day window of 720 hours, burning 2% in 1 hour is a 14.4× burn with a 1.44% error-rate threshold; 5% in 6 hours is 6× at 0.6%; 10% in 3 days is 1× at 0.1%. The long window confirms the budget is still burning, and the short window, one twelfth as long, confirms the problem is happening now; both windows must exceed the threshold before a page or ticket fires.',
      header: '30-day window = 720 h; 99.9% SLO allows 0.1% failures',
      barLabel: '30-day error budget = 720 h',
      legend: ['2% = 14.4 h', '5% = 36 h', '10% = 72 h'],
      fullBudget: '100% = 720 h',
      rates: ['14.4×', '6×', '1×'],
      subs: ['1 h burns 2% of budget', '6 h burns 5% of budget', '3 d burns 10% of budget'],
      longs: ['long window: 1 h', 'long window: 6 h', 'long window: 3 days'],
      shorts: ['short window: 5 min', 'short window: 30 min', 'short window: 6 h'],
      thresholds: [
        'both windows above 1.44% error rate',
        'both windows above 0.6% error rate',
        'both windows above 0.1% error rate',
      ],
      page: 'PAGE',
      ticket: 'TICKET',
      notes: [
        'The long window confirms the budget is still burning; the short window (1/12 as long) confirms the problem is happening now.',
        'Long window only: alerts linger high after recovery. Short window only: brief jitter pages repeatedly.',
      ],
    },
  )

  const tiers = [
    { y: 110, tone: 'red' as const, channel: L.page },
    { y: 174, tone: 'red' as const, channel: L.page },
    { y: 238, tone: 'amber' as const, channel: L.ticket },
  ]
  const segments = [
    { x: 40, w: 16, tone: 'red' as const, opacity: 0.36 },
    { x: 56, w: 41, tone: 'amber' as const, opacity: 0.28 },
    { x: 97, w: 82, tone: 'mint' as const, opacity: 0.2 },
  ]
  const legendTones = ['red', 'amber', 'mint'] as const
  const legendX = [40, 140, 230]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={368}>
      <text x={20} y={32} fontSize={10.3} fill="var(--ni-muted)">
        {L.header}
      </text>

      <rect x={40} y={46} width={820} height={24} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      {segments.map((seg) => (
        <rect
          key={seg.x}
          x={seg.x}
          y={46}
          width={seg.w}
          height={24}
          fill={toneColor[seg.tone]}
          fillOpacity={seg.opacity}
          stroke={toneColor[seg.tone]}
          strokeOpacity={0.5}
        />
      ))}
      <text x={520} y={62.5} textAnchor="middle" fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.barLabel}
      </text>

      {L.legend.map((item, index) => (
        <g key={item}>
          <rect
            x={legendX[index]}
            y={81}
            width={12}
            height={12}
            fill={toneColor[legendTones[index]]}
            fillOpacity={0.36}
            stroke={toneColor[legendTones[index]]}
            strokeOpacity={0.5}
          />
          <text x={legendX[index] + 18} y={92} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {item}
          </text>
        </g>
      ))}
      <text x={860} y={92} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.fullBudget}
      </text>

      {tiers.map((tier, index) => (
        <g key={L.rates[index]}>
          <rect x={20} y={tier.y} width={860} height={54} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={20} y={tier.y} width={3} height={54} fill={toneColor[tier.tone]} />
          <text
            x={34}
            y={tier.y + 29}
            fontSize={15.5}
            fontWeight={500}
            fill={toneColor[tier.tone]}
            className="art-fig-mono"
          >
            {L.rates[index]}
          </text>
          <text x={34} y={tier.y + 46} fontSize={9.4} fill="var(--ni-muted)">
            {L.subs[index]}
          </text>

          <rect
            x={184}
            y={tier.y + 9}
            width={196}
            height={20}
            fill={toneColor[tier.tone]}
            fillOpacity={0.16}
            stroke={toneColor[tier.tone]}
            strokeOpacity={0.5}
          />
          <text x={282} y={tier.y + 23} textAnchor="middle" fontSize={9.7} fill="var(--ni-ink)">
            {L.longs[index]}
          </text>
          <rect x={390} y={tier.y + 9} width={196} height={20} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text x={488} y={tier.y + 23} textAnchor="middle" fontSize={9.7} fill="var(--ni-ink)">
            {L.shorts[index]}
          </text>
          <text x={184} y={tier.y + 45} fontSize={9.6} fill="var(--ni-muted)">
            {L.thresholds[index]}
          </text>

          <rect
            x={650}
            y={tier.y + 12}
            width={218}
            height={30}
            fill={toneColor[tier.tone]}
            fillOpacity={0.16}
            stroke={toneColor[tier.tone]}
            strokeOpacity={0.5}
          />
          <text
            x={759}
            y={tier.y + 32}
            textAnchor="middle"
            fontSize={10}
            fill={toneColor[tier.tone]}
            className="art-fig-mono"
          >
            {tier.channel}
          </text>
        </g>
      ))}

      <text x={20} y={316} fontSize={10.2} fill="var(--ni-muted)">
        {L.notes[0]}
      </text>
      <text x={20} y={340} fontSize={10.2} fill="var(--ni-muted)">
        {L.notes[1]}
      </text>
    </FigureFrame>
  )
}
