import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for nodejs-memory-leak-mastery.
 *
 * 1. NodeMemoryGenerationFigure — nursery, intermediate, old space, the two-Scavenge promotion path, and the module-Map retention branch.
 * 2. NodeMemoryNativeHandlesFigure — metric triage, six pool slots with leaked connections, and the separated wrapper and native lifecycles.
 * 3. NodeMemoryLeakTrajectoryFigure — 300 MiB baseline growing 30 MiB/day to 720 MiB at day 14, the 768 MiB cap, and the bounded-LRU plateau at 326.7 MiB.
 */

export function NodeMemoryGenerationFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '内存生命周期',
      title: '两次 Scavenge 决定晋升，可达性决定去留',
      label:
        'V8 分代内存图：新对象分配在新生代 nursery，第一次 Scavenge 后存活进入 intermediate，第二次 Scavenge 后仍存活才晋升老生代；老生代由 Full Mark-Compact 执行标记、清除与压缩；下方展示 GC Roots 指向请求对象，不可达则回收，被模块级 Map 或数组持有则常驻老生代',
      caption:
        '上半部分对比两代的回收方式：新生代由 Scavenger 复制仍存活的对象，成本大致随存活对象数量变化；对象经过两次 Scavenge 仍存活才晋升老生代，之后每次回收都要按 Full Mark-Compact 的标记、清除与压缩成本计算，存活对象越多停顿越长。下半部分说明可达性：请求结束后对象若不可达会被回收，被模块级 Map 或数组持有则从模块根可达，留在老生代常驻；常驻对象持续增加时，GC 日志里的停顿与频率先变化，随后才轮到 RSS 或 OOM 报警。',
      newTitle: '新生代 New space',
      newSub: 'Scavenger · Minor GC · 复制存活对象',
      nursery: 'nursery',
      intermediate: 'intermediate',
      nurseryNote: '新对象先分配在这里',
      intermediateNote: '第一次 Scavenge 后存活',
      oldTitle: '老生代 Old space',
      oldSub: 'Major GC · Full Mark-Compact',
      phases: [
        { title: '标记', sub: '标记可达' },
        { title: '清除', sub: '回收不可达' },
        { title: '压缩', sub: '整理碎片' },
      ],
      oldNote1: '遍历整代对象，成本随存活对象增长',
      oldNote2: '单次停顿通常比 Minor GC 更长',
      promo1: '2× Scavenge',
      promo2: '→ 晋升老生代',
      reachTitle: '可达性决定去留：请求对象为什么会留在老生代',
      rootsTitle: 'GC Roots',
      rootsLines: ['全局对象 / 调用栈', '活跃闭包 / 原生句柄'],
      request: '请求对象',
      requestSub: '处理函数已返回',
      reclaimed: '不可达 → 回收',
      held: '模块级 Map / 数组持有',
      resident: '常驻老生代',
      leakNote1: '常驻对象持续增加：标记与压缩要遍历的对象随之增加，GC 停顿与频率先变化，',
      leakNote2: '之后才轮到 RSS 或 OOM 报警。',
    },
    {
      kicker: 'Memory lifecycle',
      title: 'Two Scavenges decide promotion; reachability decides what stays',
      label:
        'V8 generational heap diagram: new objects start in the new space nursery, survivors of the first Scavenge move to intermediate, and only survivors of the second Scavenge are promoted to old space; old space uses Full Mark-Compact with mark, sweep and compact phases; below, GC Roots point to a request object, which is reclaimed when unreachable or stays resident in old space when held by a module-level Map or array',
      caption:
        'The upper half contrasts the two collectors: the Scavenger copies still-live objects in new space, with a cost roughly tied to how many survive; an object must survive two Scavenges before promotion, after which every collection is charged at Full Mark-Compact cost for marking, sweeping and compacting, so more survivors mean longer pauses. The lower half shows reachability: after the handler returns, the request object is reclaimed if unreachable, while a module-level Map or array keeps it reachable from the module root so it stays resident in old space; as resident objects accumulate, pauses and frequency in GC logs move first, before RSS or OOM alerts.',
      newTitle: 'New space',
      newSub: 'Scavenger · Minor GC · copies survivors',
      nursery: 'nursery',
      intermediate: 'intermediate',
      nurseryNote: 'new objects start here',
      intermediateNote: 'survives 1st Scavenge',
      oldTitle: 'Old space',
      oldSub: 'Major GC · Full Mark-Compact',
      phases: [
        { title: 'mark', sub: 'live objects' },
        { title: 'sweep', sub: 'unreachable' },
        { title: 'compact', sub: 'pack memory' },
      ],
      oldNote1: 'traverses the generation; cost grows with survivors',
      oldNote2: 'single pause usually longer than Minor GC',
      promo1: '2× Scavenge',
      promo2: '→ old space',
      reachTitle: 'Reachability decides: why a request object stays in old space',
      rootsTitle: 'GC Roots',
      rootsLines: ['globals / call stack', 'active closures / handles'],
      request: 'Request object',
      requestSub: 'after handler',
      reclaimed: 'unreachable → reclaimed',
      held: 'module-level Map keeps it',
      resident: 'stays in old space',
      leakNote1: 'As resident objects accumulate, marking and compaction traverse more objects; GC pauses',
      leakNote2: 'and frequency move first, before RSS or OOM alerts.',
    },
  )

  const deadSquares = [68, 90, 112]
  const phases = [508, 632, 756]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={414}>
      <ArrowDefs id="nodememory-gen" />

      <rect x={40} y={48} width={360} height={160} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={56} y={68} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
        {L.newTitle}
      </text>
      <text x={56} y={83} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.newSub}
      </text>

      <rect x={56} y={96} width={148} height={92} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={70} y={114} fontSize={10.4} fill="var(--ni-ink)" className="art-fig-mono">
        {L.nursery}
      </text>
      {deadSquares.map((x) => (
        <g key={x}>
          <rect x={x} y={126} width={16} height={16} fill="none" stroke="var(--ni-muted)" strokeOpacity={0.5} />
          <line x1={x + 3} y1={129} x2={x + 13} y2={139} stroke="var(--ni-muted)" strokeOpacity={0.5} />
          <line x1={x + 3} y1={139} x2={x + 13} y2={129} stroke="var(--ni-muted)" strokeOpacity={0.5} />
        </g>
      ))}
      <rect
        x={140}
        y={126}
        width={16}
        height={16}
        fill="var(--ni-mint)"
        fillOpacity={0.36}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={130} y={176} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.nurseryNote}
      </text>

      <rect x={232} y={96} width={152} height={92} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={246} y={114} fontSize={10.4} fill="var(--ni-ink)" className="art-fig-mono">
        {L.intermediate}
      </text>
      <rect x={244} y={126} width={16} height={16} fill="none" stroke="var(--ni-muted)" strokeOpacity={0.5} />
      <line x1={247} y1={129} x2={257} y2={139} stroke="var(--ni-muted)" strokeOpacity={0.5} />
      <line x1={247} y1={139} x2={257} y2={129} stroke="var(--ni-muted)" strokeOpacity={0.5} />
      <rect
        x={268}
        y={126}
        width={16}
        height={16}
        fill="var(--ni-mint)"
        fillOpacity={0.36}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={308} y={176} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.intermediateNote}
      </text>

      <SvgArrow id="nodememory-gen" d="M 206 137 L 228 137" tone="mint" width={1.2} />

      <rect x={492} y={48} width={368} height={160} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={508} y={68} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
        {L.oldTitle}
      </text>
      <text x={508} y={83} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.oldSub}
      </text>
      {L.phases.map((phase, index) => (
        <SvgBox
          key={phase.title}
          x={phases[index]}
          y={100}
          w={108}
          h={46}
          fill="var(--ni-bg)"
          stroke="var(--ni-line-2)"
          lines={[
            { text: phase.title, size: 10.4, fill: 'var(--ni-ink)' },
            { text: phase.sub, size: 9.1, fill: 'var(--ni-muted)' },
          ]}
        />
      ))}
      <text x={508} y={170} fontSize={9.2} fill="var(--ni-ink)">
        {L.oldNote1}
      </text>
      <text x={508} y={186} fontSize={9.1} fill="var(--ni-muted)">
        {L.oldNote2}
      </text>

      <SvgArrow id="nodememory-gen" d="M 386 137 L 490 137" tone="mint" width={1.3} />
      <text x={438} y={112} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.promo1}
      </text>
      <text x={438} y={125} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)">
        {L.promo2}
      </text>

      <text x={40} y={240} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.reachTitle}
      </text>

      <SvgBox
        x={40}
        y={256}
        w={176}
        h={78}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-line)"
        lines={[
          { text: L.rootsTitle, size: 10.4, fill: 'var(--ni-mint)', mono: true },
          { text: L.rootsLines[0], size: 9.3, fill: 'var(--ni-ink)' },
          { text: L.rootsLines[1], size: 9.3, fill: 'var(--ni-ink)' },
        ]}
      />
      <SvgArrow id="nodememory-gen" d="M 218 295 L 244 295" tone="muted" width={1.2} />
      <SvgBox
        x={246}
        y={272}
        w={140}
        h={46}
        fill="var(--ni-bg)"
        stroke="var(--ni-line)"
        lines={[
          { text: L.request, size: 10, fill: 'var(--ni-ink)' },
          { text: L.requestSub, size: 9.2, fill: 'var(--ni-muted)' },
        ]}
      />

      <SvgArrow id="nodememory-gen" d="M 388 286 L 468 268" tone="mint" width={1.2} />
      <rect
        x={470}
        y={244}
        width={208}
        height={46}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={574} y={272} textAnchor="middle" fontSize={10.3} fill="var(--ni-ink)">
        {L.reclaimed}
      </text>

      <SvgArrow id="nodememory-gen" d="M 388 304 L 468 326" tone="amber" width={1.2} />
      <rect
        x={470}
        y={304}
        width={196}
        height={46}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={568} y={332} textAnchor="middle" fontSize={10.1} fill="var(--ni-ink)">
        {L.held}
      </text>
      <SvgArrow id="nodememory-gen" d="M 668 327 L 688 327" tone="amber" width={1.2} />
      <rect
        x={690}
        y={304}
        width={160}
        height={46}
        fill="var(--ni-amber)"
        fillOpacity={0.2}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={770} y={332} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
        {L.resident}
      </text>

      <text x={40} y={380} fontSize={9.6} fill="var(--ni-muted)">
        {L.leakNote1}
      </text>
      <text x={40} y={396} fontSize={9.6} fill="var(--ni-muted)">
        {L.leakNote2}
      </text>
    </FigureFrame>
  )
}

export function NodeMemoryNativeHandlesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '原生句柄与连接池',
      title: '包装对象被回收，底层 socket 仍留在池外',
      label:
        '按指标分流的排查图：heapUsed 上升时回到堆快照；heapUsed 平稳而 RSS、external、fd 上升时转向外部内存指标、连接池与系统工具。下半部分展示一个六槽连接池中两条连接在异常路径未归还，以及 V8 堆里的包装对象与原生 socket 两套生命周期互不自动关闭',
      caption:
        '顶部按指标分成两条证据路径：heapUsed 上升时回到堆快照，heapUsed 平稳而 RSS、external 或 fd 上升时转向外部内存指标、连接池与系统工具。连接池示例中六条连接有两条在异常路径没有归还，包装对象与底层 socket 一起堆积；GC 回收包装对象不会关闭 socket，关闭 socket 也不会回收包装对象，因此监控上看到 heapUsed 平稳、RSS 与活跃连接和文件描述符同时上涨。修复靠 try/finally 归还、借出超时与 worker 的 terminate()。',
      cardA1: 'heapUsed 上升',
      cardA2: '堆内对象增加 → 堆快照、按构造函数分组',
      cardA3: 'Map / 数组 · 闭包 Context · 监听器数组 · 挂起的 Promise / 定时器',
      cardB1: 'heapUsed 平稳，RSS / external / fd 上升',
      cardB2: '堆外内存、原生句柄与连接池 → 外部内存指标、系统工具',
      cardB3: '连接池未归还 · socket / fd 泄漏 · RSS 不降',
      poolTitle: '连接池：借出后未归还',
      slots: [
        { id: 'conn-01', state: '空闲', tone: 'idle' },
        { id: 'conn-02', state: '空闲', tone: 'idle' },
        { id: 'conn-03', state: '已归还', tone: 'ok' },
        { id: 'conn-04', state: '已归还', tone: 'ok' },
        { id: 'conn-05', state: '借出未归还', tone: 'leak' },
        { id: 'conn-06', state: '借出未归还', tone: 'leak' },
      ],
      poolNote1: '正常路径由 try/finally 归还；异常路径漏掉 return，',
      poolNote2: '包装对象与底层 socket 一起堆积',
      lifeTitle: '两套生命周期分别管理',
      heapBox: ['V8 堆', '包装对象'],
      nativeBox: ['原生资源', 'socket · fd'],
      life1: '包装对象被 GC，不会关闭底层 socket / fd',
      life2: '关闭 socket，也不会回收堆里的包装对象',
      metricsTitle: '指标组合与修复',
      metrics1: 'heapUsed → 平稳；RSS ↑ · 活跃连接 ↑ · fd ↑',
      metrics2: 'process._getActiveHandles() 可临时确认活跃句柄',
      metrics3: 'try/finally 归还 · 借出超时 · worker terminate()',
    },
    {
      kicker: 'Native handles and pools',
      title: 'The wrapper is collected while the socket stays open',
      label:
        'Metric triage figure: rising heapUsed leads to heap snapshots; flat heapUsed with rising RSS, external or fds leads to external memory metrics, connection pools and OS tools. The lower half shows a six-slot pool where two connections are never returned on the exception path, and two separate V8 wrapper and native socket lifecycles that do not close each other',
      caption:
        'The top splits evidence by metric: rising heapUsed goes back to heap snapshots, while flat heapUsed with rising RSS, external or fds turns to external memory metrics, connection pools and OS tools. In the pool example, two of six connections are not returned on the exception path, so wrappers and sockets pile up together; collecting a wrapper does not close its socket, and closing a socket does not free the wrapper, which is why metrics show flat heapUsed with rising RSS, active connections and file descriptors. Fixes are return in try/finally, borrow timeouts, and terminate() for workers.',
      cardA1: 'heapUsed rising',
      cardA2: 'Heap objects growing → snapshot, group by constructor',
      cardA3: 'Map · closures · listeners · pending Promises/timers',
      cardB1: 'heapUsed flat, RSS / external / fds rising',
      cardB2: 'Off-heap memory, native handles, pools → OS tools, external metrics',
      cardB3: 'unreturned connections · socket / fd leaks · RSS not falling',
      poolTitle: 'Connection pool: borrowed, never returned',
      slots: [
        { id: 'conn-01', state: 'idle', tone: 'idle' },
        { id: 'conn-02', state: 'idle', tone: 'idle' },
        { id: 'conn-03', state: 'returned', tone: 'ok' },
        { id: 'conn-04', state: 'returned', tone: 'ok' },
        { id: 'conn-05', state: 'not returned', tone: 'leak' },
        { id: 'conn-06', state: 'not returned', tone: 'leak' },
      ],
      poolNote1: 'try/finally returns on the normal path; an exception skips return,',
      poolNote2: 'so wrapper objects and sockets pile up together',
      lifeTitle: 'Two lifecycles managed separately',
      heapBox: ['V8 heap', 'wrapper objects'],
      nativeBox: ['Native resources', 'socket · fd'],
      life1: 'Wrapper GC’d → socket / fd stays open',
      life2: 'Socket closed → wrapper stays in the heap',
      metricsTitle: 'Metrics and fix',
      metrics1: 'heapUsed → flat; RSS ↑ · active connections ↑ · fds ↑',
      metrics2: 'process._getActiveHandles() for triage',
      metrics3: 'return in try/finally · borrow timeout · terminate() workers',
    },
  )

  const slotX = [54, 194, 334]
  const slotY = [150, 214]
  const slotTone: Record<string, { fill: string; op: number; stroke: string; strokeOp: number; text: string }> = {
    idle: { fill: 'var(--ni-bg)', op: 1, stroke: 'var(--ni-line-2)', strokeOp: 1, text: 'var(--ni-muted)' },
    ok: { fill: 'var(--ni-mint)', op: 0.12, stroke: 'var(--ni-mint)', strokeOp: 0.45, text: 'var(--ni-mint)' },
    leak: { fill: 'var(--ni-red)', op: 0.12, stroke: 'var(--ni-red)', strokeOp: 0.5, text: 'var(--ni-red)' },
  }

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={352}>
      <rect
        x={40}
        y={20}
        width={390}
        height={74}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={56} y={39} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.cardA1}
      </text>
      <text x={56} y={56} fontSize={9.4} fill="var(--ni-ink)">
        {L.cardA2}
      </text>
      <text x={56} y={73} fontSize={9.2} fill="var(--ni-muted)">
        {L.cardA3}
      </text>

      <rect
        x={470}
        y={20}
        width={390}
        height={74}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={486} y={39} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.cardB1}
      </text>
      <text x={486} y={56} fontSize={9.3} fill="var(--ni-ink)">
        {L.cardB2}
      </text>
      <text x={486} y={73} fontSize={9.2} fill="var(--ni-muted)">
        {L.cardB3}
      </text>

      <rect x={40} y={112} width={440} height={220} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={56} y={134} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.poolTitle}
      </text>
      {L.slots.map((slot, index) => {
        const col = index % 3
        const row = Math.floor(index / 3)
        const x = slotX[col]
        const y = slotY[row]
        const tone = slotTone[slot.tone]
        return (
          <g key={slot.id}>
            <rect
              x={x}
              y={y}
              width={132}
              height={52}
              fill={tone.fill}
              fillOpacity={tone.op}
              stroke={tone.stroke}
              strokeOpacity={tone.strokeOp}
            />
            <text
              x={x + 66}
              y={y + 21}
              textAnchor="middle"
              fontSize={9.6}
              fill="var(--ni-ink)"
              className="art-fig-mono"
            >
              {slot.id}
            </text>
            <text x={x + 66} y={y + 39} textAnchor="middle" fontSize={9.4} fill={tone.text}>
              {slot.state}
            </text>
          </g>
        )
      })}
      <text x={56} y={290} fontSize={9.2} fill="var(--ni-muted)">
        {L.poolNote1}
      </text>
      <text x={56} y={306} fontSize={9.2} fill="var(--ni-muted)">
        {L.poolNote2}
      </text>

      <rect x={504} y={112} width={356} height={220} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={520} y={134} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.lifeTitle}
      </text>
      <SvgBox
        x={520}
        y={148}
        w={150}
        h={52}
        fill="var(--ni-bg)"
        stroke="var(--ni-line-2)"
        lines={[
          { text: L.heapBox[0], size: 10.4, fill: 'var(--ni-ink)' },
          { text: L.heapBox[1], size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={694}
        y={148}
        w={150}
        h={52}
        fill="var(--ni-bg)"
        stroke="var(--ni-line-2)"
        lines={[
          { text: L.nativeBox[0], size: 10.4, fill: 'var(--ni-ink)' },
          { text: L.nativeBox[1], size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <line
        x1={674}
        y1={174}
        x2={690}
        y2={174}
        stroke="var(--ni-red)"
        strokeWidth={1.2}
        strokeDasharray="3 3"
        strokeOpacity={0.65}
      />
      <line x1={678} y1={170} x2={686} y2={178} stroke="var(--ni-red)" strokeWidth={1.4} />
      <line x1={678} y1={178} x2={686} y2={170} stroke="var(--ni-red)" strokeWidth={1.4} />
      <text x={520} y={220} fontSize={9.2} fill="var(--ni-ink)">
        {L.life1}
      </text>
      <text x={520} y={237} fontSize={9.2} fill="var(--ni-ink)">
        {L.life2}
      </text>
      <text x={520} y={259} fontSize={9.5} fontWeight={500} fill="var(--ni-amber)">
        {L.metricsTitle}
      </text>
      <text x={520} y={277} fontSize={9.2} fill="var(--ni-ink)">
        {L.metrics1}
      </text>
      <text x={520} y={294} fontSize={9.2} fill="var(--ni-ink)">
        {L.metrics2}
      </text>
      <text x={520} y={311} fontSize={9.2} fill="var(--ni-muted)">
        {L.metrics3}
      </text>
    </FigureFrame>
  )
}

export function NodeMemoryLeakTrajectoryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '完整示例',
      title: '修复前的 30 MiB/天与修复后的 326.7 MiB 平台',
      label:
        '堆使用量随时间变化的模型曲线：预热基线 300 MiB，修复前按每天 30 MiB 增长，第 14 天到 720 MiB，距 768 MiB 堆上限只剩 48 MiB 约 1.6 天；修复为 LRU 50,000 条、TTL 10 分钟加抖动、60 秒清理后，20 rps 唯一个 key 下稳定在约 326.7 MiB，停止流量后 720 秒内回落到 300 MiB 附近',
      caption:
        '红色折线是修复前的模型：从 300 MiB 基线按 +30 MiB/天 增长，第 14 天达到 720 MiB，距 768 MiB 堆上限只剩 48 MiB，约 1.6 天后触顶。薄荷色曲线换成有界 LRU 后的模型：容量预算 50,000 × 1.9 KiB ≈ 92.77 MiB，占堆上限的 12.08%；20 rps 唯一个 key 下堆稳定在约 326.7 MiB，30 rps 峰值上界为 21,600 条（40.08 MiB），停止流量后最长 720 秒清理完毕并回落到 300 MiB 附近。图中数字均为第 7 章的模型预期，落地时应替换为实测值。',
      yTitle: 'heapUsed (MiB)',
      capLabel: '堆上限 768 MiB（--max-old-space-size=768）',
      day14Label: '第 14 天：720 MiB（+420）',
      leftLabel: '余 48 MiB ≈ 1.6 天',
      slopeLabel: '斜率 +30 MiB/天',
      fixTitle: '修复后（假设）：有界 LRU',
      fixLine1: 'LRU 50,000 条：容量预算 92.77 MiB，占 768 MiB 的 12.08%',
      fixLine2: '20 rps 稳定约 326.7 MiB；30 rps 上界 21,600 条（40.08 MiB）',
      fixLine3: '停止流量后最长 720 秒清理完毕，回落至 300 MiB 附近',
      plateauLabel: '326.7 MiB（20 rps）',
      axisUnit: '天',
    },
    {
      kicker: 'Complete example',
      title: '30 MiB/day before the fix, a 326.7 MiB plateau after it',
      label:
        'Model heap-use curves over time: warm-up baseline 300 MiB; before the fix it grows 30 MiB per day to 720 MiB on day 14, leaving 48 MiB or about 1.6 days before the 768 MiB heap limit; after switching to an LRU of 50,000 entries with TTL 10 minutes plus jitter and a 60-second pruner, it holds near 326.7 MiB at 20 rps unique keys and falls back near 300 MiB within 720 seconds after traffic stops',
      caption:
        'The red line is the pre-fix model: from a 300 MiB baseline it grows 30 MiB per day, reaching 720 MiB on day 14 and leaving 48 MiB before the 768 MiB heap limit, about 1.6 days from the cap. The mint curve is the bounded-LRU model: the capacity budget is 50,000 × 1.9 KiB ≈ 92.77 MiB, 12.08% of the heap limit; at 20 rps with unique keys the heap holds near 326.7 MiB, the 30 rps peak bound is 21,600 entries (40.08 MiB), and after traffic stops entries are pruned within 720 seconds and the heap returns near 300 MiB. All values are model expectations from Chapter 7 and should be replaced with measurements in practice.',
      yTitle: 'heapUsed (MiB)',
      capLabel: 'heap limit 768 MiB (--max-old-space-size=768)',
      day14Label: 'day 14: 720 MiB (+420)',
      leftLabel: '48 MiB left ≈ 1.6 days',
      slopeLabel: 'slope +30 MiB/day',
      fixTitle: 'After the fix (assumed): bounded LRU',
      fixLine1: 'LRU 50,000: capacity budget 92.77 MiB, 12.08% of 768 MiB',
      fixLine2: '20 rps holds ≈ 326.7 MiB; 30 rps bound 21,600 (40.08 MiB)',
      fixLine3: 'after traffic stops: pruned within 720 s, back near 300 MiB',
      plateauLabel: '326.7 MiB (20 rps)',
      axisUnit: 'days',
    },
  )

  const xs = (day: number) => 92 + day * 46.5
  const ys = (mib: number) => 320 - (mib - 280) * 0.5
  const xTicks = [0, 2, 4, 6, 8, 10, 12, 14, 16]
  const yTicks = [300, 400, 500, 600, 700, 768]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={360}>
      <text x={40} y={42} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.yTitle}
      </text>
      <line x1={92} y1={56} x2={92} y2={320} stroke="var(--ni-line)" />
      <line x1={92} y1={320} x2={836} y2={320} stroke="var(--ni-line)" />

      {yTicks.map((mib) => (
        <g key={mib}>
          <line x1={86} y1={ys(mib)} x2={92} y2={ys(mib)} stroke="var(--ni-line)" />
          <text
            x={82}
            y={ys(mib) + 3.2}
            textAnchor="end"
            fontSize={9.3}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {String(mib)}
          </text>
        </g>
      ))}
      {xTicks.map((day) => (
        <g key={day}>
          <line x1={xs(day)} y1={320} x2={xs(day)} y2={325} stroke="var(--ni-line)" />
          <text x={xs(day)} y={336} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
            {String(day)}
          </text>
        </g>
      ))}
      <text x={850} y={336} fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
        {L.axisUnit}
      </text>

      <line
        x1={92}
        y1={76}
        x2={836}
        y2={76}
        stroke="var(--ni-red)"
        strokeWidth={1.2}
        strokeDasharray="5 4"
        strokeOpacity={0.65}
      />
      <text x={100} y={68} fontSize={9.5} fill="var(--ni-red)">
        {L.capLabel}
      </text>

      <polyline
        points={`${xs(0)},${ys(300)} ${xs(14)},${ys(720)}`}
        fill="none"
        stroke="var(--ni-red)"
        strokeWidth={1.8}
        strokeOpacity={0.65}
      />
      <line
        x1={xs(14)}
        y1={ys(720)}
        x2={xs(15.6)}
        y2={ys(768)}
        stroke="var(--ni-red)"
        strokeWidth={1.6}
        strokeDasharray="4 4"
        strokeOpacity={0.65}
      />
      <polyline
        points={`${xs(0)},${ys(300)} ${xs(1.25)},${ys(302)} ${xs(2.3)},${ys(324)} ${xs(16)},${ys(326.7)}`}
        fill="none"
        stroke="var(--ni-mint)"
        strokeWidth={1.8}
        strokeOpacity={0.65}
      />
      <circle cx={xs(0)} cy={ys(300)} r={3} fill="var(--ni-bg)" stroke="var(--ni-red)" strokeWidth={1.3} />
      <circle cx={xs(14)} cy={ys(720)} r={3.2} fill="var(--ni-bg)" stroke="var(--ni-red)" strokeWidth={1.4} />
      <circle cx={xs(15.6)} cy={ys(768)} r={3.2} fill="var(--ni-red)" strokeOpacity={0.65} />

      <text x={728} y={92} textAnchor="end" fontSize={9.5} fill="var(--ni-red)">
        {L.day14Label}
      </text>
      <text x={808} y={66} textAnchor="end" fontSize={9.5} fill="var(--ni-red)">
        {L.leftLabel}
      </text>
      <text x={520} y={205} fontSize={9.5} fill="var(--ni-red)">
        {L.slopeLabel}
      </text>

      <rect
        x={104}
        y={86}
        width={380}
        height={88}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={120} y={105} fontSize={10} fontWeight={500} fill="var(--ni-mint)">
        {L.fixTitle}
      </text>
      <text x={120} y={123} fontSize={9.2} fill="var(--ni-ink)">
        {L.fixLine1}
      </text>
      <text x={120} y={140} fontSize={9.2} fill="var(--ni-ink)">
        {L.fixLine2}
      </text>
      <text x={120} y={157} fontSize={9.2} fill="var(--ni-muted)">
        {L.fixLine3}
      </text>

      <text x={828} y={286} textAnchor="end" fontSize={9.4} fill="var(--ni-mint)">
        {L.plateauLabel}
      </text>
    </FigureFrame>
  )
}
