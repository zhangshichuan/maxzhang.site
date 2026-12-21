import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for nodejs-unit-performance-testing-guide.
 *
 * 1. NodeTestingLayerCostFigure — a logarithmic per-test duration axis for unit,
 *    integration and end-to-end tests, performance testing on a separate axis, and
 *    the 8 s vs 600 s marginal cost of the same kind of increment.
 * 2. NodeTestingPortfolioFigure — five modules routed to the cheapest layer that
 *    blocks their failure mode.
 */

export function NodeTestingLayerCostFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '成本结构',
      title: '四层测试的单条耗时与边际成本',
      label:
        '单元、集成、端到端测试在对数耗时轴上的位置，性能测试作为独立维度，以及同样新增一批用例时单元层 8 秒与端到端层 600 秒的串行时间对比',
      caption:
        '横轴按对数刻度排列单条测试的典型耗时：单元 8 毫秒、集成 300 毫秒、端到端 30 秒；性能测试在另一维度上做分钟级批量运行。下半部分把等量新增用例的串行时间放在一起：增加 1,000 条单元测试约多花 8 秒，增加 20 条端到端测试约多花 600 秒，两者相差 75 倍。',
      sepLabel: '另一维度',
      perfTitle: '性能测试：分钟级批量运行',
      perfNote: '检验容量、延迟与资源消耗，不能替代功能正确性测试',
      perfBar1: '容量 · 延迟分布 · 错误率 · 尾延迟',
      perfBar2: '50 并发连接 / 固定到达率 → 阈值',
      axisTitle: '单条测试的典型耗时（对数刻度）',
      tickLabels: ['1 ms', '10 ms', '100 ms', '1 s', '10 s', '100 s', '1000 s'],
      rowLabels: ['典型耗时', '失败定位', '维护成本', '主要挡住'],
      cards: [
        {
          name: '单元测试',
          time: '8 ms / 条',
          color: 'mint' as FigureTone,
          rows: ['毫秒级', '精确定位到函数', '低', '逻辑分支、边界条件'],
        },
        {
          name: '集成测试',
          time: '300 ms / 条',
          color: 'ink' as FigureTone,
          rows: ['百毫秒到秒级', '定位到接口或查询', '中', '序列化、SQL、事务'],
        },
        {
          name: '端到端测试',
          time: '30 s / 条',
          color: 'amber' as FigureTone,
          rows: ['秒到分钟级', '定位到流程或页面', '高', '路由、鉴权、页面流程'],
        },
      ],
      marginalTitle: '等量新增用例的串行时间（仅测试体，不含启动与重试）',
      row1Label: '单元测试 +1,000 条',
      row1Value: '8 s = 1,000 × 8 ms',
      row2Label: '端到端测试 +20 条',
      row2Value: '600 s = 10 min = 20 × 30 s',
      gapNote: '600 s ÷ 8 s = 75 倍',
      footer: '两端串行增加的时间相差 75 倍；实际 CI 还会叠加调度与资源争用。',
    },
    {
      kicker: 'Cost structure',
      title: 'Per-test duration and marginal cost across four layers',
      label:
        'Unit, integration and end-to-end tests on a logarithmic duration axis, performance testing as a separate axis, and the serial cost of the same increment: 8 seconds at the unit layer versus 600 seconds at the end-to-end layer',
      caption:
        'The horizontal axis uses a logarithmic scale for typical single-test duration: 8 milliseconds for a unit test, 300 milliseconds for integration, and 30 seconds for end-to-end; performance testing runs minute-scale batches on a separate axis. The lower half compares serial time for the same kind of increment: 1,000 more unit tests add about 8 seconds, while 20 more end-to-end tests add about 600 seconds, a 75-fold difference.',
      sepLabel: 'Separate axis',
      perfTitle: 'Performance: minute-scale batch runs',
      perfNote: 'Capacity, latency and resource use; not a substitute for correctness',
      perfBar1: 'capacity · latency · error rate · tail',
      perfBar2: '50 connections / arrival rate → thresholds',
      axisTitle: 'Typical single-test duration (log scale)',
      tickLabels: ['1 ms', '10 ms', '100 ms', '1 s', '10 s', '100 s', '1000 s'],
      rowLabels: ['Duration', 'Localizes', 'Maintenance', 'Blocks'],
      cards: [
        {
          name: 'Unit',
          time: '8 ms / test',
          color: 'mint' as FigureTone,
          rows: ['Milliseconds', 'Pinpoints the function', 'Low', 'Logic branches, boundaries'],
        },
        {
          name: 'Integration',
          time: '300 ms / test',
          color: 'ink' as FigureTone,
          rows: ['100 ms to seconds', 'Interface or query', 'Medium', 'Serialization, SQL, txns'],
        },
        {
          name: 'End-to-end',
          time: '30 s / test',
          color: 'amber' as FigureTone,
          rows: ['Seconds to minutes', 'Flow or page', 'High', 'Routing, auth, page flows'],
        },
      ],
      marginalTitle: 'Serial time for comparable increments (test bodies only)',
      row1Label: 'Unit tests +1,000',
      row1Value: '8 s = 1,000 × 8 ms',
      row2Label: 'End-to-end +20',
      row2Value: '600 s = 10 min = 20 × 30 s',
      gapNote: '600 s ÷ 8 s = 75×',
      footer: 'Serial cost differs 75×; real CI adds scheduling and resource contention.',
    },
  )

  const decadeX = (ms: number) => 40 + Math.log10(ms) * (820 / 6)
  const dots = [
    { x: decadeX(8), color: FIGURE_COLOR.mint },
    { x: decadeX(300), color: FIGURE_COLOR.ink },
    { x: decadeX(30000), color: FIGURE_COLOR.amber },
  ]
  const cardX = [16, 312, 608]
  const cardY = 186
  const cardW = 276
  const cardH = 132

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={466}>
      <text x={16} y={36} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
        {L.sepLabel}
      </text>
      <text x={16} y={56} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
        {L.perfTitle}
      </text>
      <text x={16} y={76} fontSize={9.8} fill="var(--ni-muted)">
        {L.perfNote}
      </text>
      <rect x={540} y={30} width={344} height={56} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={556} y={52} fontSize={10.5} fill="var(--ni-ink)">
        {L.perfBar1}
      </text>
      <text x={556} y={72} fontSize={9.6} fill="var(--ni-muted)">
        {L.perfBar2}
      </text>

      <text x={16} y={114} fontSize={10} fill="var(--ni-muted)">
        {L.axisTitle}
      </text>
      <line x1={40} y1={148} x2={860} y2={148} stroke="var(--ni-line)" strokeWidth={1} />
      {L.tickLabels.map((label, index) => {
        const x = 40 + index * (820 / 6)
        return (
          <g key={label}>
            <line x1={x} y1={144} x2={x} y2={152} stroke="var(--ni-line)" />
            <text x={x} y={136} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {label}
            </text>
          </g>
        )
      })}
      {dots.map((dot, index) => (
        <g key={index}>
          <circle cx={dot.x} cy={148} r={4} fill="var(--ni-bg)" stroke={dot.color} strokeWidth={2} />
          <line x1={dot.x} y1={152} x2={dot.x} y2={cardY} stroke={dot.color} strokeWidth={1} />
        </g>
      ))}

      {L.cards.map((card, index) => {
        const x = cardX[index]
        const accent = FIGURE_COLOR[card.color]
        return (
          <g key={card.name}>
            <rect x={x} y={cardY} width={cardW} height={cardH} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={cardY + 25} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {card.name}
            </text>
            <text x={x + cardW - 14} y={cardY + 24} textAnchor="end" fontSize={9.8} fill={accent}>
              {card.time}
            </text>
            <line x1={x + 14} y1={cardY + 36} x2={x + cardW - 14} y2={cardY + 36} stroke="var(--ni-line-2)" />
            {card.rows.map((row, rowIndex) => (
              <g key={row}>
                <text x={x + 14} y={cardY + 57 + rowIndex * 18} fontSize={9.6} fill="var(--ni-muted)">
                  {L.rowLabels[rowIndex]}
                </text>
                <text x={x + 92} y={cardY + 57 + rowIndex * 18} fontSize={10} fill="var(--ni-ink)">
                  {row}
                </text>
              </g>
            ))}
          </g>
        )
      })}

      <text x={16} y={342} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.marginalTitle}
      </text>

      <text x={16} y={371} fontSize={10.2} fill="var(--ni-ink)">
        {L.row1Label}
      </text>
      <rect x={210} y={354} width={6.93} height={26} fill="var(--ni-mint)" fillOpacity={0.42} stroke="var(--ni-mint)" />
      <text x={227} y={371} fontSize={10} fill="var(--ni-ink)">
        {L.row1Value}
      </text>
      <text x={884} y={371} textAnchor="end" fontSize={9.8} fill="var(--ni-amber)" className="art-fig-mono">
        {L.gapNote}
      </text>

      <text x={16} y={407} fontSize={10.2} fill="var(--ni-ink)">
        {L.row2Label}
      </text>
      <rect
        x={210}
        y={390}
        width={520}
        height={26}
        fill="var(--ni-amber)"
        fillOpacity={0.28}
        stroke="var(--ni-amber)"
      />
      <text x={222} y={407} fontSize={10} fill="var(--ni-ink)">
        {L.row2Value}
      </text>

      <text x={16} y={442} fontSize={9.7} fill="var(--ni-muted)">
        {L.footer}
      </text>
    </FigureFrame>
  )
}

export function NodeTestingPortfolioFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '测试组合',
      title: '五个模块分别落在哪一层',
      label:
        '按失败成本与最低成本可用层排布的测试组合：订单状态机和支付纯逻辑落在单元测试，支付数据库事务与第三方回调落在集成或契约测试，支付关键路径补少量端到端，静态展示与管理后台用构建检查、冒烟与人工验收',
      caption:
        '先看失败后果，再在能挡住该失败模式的测试层里选成本最低的一层：支付与权限的纯逻辑由单元兜住，真实数据库事务与并发进入集成层，关键路径补少量端到端；订单状态机由单元覆盖状态转移；第三方回调靠契约测试与录制重放；管理后台与静态展示的成本更低，用构建检查、少量冒烟加人工验收即可。',
      steps: [
        { title: '① 先看失败后果', note: '数据、资金、合规与用户影响' },
        { title: '② 选最低成本层', note: '能挡住该失败模式的层里选最便宜' },
        { title: '③ 不向高成本层溢出', note: '能单元覆盖的不推到集成或端到端' },
      ],
      columns: [
        {
          name: '单元测试',
          meta: '8 ms / 条 · 维护低',
          desc: '纯逻辑，定位到函数',
          cards: [
            {
              title: '订单状态机',
              cost: '失败成本：中高',
              high: true,
              reason: ['分支密集，单元覆盖状态转移'],
            },
            {
              title: '支付与权限（纯逻辑）',
              cost: '失败成本：高',
              high: true,
              reason: ['金额与权限规则先由单元兜住'],
            },
          ],
        },
        {
          name: '集成 / 契约',
          meta: '300 ms 起 / 条 · 维护中',
          desc: '跨存储、事务与外部契约',
          cards: [
            {
              title: '支付与权限（数据库）',
              cost: '失败成本：高',
              high: true,
              reason: ['真实库事务、退款额度与并发'],
            },
            {
              title: '第三方回调',
              cost: '失败成本：高',
              high: true,
              reason: ['契约不稳定：契约测试、', '录制重放、受控沙箱'],
            },
          ],
        },
        {
          name: '端到端 · 少量',
          meta: '30 s / 条 · 维护高',
          desc: '用户关键路径与浏览器',
          cards: [
            {
              title: '支付与权限（关键路径）',
              cost: '失败成本：高',
              high: true,
              reason: ['关键路径补少量端到端'],
            },
          ],
          note: ['只放必须整体观察的路径', '用户旅程 · 页面渲染 · 跨系统鉴权'],
        },
        {
          name: '构建 / 人工验收',
          meta: '按模块取最便宜的替代',
          desc: '静态展示、管理后台',
          cards: [
            {
              title: '静态展示',
              cost: '失败成本：低',
              high: false,
              reason: ['影响有限，构建检查即可'],
            },
            {
              title: '管理后台',
              cost: '失败成本：低',
              high: false,
              reason: ['端到端昂贵：少量冒烟', '加人工验收'],
            },
          ],
        },
      ],
      footer1:
        '操作规则：纯逻辑、状态转移与边界条件优先单元；跨进程、跨存储、跨服务写集成或契约；用户可见关键路径保留少量端到端。',
      footer2: '比例随失败成本、验证成本与团队维护能力调整，不依赖教科书的固定百分比。',
    },
    {
      kicker: 'Portfolio',
      title: 'Where five modules land',
      label:
        'A test portfolio arranged by failure cost and the lowest-cost layer that works: order state machine and pure payment logic in unit tests, database transactions and third-party callbacks in integration or contract tests, a few end-to-end cases on payment critical paths, and build checks or manual acceptance for static pages and the admin console',
      caption:
        'Look at the consequences of failure first, then choose the lowest-cost layer that can block that failure mode: pure payment and permission logic stays in unit tests, real database transactions and concurrency move to integration, and critical paths add a few end-to-end cases; the order state machine is covered by unit tests, third-party callbacks rely on contract tests and record-and-replay, and the admin console and static pages use build checks, a few smoke tests and manual acceptance.',
      steps: [
        { title: '1 · Failure cost first', note: 'data, funds, compliance and users' },
        { title: '2 · Cheapest layer that fits', note: 'cheapest layer that blocks the failure' },
        { title: '3 · Never push upward', note: 'do not push unit logic to integration or E2E' },
      ],
      columns: [
        {
          name: 'Unit',
          meta: '8 ms / test · low upkeep',
          desc: 'Pure logic, pinpoints function',
          cards: [
            {
              title: 'Order state machine',
              cost: 'Failure cost: medium-high',
              high: true,
              reason: ['Branch-heavy; unit tests cover', 'the state transitions'],
            },
            {
              title: 'Payment & permission logic',
              cost: 'Failure cost: high',
              high: true,
              reason: ['Amount and permission rules', 'covered at the unit layer'],
            },
          ],
        },
        {
          name: 'Integration / contract',
          meta: '300 ms+ / test · medium',
          desc: 'Storage, txns & contracts',
          cards: [
            {
              title: 'Payments & permissions (DB)',
              cost: 'Failure cost: high',
              high: true,
              reason: ['Real DB txns, refund caps,', 'concurrency'],
            },
            {
              title: 'Third-party callbacks',
              cost: 'Failure cost: high',
              high: true,
              reason: ['Unstable contract: contract', 'tests, replay, sandbox'],
            },
          ],
        },
        {
          name: 'End-to-end · few',
          meta: '30 s / test · high upkeep',
          desc: 'Critical user paths, browser',
          cards: [
            {
              title: 'Payments: critical path',
              cost: 'Failure cost: high',
              high: true,
              reason: ['A few E2E on critical paths'],
            },
          ],
          note: ['Only paths observed as a whole', 'journeys, rendering, cross-auth'],
        },
        {
          name: 'Build / manual',
          meta: 'cheapest workable alternative',
          desc: 'Static pages, admin console',
          cards: [
            {
              title: 'Static pages',
              cost: 'Failure cost: low',
              high: false,
              reason: ['Limited impact; build checks', 'are enough'],
            },
            {
              title: 'Admin console',
              cost: 'Failure cost: low',
              high: false,
              reason: ['E2E costly: a few smoke', 'tests + manual acceptance'],
            },
          ],
        },
      ],
      footer1:
        'Rules: unit for pure logic, state transitions, boundaries; integration or contract across processes, storage, services; a few E2E on user-visible paths.',
      footer2:
        'Proportions follow failure cost, validation cost and maintenance capacity, not fixed textbook percentages.',
    },
  )

  const colX = [16, 236, 456, 676]
  const colW = 208

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={428}>
      <ArrowDefs id="node-testing-portfolio" />

      {L.steps.map((step, index) => {
        const x = 16 + index * 298
        return (
          <g key={step.title}>
            <rect x={x} y={20} width={272} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={43} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {step.title}
            </text>
            <text x={x + 14} y={63} fontSize={9.8} fill="var(--ni-muted)">
              {step.note}
            </text>
          </g>
        )
      })}
      <SvgArrow id="node-testing-portfolio" d="M 292 52 L 308 52" tone="mint" width={1.2} />
      <SvgArrow id="node-testing-portfolio" d="M 590 52 L 606 52" tone="mint" width={1.2} />

      {L.columns.map((column, columnIndex) => {
        const x = colX[columnIndex]
        return (
          <g key={column.name}>
            <rect x={x} y={104} width={colW} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={129} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {column.name}
            </text>
            <text x={x + 14} y={147} fontSize={9.5} fill="var(--ni-muted)">
              {column.meta}
            </text>
            <text x={x + 14} y={162} fontSize={9.5} fill="var(--ni-muted)">
              {column.desc}
            </text>

            {column.cards.map((card, cardIndex) => {
              const cardY = 182 + cardIndex * 88
              const accent = card.high ? 'var(--ni-amber)' : 'var(--ni-muted)'
              return (
                <g key={card.title}>
                  <rect x={x} y={cardY} width={colW} height={78} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
                  <line x1={x + 1.5} y1={cardY + 1} x2={x + 1.5} y2={cardY + 77} stroke={accent} strokeWidth={2} />
                  <text x={x + 14} y={cardY + 21} fontSize={11} fontWeight={500} fill="var(--ni-ink)">
                    {card.title}
                  </text>
                  <text x={x + 14} y={cardY + 37} fontSize={9.5} fill={accent}>
                    {card.cost}
                  </text>
                  {card.reason.map((line, lineIndex) => (
                    <text key={line} x={x + 14} y={cardY + 54 + lineIndex * 15} fontSize={9.6} fill="var(--ni-ink)">
                      {line}
                    </text>
                  ))}
                </g>
              )
            })}

            {column.note ? (
              <g>
                <rect
                  x={x}
                  y={270}
                  width={colW}
                  height={62}
                  fill="var(--ni-panel-2)"
                  stroke="var(--ni-line-2)"
                  strokeDasharray="3 4"
                />
                {column.note.map((line, lineIndex) => (
                  <text
                    key={line}
                    x={x + 14}
                    y={296 + lineIndex * 20}
                    fontSize={9.5}
                    fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
                  >
                    {line}
                  </text>
                ))}
              </g>
            ) : null}
          </g>
        )
      })}

      <text x={16} y={380} fontSize={9.6} fill="var(--ni-muted)">
        {L.footer1}
      </text>
      <text x={16} y={400} fontSize={9.6} fill="var(--ni-muted)">
        {L.footer2}
      </text>
    </FigureFrame>
  )
}
