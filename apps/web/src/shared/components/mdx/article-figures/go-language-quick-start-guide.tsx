import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for go-language-quick-start-guide.
 *
 * 1. GoQuickGoroutineCostFigure — controlled worker loop, leak branch, three exit sources, and the 100,000-goroutine memory calculation.
 * 2. GoQuickOwnershipPrimitiveFigure — single owner with a channel, single variable with atomic, multi-field struct with a Mutex, plus RWMutex and sync.Map boundaries.
 */

export function GoQuickGoroutineCostFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: 'goroutine 成本与退出',
      title: '受控 worker 的循环、泄漏分支与 100,000 个 goroutine 的内存账',
      label:
        '受控 goroutine 的生命周期：go 关键字创建，select 等待任务 channel、停止信号与 ctx.Done()，执行时把 ctx 传给下游 I/O，再回到等待接收下一个任务，直到队列关闭或取消；阻塞在无人接收的 channel、无人取消的循环或无超时的网络等待时留在后台成为泄漏；右侧算例给出 100,000 个 goroutine 的 4 KiB 栈约 390.6 MiB 与 64 KiB 缓冲约 6.10 GiB',
      caption:
        '等待、执行、回到等待构成一个循环，退出来自三类信号：任务队列耗尽并关闭、ctx 被取消、外部 channel 关闭或发出停止信号；三者都写不出来，goroutine 就会停在泄漏框里的三种阻塞上，因为 goroutine 之间没有父子关系。右侧复算原文的假设：100,000 个 goroutine 按 4 KiB 计约 390.6 MiB；每个再捕获 64 KiB 缓冲区，额外内存约 6.10 GiB，约为前者 16 倍，所以并发数需要上限。',
      head: '一个受控的 worker：等待、执行、循环、退出',
      createTitle: '创建',
      createLines: ['go 关键字', '或 worker 启动'],
      waitTitle: '等待',
      waitLine1: '任务 channel · 停止信号',
      waitLine2: 'ctx.Done() 取消',
      execTitle: '执行',
      execLines: ['处理、重试与错误分类', '把 ctx 传给下游 I/O'],
      loopLabel: '取下一个任务，直到队列关闭',
      exitTitle: '退出',
      exitLines: ['队列耗尽并关闭 · ctx 取消', '停止 channel 关闭；WaitGroup 等齐'],
      leakTitle: '泄漏：留在后台',
      leakLines: ['无人接收的 channel', '无人取消的循环', '无超时的网络等待'],
      leakLabel: '没有退出条件',
      panelTitle: '并发上限先算内存',
      rowALabel: '100,000 个 goroutine × 4 KiB',
      rowAValue: '= 400,000 KiB ≈ 390.6 MiB',
      rowBLabel: '+ 64 KiB 缓冲区 × 100,000',
      rowBValue: '= 6.10 GiB（约 16 × 390.6 MiB）',
      formula: '公式：数量 × 单实例字节数',
      panelNotes: ['两个字节数都是算例假设；调用栈变深、', '持有更大对象时失效，因此并发数要有上限'],
      stripLabel: '退出条件只有三类来源',
      stripChips: ['任务队列耗尽并关闭', 'context 被取消', '外部 channel 关闭或发出停止信号'],
    },
    {
      kicker: 'Goroutine cost & exit',
      title: 'The controlled worker loop, its leak branch, and the 100,000-goroutine memory bill',
      label:
        'Lifecycle of a controlled goroutine: created by the go keyword, waiting in select on the task channel, stop signal, and ctx.Done(), executing with ctx passed to downstream I/O, then looping back for the next task until the queue closes or cancellation arrives; blocking on a channel nobody receives, a loop nobody cancels, or a network wait with no timeout leaves it behind as a leak; the right panel recomputes 100,000 goroutines at 4 KiB each, about 390.6 MiB, plus a 64 KiB buffer each, about 6.10 GiB',
      caption:
        'Waiting, executing, and returning to wait form a loop, and the exit comes from three sources: the task queue is drained and closed, ctx is canceled, or an external channel is closed or emits a stop signal; if none of them can be named, the goroutine parks on one of the three blocks in the leak box, because goroutines have no parent-child relationship. The right panel recomputes the article’s assumptions: 100,000 goroutines at 4 KiB take about 390.6 MiB; a 64 KiB captured buffer each adds about 6.10 GiB, roughly 16 times as much, so concurrency needs an upper bound.',
      head: 'A CONTROLLED WORKER: WAIT, EXECUTE, LOOP, EXIT',
      createTitle: 'Create',
      createLines: ['go keyword or', 'worker start'],
      waitTitle: 'Wait',
      waitLine1: 'task channel · stop signal',
      waitLine2: 'ctx.Done() cancels',
      execTitle: 'Execute',
      execLines: ['process · retry · classify', 'hand ctx to downstream I/O'],
      loopLabel: 'next task until the queue closes',
      exitTitle: 'Exit',
      exitLines: ['queue drained · ctx canceled', 'stop signal closed; WaitGroup waits'],
      leakTitle: 'Leak: stays behind',
      leakLines: ['channel nobody receives', 'loop nobody cancels', 'network wait, no timeout'],
      leakLabel: 'no exit path',
      panelTitle: 'Size the concurrency cap first',
      rowALabel: '100,000 goroutines × 4 KiB',
      rowAValue: '= 400,000 KiB ≈ 390.6 MiB',
      rowBLabel: 'plus 64 KiB buffer × 100,000',
      rowBValue: '= 6.10 GiB (≈ 16 × 390.6 MiB)',
      formula: 'Formula: count × bytes per instance',
      panelNotes: [
        'Both byte figures are assumptions; deeper',
        'stacks or larger objects break it, so cap',
        'concurrency.',
      ],
      stripLabel: 'THREE SOURCES FOR THE EXIT CONDITION',
      stripChips: ['queue drained and closed', 'context canceled', 'channel closed / stop signal'],
    },
  )

  const chips = [
    { x: 34, w: 168 },
    { x: 212, w: 126 },
    { x: 348, w: 212 },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={400}>
      <ArrowDefs id="goquick-goroutine" />

      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.head}
      </text>

      <rect x={20} y={48} width={118} height={80} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={48} width={118} height={3} fill={FIGURE_COLOR.muted} />
      <text x={79} y={72} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.createTitle}
      </text>
      {L.createLines.map((line, index) => (
        <text key={line} x={79} y={92 + index * 15} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={160} y={48} width={210} height={80} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={160} y={48} width={210} height={3} fill={FIGURE_COLOR.mint} />
      <text x={265} y={70} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.waitTitle}
      </text>
      <text x={265} y={90} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.waitLine1}
      </text>
      <text x={265} y={106} textAnchor="middle" fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.waitLine2}
      </text>

      <rect x={400} y={48} width={176} height={80} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={400} y={48} width={176} height={3} fill={FIGURE_COLOR.amber} />
      <text x={488} y={70} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.execTitle}
      </text>
      {L.execLines.map((line, index) => (
        <text key={line} x={488} y={90 + index * 15} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <SvgArrow id="goquick-goroutine" d="M 140 88 L 158 88" tone="mint" width={1.2} />
      <SvgArrow id="goquick-goroutine" d="M 372 88 L 398 88" tone="mint" width={1.2} />
      <SvgArrow id="goquick-goroutine" d="M 520 128 L 520 164 L 330 164 L 330 130" tone="mint" width={1.2} />
      <text x={425} y={181} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
        {L.loopLabel}
      </text>

      <SvgArrow id="goquick-goroutine" d="M 205 128 L 205 210" tone="mint" width={1.2} />
      <rect x={160} y={214} width={220} height={72} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={160} y={214} width={220} height={3} fill={FIGURE_COLOR.mint} />
      <text x={270} y={236} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.exitTitle}
      </text>
      {L.exitLines.map((line, index) => (
        <text key={line} x={270} y={255 + index * 15} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <SvgArrow id="goquick-goroutine" d="M 418 128 L 418 210" tone="red" width={1.2} dashed />
      <text x={432} y={200} fontSize={9.3} fill="var(--ni-muted)">
        {L.leakLabel}
      </text>
      <rect
        x={400}
        y={214}
        width={176}
        height={84}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <rect x={400} y={214} width={176} height={3} fill={FIGURE_COLOR.red} />
      <text x={488} y={235} textAnchor="middle" fontSize={11.2} fontWeight={500} fill="var(--ni-red)">
        {L.leakTitle}
      </text>
      {L.leakLines.map((line, index) => (
        <text key={line} x={488} y={253 + index * 15} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={604} y={48} width={276} height={234} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={604} y={48} width={3} height={234} fill={FIGURE_COLOR.amber} />
      <text x={620} y={72} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>
      <text x={620} y={98} fontSize={9.4} fill="var(--ni-muted)">
        {L.rowALabel}
      </text>
      <text x={620} y={118} fontSize={10.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rowAValue}
      </text>
      <line x1={620} y1={130} x2={864} y2={130} stroke="var(--ni-line-2)" />
      <text x={620} y={150} fontSize={9.4} fill="var(--ni-muted)">
        {L.rowBLabel}
      </text>
      <text x={620} y={170} fontSize={10.2} fill="var(--ni-red)" className="art-fig-mono">
        {L.rowBValue}
      </text>
      <line x1={620} y1={182} x2={864} y2={182} stroke="var(--ni-line-2)" />
      <text x={620} y={202} fontSize={9.5} fill="var(--ni-ink)">
        {L.formula}
      </text>
      {L.panelNotes.map((line, index) => (
        <text key={line} x={620} y={222 + index * 16} fontSize={9.3} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={20} y={322} width={860} height={58} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={322} width={3} height={58} fill={FIGURE_COLOR.mint} />
      <text x={34} y={342} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.stripLabel}
      </text>
      {L.stripChips.map((chip, index) => (
        <g key={chip}>
          <rect
            x={chips[index].x}
            y={350}
            width={chips[index].w}
            height={24}
            fill="var(--ni-bg)"
            stroke="var(--ni-line-2)"
          />
          <text x={chips[index].x + chips[index].w / 2} y={366} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
            {chip}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function GoQuickOwnershipPrimitiveFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '所有权与原语',
      title: '先看谁修改状态：单所有者、单变量与多字段',
      label:
        '并发原语按谁修改状态划分：左栏单所有者由 channel 把请求交给唯一修改者，对应生产者-消费者；中栏单变量用 atomic.AddInt64，对应计数器、标志位与整体替换的配置缓存；右栏多字段状态机用 Mutex 围住不变量；底部列出 RWMutex 与 sync.Map 的适用边界',
      caption:
        '图按数据所有权选择原语：只有一个 goroutine 修改状态、其他 goroutine 通过 channel 请求修改时不需要锁，生产者-消费者由 channel 把修改者限定在单一消费者；只是一个计数或标志位时原子操作足够，两个字段需要一起变化就要回到锁；多字段状态机用 Mutex 把字段关系围在同一把锁里，锁内不做网络、磁盘 I/O 或长计算，读多写少且临界区较长才考虑 RWMutex。sync.Map 只适合写入一次后大量读取或键集合不相交的并发访问。',
      head: '先看谁修改状态，再选原语',
      col1Title: '① 单所有者 · channel',
      ownerTitle: '所有者',
      ownerState: 'state',
      ownerSole: '唯一修改者',
      ownerNoMutex: '无需 Mutex',
      chanLabel: 'chan T',
      col1Lines: ['场景：生产者-消费者', 'channel 转移所有权，只留一个修改者', '状态只由一个 goroutine 修改，无需锁'],
      col2Title: '② 单变量 · atomic',
      cellTitle: 'var count int64',
      cellSub: '单变量',
      atomicCall: 'atomic.AddInt64(&count, 1)',
      atomicNote: '单次读改写由硬件保证原子性',
      col2Lines: ['场景：计数器、标志位、一次发布', '配置缓存整体替换可用 atomic.Value', '两个字段一起变仍要用锁'],
      col3Title: '③ 多字段 · Mutex',
      structTitle: 'order',
      lockLabel: '一把锁围住多个字段的不变量',
      col3Lines: ['场景：多字段状态机', 'Mutex 围住不变量；锁内不做网络 I/O', '读多写少且临界区长才考虑 RWMutex'],
      stripLine1:
        'RWMutex 读多写少且临界区较长才可能划算，替换前跑基准测试；含锁结构体按指针传递，go vet copylocks 会检查复制。',
      stripLine2: 'sync.Map 只适合写入一次后大量读取，或键集合不相交的并发访问；其余场景用普通 map 加锁更容易验证。',
    },
    {
      kicker: 'Ownership & primitive',
      title: 'First who mutates the state: single owner, single variable, multiple fields',
      label:
        'Concurrency primitives grouped by who mutates the state: the left column gives a single owner all requests over a channel, as in producer-consumer; the middle column uses atomic.AddInt64 for a single variable, as in counters, flags, and a whole-swapped config cache; the right column puts a Mutex around the invariants of a multi-field state machine; the bottom lists the boundaries for RWMutex and sync.Map',
      caption:
        'Pick the primitive from data ownership: when one goroutine mutates the state and others request changes over a channel, no lock is needed, and producer-consumer confines the writer to a single consumer; a single counter or flag is enough for atomic operations, while two fields that must change together go back to a lock; a multi-field state machine encloses its field relationships under one Mutex, never holding it across network or disk I/O or long computation, and RWMutex is worth considering only when reads dominate and the critical section is long. sync.Map fits only grow-only caches or concurrent access to disjoint key sets.',
      head: 'FIRST WHO MUTATES THE STATE, THEN THE PRIMITIVE',
      col1Title: '① Single owner · channel',
      ownerTitle: 'owner',
      ownerState: 'state',
      ownerSole: 'sole writer',
      ownerNoMutex: 'no Mutex',
      chanLabel: 'chan T',
      col1Lines: ['Case: producer-consumer', 'channel moves ownership to one owner', 'one writer: no lock needed'],
      col2Title: '② Single variable · atomic',
      cellTitle: 'var count int64',
      cellSub: 'one variable',
      atomicCall: 'atomic.AddInt64(&count, 1)',
      atomicNote: 'one read-modify-write stays atomic',
      col2Lines: [
        'Case: counter, flag, one-time publish',
        'config cache: atomic.Value if swapped whole',
        'two fields changing together need a lock',
      ],
      col3Title: '③ Multiple fields · Mutex',
      structTitle: 'order',
      lockLabel: 'one lock encloses the invariant',
      col3Lines: [
        'Case: multi-field state machine',
        'Mutex holds the invariant; no I/O in the lock',
        'RWMutex only for read-heavy long sections',
      ],
      stripLine1:
        'RWMutex pays off only for read-heavy, longer critical sections; benchmark it. Lock-bearing structs pass by pointer; go vet copylocks checks copies.',
      stripLine2:
        'sync.Map fits only grow-only caches or disjoint key sets; otherwise a plain map plus a lock is easier to verify.',
    },
  )

  const colX = [20, 312, 604]
  const colTones: FigureTone[] = ['mint', 'mint', 'amber']

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={366}>
      <ArrowDefs id="goquick-ownership" />

      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.head}
      </text>

      {colX.map((x, index) => (
        <g key={x}>
          <rect x={x} y={44} width={276} height={216} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={x} y={44} width={3} height={216} fill={FIGURE_COLOR[colTones[index]]} />
        </g>
      ))}

      <text x={34} y={66} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
        {L.col1Title}
      </text>
      <rect x={34} y={94} width={58} height={28} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={63} y={112} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
        G1
      </text>
      <rect x={34} y={138} width={58} height={28} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={63} y={156} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
        G2
      </text>
      <rect x={176} y={90} width={106} height={88} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={229} y={108} textAnchor="middle" fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.ownerTitle}
      </text>
      <text x={229} y={124} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ownerState}
      </text>
      <text x={229} y={140} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.ownerSole}
      </text>
      <text x={229} y={156} textAnchor="middle" fontSize={9.2} fill="var(--ni-mint)">
        {L.ownerNoMutex}
      </text>
      <SvgArrow id="goquick-ownership" d="M 94 108 L 172 108" tone="mint" width={1.2} />
      <text x={133} y={101} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
        {L.chanLabel}
      </text>
      <SvgArrow id="goquick-ownership" d="M 94 152 L 172 152" tone="mint" width={1.2} />
      {L.col1Lines.map((line, index) => (
        <text
          key={line}
          x={34}
          y={208 + index * 16}
          fontSize={9.4}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <text x={326} y={66} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
        {L.col2Title}
      </text>
      <rect x={324} y={105} width={42} height={26} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={345} y={123} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)" className="art-fig-mono">
        G1
      </text>
      <rect x={534} y={105} width={42} height={26} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={555} y={123} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)" className="art-fig-mono">
        G2
      </text>
      <rect x={384} y={92} width={132} height={52} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={450} y={112} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        {L.cellTitle}
      </text>
      <text x={450} y={130} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)">
        {L.cellSub}
      </text>
      <SvgArrow id="goquick-ownership" d="M 368 118 L 380 118" tone="mint" width={1.2} />
      <SvgArrow id="goquick-ownership" d="M 532 118 L 520 118" tone="mint" width={1.2} />
      <text x={450} y={164} textAnchor="middle" fontSize={9.3} fill="var(--ni-ink)" className="art-fig-mono">
        {L.atomicCall}
      </text>
      <text x={450} y={183} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)">
        {L.atomicNote}
      </text>
      {L.col2Lines.map((line, index) => (
        <text
          key={line}
          x={326}
          y={208 + index * 16}
          fontSize={9.4}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <text x={618} y={66} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
        {L.col3Title}
      </text>
      <rect x={662} y={82} width={160} height={90} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={742} y={97} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)" className="art-fig-mono">
        {L.structTitle}
      </text>
      <rect
        x={672}
        y={105}
        width={140}
        height={57}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
        strokeDasharray="4 3"
      />
      {['status', 'amount', 'retries'].map((field, index) => (
        <text
          key={field}
          x={742}
          y={121 + index * 14}
          textAnchor="middle"
          fontSize={9.2}
          fill="var(--ni-ink)"
          className="art-fig-mono"
        >
          {field}
        </text>
      ))}
      <text x={742} y={188} textAnchor="middle" fontSize={9.2} fill="var(--ni-amber)">
        {L.lockLabel}
      </text>
      {L.col3Lines.map((line, index) => (
        <text
          key={line}
          x={618}
          y={208 + index * 16}
          fontSize={9.4}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={20} y={282} width={860} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={282} width={3} height={64} fill={FIGURE_COLOR.mint} />
      <text x={34} y={304} fontSize={9.3} fill="var(--ni-ink)">
        {L.stripLine1}
      </text>
      <text x={34} y={324} fontSize={9.3} fill="var(--ni-muted)">
        {L.stripLine2}
      </text>
    </FigureFrame>
  )
}
