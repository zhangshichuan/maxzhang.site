import { ArrowDefs, SvgArrow, FigureFrame, tr, type FigureLang } from './frame'

/**
 * Article figures for why-vue-doesnt-need-react-fiber.
 *
 * 1. VueFiberDependencyMapFigure — the WeakMap → Map → Set dependency graph, trigger/queueJob
 *    ordering and the Promise microtask flush boundary (FIG. 2.1).
 * 2. VueFiberSchedulingTimelineFigure — one 60 Hz frame ruler with a 50 ms continuous task,
 *    five 10 ms tasks, Vue's microtask flush and React 18 concurrent slices (FIG. 4.1).
 */

export function VueFiberDependencyMapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '依赖图与调度器',
      title: '从三次读取写进依赖图，到一次微任务里按 id 刷完队列',
      label:
        '三列图解：A 列是渲染时 track 写入的 targetMap，WeakMap 以目标对象 state.orders[3] 为键，Map 以属性名 status 为键，Set 保存 row#3 的渲染副作用，activeEffect 在执行前指向自身；B 列是写入 order.status 后 Proxy set 触发 trigger，按 target 与 key 找到同一个 Set，queueJob 用排队标记去重并按组件 id 二分插入，父组件 id 12 排在子组件 id 15 前面；C 列是同一轮多次写入只调用一次 queueFlush，把 flushJobs 挂到 Promise.resolve().then 上，在微任务内连续执行完整队列、清空队列与标记并重置 currentFlushPromise，nextTick 在此之后 resolve，随后浏览器进入下一次渲染机会；边界是大组件或长队列不会被切开',
      caption:
        '左列是渲染阶段建立的依赖图：track 按目标对象、属性名两级键把当前 activeEffect 记进 Set，重复读取只留一份，对象不可达时 WeakMap 条目随对象回收。中列是写入后的路径：trigger 按同样的两级键定位同一个 Set，queueJob 用排队标记跳过重复任务，并按组件 id 升序二分插入，因此父组件先于子组件执行，父更新中卸载的子任务在 flush 时跳过。右列是刷新边界：queueFlush 通过 Promise.resolve().then(flushJobs) 把整条队列放进一个微任务，连续跑完、清空标记后 nextTick 才 resolve；nextTick 只等待完成，不负责把长更新拆短。',
      colA: 'A · 依赖图 targetMap',
      colASub: '渲染时 track() 写入',
      colB: 'B · trigger → queueJob',
      colBSub: '写操作找到订阅并排入队列',
      colC: 'C · 微任务刷新',
      colCSub: '同一轮修改只安排一次 flush',
      weakMap: 'WeakMap',
      weakLine: '键：目标对象 state.orders[3] → 值：Map',
      weakNote: '对象不可达时，条目随对象一起回收',
      mapTitle: 'Map（depsMap）',
      mapLine: "键：属性名 'status' → 值：Set",
      mapNote: '同一对象可以挂多个属性键',
      setTitle: 'Set（dep）',
      setLine: '{ row#3 渲染副作用 }',
      setNote: '重复读取同一属性只保留一份',
      activeTitle: 'activeEffect → row#3 渲染副作用',
      activeNote: '执行前指向自身，结束后清空；读取即登记',
      trackCall: 'track(): dep.add(activeEffect)',
      setWrite: "order.status = 'paid'",
      setTrap: 'Proxy set 拦截 → trigger(target, key)',
      triggerLookup: '按 target → key 找到同一个 Set',
      triggerCall: '逐个调用订阅 effect，交给调度器',
      queueTitle: 'queueJob：去重 + 按 id 插入',
      job1: 'id 12 · OrderList',
      job2: 'id 15 · Row#3',
      tagParent: '父',
      tagChild: '子',
      ghost: 'id 15 再触发：排队标记已置位，跳过',
      queueNote1: '按 id 二分插入：父组件 id 更小，先执行父；',
      queueNote2: '父更新中被卸载的子任务，flush 时跳过。',
      sync1: '同步代码里连续改 3 次 status',
      sync2: '→ 只调用一次 queueFlush',
      flushTitle: 'Promise.resolve().then(flushJobs)',
      flush1: '微任务内依次执行 id 12 → id 15',
      flush2: '后置回调 → 清空队列与排队标记',
      flush3: '→ 重置 currentFlushPromise',
      flushWarn: '连续执行完整个队列，不中途让出',
      after1: 'nextTick() 等这次刷新完成',
      after2: '随后浏览器进入下一次渲染机会',
      limit1: '边界：大组件或长队列在 flushJobs 里',
      limit2: '一次跑完；nextTick 只等完成，不拆任务',
      bandTitle: '三个设计选择',
      band1:
        '① 触发按 target + key 查 Set，不扫描整棵组件树；② 同一轮重复任务合并，按父子 id 排序；③ 组件内仍做 vnode patch，依赖追踪不取代 patch。',
      band2: '微任务刷新把同一轮的多次写入合并成一次更新，在下一帧绘制前集中完成；它不负责把一个长任务切开。',
    },
    {
      kicker: 'Dependency map & scheduler',
      title: 'From three reads into the dependency map to one microtask flushing the id-ordered queue',
      label:
        'Three-column diagram: column A is the targetMap written by track() during render — a WeakMap keyed by target state.orders[3], a Map keyed by property status, and a Set holding the row#3 render effect, with activeEffect pointing at itself during execution; column B shows a write to order.status firing trigger through the Proxy set trap, looking up the same Set by target and key, and queueJob deduplicating with a queued flag and binary-inserting by component id so parent id 12 runs before child id 15; column C shows one queueFlush for repeated writes in one round, attaching flushJobs to Promise.resolve().then, running the whole queue in one microtask, clearing the queue and flags and resetting currentFlushPromise, with nextTick resolving afterwards and the browser’s next paint opportunity following; the limit is that a big component or long queue is not sliced',
      caption:
        'Column A is the dependency graph built during rendering: track keys the current activeEffect into a Set by target object and property name, keeps one entry per repeated read, and lets the WeakMap entry be reclaimed with an unreachable target. Column B follows a write: trigger finds the same Set through the same two keys, queueJob skips duplicates with the queued flag and binary-inserts in ascending component id, so parents run before children and children unmounted during a parent update are skipped on flush. Column C is the flush boundary: queueFlush puts the entire queue into one microtask through Promise.resolve().then(flushJobs), which runs to the end and clears its flags before nextTick resolves; nextTick waits for completion and does not split a long update.',
      colA: 'A · DEPENDENCY MAP targetMap',
      colASub: 'written by track() during render',
      colB: 'B · trigger → queueJob',
      colBSub: 'a write finds subscribers and queues jobs',
      colC: 'C · MICROTASK FLUSH',
      colCSub: 'one flush per synchronous round',
      weakMap: 'WeakMap',
      weakLine: 'key: target state.orders[3] → value: Map',
      weakNote: 'entry is reclaimed once the target is gone',
      mapTitle: 'Map (depsMap)',
      mapLine: "key: property 'status' → value: Set",
      mapNote: 'one target can hold many property keys',
      setTitle: 'Set (dep)',
      setLine: '{ row#3 render effect }',
      setNote: 'deduplicated on repeated reads',
      activeTitle: 'activeEffect → row#3 render effect',
      activeNote: 'set before it runs, cleared after; reads add it',
      trackCall: 'track(): dep.add(activeEffect)',
      setWrite: "order.status = 'paid'",
      setTrap: 'Proxy set trap → trigger(target, key)',
      triggerLookup: 'Look up the same Set by target → key',
      triggerCall: 'each subscribed effect is scheduled',
      queueTitle: 'queueJob: dedupe, insert ordered by id',
      job1: 'id 12 · OrderList',
      job2: 'id 15 · Row#3',
      tagParent: 'parent',
      tagChild: 'child',
      ghost: 'id 15 again: already queued, skipped',
      queueNote1: 'binary insert by id; parent id is smaller,',
      queueNote2: 'unmounted child jobs are skipped on flush',
      sync1: '3 status writes in one sync block',
      sync2: '→ a single queueFlush call',
      flushTitle: 'Promise.resolve().then(flushJobs)',
      flush1: 'Runs id 12 → id 15 in one microtask',
      flush2: 'post callbacks, clear queue and flags',
      flush3: '→ reset currentFlushPromise',
      flushWarn: 'runs the whole queue, never yields midway',
      after1: 'nextTick() resolves after this flush',
      after2: 'then the browser gets its next paint',
      limit1: 'Limit: a big component or long queue',
      limit2: 'runs in full; nextTick does not slice',
      bandTitle: 'THREE DESIGN CHOICES',
      band1:
        '1 Trigger looks up the Set by target + key, not the whole tree; 2 duplicate jobs merge and sort by parent/child id; 3 in-component vnode patch stays.',
      band2: 'Microtask flushing merges writes from one round before the next paint; it does not split a long task.',
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={472}>
      <ArrowDefs id="vue-dep-map" />

      {/* column headers */}
      <text x={28} y={42} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.colA}
      </text>
      <text x={28} y={61} fontSize={9.5} fill="var(--ni-muted)">
        {L.colASub}
      </text>
      <text x={344} y={42} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.colB}
      </text>
      <text x={344} y={61} fontSize={9.5} fill="var(--ni-muted)">
        {L.colBSub}
      </text>
      <text x={624} y={42} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.colC}
      </text>
      <text x={624} y={61} fontSize={9.5} fill="var(--ni-muted)">
        {L.colCSub}
      </text>

      {/* column A: nested dependency map */}
      <rect x={28} y={76} width={276} height={70} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={28} y={76} width={3} height={70} fill="var(--ni-mint)" />
      <text x={42} y={96} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.weakMap}
      </text>
      <text x={42} y={113} fontSize={10} fill="var(--ni-ink)">
        {L.weakLine}
      </text>
      <text x={42} y={131} fontSize={9.3} fill="var(--ni-muted)">
        {L.weakNote}
      </text>

      <rect x={44} y={156} width={260} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={44} y={156} width={3} height={66} fill="var(--ni-mint)" />
      <text x={58} y={176} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.mapTitle}
      </text>
      <text x={58} y={193} fontSize={10} fill="var(--ni-ink)">
        {L.mapLine}
      </text>
      <text x={58} y={209} fontSize={9.4} fill="var(--ni-muted)">
        {L.mapNote}
      </text>

      <rect x={60} y={236} width={244} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={60} y={236} width={3} height={64} fill="var(--ni-mint)" />
      <text x={74} y={256} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.setTitle}
      </text>
      <text x={74} y={273} fontSize={10} fill="var(--ni-ink)">
        {L.setLine}
      </text>
      <text x={74} y={289} fontSize={9.4} fill="var(--ni-muted)">
        {L.setNote}
      </text>

      <SvgArrow id="vue-dep-map" d="M 154 322 L 154 303" tone="mint" width={1.3} />
      <text x={163} y={316} fontSize={9} fill="var(--ni-muted)" className="art-fig-mono">
        {L.trackCall}
      </text>

      <rect
        x={28}
        y={322}
        width={276}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={42} y={340} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.activeTitle}
      </text>
      <text x={42} y={355} fontSize={9.4} fill="var(--ni-muted)">
        {L.activeNote}
      </text>

      {/* column B: write → trigger → queueJob */}
      <rect x={344} y={76} width={240} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={344} y={76} width={3} height={48} fill="var(--ni-amber)" />
      <text x={358} y={95} fontSize={10.2} fill="var(--ni-ink)" className="art-fig-mono">
        {L.setWrite}
      </text>
      <text x={358} y={112} fontSize={9.5} fill="var(--ni-muted)">
        {L.setTrap}
      </text>

      <rect x={344} y={134} width={240} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={344} y={134} width={3} height={48} fill="var(--ni-amber)" />
      <text x={358} y={153} fontSize={9.9} fill="var(--ni-ink)">
        {L.triggerLookup}
      </text>
      <text x={358} y={170} fontSize={9.5} fill="var(--ni-muted)">
        {L.triggerCall}
      </text>

      <SvgArrow id="vue-dep-map" d="M 464 182 L 464 198" tone="muted" width={1.2} />

      <text x={344} y={214} fontSize={9.9} fill="var(--ni-ink)">
        {L.queueTitle}
      </text>
      <rect x={344} y={222} width={240} height={108} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />

      <rect
        x={352}
        y={232}
        width={224}
        height={26}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={366} y={249} fontSize={9.7} fill="var(--ni-ink)" className="art-fig-mono">
        {L.job1}
      </text>
      <text x={562} y={249} textAnchor="end" fontSize={9.4} fill="var(--ni-mint)">
        {L.tagParent}
      </text>

      <rect
        x={352}
        y={264}
        width={224}
        height={26}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={366} y={281} fontSize={9.7} fill="var(--ni-ink)" className="art-fig-mono">
        {L.job2}
      </text>
      <text x={562} y={281} textAnchor="end" fontSize={9.4} fill="var(--ni-mint)">
        {L.tagChild}
      </text>

      <rect x={352} y={296} width={224} height={24} fill="none" stroke="var(--ni-line-2)" strokeDasharray="4 4" />
      <text x={366} y={312} fontSize={9.2} fill="var(--ni-muted)">
        {L.ghost}
      </text>

      <text x={356} y={346} fontSize={9.3} fill="var(--ni-muted)">
        {L.queueNote1}
      </text>
      <text x={356} y={360} fontSize={9.3} fill="var(--ni-muted)">
        {L.queueNote2}
      </text>

      {/* column C: microtask flush and its boundary */}
      <rect x={624} y={76} width={248} height={46} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={638} y={95} fontSize={10} fill="var(--ni-ink)">
        {L.sync1}
      </text>
      <text x={638} y={112} fontSize={9.5} fill="var(--ni-muted)">
        {L.sync2}
      </text>

      <SvgArrow id="vue-dep-map" d="M 748 122 L 748 136" tone="muted" width={1.2} />

      <rect
        x={624}
        y={138}
        width={248}
        height={104}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={638} y={157} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.flushTitle}
      </text>
      <text x={638} y={175} fontSize={10} fill="var(--ni-ink)">
        {L.flush1}
      </text>
      <text x={638} y={191} fontSize={9.4} fill="var(--ni-muted)">
        {L.flush2}
      </text>
      <text x={638} y={207} fontSize={9.4} fill="var(--ni-muted)">
        {L.flush3}
      </text>
      <text x={638} y={226} fontSize={9.5} fill="var(--ni-amber)">
        {L.flushWarn}
      </text>

      <SvgArrow id="vue-dep-map" d="M 748 242 L 748 256" tone="muted" width={1.2} />

      <rect x={624} y={258} width={248} height={44} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={638} y={277} fontSize={10} fill="var(--ni-ink)">
        {L.after1}
      </text>
      <text x={638} y={293} fontSize={9.5} fill="var(--ni-muted)">
        {L.after2}
      </text>

      <rect
        x={624}
        y={312}
        width={248}
        height={54}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={638} y={331} fontSize={9.6} fill="var(--ni-amber)">
        {L.limit1}
      </text>
      <text x={638} y={347} fontSize={9.6} fill="var(--ni-ink)">
        {L.limit2}
      </text>

      {/* bottom band */}
      <rect x={16} y={380} width={868} height={76} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={16} y={380} width={3} height={76} fill="var(--ni-mint)" />
      <text x={30} y={399} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.bandTitle}
      </text>
      <text x={30} y={418} fontSize={9.7} fill="var(--ni-ink)">
        {L.band1}
      </text>
      <text x={30} y={436} fontSize={9.5} fill="var(--ni-muted)">
        {L.band2}
      </text>
    </FigureFrame>
  )
}

export function VueFiberSchedulingTimelineFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '帧预算与调度',
      title: '同一段 50 ms 工作，在 60 Hz 帧尺上的四种主线程占用方式',
      label:
        '以 60 Hz 的 16.67 ms 帧周期为横轴的时间线，50 ms 处标出长任务阈值：第一条路径是一个连续 50 ms 任务，横跨 50 ÷ 16.67 ≈ 3.00 帧，期间输入排队且无法提交新帧；第二条路径把同样 50 ms 拆成五个 10 ms 任务，中间让出主线程，浏览器可以处理输入与绘制；第三条路径是 Vue 3 微任务，同一轮同步代码三次修改只安排一次 queueFlush，flushJobs 在一个微任务内按 id 12、id 15 连续跑完整条队列，不中途让出，nextTick 只等这次刷新结束；第四条路径是 React 18 启用并发特性后的过渡渲染，先执行两段过渡工作，遇到紧急输入后丢弃未完成工作，重算两段后在整棵树评估完成后提交 DOM',
      caption:
        '横轴是 60 Hz 下每格 16.67 ms 的帧周期，50 ms 是 web.dev 的长任务诊断阈值，高于单帧预算。50 ms 连续任务占满约 3.00 帧；拆成五个 10 ms 任务后总计算量不变，浏览器能在任务之间处理输入与绘制。Vue 3 把同一轮更新合并进一个微任务并由 flushJobs 连续跑完；React 18 的并发特性在 Fiber 工作单元边界让出主线程，紧急输入可打断过渡并丢弃旧工作，但未启用并发特性时仍按同步事务执行，DOM 提交也要等整棵树评估完成。',
      rulerLabel: 't / ms',
      longTask: '50 ms 长任务阈值',
      frames: ['帧 1', '帧 2', '帧 3', '帧 4'],
      lanes: [
        ['主线程', '一个连续任务'],
        ['同一 50 ms', '拆成 5 × 10 ms'],
        ['Vue 3', '微任务 flushJobs'],
        ['React 18', '并发与过渡切片'],
      ],
      lane1Bar: '一个 50 ms 连续任务，横跨 50 ÷ 16.67 ≈ 3.00 帧',
      lane1Note: '期间输入事件排队，浏览器没有机会提交新帧',
      lane2Bar: '10 ms',
      lane2Note: '总计算量不变，任务之间浏览器可以处理输入与绘制，不再形成长任务',
      lane3Job1: 'id 12 · OrderList',
      lane3Job2: 'id 15 · Row#3',
      lane3Note: '同一微任务里按 id 顺序连续跑完，不中途让出；nextTick 只等这次刷新结束',
      lane4T1: '过渡 1',
      lane4T2: '过渡 2',
      lane4Urgent: '紧急输入',
      lane4Discard: '丢弃',
      lane4Redo1: '重算 1',
      lane4Redo2: '重算 2',
      lane4Commit: '提交',
      lane4Note: '在工作单元边界让出；紧急输入可打断过渡并丢弃旧工作；DOM 提交等整棵树评估完',
      band1: 'React 18 未启用并发特性时仍按同步事务执行；时间切片不减少总计算量，只改变长任务在主线程上的排列。',
      band2: 'Vue 3 调度器是按组件 id 排序的单队列，没有内建过渡优先级；需要切分时依靠组件拆分、虚拟化或移出渲染路径。',
    },
    {
      kicker: 'Frame budget & scheduling',
      title: 'The same 50 ms of work occupies the main thread in four ways on a 60 Hz frame ruler',
      label:
        'Timeline on a 60 Hz, 16.67 ms frame ruler with the 50 ms long-task threshold marked: path one is a single continuous 50 ms task spanning 50 ÷ 16.67 ≈ 3.00 frames while input queues and no frame can be committed; path two splits the same 50 ms into five 10 ms tasks that yield the main thread so the browser can handle input and paint; path three is Vue 3’s microtask, where three writes in one synchronous block schedule a single queueFlush and flushJobs runs the whole queue as id 12 then id 15 in one microtask without yielding, and nextTick only waits for this flush; path four is React 18 concurrent transition rendering, which runs two transition segments, gets interrupted by urgent input and discards unfinished work, redoes two segments, then commits the DOM after the whole tree is evaluated',
      caption:
        'The axis marks 16.67 ms frame periods at 60 Hz, and 50 ms is web.dev’s long-task diagnostic threshold, above the single-frame budget. A continuous 50 ms task covers about 3.00 frames; splitting it into five 10 ms tasks keeps total work the same while letting the browser handle input and paint between tasks. Vue 3 merges a round of updates into one microtask that flushJobs runs to the end; React 18’s concurrent features yield at Fiber unit-of-work boundaries and urgent input can interrupt a transition and discard old work, but without concurrent features rendering stays a synchronous transaction and DOM commit still waits for the whole tree.',
      rulerLabel: 't / ms',
      longTask: '50 ms long-task threshold',
      frames: ['Frame 1', 'Frame 2', 'Frame 3', 'Frame 4'],
      lanes: [
        ['Main thread', 'one continuous task'],
        ['Same 50 ms', 'five 10 ms tasks'],
        ['Vue 3', 'microtask flushJobs'],
        ['React 18', 'concurrent slices'],
      ],
      lane1Bar: 'One 50 ms task spans 50 ÷ 16.67 ≈ 3.00 frames',
      lane1Note: 'input events queue and no new frame can be committed',
      lane2Bar: '10 ms',
      lane2Note: 'same total work; between tasks the browser can handle input and paint, so no long task forms',
      lane3Job1: 'id 12 · OrderList',
      lane3Job2: 'id 15 · Row#3',
      lane3Note: 'runs the id-ordered queue in one microtask, never yielding; nextTick only waits for it',
      lane4T1: 'transition 1',
      lane4T2: 'transition 2',
      lane4Urgent: 'urgent input',
      lane4Discard: 'discard',
      lane4Redo1: 'redo 1',
      lane4Redo2: 'redo 2',
      lane4Commit: 'commit',
      lane4Note:
        'yields at unit boundaries; urgent input can interrupt a transition and discard it; commit waits for the whole tree',
      band1:
        'Without concurrent features, React 18 still runs a synchronous transaction; slicing does not reduce total work, it rearranges it on the main thread.',
      band2:
        "Vue 3's scheduler is a single id-ordered queue with no transition tier; splitting huge updates needs smaller components or off-main-thread work.",
    },
  )

  // Timeline mapping: t ms → x = 132 + t × 10.
  const tx = (ms: number) => 132 + ms * 10
  const frameEdges = [0, 16.67, 33.33, 50, 66.67]
  const frameCenters = [8.335, 25, 41.665, 58.335]
  const laneNames = [
    { y: 58, a: L.lanes[0][0], b: L.lanes[0][1] },
    { y: 126, a: L.lanes[1][0], b: L.lanes[1][1] },
    { y: 194, a: L.lanes[2][0], b: L.lanes[2][1] },
    { y: 262, a: L.lanes[3][0], b: L.lanes[3][1] },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={408}>
      {/* ruler */}
      <text x={16} y={24} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rulerLabel}
      </text>
      {frameEdges.slice(1).map((edge) => (
        <text
          key={'ruler-' + edge}
          x={tx(edge)}
          y={24}
          textAnchor="middle"
          fontSize={9.2}
          fill={edge === 50 ? 'var(--ni-red)' : 'var(--ni-muted)'}
          className="art-fig-mono"
        >
          {edge === 50 ? '50' : edge}
        </text>
      ))}
      <text x={640} y={24} fontSize={9.2} fill="var(--ni-red)">
        {L.longTask}
      </text>

      {/* frame bands */}
      {frameEdges.slice(0, 4).map((edge, index) => {
        const x0 = tx(edge)
        const x1 = tx(frameEdges[index + 1])
        return (
          <g key={'frame-' + index}>
            <rect
              x={x0}
              y={28}
              width={x1 - x0}
              height={20}
              fill={index === 3 ? 'var(--ni-red)' : 'var(--ni-line-2)'}
              fillOpacity={index === 3 ? 0.12 : 0.16}
              stroke="var(--ni-line-2)"
              strokeOpacity={0.6}
            />
            <text x={tx(frameCenters[index])} y={42.5} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
              {L.frames[index]}
            </text>
          </g>
        )
      })}

      {/* frame-boundary ticks in the gaps between lanes (never across labels) */}
      {[
        [113, 120],
        [181, 188],
        [249, 256],
        [318, 330],
      ].map(([y1, y2]) =>
        [16.67, 33.33, 50, 66.67].map((edge) => (
          <line
            key={'grid-' + edge + '-' + y1}
            x1={tx(edge)}
            y1={y1}
            x2={tx(edge)}
            y2={y2}
            stroke={edge === 50 ? 'var(--ni-red)' : 'var(--ni-line-2)'}
            strokeDasharray={edge === 50 ? '4 3' : '2 4'}
            strokeOpacity={edge === 50 ? 0.65 : 0.6}
          />
        )),
      )}

      {/* lane separators */}
      {laneNames.map((lane) => (
        <line
          key={'sep-' + lane.y}
          x1={16}
          y1={lane.y - 5}
          x2={884}
          y2={lane.y - 5}
          stroke="var(--ni-line-2)"
          strokeOpacity={0.5}
        />
      ))}

      {/* lane labels */}
      {laneNames.map((lane) => (
        <g key={lane.a}>
          <text x={16} y={lane.y + 26} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
            {lane.a}
          </text>
          <text x={16} y={lane.y + 42} fontSize={9.3} fill="var(--ni-muted)">
            {lane.b}
          </text>
        </g>
      ))}

      {/* lane 1: one continuous 50 ms task */}
      <rect
        x={tx(0)}
        y={74}
        width={tx(50) - tx(0)}
        height={22}
        fill="var(--ni-amber)"
        fillOpacity={0.24}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <text x={tx(25)} y={89.5} textAnchor="middle" fontSize={9.9} fill="var(--ni-ink)">
        {L.lane1Bar}
      </text>
      <text x={tx(0)} y={110} fontSize={9.3} fill="var(--ni-muted)">
        {L.lane1Note}
      </text>

      {/* lane 2: five 10 ms tasks */}
      {[0, 12, 24, 36, 48].map((start) => (
        <g key={'slice-' + start}>
          <rect
            x={tx(start)}
            y={142}
            width={tx(start + 10) - tx(start)}
            height={22}
            fill="var(--ni-mint)"
            fillOpacity={0.28}
            stroke="var(--ni-mint)"
            strokeOpacity={0.65}
          />
          <text
            x={tx(start + 5)}
            y={157.5}
            textAnchor="middle"
            fontSize={9.3}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {L.lane2Bar}
          </text>
        </g>
      ))}
      <text x={tx(0)} y={178} fontSize={9.3} fill="var(--ni-muted)">
        {L.lane2Note}
      </text>

      {/* lane 3: Vue microtask flush */}
      <rect
        x={tx(0)}
        y={210}
        width={tx(44) - tx(0)}
        height={22}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <line x1={tx(16)} y1={210} x2={tx(16)} y2={232} stroke="var(--ni-amber)" strokeOpacity={0.6} />
      <text x={tx(8)} y={225} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.lane3Job1}
      </text>
      <text x={tx(30)} y={225} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.lane3Job2}
      </text>
      <text x={tx(0)} y={246} fontSize={9.3} fill="var(--ni-muted)">
        {L.lane3Note}
      </text>

      {/* lane 4: React 18 concurrent transition slices */}
      <rect
        x={tx(0)}
        y={278}
        width={tx(11.8) - tx(0)}
        height={22}
        fill="var(--ni-amber)"
        fillOpacity={0.24}
        stroke="var(--ni-amber)"
        strokeOpacity={0.65}
      />
      <rect
        x={tx(12.2)}
        y={278}
        width={tx(23.8) - tx(12.2)}
        height={22}
        fill="var(--ni-amber)"
        fillOpacity={0.24}
        stroke="var(--ni-amber)"
        strokeOpacity={0.65}
      />
      <text x={tx(5.9)} y={293} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
        {L.lane4T1}
      </text>
      <text x={tx(18)} y={293} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
        {L.lane4T2}
      </text>

      <line x1={tx(24)} y1={270} x2={tx(24)} y2={304} stroke="var(--ni-red)" strokeWidth={1.8} strokeOpacity={0.65} />
      <text x={tx(24) + 7} y={274} fontSize={9.2} fill="var(--ni-red)">
        {L.lane4Urgent}
      </text>

      <rect
        x={tx(26)}
        y={278}
        width={tx(35.8) - tx(26)}
        height={22}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.6}
        strokeDasharray="4 4"
      />
      <text x={tx(30.9)} y={293} textAnchor="middle" fontSize={9.4} fill="var(--ni-red)">
        {L.lane4Discard}
      </text>

      <rect
        x={tx(37.8)}
        y={278}
        width={tx(47.6) - tx(37.8)}
        height={22}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.65}
      />
      <rect
        x={tx(48)}
        y={278}
        width={tx(57.8) - tx(48)}
        height={22}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.65}
      />
      <text x={tx(42.7)} y={293} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
        {L.lane4Redo1}
      </text>
      <text x={tx(52.9)} y={293} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
        {L.lane4Redo2}
      </text>

      <rect
        x={tx(58.4)}
        y={278}
        width={tx(65.8) - tx(58.4)}
        height={22}
        fill="var(--ni-mint)"
        fillOpacity={0.45}
        stroke="var(--ni-mint)"
        strokeOpacity={0.65}
      />
      <text x={tx(62.1)} y={293} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
        {L.lane4Commit}
      </text>
      <text x={tx(0)} y={314} fontSize={9.3} fill="var(--ni-muted)">
        {L.lane4Note}
      </text>

      {/* bottom band */}
      <rect x={16} y={332} width={868} height={60} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={16} y={332} width={3} height={60} fill="var(--ni-amber)" />
      <text x={30} y={352} fontSize={9.7} fill="var(--ni-ink)">
        {L.band1}
      </text>
      <text x={30} y={371} fontSize={9.5} fill="var(--ni-muted)">
        {L.band2}
      </text>
    </FigureFrame>
  )
}
