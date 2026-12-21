import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for nodejs-logging-monitoring-guide.
 *
 * 1. NodeLoggingJsonLinesFigure — one 800-byte record: 150 bytes of key names (18.8%), one line, escaped stack trace.
 * 2. NodeLoggingTransportPathFigure — the five hops from pino stdout to LogQL, their failure points, and the SIGTERM flush order.
 * 3. NodeLoggingStorageBudgetFigure — four storage cases against the 500 GB budget and the 30% safety reserve.
 */

export function NodeLoggingJsonLinesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: 'JSON Lines',
      title: '一条 800 字节日志的构成与行边界',
      label:
        '一条 800 字节日志的字节构成：10 个字段名连同引号冒号约 150 字节，占 18.8%，其余约 650 字节是值与标点；下方对比单行 JSON Lines 可被按行解析，而缩进多行 JSON 会被按行切碎并丢掉字段',
      caption:
        '按文中可复算的假设，一条日志共 800 字节，10 个字段名连同引号、冒号约占 150 字节，键名开销为 150 ÷ 800 = 18.8%；字段名取得越长，这部分占比越高。左侧把整条记录控制在一行内，error.stack 中的换行转义成字符串里的 \\n，按行读取的工具能把每行还原成一个完整对象；右侧的缩进 JSON 跨多行，采集器按行切分时每行只剩片段，字段散落到后续行，体积也更大。',
      barTitle: '一条 800 字节日志的构成',
      keysLine1: '字段名 ≈ 150 B',
      keysLine2: '150 / 800 = 18.8%',
      valuesLine1: '值、标点与转义后的 error.stack ≈ 650 B',
      valuesLine2: '整条记录 800 B，只占一行',
      goodTitle: 'JSON Lines：1 条记录 = 1 行',
      goodCallout1: '✓ 整条记录一行：行尾 \\n 就是记录分隔符',
      goodCallout2: '✓ error.stack 里的换行转义成 \\n，仍在一行内',
      goodReaders: 'jq · Fluent Bit · Vector · Loki',
      sample: '{"ts":"08:00Z","level":30,"event":"paid","err":"Type\\n at x"}',
      badTitle: '缩进 JSON：1 条记录 = 多行',
      badLines: ['{', '  "ts": "08:00Z", "level": 30,', '  "event": "paid", "err": "Type\\n at x"', '}'],
      badCallout1: '✗ 按行读取只拿到 {，字段被拆到后续行',
      badCallout2: '✗ 缩进让体积变大；生产环境只输出单行 JSON',
      badKeys: '键名：event ✓ / event_type_description ✗',
    },
    {
      kicker: 'JSON Lines',
      title: 'Anatomy of one 800-byte record and its line boundary',
      label:
        'Byte make-up of one 800-byte log record: 10 field names with quotes and colons take about 150 bytes, or 18.8 percent, while values and punctuation take about 650 bytes; below, single-line JSON Lines parses line by line while indented multi-line JSON is split and loses fields',
      caption:
        'With the article’s reproducible assumptions, one log entry totals 800 bytes, and 10 field names plus quotes and colons take about 150 bytes, so key-name overhead is 150 ÷ 800 = 18.8%; longer field names raise that share. On the left the whole record stays on one line, with newlines inside error.stack escaped as \\n in the string, so line readers recover a complete object from each line. The indented JSON on the right spans several lines, so a line reader gets only fragments and fields land on later lines, while the payload also grows.',
      barTitle: 'Anatomy of one 800-byte log record',
      keysLine1: 'field names ≈ 150 B',
      keysLine2: '150 / 800 = 18.8%',
      valuesLine1: 'values, punctuation, escaped error.stack ≈ 650 B',
      valuesLine2: 'one 800 B record, one single line',
      goodTitle: 'JSON Lines: one record = one line',
      goodCallout1: '✓ one record per line: each newline ends a record',
      goodCallout2: '✓ newlines inside error.stack are escaped as \\n',
      goodReaders: 'jq · Fluent Bit · Vector · Loki',
      sample: '{"ts":"08:00Z","level":30,"event":"paid","err":"Type\\n at x"}',
      badTitle: 'Indented JSON: one record = many lines',
      badLines: ['{', '  "ts": "08:00Z", "level": 30,', '  "event": "paid", "err": "Type\\n at x"', '}'],
      badCallout1: "✗ a line reader gets only '{'; fields land on later lines",
      badCallout2: '✗ indentation also inflates bytes; production stays single-line',
      badKeys: 'keys: event ✓ / event_type_description ✗',
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={304}>
      <text x={40} y={25} fontSize={10.5} fill="var(--ni-muted)">
        {L.barTitle}
      </text>

      <rect
        x={40}
        y={34}
        width={153.75}
        height={48}
        fill="var(--ni-amber)"
        fillOpacity={0.24}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={116.88} y={54} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.keysLine1}
      </text>
      <text x={116.88} y={69} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
        {L.keysLine2}
      </text>
      <rect
        x={193.75}
        y={34}
        width={666.25}
        height={48}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={526.88} y={54} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.valuesLine1}
      </text>
      <text x={526.88} y={69} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
        {L.valuesLine2}
      </text>

      <rect
        x={40}
        y={102}
        width={400}
        height={184}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={56} y={125} fontSize={11} fontWeight={500} fill="var(--ni-ink)">
        {L.goodTitle}
      </text>
      <rect x={50} y={136} width={380} height={64} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={240} y={172} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        {L.sample}
      </text>
      <text x={56} y={222} fontSize={9.4} fill="var(--ni-ink)">
        {L.goodCallout1}
      </text>
      <text x={56} y={239} fontSize={9.4} fill="var(--ni-ink)">
        {L.goodCallout2}
      </text>
      <text x={56} y={264} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.goodReaders}
      </text>

      <rect
        x={456}
        y={102}
        width={404}
        height={184}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={472} y={125} fontSize={11} fontWeight={500} fill="var(--ni-ink)">
        {L.badTitle}
      </text>
      <rect x={470} y={136} width={376} height={64} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      {L.badLines.map((line, index) => (
        <g key={line}>
          <text x={484} y={151 + index * 12} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
            {String(index + 1)}
          </text>
          <text x={500} y={151 + index * 12} fontSize={9.2} fill="var(--ni-ink)" className="art-fig-mono">
            {line}
          </text>
        </g>
      ))}
      <text x={472} y={222} fontSize={9.4} fill="var(--ni-ink)">
        {L.badCallout1}
      </text>
      <text x={472} y={239} fontSize={9.4} fill="var(--ni-ink)">
        {L.badCallout2}
      </text>
      <text x={472} y={264} fontSize={9.2} fill="var(--ni-red)" className="art-fig-mono">
        {L.badKeys}
      </text>
    </FigureFrame>
  )
}

export function NodeLoggingTransportPathFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '采集与传输',
      title: '一条日志从 pino stdout 到 LogQL 的五个环节与各自故障点',
      label:
        '日志离开进程后的五个环节及其故障点：进程 pino 写 stdout、运行时 json-file 按 10MB 乘 3 轮转、采集器解析加标签并缓冲、存储 Loki 标签流或 Elasticsearch 倒排索引、查询 LogQL；底部是异步输出目标下收到 SIGTERM 后的四步退出顺序',
      caption:
        '上排是每个环节留下的产物，下排是各自的失败点：进程写出的 JSON Lines 和运行时的 json-file 文件各有边界，运行时按 10MB × 3 限制单个容器约 30MB，采集器在缓冲触顶时按级别丢弃，存储与查询也要逐段核对。底部是异步输出目标收到 SIGTERM 后的退出顺序：停止接收新请求，等待在途请求，调用 logger.flush() 刷新缓冲，再在超时上限内退出。排查日志缺失时沿这条路径逐段核对，比直接怀疑存储更有效。',
      stations: [
        {
          title: '进程',
          sub: 'pino → stdout',
          artifact: ['一行 JSON → stdout', 'TTY / 管道 / 文件'],
          failures: ['序列化异常', '级别配置错误', '退出前未 flush'],
        },
        {
          title: '运行时',
          sub: 'json-file · 10MB×3',
          artifact: ['节点 json-file 文件', '10MB × 3 → ≤ 30MB'],
          failures: ['磁盘写满', '轮转冲突 / 截断'],
        },
        {
          title: '采集器',
          sub: 'parse · tag · buffer',
          artifact: ['解析 JSON + 加标签', '内存 / 磁盘缓冲'],
          failures: ['JSON 解析失败', '缓冲触顶 → 丢弃', '(100−20)×30=2.4GB'],
        },
        {
          title: '存储',
          sub: 'Loki / Elasticsearch',
          artifact: ['Loki 标签流', 'ES 倒排索引'],
          failures: ['写入限流', '映射冲突', '磁盘水位拒绝'],
        },
        {
          title: '查询',
          sub: 'LogQL / query',
          artifact: ['LogQL / 查询语句', '时间范围 · 标签'],
          failures: ['时间范围过宽', '标签 / 过滤条件'],
        },
      ],
      failureLabel: '各环节故障点',
      sigtermTitle: 'SIGTERM 退出顺序（异步输出目标）',
      steps: ['停止接收新请求', '等待在途请求结束', 'logger.flush() 刷缓冲', '退出（设超时上限）'],
    },
    {
      kicker: 'Collection and transport',
      title: 'Five hops from pino stdout to LogQL, and where each one breaks',
      label:
        'Five hops after a log leaves the process and their failure points: pino writes stdout, runtime json-file rotates at 10MB times 3, the collector parses, tags and buffers, storage keeps Loki label streams or Elasticsearch inverted indexes, query runs LogQL; the bottom strip shows the four-step SIGTERM exit order for an async output target',
      caption:
        'The upper row is the artifact each hop leaves, and the row below lists its failure points: the JSON Lines the process writes and the runtime json-file both have boundaries, with 10MB × 3 capping one container near 30MB; the collector drops by level when its buffer fills; storage and query need checking hop by hop too. The bottom strip is the exit order after SIGTERM on an async output target: stop new requests, drain in-flight requests, call logger.flush(), then exit within a timeout cap. When logs are missing, checking each segment along this path beats suspecting storage first.',
      stations: [
        {
          title: 'Process',
          sub: 'pino → stdout',
          artifact: ['JSON Lines → stdout', 'TTY / pipe / file'],
          failures: ['serialization error', 'wrong level', 'no flush at exit'],
        },
        {
          title: 'Runtime',
          sub: 'json-file · 10MB×3',
          artifact: ['node json-file', '10MB × 3 → ≤ 30MB'],
          failures: ['disk full', 'rotation conflict'],
        },
        {
          title: 'Collector',
          sub: 'parse · tag · buffer',
          artifact: ['parse JSON + labels', 'memory / disk buffer'],
          failures: ['JSON parse error', 'buffer full → drop', '(100−20)×30 = 2.4GB'],
        },
        {
          title: 'Storage',
          sub: 'Loki / Elasticsearch',
          artifact: ['Loki label stream', 'ES inverted index'],
          failures: ['write throttling', 'mapping conflict', 'disk watermark'],
        },
        {
          title: 'Query',
          sub: 'LogQL / query',
          artifact: ['LogQL / query', 'time range · labels'],
          failures: ['wide time range', 'label / filter choice'],
        },
      ],
      failureLabel: 'Failure at each hop',
      sigtermTitle: 'SIGTERM exit order (async output target)',
      steps: ['Stop new requests', 'Drain in-flight requests', 'logger.flush() buffer', 'Exit (timeout cap)'],
    },
  )

  const colX = [40, 208, 376, 544, 712]
  const centers = colX.map((x) => x + 74)

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={368}>
      <ArrowDefs id="nodelogging-path" />

      {L.stations.map((station, index) => {
        const x = colX[index]
        const center = centers[index]
        const failureCount = station.failures.length
        const total = failureCount * 9.2 + (failureCount - 1) * 4.5
        const firstBaseline = 174 + (64 - total) / 2 + 9.2 - 2.1
        return (
          <g key={station.title}>
            <SvgBox
              x={x}
              y={28}
              w={148}
              h={48}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-line)"
              lines={[
                { text: station.title, size: 10.8, fill: 'var(--ni-ink)' },
                { text: station.sub, size: 9.2, fill: 'var(--ni-muted)', mono: true },
              ]}
            />
            {index < 4 ? (
              <SvgArrow id="nodelogging-path" d={`M ${x + 150} 52 L ${x + 164} 52`} tone="mint" width={1.1} />
            ) : null}

            <rect x={x} y={92} width={148} height={54} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <text x={center} y={114} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)">
              {station.artifact[0]}
            </text>
            <text x={center} y={130} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
              {station.artifact[1]}
            </text>

            <rect
              x={x}
              y={174}
              width={148}
              height={64}
              fill="var(--ni-red)"
              fillOpacity={0.12}
              stroke="var(--ni-red)"
              strokeOpacity={0.45}
            />
            {station.failures.map((line, lineIndex) => (
              <text
                key={line}
                x={center}
                y={firstBaseline + lineIndex * 13.7}
                textAnchor="middle"
                fontSize={9.2}
                fill="var(--ni-red)"
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={40} y={164} fontSize={9.4} fill="var(--ni-red)">
        {L.failureLabel}
      </text>

      <rect x={40} y={256} width={820} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={56} y={278} fontSize={9.8} fontWeight={500} fill="var(--ni-ink)">
        {L.sigtermTitle}
      </text>
      {L.steps.map((step, index) => {
        const x = 56 + index * 204
        return (
          <g key={step}>
            <rect x={x} y={290} width={176} height={42} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <text x={x + 88} y={316} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
              {step}
            </text>
            {index < 3 ? (
              <SvgArrow id="nodelogging-path" d={`M ${x + 179} 311 L ${x + 201} 311`} tone="mint" width={1.1} />
            ) : null}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function NodeLoggingStorageBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '存储预算',
      title: '四种情形放在同一条 500 GB 预算线上',
      label:
        '日志存储预算条形图：日原始日志 41.472 GB、保留 30 天、压缩比 8、2 副本、20% 开销时占用 373.2 GB；保留 7 天为 87.1 GB；压缩比降到 5 为 597.2 GB；峰值日写入翻倍为 746.5 GB；其中 500 GB 预算线以下合规，以上超预算，保留 30% 安全余量后仅够 28.1 天',
      caption:
        '沿用日原始日志 41.472 GB、压缩比 8、2 副本与 20% 索引开销的假设：保留 30 天占用 373.2 GB，压在 500 GB 预算线以内；保留 7 天降到 87.1 GB；实测压缩比只有 5 时升到 597.2 GB，峰值日写入翻倍时升到 746.5 GB，两种情形都越过预算线。若再预留 30% 安全余量，可用部分只剩 350 GB，按同一参数反推可容纳约 28.1 天，离 30 天差一截。',
      budget: '预算 500 GB',
      axisUnit: 'GB',
      cases: [
        {
          name: '30 天基线',
          formula: '41.472 × 30 ÷ 8 × 2 × 1.2',
          value: '373.2 GB',
          gb: 373.2,
          over: false,
        },
        {
          name: '保留期 7 天',
          formula: '41.472 × 7 ÷ 8 × 2 × 1.2',
          value: '87.1 GB',
          gb: 87.1,
          over: false,
        },
        {
          name: '实测压缩比 5（超预算）',
          formula: '41.472 × 30 ÷ 5 × 2 × 1.2',
          value: '597.2 GB',
          gb: 597.2,
          over: true,
        },
        {
          name: '峰值日写入翻倍（超预算）',
          formula: '82.944 × 30 ÷ 8 × 2 × 1.2',
          value: '746.5 GB',
          gb: 746.5,
          over: true,
        },
      ],
      reserveLine1:
        '再留 30% 安全余量：500 × 70% = 350 GB 可用；按同一参数反推可容纳原始日志 350 × 8 ÷ (2 × 1.2) ≈ 1,166.7 GB',
      reserveLine2: '1,166.7 ÷ 41.472 ≈ 28.1 天，保留 30 天需要调整保留期、采样率或预算中的一项',
    },
    {
      kicker: 'Storage budget',
      title: 'Four cases on the same 500 GB budget line',
      label:
        'Log storage budget bars: with 41.472 GB raw logs per day, 30-day retention, compression ratio 8, 2 replicas and 20 percent overhead the footprint is 373.2 GB; 7-day retention takes 87.1 GB; compression ratio 5 takes 597.2 GB; doubled peak daily volume takes 746.5 GB; cases under the 500 GB line fit and cases above exceed it, while a 30 percent safety reserve supports only 28.1 days',
      caption:
        'With 41.472 GB of raw logs per day, compression ratio 8, 2 replicas and 20% index overhead: 30-day retention takes 373.2 GB, under the 500 GB budget line; 7-day retention drops to 87.1 GB; a measured compression ratio of 5 rises to 597.2 GB, and doubled daily volume at peak rises to 746.5 GB, both crossing the budget line. Keeping a 30% safety reserve leaves 350 GB usable, which the same parameters stretch to about 28.1 days, short of 30.',
      budget: 'budget 500 GB',
      axisUnit: 'GB',
      cases: [
        {
          name: '30-day baseline',
          formula: '41.472 × 30 ÷ 8 × 2 × 1.2',
          value: '373.2 GB',
          gb: 373.2,
          over: false,
        },
        {
          name: '7-day retention',
          formula: '41.472 × 7 ÷ 8 × 2 × 1.2',
          value: '87.1 GB',
          gb: 87.1,
          over: false,
        },
        {
          name: 'compression ratio 5 (over)',
          formula: '41.472 × 30 ÷ 5 × 2 × 1.2',
          value: '597.2 GB',
          gb: 597.2,
          over: true,
        },
        {
          name: 'peak daily volume doubled (over)',
          formula: '82.944 × 30 ÷ 8 × 2 × 1.2',
          value: '746.5 GB',
          gb: 746.5,
          over: true,
        },
      ],
      reserveLine1:
        'Keeping a 30% safety reserve: 500 × 70% = 350 GB usable; same parameters hold 350 × 8 ÷ (2 × 1.2) ≈ 1,166.7 GB of raw logs',
      reserveLine2:
        '1,166.7 ÷ 41.472 ≈ 28.1 days, so 30-day retention needs a change to retention, sampling, or budget',
    },
  )

  const x = (gb: number) => 180 + gb * 0.8
  const rowTops = [80, 138, 196, 254]
  const ticks = [0, 100, 200, 300, 400, 500, 600, 700, 800]
  const budgetX = x(500)

  return (
    <FigureFrame fig="FIG. 9.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={414}>
      <rect x={budgetX} y={60} width={240} height={236} fill="var(--ni-red)" fillOpacity={0.12} />
      <line
        x1={budgetX}
        y1={48}
        x2={budgetX}
        y2={296}
        stroke="var(--ni-amber)"
        strokeWidth={1.4}
        strokeDasharray="5 4"
        strokeOpacity={0.65}
      />
      <text x={budgetX} y={40} textAnchor="middle" fontSize={10.4} fill="var(--ni-amber)">
        {L.budget}
      </text>

      {L.cases.map((item, index) => {
        const top = rowTops[index]
        const end = x(item.gb)
        const width = end - 180
        const tone = item.over ? 'var(--ni-red)' : 'var(--ni-mint)'
        return (
          <g key={item.name}>
            <text x={180} y={top - 8} fontSize={10.4} fill="var(--ni-ink)">
              {item.name}
            </text>
            <text x={820} y={top - 8} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {item.formula}
            </text>
            <rect
              x={180}
              y={top}
              width={width}
              height={32}
              fill={tone}
              fillOpacity={item.over ? 0.2 : 0.24}
              stroke={tone}
              strokeOpacity={0.5}
            />
            {index === 1 ? (
              <text
                x={180 + width / 2}
                y={top + 20}
                textAnchor="middle"
                fontSize={9.6}
                fill="var(--ni-ink)"
                className="art-fig-mono"
              >
                {item.value}
              </text>
            ) : (
              <text
                x={end - 16}
                y={top + 20}
                textAnchor="end"
                fontSize={9.6}
                fill="var(--ni-ink)"
                className="art-fig-mono"
              >
                {item.value}
              </text>
            )}
          </g>
        )
      })}

      <line x1={180} y1={296} x2={820} y2={296} stroke="var(--ni-line)" />
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={x(tick)} y1={296} x2={x(tick)} y2={301} stroke="var(--ni-line)" />
          <text x={x(tick)} y={313} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {String(tick)}
          </text>
        </g>
      ))}
      <text x={840} y={313} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.axisUnit}
      </text>

      <rect x={40} y={330} width={820} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={56} y={354} fontSize={9.6} fill="var(--ni-ink)">
        {L.reserveLine1}
      </text>
      <text x={56} y={375} fontSize={9.6} fill="var(--ni-muted)">
        {L.reserveLine2}
      </text>
    </FigureFrame>
  )
}
