import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for frontend-data-structures-algorithms-guide.
 *
 * 1. FeDsaSearchStageSpansFigure — the five data stages before DOM commit, where
 *    performance marks go, how React and Vue time them, and three cost rows on a
 *    millisecond axis against the 16.67ms frame budget and 50ms long task line.
 * 2. FeDsaScaleBoundaryFigure — render and filter time on a log-log plot with
 *    the 16.67ms and 50ms thresholds and structure investment bands.
 * 3. FeDsaVirtualWindowFigure — the 720px viewport / 36px row / 4 overscan slice
 *    for 100,000 rows at the top and clamped at the bottom.
 */

export function FeDsaSearchStageSpansFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '渲染前的数据链路',
      title: '一次搜索的五个阶段、打点位置与三个规模的耗时',
      label:
        '输入、状态、派生、切片、提交五个阶段依次相连，输入、派生、切片、提交四处标出 performance.mark 打点位置；React 与 Vue 在各阶段的不同时机，下方毫秒轴对比 1,000 行、10,000 行、100,000 行的渲染与过滤耗时，并标出 16.67ms 帧预算与 50ms 长任务阈值。',
      caption:
        '五段是逻辑划分，同一事件内的同步计算会阻塞后续阶段。输入、派生、切片、提交前后插入 performance.mark()，用 performance.measure() 读取区间，才能判断卡顿来自派生的 50 毫秒扫描、33.2 毫秒排序，还是提交阶段的大量节点创建。按 1.3 节参数模型，1,000 行渲染加过滤 8.6 毫秒，落在 60Hz 帧预算内；10,000 行 86 毫秒越过 50 毫秒长任务阈值；100,000 行渲染模型 810 毫秒，远超 100 毫秒轴。',
      topLeft: '一次搜索写入 DOM 前的五个阶段',
      topRight: '逻辑划分，不是五个并行线程',
      stages: [
        { title: '输入', sub: '取值 · 防抖' },
        { title: '状态', sub: '触发更新' },
        { title: '派生', sub: '过滤 · 排序 · 分组' },
        { title: '切片', sub: '可视范围' },
        { title: '提交', sub: '写入 DOM' },
      ],
      marks: ['输入打点', '派生打点', '切片打点', '提交打点'],
      markNote:
        '在输入、派生、切片、提交前后插入 performance.mark()，用 performance.measure() 读取区间；Performance 面板补调用栈 [8]。',
      reactA: 'render：生成新元素树',
      reactB: 'commit：应用 DOM 更新',
      reactNote: '两段同步执行，都在主线程',
      vueA: '读取响应式数据 · 收集依赖',
      vueB: '微任务批量触发更新',
      vueNote: '延迟更新或调度会改变各段时机',
      plotTitle: '同一链路的三个规模（1.3 节参数模型）',
      plotThresholds: '16.67ms 帧预算 · 50ms 长任务阈值 [4]',
      axisFrame: '16.67ms 帧预算',
      axisLong: '50ms 长任务',
      row1Label: '1,000 行',
      row1Value: '8.6ms',
      row1Bar: '渲染 8.1 + 过滤 0.5 = 8.6ms',
      row2Label: '10,000 行',
      row2Value: '86ms',
      row2Bar: '渲染 81ms',
      row2Filter: '过滤 5ms',
      row3Label: '100,000 行',
      row3Value: '810ms',
      row3Bar: '渲染 810ms + 过滤 50ms（超出 100ms 轴）',
      note: '1,000 行合计 8.6ms，落在帧预算内；10,000 行 86ms，超过 50ms 长任务阈值；100,000 行渲染模型 810ms。',
    },
    {
      kicker: 'Pre-render pipeline',
      title: 'Five search stages, where marks go, and three scales on a ms axis',
      label:
        'Five linked stages from input to DOM commit with performance.mark points around input, derivation, slicing and commit; React and Vue time the stages differently, and below, a millisecond axis compares render and filter time at 1,000, 10,000 and 100,000 rows against the 16.67ms frame budget and the 50ms long-task threshold.',
      caption:
        'The five stages are a logical division; synchronous work inside one event blocks later stages. Insert performance.mark() before and after input, derivation, slicing and commit and read the intervals with performance.measure() to tell whether the lag comes from a 50ms scan, a 33.2ms sort, or mass node creation at commit. Under the parameter model in 1.3, 1,000 rows render and filter in 8.6ms, inside the 60Hz frame budget; 10,000 rows take 86ms, past the 50ms long-task threshold; 100,000 rows have an 810ms render model, far beyond the 100ms axis.',
      topLeft: 'Five stages before a search writes to the DOM',
      topRight: 'Logical stages, not five parallel threads',
      stages: [
        { title: 'Input', sub: 'value · debounce' },
        { title: 'State', sub: 'trigger update' },
        { title: 'Derivation', sub: 'filter · sort · group' },
        { title: 'Slicing', sub: 'visible range' },
        { title: 'Commit', sub: 'write to DOM' },
      ],
      marks: ['input marks', 'derivation marks', 'slicing marks', 'commit marks'],
      markNote:
        'Mark input, derivation, slicing and commit with performance.mark(); read spans with performance.measure(); Performance panel adds call stacks [8].',
      reactA: 'render: build element tree',
      reactB: 'commit: apply DOM updates',
      reactNote: 'both run on the main thread',
      vueA: 'read reactive data · track deps',
      vueB: 'microtask batch update',
      vueNote: 'deferred updates or scheduling shift the timing',
      plotTitle: 'Three scales on the same chain (model in 1.3)',
      plotThresholds: '16.67ms frame budget · 50ms long-task threshold [4]',
      axisFrame: '16.67ms frame budget',
      axisLong: '50ms long task',
      row1Label: '1,000 rows',
      row1Value: '8.6ms',
      row1Bar: 'render 8.1 + filter 0.5 = 8.6ms',
      row2Label: '10,000 rows',
      row2Value: '86ms',
      row2Bar: 'render 81ms',
      row2Filter: 'filter 5ms',
      row3Label: '100,000 rows',
      row3Value: '810ms',
      row3Bar: 'render 810ms + filter 50ms (off the 100ms axis)',
      note: '1,000 rows: 8.6ms, inside the frame budget; 10,000 rows: 86ms, past 50ms; 100,000 rows: 810ms model.',
    },
  )

  const stageX = [20, 196, 372, 548, 724]
  const markStages = [0, 2, 3, 4]
  const ticks = [
    { x: 134, label: '0' },
    { x: 250.7, label: L.axisFrame, color: 'var(--ni-mint)' },
    { x: 484, label: L.axisLong, color: 'var(--ni-amber)' },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={450}>
      <ArrowDefs id="fedsa-search-stages" />
      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={28} fontSize={9.6} fill="var(--ni-muted)" textAnchor="end">
        {L.topRight}
      </text>

      {L.stages.map((stage, index) => (
        <g key={stage.title}>
          <SvgBox
            x={stageX[index]}
            y={42}
            w={160}
            h={64}
            lines={[
              { text: stage.title, size: 12 },
              { text: stage.sub, size: 9.8, fill: 'var(--ni-muted)' },
            ]}
          />
          {index < 4 ? (
            <SvgArrow
              id="fedsa-search-stages"
              d={`M ${stageX[index] + 161} 74 L ${stageX[index] + 194} 74`}
              tone="muted"
              width={1.15}
            />
          ) : null}
        </g>
      ))}

      {markStages.map((stageIndex, markIndex) => {
        const cx = stageX[stageIndex] + 80
        return (
          <g key={L.marks[markIndex]}>
            <path
              d={`M ${cx - 60} 112 L ${cx - 60} 118 L ${cx + 60} 118 L ${cx + 60} 112`}
              fill="none"
              stroke="var(--ni-line)"
              strokeWidth={1}
            />
            <text x={cx} y={133} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)">
              {L.marks[markIndex]}
            </text>
          </g>
        )
      })}
      <text x={20} y={156} fontSize={9.6} fill="var(--ni-ink)">
        {L.markNote}
      </text>

      <rect x={20} y={172} width={864} height={80} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={199} fontSize={10.2} fill="var(--ni-mint)" className="art-fig-mono">
        React
      </text>
      <rect x={100} y={182} width={204} height={26} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={202} y={198.5} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.reactA}
      </text>
      <SvgArrow id="fedsa-search-stages" d="M 306 195 L 332 195" tone="muted" width={1.1} />
      <rect x={336} y={182} width={200} height={26} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={436} y={198.5} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.reactB}
      </text>
      <text x={552} y={198.5} fontSize={9.6} fill="var(--ni-muted)">
        {L.reactNote}
      </text>

      <text x={34} y={232} fontSize={10.2} fill="var(--ni-mint)" className="art-fig-mono">
        Vue
      </text>
      <rect x={100} y={216} width={224} height={26} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={212} y={232.5} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.vueA}
      </text>
      <SvgArrow id="fedsa-search-stages" d="M 326 229 L 352 229" tone="muted" width={1.1} />
      <rect x={356} y={216} width={190} height={26} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={451} y={232.5} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.vueB}
      </text>
      <text x={562} y={232.5} fontSize={9.6} fill="var(--ni-muted)">
        {L.vueNote}
      </text>

      <text x={20} y={278} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.plotTitle}
      </text>
      <text x={884} y={278} fontSize={9.5} fill="var(--ni-muted)" textAnchor="end">
        {L.plotThresholds}
      </text>

      <line x1={134} y1={306} x2={834} y2={306} stroke="var(--ni-line)" />
      {ticks.map((tick) => (
        <g key={tick.label}>
          <line x1={tick.x} y1={302} x2={tick.x} y2={310} stroke={tick.color ?? 'var(--ni-line)'} />
          <text
            x={tick.x}
            y={297}
            textAnchor="middle"
            fontSize={9.4}
            fill={tick.color ?? 'var(--ni-muted)'}
            className={tick.color ? undefined : 'art-fig-mono'}
          >
            {tick.label}
          </text>
        </g>
      ))}
      <line x1={834} y1={302} x2={834} y2={310} stroke="var(--ni-line)" />
      <text x={834} y={297} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        100ms
      </text>

      <text x={20} y={328} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.row1Label}
      </text>
      <text x={20} y={341} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.row1Value}
      </text>
      <rect
        x={134}
        y={322}
        width={56.7}
        height={16}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <rect
        x={190.7}
        y={322}
        width={3.5}
        height={16}
        fill="var(--ni-amber)"
        fillOpacity={0.36}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={204} y={334} fontSize={9.4} fill="var(--ni-muted)">
        {L.row1Bar}
      </text>

      <text x={20} y={362} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.row2Label}
      </text>
      <text x={20} y={375} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.row2Value}
      </text>
      <rect
        x={134}
        y={356}
        width={567}
        height={16}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <rect
        x={701}
        y={356}
        width={35}
        height={16}
        fill="var(--ni-amber)"
        fillOpacity={0.36}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={144} y={367.5} fontSize={9.4} fill="var(--ni-ink)">
        {L.row2Bar}
      </text>
      <text x={706} y={351} fontSize={9.4} fill="var(--ni-amber)">
        {L.row2Filter}
      </text>

      <text x={20} y={396} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.row3Label}
      </text>
      <text x={20} y={409} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.row3Value}
      </text>
      <rect
        x={134}
        y={390}
        width={680}
        height={16}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <line x1={796} y1={393} x2={808} y2={403} stroke="var(--ni-mint)" strokeWidth={1.4} />
      <line x1={796} y1={403} x2={808} y2={393} stroke="var(--ni-mint)" strokeWidth={1.4} />
      <text x={144} y={401.5} fontSize={9.4} fill="var(--ni-ink)">
        {L.row3Bar}
      </text>

      <text x={20} y={430} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}

export function FeDsaScaleBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '数据规模的分界',
      title: '渲染与过滤耗时随行数增长，在哪里越过帧预算和长任务线',
      label:
        '双对数坐标图：行数从 100 到 100,000，渲染耗时按每行 8.1 微秒从 0.81 毫秒增长到 810 毫秒，过滤耗时按每行 0.5 微秒从 0.05 毫秒增长到 50 毫秒；图中标出 16.67 毫秒帧预算与 50 毫秒长任务阈值，底部列出四个规模对应的结构投入。',
      caption:
        '两条直线来自 1.3 节的参数模型：每行 9 个元素节点、每节点 0.9 微秒，过滤每行 0.5 微秒。按模型，渲染在约 2,058 行越过 16.67 毫秒帧预算、约 6,173 行越过 50 毫秒长任务阈值；过滤到 10 万行才到达 50 毫秒。节点内存按每节点 0.4KB 计算，1,000 行 3.6MB、10,000 行 36MB、100,000 行 360MB。底部四个规模是决策倾向：百行数组直出，1 千行防抖加简单过滤，1 万行分页或按需索引，10 万行索引加虚拟列表。',
      axisTitle: '耗时 ms · 对数轴',
      xAxisTitle: '行数（对数）',
      legendRender: '渲染：每行 8.1µs（9 节点 × 0.9µs）',
      legendFilter: '过滤：每行 0.5µs',
      budgetLabel: '16.67ms 帧预算（60Hz）',
      longTaskLabel: '50ms 长任务阈值 [4]',
      modelTitle: '模型假设（1.3 节）',
      model1: '每行 9 节点 × 0.9µs',
      model2: '过滤 0.5µs / 行',
      model3: '节点内存 0.4KB',
      crossing: '≈2,058 行',
      stageTitle: '结构投入随实测成本增加（相对判断，不设硬阈值）',
      stages: [
        { name: '百行', action: '数组直出，保持可读' },
        { name: '1 千行', action: '防抖 + 简单过滤' },
        { name: '1 万行', action: '分页或按需索引' },
        { name: '10 万行', action: '索引 + 虚拟列表' },
      ],
      note: '1,000 行合计 8.6ms 在帧内；10,000 行 86ms 越过 50ms；100,000 行渲染模型 810ms、节点内存 360MB。',
    },
    {
      kicker: 'Scale boundaries',
      title: 'Render and filter time by row count, and where they cross the lines',
      label:
        'Log-log plot: rows from 100 to 100,000, render time at 8.1 microseconds per row rising from 0.81ms to 810ms, filter time at 0.5 microseconds per row rising from 0.05ms to 50ms; the 16.67ms frame budget and 50ms long-task threshold are marked, and four structure investment bands sit below.',
      caption:
        'Both straight lines come from the parameter model in 1.3: 9 element nodes per row at 0.9 microseconds per node, and 0.5 microseconds per row for filtering. By the model, rendering crosses the 16.67ms frame budget at about 2,058 rows and the 50ms long-task threshold at about 6,173 rows; filtering reaches 50ms only at 100,000 rows. Node memory at 0.4KB per node is 3.6MB at 1,000 rows, 36MB at 10,000 and 360MB at 100,000. The four bands below are decision tendencies: direct arrays for hundreds of rows, debounce plus simple filtering at a thousand, pagination or on-demand indexing at ten thousand, and indexing plus a virtual list at a hundred thousand.',
      axisTitle: 'Time ms · log axis',
      xAxisTitle: 'Rows (log)',
      legendRender: 'Render: 8.1µs / row (9 nodes × 0.9µs)',
      legendFilter: 'Filter: 0.5µs / row',
      budgetLabel: '16.67ms frame budget (60Hz)',
      longTaskLabel: '50ms long-task threshold [4]',
      modelTitle: 'Model (1.3)',
      model1: '9 nodes × 0.9µs per row',
      model2: 'filter 0.5µs / row',
      model3: 'node memory 0.4KB',
      crossing: '≈2,058 rows',
      stageTitle: 'Structural investment grows with measured cost (relative judgment, no hard threshold)',
      stages: [
        { name: 'Hundreds of rows', action: 'Direct array rendering' },
        { name: '1 thousand rows', action: 'Debounce + simple filter' },
        { name: '10 thousand rows', action: 'Pagination or indexing' },
        { name: '100 thousand rows', action: 'Index + virtual list' },
      ],
      note: '1,000 rows total 8.6ms; 10,000 rows reach 86ms, past 50ms; 100,000 rows: 810ms render and 360MB node memory.',
    },
  )

  const yTicks = [
    { label: '1000', y: 107.4 },
    { label: '100', y: 169.4 },
    { label: '10', y: 231.4 },
    { label: '1', y: 293.4 },
    { label: '0.1', y: 355.4 },
  ]
  const xTicks = [
    { x: 108, label: '100' },
    { x: 278, label: '1,000' },
    { x: 448, label: '10,000' },
    { x: 618, label: '100,000' },
  ]

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={520}>
      <ArrowDefs id="fedsa-scale-boundary" />
      <text x={20} y={76} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.axisTitle}
      </text>

      {[166, 228, 290, 352].map((y) => (
        <line
          key={y}
          x1={96}
          y1={y}
          x2={618}
          y2={y}
          stroke="var(--ni-line-2)"
          strokeDasharray="2 4"
          strokeOpacity={0.65}
        />
      ))}
      {yTicks.map((tick) => (
        <text
          key={tick.label}
          x={88}
          y={tick.y}
          textAnchor="end"
          fontSize={9.4}
          fill="var(--ni-muted)"
          className="art-fig-mono"
        >
          {tick.label}
        </text>
      ))}

      <line x1={96} y1={374} x2={618} y2={374} stroke="var(--ni-line)" />
      {xTicks.map((tick) => (
        <g key={tick.label}>
          <line x1={tick.x} y1={370} x2={tick.x} y2={378} stroke="var(--ni-line)" />
          <text x={tick.x} y={388} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {tick.label}
          </text>
        </g>
      ))}
      <text x={20} y={388} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.xAxisTitle}
      </text>

      <line x1={96} y1={214.2} x2={618} y2={214.2} stroke="var(--ni-mint)" strokeDasharray="5 4" strokeOpacity={0.6} />
      <line x1={96} y1={184.7} x2={618} y2={184.7} stroke="var(--ni-amber)" strokeDasharray="5 4" strokeOpacity={0.6} />
      <text x={630} y={211} fontSize={9.6} fill="var(--ni-mint)">
        {L.budgetLabel}
      </text>
      <text x={630} y={181} fontSize={9.6} fill="var(--ni-amber)">
        {L.longTaskLabel}
      </text>

      <line x1={112} y1={98} x2={136} y2={98} stroke="var(--ni-mint)" strokeWidth={2} />
      <text x={142} y={101} fontSize={9.6} fill="var(--ni-ink)">
        {L.legendRender}
      </text>
      <line x1={112} y1={116} x2={136} y2={116} stroke="var(--ni-amber)" strokeWidth={2} />
      <text x={142} y={119} fontSize={9.6} fill="var(--ni-ink)">
        {L.legendFilter}
      </text>

      <polyline points="108,295.7 278,233.7 448,171.7 618,109.7" fill="none" stroke="var(--ni-mint)" strokeWidth={2} />
      <polyline points="108,370.7 278,308.7 448,246.7 618,184.7" fill="none" stroke="var(--ni-amber)" strokeWidth={2} />
      {[
        { x: 278, y: 233.7 },
        { x: 448, y: 171.7 },
        { x: 618, y: 109.7 },
      ].map((point) => (
        <circle key={`r-${point.x}`} cx={point.x} cy={point.y} r={3.2} fill="var(--ni-mint)" />
      ))}
      {[
        { x: 278, y: 308.7 },
        { x: 448, y: 246.7 },
        { x: 618, y: 184.7 },
      ].map((point) => (
        <circle key={`f-${point.x}`} cx={point.x} cy={point.y} r={3.2} fill="var(--ni-amber)" />
      ))}
      <circle cx={331.3} cy={214.2} r={3.4} fill="var(--ni-bg)" stroke="var(--ni-mint)" strokeWidth={1.3} />
      <circle cx={412.4} cy={184.7} r={3.4} fill="var(--ni-bg)" stroke="var(--ni-amber)" strokeWidth={1.3} />
      <circle cx={536.9} cy={214.2} r={3.4} fill="var(--ni-bg)" stroke="var(--ni-amber)" strokeWidth={1.3} />

      <text x={286} y={250} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        8.1ms
      </text>
      <text x={440} y={158} textAnchor="end" fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        81ms
      </text>
      <text x={610} y={102} textAnchor="end" fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        810ms
      </text>
      <text x={286} y={324} fontSize={9.3} fill="var(--ni-amber)" className="art-fig-mono">
        0.5ms
      </text>
      <text x={456} y={262} fontSize={9.3} fill="var(--ni-amber)" className="art-fig-mono">
        5ms
      </text>
      <text x={338} y={246} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.crossing}
      </text>

      <text x={630} y={100} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.modelTitle}
      </text>
      <text x={630} y={118} fontSize={9.4} fill="var(--ni-muted)">
        {L.model1}
      </text>
      <text x={630} y={134} fontSize={9.4} fill="var(--ni-muted)">
        {L.model2}
      </text>
      <text x={630} y={150} fontSize={9.4} fill="var(--ni-muted)">
        {L.model3}
      </text>

      <text x={20} y={414} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.stageTitle}
      </text>
      {L.stages.map((stage, index) => {
        const x = 20 + index * 221
        return (
          <g key={stage.name}>
            <rect x={x} y={424} width={201} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={443} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
              {stage.name}
            </text>
            <text x={x + 14} y={461} fontSize={9.5} fill="var(--ni-muted)">
              {stage.action}
            </text>
            {index < 3 ? (
              <SvgArrow id="fedsa-scale-boundary" d={`M ${x + 203} 450 L ${x + 219} 450`} tone="muted" width={1.1} />
            ) : null}
          </g>
        )
      })}
      <text x={20} y={498} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}

export function FeDsaVirtualWindowFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '可视窗口模型',
      title: '10 万行里真正挂载的 28 行：顶部切片与底部夹紧',
      label:
        '10 万行、每行 36 像素、视口 720 像素、overscan 4 行时的可视窗口：外层总高度 3,600,000 像素；顶部与中段渲染 4 行上缓冲、20 行视口与 4 行下缓冲共 28 行即 252 个节点；滚动到底部时 start 为 99,976、offset 为 3,599,136，底部 overscan 被截去 4 行，共 24 行即 216 个节点。',
      caption:
        '固定行高下，可视行数为 720 ÷ 36 = 20；上下各留 4 行 overscan，顶部与中段最多渲染 28 行，按每行 9 个元素节点计为 252 个节点，约为全量渲染 900,000 个节点的 1/3,571。总高度 100,000 × 36 = 3,600,000 像素，最大 scrollTop 为 3,599,280；底部夹紧后 start = 99,976、end = 100,000、offset = 3,599,136，只剩顶部 4 行 overscan 加 20 行视口，共 24 行、216 个节点。滚动时主要变化的是 start、end 与 offset，节点数保持在 252 个以内。',
      topLine: '固定行高：scrollTop · viewport 720 · rowHeight 36 · overscan 4 · count 100,000',
      topSlice: '顶部切片',
      slice28: '28 行',
      restRows: '其余 99,948 行不渲染',
      bottomSlice: '底部切片',
      slice24: '24 行',
      outerLabel: '外层总高度',
      outerValue: '3,600,000px',
      outerFormula: '= 100,000 × 36px',
      bottomClampLabel: '底部夹紧',
      bottomScrollTop: 'scrollTop = 3,599,280',
      bottomOffset: 'offset = 3,599,136',
      topPanelTitle: '顶部 / 中段（scrollTop = 0）',
      topOverscanA: 'overscan 4 行（0–3）',
      topVisible: '视口内 20 行（4–23）',
      topOverscanB: 'overscan 4 行（24–27）',
      topBig: '28 行',
      topCalc: '× 9 = 252 节点',
      topCap: 'DOM 上限',
      bottomPanelTitle: '底部夹紧（scrollTop = 3,599,280）',
      bottomOverscan: 'overscan 4 行（99,976–99,979）',
      bottomVisible: '视口内 20 行（99,980–99,999）',
      bottomBig: '24 行',
      bottomCalc: '× 9 = 216 节点',
      bottomCut: '底部 overscan 截去 4 行',
      note: '28 × 9 = 252 节点约为全量 900,000 节点的 1/3,571；滚动只改变 start、end 与 offset。',
    },
    {
      kicker: 'Visible window',
      title: 'Only 28 of 100,000 rows mount: the top slice and the bottom clamp',
      label:
        'Visible window for 100,000 rows at 36 pixels per row, a 720-pixel viewport and 4 rows of overscan: outer total height is 3,600,000 pixels; at the top and middle, 4 overscan rows above, 20 visible rows and 4 overscan rows below mount 28 rows, 252 nodes; scrolled to the bottom, start is 99,976 and offset is 3,599,136, the bottom overscan is clipped by 4 rows, leaving 24 rows, 216 nodes.',
      caption:
        'With fixed row height, the visible row count is 720 ÷ 36 = 20; keeping 4 rows of overscan above and below renders at most 28 rows at the top and middle, which is 252 element nodes at 9 nodes per row, about 1/3,571 of the 900,000 nodes of a full render. The total height is 100,000 × 36 = 3,600,000 pixels and the maximum scrollTop is 3,599,280; after clamping at the bottom, start = 99,976, end = 100,000 and offset = 3,599,136, so only 4 top overscan rows plus 20 visible rows remain: 24 rows and 216 nodes. Scrolling mainly changes start, end and offset, while the node count stays within 252.',
      topLine: 'Fixed row height: scrollTop · viewport 720 · rowHeight 36 · overscan 4 · count 100,000',
      topSlice: 'Top slice',
      slice28: '28 rows',
      restRows: '99,948 rows not rendered',
      bottomSlice: 'Bottom slice',
      slice24: '24 rows',
      outerLabel: 'outer total height',
      outerValue: '3,600,000px',
      outerFormula: '= 100,000 × 36px',
      bottomClampLabel: 'clamped at bottom',
      bottomScrollTop: 'scrollTop = 3,599,280',
      bottomOffset: 'offset = 3,599,136',
      topPanelTitle: 'Top / middle (scrollTop = 0)',
      topOverscanA: 'overscan 4 rows (0–3)',
      topVisible: '20 visible rows (4–23)',
      topOverscanB: 'overscan 4 rows (24–27)',
      topBig: '28 rows',
      topCalc: '× 9 = 252 nodes',
      topCap: 'DOM cap',
      bottomPanelTitle: 'Bottom clamp (scrollTop = 3,599,280)',
      bottomOverscan: 'overscan 4 rows (99,976–99,979)',
      bottomVisible: '20 visible rows (99,980–99,999)',
      bottomBig: '24 rows',
      bottomCalc: '× 9 = 216 nodes',
      bottomCut: 'bottom overscan clipped',
      note: '28 × 9 = 252 nodes is about 1/3,571 of the 900,000 nodes in a full render; scrolling only changes start, end and offset.',
    },
  )

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={478}>
      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLine}
      </text>

      <rect x={84} y={44} width={120} height={392} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect
        x={90}
        y={56}
        width={108}
        height={84}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={144} y={94} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.topSlice}
      </text>
      <text x={144} y={110} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.slice28}
      </text>
      <line x1={84} y1={236} x2={204} y2={228} stroke="var(--ni-line)" strokeWidth={1.2} />
      <line x1={84} y1={244} x2={204} y2={236} stroke="var(--ni-line)" strokeWidth={1.2} />
      <rect
        x={90}
        y={352}
        width={108}
        height={78}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={144} y={386} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.bottomSlice}
      </text>
      <text x={144} y={402} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.slice24}
      </text>

      <text x={218} y={72} fontSize={9.5} fill="var(--ni-muted)">
        {L.outerLabel}
      </text>
      <text x={218} y={89} fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
        {L.outerValue}
      </text>
      <text x={218} y={105} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.outerFormula}
      </text>
      <text x={218} y={240} fontSize={9.5} fill="var(--ni-muted)">
        {L.restRows}
      </text>
      <text x={218} y={368} fontSize={9.5} fill="var(--ni-muted)">
        {L.bottomClampLabel}
      </text>
      <text x={218} y={385} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.bottomScrollTop}
      </text>
      <text x={218} y={401} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.bottomOffset}
      </text>

      <text x={464} y={44} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.topPanelTitle}
      </text>
      <rect
        x={464}
        y={54}
        width={244}
        height={32}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={478} y={74.5} fontSize={9.6} fill="var(--ni-ink)">
        {L.topOverscanA}
      </text>
      <rect
        x={464}
        y={86}
        width={244}
        height={104}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={478} y={142.5} fontSize={9.6} fill="var(--ni-ink)">
        {L.topVisible}
      </text>
      <rect
        x={464}
        y={190}
        width={244}
        height={32}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={478} y={210.5} fontSize={9.6} fill="var(--ni-ink)">
        {L.topOverscanB}
      </text>
      <text x={724} y={102} fontSize={14.5} fontWeight={500} fill="var(--ni-ink)">
        {L.topBig}
      </text>
      <text x={724} y={122} fontSize={9.6} fill="var(--ni-muted)">
        {L.topCalc}
      </text>
      <text x={724} y={140} fontSize={9.6} fill="var(--ni-muted)">
        {L.topCap}
      </text>

      <text x={464} y={248} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.bottomPanelTitle}
      </text>
      <rect
        x={464}
        y={258}
        width={244}
        height={32}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={478} y={278.5} fontSize={9.6} fill="var(--ni-ink)">
        {L.bottomOverscan}
      </text>
      <rect
        x={464}
        y={290}
        width={244}
        height={144}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={478} y={366.5} fontSize={9.6} fill="var(--ni-ink)">
        {L.bottomVisible}
      </text>
      <text x={724} y={286} fontSize={14.5} fontWeight={500} fill="var(--ni-ink)">
        {L.bottomBig}
      </text>
      <text x={724} y={306} fontSize={9.6} fill="var(--ni-muted)">
        {L.bottomCalc}
      </text>
      <text x={724} y={324} fontSize={9.6} fill="var(--ni-muted)">
        {L.bottomCut}
      </text>

      <text x={20} y={458} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
