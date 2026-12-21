import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for nestjs-enterprise-practice-guide.
 *
 * 1. NestjsModuleVisibilityFigure — what crosses module boundaries inside one Node process.
 * 2. NestjsSplitSignalsFigure — prerequisite gate, four split signals, the two-hit threshold, and the split-by-table counterexample.
 * 3. NestjsLatencyBudgetFigure — the 170ms stage sum, 1.4x P95 estimate, payment-mean sensitivity, and the 200ms timeout cap.
 */

export function NestjsModuleVisibilityFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '注册与可见性',
      title: '一个进程里的模块可以看见谁',
      label:
        '一个 Node 进程内的 OrdersModule、PaymentsModule、UsersModule 与 @Global() ConfigModule：OrdersModule 只能注入 PaymentsModule 导出的 PAYMENT_PORT，未导出的 StripePaymentAdapter 无法注入；底部列出所有模块共享的连接池、内存缓存与事件循环',
      caption:
        'OrdersModule 导入 PaymentsModule 后只能注入显式导出的 PAYMENT_PORT，未导出的 StripePaymentAdapter 被挡在模块边界内；@Global() ConfigModule 省去逐层 imports，也让依赖边从模块图上消失。底部的共享资源说明模块不是部署单元：同一个 Node 进程可以加载十几个模块，它们共用同一个数据库连接池、同一份内存缓存和同一个事件循环。',
      process: '一个 Node 进程（模块不是部署单元）',
      orders: 'OrdersModule',
      ordersMeta: 'imports: PaymentsModule',
      ordersController: 'OrdersController',
      ordersService: 'OrdersService',
      ordersInject: '@Inject(PAYMENT_PORT)',
      payments: 'PaymentsModule',
      paymentsMeta: 'providers: [StripePaymentAdapter]',
      port: 'PAYMENT_PORT',
      portSub: 'exports · 公开接口',
      adapter: 'StripePaymentAdapter',
      adapterSub: '未导出 · 外部无法注入',
      users: 'UsersModule',
      usersMeta: 'imports: ConfigModule',
      usersService: 'UsersService',
      usersMeta2: 'controllers: [UsersController]',
      config: '@Global() ConfigModule',
      configExports: 'exports: ConfigService',
      configNote1: '对所有模块可见',
      configNote2: '依赖边从模块图消失',
      shared: '同一进程内共享（模块划分不会隔离以下资源）',
      sharedPool: '同一个数据库连接池',
      sharedCache: '同一份内存缓存',
      sharedLoop: '同一个事件循环',
    },
    {
      kicker: 'Registration and visibility',
      title: 'Who can see whom inside one Node process',
      label:
        'OrdersModule, PaymentsModule, UsersModule and @Global() ConfigModule inside one Node process: OrdersModule can inject only PAYMENT_PORT exported by PaymentsModule, while the unexported StripePaymentAdapter cannot be injected; the bottom strip lists the connection pool, in-memory cache and event loop shared by every module',
      caption:
        'After importing PaymentsModule, OrdersModule can inject only the explicitly exported PAYMENT_PORT; the unexported StripePaymentAdapter stays behind the module boundary. The @Global() ConfigModule removes layer-by-layer imports and also makes its dependency edges disappear from the module graph. The shared resources at the bottom show that a module is not a deployment unit: one Node process can load a dozen modules that share one database connection pool, one in-memory cache and one event loop.',
      process: 'One Node process (a module is not a deployment unit)',
      orders: 'OrdersModule',
      ordersMeta: 'imports: PaymentsModule',
      ordersController: 'OrdersController',
      ordersService: 'OrdersService',
      ordersInject: '@Inject(PAYMENT_PORT)',
      payments: 'PaymentsModule',
      paymentsMeta: 'providers: [StripePaymentAdapter]',
      port: 'PAYMENT_PORT',
      portSub: 'exports · public interface',
      adapter: 'StripePaymentAdapter',
      adapterSub: 'not exported · cannot be injected',
      users: 'UsersModule',
      usersMeta: 'imports: ConfigModule',
      usersService: 'UsersService',
      usersMeta2: 'controllers: [UsersController]',
      config: '@Global() ConfigModule',
      configExports: 'exports: ConfigService',
      configNote1: 'visible to every module;',
      configNote2: 'edges vanish from the module graph',
      shared: 'Shared inside the process (modules do not isolate these)',
      sharedPool: 'one database connection pool',
      sharedCache: 'one in-memory cache',
      sharedLoop: 'one event loop',
    },
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={474}>
      <ArrowDefs id="nestjs-modules" />

      <rect x={16} y={16} width={868} height={442} fill="var(--ni-bg)" stroke="var(--ni-line)" strokeWidth={1.2} />
      <text x={34} y={40} fontSize={10.4} fill="var(--ni-muted)">
        {L.process}
      </text>

      <rect x={40} y={64} width={220} height={152} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={54} y={86} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.orders}
      </text>
      <text x={54} y={101} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ordersMeta}
      </text>
      <rect x={54} y={112} width={126} height={26} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={117} y={129} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.ordersController}
      </text>
      <rect x={54} y={144} width={106} height={26} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={107} y={161} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.ordersService}
      </text>
      <text x={54} y={190} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.ordersInject}
      </text>

      <rect x={324} y={64} width={252} height={172} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={340} y={86} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.payments}
      </text>
      <text x={340} y={101} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.paymentsMeta}
      </text>
      <rect
        x={338}
        y={112}
        width={224}
        height={36}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={450} y={127} textAnchor="middle" fontSize={10.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.port}
      </text>
      <text x={450} y={141} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)">
        {L.portSub}
      </text>
      <rect
        x={338}
        y={160}
        width={224}
        height={44}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <text x={450} y={178} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.adapter}
      </text>
      <text x={450} y={193} textAnchor="middle" fontSize={9.4} fill="var(--ni-red)">
        {L.adapterSub}
      </text>

      <rect x={640} y={64} width={220} height={152} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={654} y={86} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
        {L.users}
      </text>
      <text x={654} y={101} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.usersMeta}
      </text>
      <rect x={654} y={112} width={106} height={26} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={707} y={129} textAnchor="middle" fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
        {L.usersService}
      </text>
      <text x={654} y={190} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.usersMeta2}
      </text>

      <SvgArrow id="nestjs-modules" d="M 260 130 L 320 130" tone="mint" width={1.4} />
      <line
        x1={260}
        y1={182}
        x2={320}
        y2={182}
        stroke="var(--ni-red)"
        strokeWidth={1.1}
        strokeDasharray="4 4"
        strokeOpacity={0.65}
      />
      <line x1={287} y1={177} x2={297} y2={187} stroke="var(--ni-red)" strokeWidth={1.5} />
      <line x1={287} y1={187} x2={297} y2={177} stroke="var(--ni-red)" strokeWidth={1.5} />

      <rect
        x={40}
        y={236}
        width={220}
        height={88}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
        strokeDasharray="5 4"
      />
      <text x={54} y={258} fontSize={11.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.config}
      </text>
      <text x={54} y={274} fontSize={9.3} fill="var(--ni-ink)" className="art-fig-mono">
        {L.configExports}
      </text>
      <text x={54} y={292} fontSize={9.3} fill="var(--ni-muted)">
        {L.configNote1}
      </text>
      <text x={54} y={305} fontSize={9.3} fill="var(--ni-muted)">
        {L.configNote2}
      </text>

      <rect x={40} y={342} width={820} height={100} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={54} y={364} fontSize={9.8} fill="var(--ni-muted)">
        {L.shared}
      </text>
      {[
        { x: 54, label: L.sharedPool },
        { x: 322, label: L.sharedCache },
        { x: 590, label: L.sharedLoop },
      ].map((item) => (
        <g key={item.label}>
          <rect x={item.x} y={376} width={256} height={48} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
          <text x={item.x + 128} y={405} textAnchor="middle" fontSize={10.5} fill="var(--ni-ink)">
            {item.label}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function NestjsSplitSignalsFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '拆分判据',
      title: '四类信号至少命中两类，才值得拆成独立服务',
      label:
        '拆分判断图：先决条件是模块边界稳定且依赖方向单一；四类信号为变更频率、伸缩差异、故障隔离与团队边界，命中 0 到 1 项留在单体并先整理边界，命中 2 到 4 项才独立部署与扩容；底部反例是按表拆分成三个服务、两次网络调用',
      caption:
        '先把顶部的先决条件过一遍：模块边界还在摇晃时拆出去，接口会继续跨服务变动，应先整理边界。四类信号分别是变更频率、伸缩差异、故障隔离与团队边界，至少命中两类，独立部署与独立扩容的收益才可能覆盖网络调用与运维复杂度。底部反例把订单表、订单行表与支付表各拆成服务，本地事务因此变成分布式协调。',
      gateLabel: '① 先决条件',
      gateMain: '模块边界已稳定，依赖方向单一',
      gateFail: '不满足：先整理模块边界，暂不拆分',
      gatePass: '满足，进入计数',
      signalsTitle: '四类信号 · 至少命中 2 类',
      signals: [
        { name: '变更频率', desc: '是否总是一起发布' },
        { name: '伸缩差异', desc: '资源画像是否不同' },
        { name: '故障隔离', desc: '故障是否必须隔开' },
        { name: '团队边界', desc: '是否已有独立值班' },
      ],
      tallyTitle: '命中数',
      threshold: '门槛 = 2 项',
      zoneLow: '0–1 项',
      zoneHigh: '2–4 项',
      lowTitle: '留在单体',
      lowLine1: '先整理模块边界',
      lowLine2: '边界稳定后再评估',
      highTitle: '独立部署与扩容',
      highLine1: '收益覆盖拆分成本',
      highLine2: '至少命中两类信号',
      counterTitle: '反例：按表拆分，订单表、订单行表、支付表各起一个服务',
      tables: ['订单表', '订单行表', '支付表'],
      call: '1 次调用',
      counterLine1: '3 个服务 · 2 次网络调用',
      counterLine2: '本地事务 → 分布式协调',
      counterLine3: '延迟与失败率一起上升',
    },
    {
      kicker: 'Split criteria',
      title: 'Two of four signals must hit before a service earns its own deployment',
      label:
        'Split-decision figure: the prerequisite is a stable module boundary with one-way dependencies; the four signals are change frequency, scaling profile, failure isolation and team boundary. Zero or one hit stays in the monolith and tidies boundaries first; two to four hits justify independent deployment and scaling; the counterexample at the bottom splits into three services by table with two network calls',
      caption:
        'Clear the prerequisite at the top first: with a shaky module boundary, interfaces keep changing across services, so tidy the boundary before splitting. The four signals are change frequency, scaling profile, failure isolation and team boundary; only when at least two hit can independent deployment and scaling plausibly cover network calls and operational complexity. The counterexample at the bottom gives the order table, order line table and payment table one service each, turning a local transaction into distributed coordination.',
      gateLabel: '01 PREREQUISITE',
      gateMain: 'Module boundary stable, dependencies one-way',
      gateFail: 'If not met: tidy module boundary first; do not split',
      gatePass: 'met, count signals',
      signalsTitle: 'Four signals · at least 2 must hit',
      signals: [
        { name: 'Change frequency', desc: 'always released together?' },
        { name: 'Scaling profile', desc: 'different resource profile?' },
        { name: 'Failure isolation', desc: 'failures need separating?' },
        { name: 'Team boundary', desc: 'independent on-call?' },
      ],
      tallyTitle: 'Hit count',
      threshold: 'threshold = 2',
      zoneLow: '0–1 hit',
      zoneHigh: '2–4 hits',
      lowTitle: 'Stay monolith',
      lowLine1: 'tidy boundary first',
      lowLine2: 'assess again later',
      highTitle: 'Deploy & scale',
      highLine1: 'covers the overhead',
      highLine2: 'only with 2+ signals',
      counterTitle: 'Counterexample: splitting by table, one service each for orders, order lines, payments',
      tables: ['orders', 'order lines', 'payments'],
      call: '1 call',
      counterLine1: '3 services · 2 network calls',
      counterLine2: 'local transaction → distributed coordination',
      counterLine3: 'latency and failure rate rise together',
    },
  )

  const rows = [158, 200, 242, 284]
  const cellX = [560, 633, 706, 779]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={480}>
      <ArrowDefs id="nestjs-split" />

      <rect
        x={40}
        y={24}
        width={820}
        height={62}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={56} y={42} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.gateLabel}
      </text>
      <text x={56} y={63} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
        {L.gateMain}
      </text>
      <text x={844} y={58} textAnchor="end" fontSize={9.6} fill="var(--ni-muted)">
        {L.gateFail}
      </text>

      <SvgArrow id="nestjs-split" d="M 160 88 L 160 118" tone="mint" />
      <text x={170} y={108} fontSize={9.3} fill="var(--ni-mint)">
        {L.gatePass}
      </text>

      <rect x={40} y={122} width={480} height={222} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={56} y={146} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.signalsTitle}
      </text>
      {rows.map((rowY, index) => (
        <g key={L.signals[index].name}>
          <rect x={54} y={rowY} width={452} height={36} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
          <text x={68} y={rowY + 23} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
            {String(index + 1).padStart(2, '0')}
          </text>
          <rect x={96} y={rowY + 9} width={18} height={18} fill="none" stroke="var(--ni-muted)" strokeOpacity={0.6} />
          <text x={124} y={rowY + 23} fontSize={11} fill="var(--ni-ink)">
            {L.signals[index].name}
          </text>
          <text x={252} y={rowY + 23} fontSize={9.6} fill="var(--ni-muted)">
            {L.signals[index].desc}
          </text>
        </g>
      ))}

      <rect x={544} y={122} width={316} height={222} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={560} y={146} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.tallyTitle}
      </text>
      <line
        x1={629}
        y1={168}
        x2={629}
        y2={218}
        stroke="var(--ni-amber)"
        strokeWidth={1.2}
        strokeDasharray="4 4"
        strokeOpacity={0.65}
      />
      <text x={638} y={164} fontSize={9.2} fill="var(--ni-amber)">
        {L.threshold}
      </text>
      {cellX.map((x, index) => (
        <g key={x}>
          <rect
            x={x}
            y={178}
            width={65}
            height={34}
            fill={index === 0 ? 'var(--ni-muted)' : 'var(--ni-mint)'}
            fillOpacity={index === 0 ? 0.12 : 0.16}
            stroke={index === 0 ? 'var(--ni-muted)' : 'var(--ni-mint)'}
            strokeOpacity={0.5}
          />
          <text
            x={x + 32.5}
            y={199}
            textAnchor="middle"
            fontSize={10.4}
            fill={index === 0 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
            className="art-fig-mono"
          >
            {String(index + 1)}
          </text>
        </g>
      ))}
      <text x={560} y={232} fontSize={9.4} fill="var(--ni-muted)">
        {L.zoneLow}
      </text>
      <text x={633} y={232} fontSize={9.4} fill="var(--ni-mint)">
        {L.zoneHigh}
      </text>

      <rect
        x={560}
        y={246}
        width={134}
        height={84}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={627} y={268} textAnchor="middle" fontSize={10.4} fill="var(--ni-ink)">
        {L.lowTitle}
      </text>
      <text x={627} y={285} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)">
        {L.lowLine1}
      </text>
      <text x={627} y={301} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)">
        {L.lowLine2}
      </text>

      <rect
        x={706}
        y={246}
        width={138}
        height={84}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={775} y={268} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.highTitle}
      </text>
      <text x={775} y={285} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.highLine1}
      </text>
      <text x={775} y={301} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.highLine2}
      </text>

      <rect
        x={40}
        y={360}
        width={820}
        height={104}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={56} y={382} fontSize={10.4} fill="var(--ni-ink)">
        {L.counterTitle}
      </text>
      {[
        { x: 56, w: 108 },
        { x: 240, w: 122 },
        { x: 440, w: 112 },
      ].map((chip, index) => (
        <g key={L.tables[index]}>
          <rect x={chip.x} y={398} width={chip.w} height={28} fill="var(--ni-bg)" stroke="var(--ni-line)" />
          <text x={chip.x + chip.w / 2} y={416} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
            {L.tables[index]}
          </text>
        </g>
      ))}
      <line
        x1={166}
        y1={414}
        x2={236}
        y2={414}
        stroke="var(--ni-red)"
        strokeWidth={1.1}
        strokeOpacity={0.65}
        markerEnd="url(#nestjs-split-red)"
      />
      <text x={200} y={406} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.call}
      </text>
      <line
        x1={366}
        y1={414}
        x2={436}
        y2={414}
        stroke="var(--ni-red)"
        strokeWidth={1.1}
        strokeOpacity={0.65}
        markerEnd="url(#nestjs-split-red)"
      />
      <text x={401} y={406} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.call}
      </text>
      <text x={576} y={409} fontSize={10.2} fill="var(--ni-ink)">
        {L.counterLine1}
      </text>
      <text x={576} y={427} fontSize={9.5} fill="var(--ni-amber)">
        {L.counterLine2}
      </text>
      <text x={576} y={445} fontSize={9.5} fill="var(--ni-amber)">
        {L.counterLine3}
      </text>
    </FigureFrame>
  )
}

export function NestjsLatencyBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '延迟预算',
      title: '170ms 均值、238ms 估算 P95 与 300ms 目标之间的距离',
      label:
        '订单创建接口的延迟预算图：六个阶段均值 5、3、12、23、120、7 毫秒合计 170ms，乘 1.4 得估算 P95 238ms，距 300ms 目标余 62ms；下方三行展示支付均值 120ms、164.3ms 上限与 200ms 时估算 P95 分别为 238、300、350ms；底部为 200ms 超时下的 250ms 最坏路径',
      caption:
        '上半部分把六个阶段均值叠成 170ms 的条，再按 1.4 倍规划假设延伸到 238ms，与 300ms 目标之间留出 62ms 余量。下半部分固定其余阶段合计 50ms，支付均值取 120ms、164.3ms 与 200ms 时，估算 P95 分别为 238ms、300ms 与 350ms，超出目标 50ms。底部说明 200ms 超时把最坏路径封顶在 250ms，超时分支返回 202 并保持 PENDING_PAYMENT，由 15 分钟后的补偿任务收尾；1.4 是规划假设，上线前需以实测 P95 替换。',
      sumLabel: '阶段均值之和 Σ = 170ms',
      target: '目标 P95 ≤ 300ms',
      payBar: '支付调用 120ms',
      tail: '尾部 ×1.4（+68ms）',
      headroom: '余量 62ms',
      legend: [
        { text: '鉴权 5ms', tone: 'muted' },
        { text: 'DTO 校验 3ms', tone: 'muted' },
        { text: '库存查询 12ms', tone: 'mint' },
        { text: '订单与发件箱同一本地事务 23ms', tone: 'mint' },
        { text: '支付调用 120ms（事务外）', tone: 'amber' },
        { text: '响应序列化 7ms', tone: 'muted' },
      ],
      sensitivityTitle: '支付均值敏感性：其余阶段合计 50ms',
      other: '其余 50ms',
      pays: ['支付 120ms', '支付 164.3ms', '支付 200ms'],
      rowLabels: [
        '支付均值 120ms（假设）→ 阶段和 170ms',
        '支付均值 164.3ms（上限）→ 阶段和 214.3ms',
        '支付均值 200ms → 阶段和 250ms',
      ],
      tails: ['尾部 +68ms', '尾部 +85.7ms', '尾部 +100ms'],
      outcomes: ['估算 P95 238ms，余量 62ms', '临界：支付均值上限 164.3ms', '估算 P95 350ms，超出 50ms'],
      capLine1: '支付超时 200ms：最坏路径 5+3+12+23+200+7 = 250ms ≤ 300ms → 返回 202，订单保持 PENDING_PAYMENT',
      capLine2: '补偿任务在 15 分钟后按幂等键查询网关，确认未扣款才关闭订单并释放库存',
    },
    {
      kicker: 'Latency budget',
      title: '170ms of means, a 238ms P95 estimate, and the gap to the 300ms target',
      label:
        'Latency budget for the order creation endpoint: six stage means of 5, 3, 12, 23, 120 and 7 milliseconds sum to 170ms; multiplied by 1.4 the estimated P95 is 238ms, leaving 62ms before the 300ms target. Three rows below show payment means of 120ms, the 164.3ms ceiling and 200ms giving estimated P95 values of 238, 300 and 350ms; the bottom strip gives the 250ms worst path under a 200ms timeout',
      caption:
        'The upper bar stacks the six stage means into 170ms and extends it by the 1.4× planning factor to 238ms, leaving 62ms before the 300ms target. The lower rows fix the other stages at 50ms: payment means of 120ms, 164.3ms and 200ms give estimated P95 values of 238ms, 300ms and 350ms, the last exceeding the target by 50ms. The bottom strip shows a 200ms timeout capping the worst path at 250ms; a timeout returns 202 and keeps PENDING_PAYMENT for the compensation task 15 minutes later. The 1.4 factor is a planning assumption to replace with a measured P95 before launch.',
      sumLabel: 'stage means Σ = 170ms',
      target: 'target P95 ≤ 300ms',
      payBar: 'payment call 120ms',
      tail: 'tail ×1.4 (+68ms)',
      headroom: 'headroom 62ms',
      legend: [
        { text: 'Auth 5ms', tone: 'muted' },
        { text: 'DTO validation 3ms', tone: 'muted' },
        { text: 'Inventory query 12ms', tone: 'mint' },
        { text: 'Order + outbox local tx 23ms', tone: 'mint' },
        { text: 'Payment call 120ms (outside tx)', tone: 'amber' },
        { text: 'Response serialize 7ms', tone: 'muted' },
      ],
      sensitivityTitle: 'Payment mean sensitivity: other stages total 50ms',
      other: 'other 50ms',
      pays: ['pay 120ms', 'pay 164.3ms', 'pay 200ms'],
      rowLabels: [
        'payment mean 120ms (assumed) → sum 170ms',
        'payment mean 164.3ms (ceiling) → sum 214.3ms',
        'payment mean 200ms → sum 250ms',
      ],
      tails: ['tail +68ms', 'tail +85.7ms', 'tail +100ms'],
      outcomes: ['est. P95 238ms, 62ms headroom', 'ceiling: payment mean 164.3ms', 'est. P95 350ms, 50ms over'],
      capLine1:
        'payment timeout 200ms: worst path 5+3+12+23+200+7 = 250ms ≤ 300ms → returns 202, order stays PENDING_PAYMENT',
      capLine2:
        'compensation task checks the gateway by idempotency key after 15 minutes; closes only after confirming no charge',
    },
  )

  const x = (ms: number) => 80 + ms * 2.1
  const stages = [
    { from: 0, to: 5, tone: 'muted', opacity: 0.28, stroke: 0.4 },
    { from: 5, to: 8, tone: 'muted', opacity: 0.28, stroke: 0.4 },
    { from: 8, to: 20, tone: 'mint', opacity: 0.24, stroke: 0.5 },
    { from: 20, to: 43, tone: 'mint', opacity: 0.24, stroke: 0.5 },
    { from: 43, to: 163, tone: 'amber', opacity: 0.24, stroke: 0.5 },
    { from: 163, to: 170, tone: 'muted', opacity: 0.28, stroke: 0.4 },
  ]
  const rows = [
    { y: 256, sum: 170, payEnd: 170, tailEnd: 238, outcomeFill: 'var(--ni-muted)' },
    { y: 306, sum: 214.3, payEnd: 214.3, tailEnd: 300, outcomeFill: 'var(--ni-amber)' },
    { y: 356, sum: 250, payEnd: 250, tailEnd: 350, outcomeFill: 'var(--ni-red)' },
  ]
  const toneVar: Record<string, string> = {
    muted: 'var(--ni-muted)',
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
  }

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={472}>
      <text x={80} y={34} fontSize={10} fill="var(--ni-ink)">
        {L.sumLabel}
      </text>
      <text x={718} y={34} fontSize={10} fill="var(--ni-ink)">
        {L.target}
      </text>

      <line
        x1={710}
        y1={24}
        x2={710}
        y2={112}
        stroke="var(--ni-ink)"
        strokeWidth={1.1}
        strokeDasharray="4 4"
        strokeOpacity={0.5}
      />
      <line
        x1={710}
        y1={206}
        x2={710}
        y2={388}
        stroke="var(--ni-ink)"
        strokeWidth={1.1}
        strokeDasharray="4 4"
        strokeOpacity={0.45}
      />

      {stages.map((stage) => (
        <rect
          key={stage.from}
          x={x(stage.from)}
          y={44}
          width={x(stage.to) - x(stage.from)}
          height={44}
          fill={toneVar[stage.tone]}
          fillOpacity={stage.opacity}
          stroke={toneVar[stage.tone]}
          strokeOpacity={stage.stroke}
          strokeWidth={1}
        />
      ))}
      <text x={x(103)} y={70} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
        {L.payBar}
      </text>
      <rect
        x={x(170)}
        y={44}
        width={x(238) - x(170)}
        height={44}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
        strokeDasharray="4 4"
      />
      <text x={(x(170) + x(238)) / 2} y={70} textAnchor="middle" fontSize={9.7} fill="var(--ni-amber)">
        {L.tail}
      </text>
      <rect
        x={x(238)}
        y={44}
        width={x(300) - x(238)}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
        strokeDasharray="4 4"
      />
      <text x={(x(238) + x(300)) / 2} y={70} textAnchor="middle" fontSize={9.7} fill="var(--ni-mint)">
        {L.headroom}
      </text>

      <line x1={80} y1={120} x2={836} y2={120} stroke="var(--ni-line)" />
      {[0, 50, 100, 150, 200, 250, 300, 350].map((tick) => (
        <g key={tick}>
          <line x1={x(tick)} y1={120} x2={x(tick)} y2={125} stroke="var(--ni-line)" />
          <text x={x(tick)} y={136} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {String(tick)}
          </text>
        </g>
      ))}
      <text x={848} y={136} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        ms
      </text>

      {L.legend.map((item, index) => {
        const col = index % 3
        const row = Math.floor(index / 3)
        const lx = [80, 300, 560][col]
        const ly = row === 0 ? 160 : 181
        return (
          <g key={item.text}>
            <rect x={lx} y={ly - 9} width={10} height={10} fill={toneVar[item.tone]} fillOpacity={0.36} />
            <text x={lx + 16} y={ly} fontSize={10.1} fill="var(--ni-ink)">
              {item.text}
            </text>
          </g>
        )
      })}

      <text x={40} y={220} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.sensitivityTitle}
      </text>

      {rows.map((row, index) => (
        <g key={row.y}>
          <text x={80} y={row.y - 8} fontSize={9.7} fill="var(--ni-muted)">
            {L.rowLabels[index]}
          </text>
          <text x={692} y={row.y - 8} textAnchor="end" fontSize={9.7} fill={row.outcomeFill}>
            {L.outcomes[index]}
          </text>
          <rect
            x={80}
            y={row.y}
            width={105}
            height={24}
            fill="var(--ni-muted)"
            fillOpacity={0.24}
            stroke="var(--ni-muted)"
            strokeOpacity={0.4}
          />
          <text x={132.5} y={row.y + 15} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)">
            {L.other}
          </text>
          <rect
            x={185}
            y={row.y}
            width={x(row.payEnd) - 185}
            height={24}
            fill="var(--ni-amber)"
            fillOpacity={0.24}
            stroke="var(--ni-amber)"
            strokeOpacity={0.5}
          />
          <text x={(185 + x(row.payEnd)) / 2} y={row.y + 15} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)">
            {L.pays[index]}
          </text>
          <rect
            x={x(row.sum)}
            y={row.y}
            width={x(row.tailEnd) - x(row.sum)}
            height={24}
            fill="var(--ni-amber)"
            fillOpacity={0.12}
            stroke="var(--ni-amber)"
            strokeOpacity={0.45}
            strokeDasharray="4 4"
          />
          <text
            x={index === 2 ? 656 : (x(row.sum) + x(row.tailEnd)) / 2}
            y={row.y + 15}
            textAnchor="middle"
            fontSize={9.2}
            fill="var(--ni-amber)"
          >
            {L.tails[index]}
          </text>
        </g>
      ))}

      <rect
        x={40}
        y={398}
        width={820}
        height={58}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={56} y={420} fontSize={9.8} fill="var(--ni-ink)">
        {L.capLine1}
      </text>
      <text x={56} y={440} fontSize={9.3} fill="var(--ni-muted)">
        {L.capLine2}
      </text>
    </FigureFrame>
  )
}
