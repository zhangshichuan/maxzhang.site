import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-manufacturing-first-lesson.
 *
 * 1. FdeMfgSystemMapFigure — four-layer manufacturing system map from L4 ERP/PLM/SRM through L3 MES/QMS/WMS, the OT/IT DMZ, L2 SCADA and L1 PLC/sensors/equipment, with read-only upward data flow and the AI assist vs. write-back-blocked split (FIG. 1.1).
 * 2. FdeMfgScenarioFitFigure — data-readiness vs. risk-adjusted value fit matrix for the four high-value scenarios, with a "start here" zone and a "not yet" zone (FIG. 5.1).
 */

interface SystemCopy {
  name: string
  role: string
  data: [string, string]
}

interface ScenarioCard {
  title: string
  data: string
  blocker: string
  start: string
}

export function FdeMfgSystemMapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '制造系统版图',
      title: '从 L4 业务系统到 L1 设备：数据只读上行，AI 在 IT 侧辅助',
      label:
        '四层制造系统版图：L4 为 ERP、PLM、SRM，管理订单、产品定义与采购；L3 为 MES、QMS、WMS，管理生产执行、质量与库存批次；L3 与 L2 之间是 DMZ 与 OT/IT 边界；L2 为 SCADA 与历史库；L1 为 PLC、传感器与设备。左侧箭头表示数据只读上行；右侧 AI 辅助框只读副本，输出经人工复核，红色框标出写回阻断。',
      caption:
        '自上而下读四层系统：L4 管理订单、产品定义与采购，L3 记录生产、质量与库存批次，L2 负责产线监控与历史数据，L1 执行控制并产生现场信号。数据经 DMZ 单向副本从 OT 侧流向 IT 侧；AI 只读副本，输出经人工复核，任何写回 PLC、控制回路或质量放行的路径都被阻断。',
      legendRead: '只读数据流',
      legendBoundary: 'OT/IT 边界',
      legendBlocked: '写回阻断',
      levels: ['L4', 'L3', 'L2', 'L1'],
      l4: [
        { name: 'ERP', role: '订单 · 计划 · 成本', data: ['销售订单、采购单', '库存账与成本'] },
        { name: 'PLM', role: '产品定义 · 图纸', data: ['BOM、工艺路线', '图纸与版本'] },
        { name: 'SRM', role: '供应商 · 采购协同', data: ['供应商档案、来料批次', '到货单与绩效'] },
      ] as SystemCopy[],
      l3: [
        { name: 'MES', role: '生产执行 · 报工', data: ['工单、工序、批次绑定', '设备与人员记录'] },
        { name: 'QMS', role: '质量检验 · 不合格品', data: ['检验记录、缺陷、CAPA', '放行与客诉'] },
        { name: 'WMS', role: '库存 · 库位 · 批次', data: ['库存余额、出入库流水', '批次与效期'] },
      ] as SystemCopy[],
      l2: {
        name: 'SCADA',
        role: '产线监控 · 报警 · 历史库（Historian）',
        data: ['实时点位、报警记录、历史趋势', '经 OPC UA / Modbus 采集，供 MES 与 AI 只读查询'],
      } as SystemCopy,
      l1: [
        { name: 'PLC', role: '控制器 · 逻辑 · 联锁', data: ['梯形图、I/O 点表', '设定值与状态'] },
        { name: '传感器', role: '温度 · 压力 · 称重', data: ['模拟量 / 数字量信号', '现场仪表读数'] },
        { name: '设备', role: '产线设备 · 机器人', data: ['运行状态、节拍', '报警与故障码'] },
      ] as SystemCopy[],
      dmzTitle: 'DMZ · OT/IT 边界',
      dmzDetail: '单向网关 / 数据二极管：历史库副本只读上行，控制指令不下行',
      upFlow: '只读上行',
      aiTitle: 'AI 放在哪里',
      assistTitle: 'AI 辅助（只读）',
      assist: ['· 只读分析与报表', '· 文档 RAG，带引用', '· 维修建议，人确认', '· 视觉质检辅助'],
      review: '人工复核与签字',
      blockedTitle: '写回阻断',
      blocked: ['· 不直接写 PLC / 控制回路', '· 不自动放行质量', '· 不替代 ERP 计划'],
      gapRead: '只读副本',
      gapBlocked: '阻断',
      note: ['AI 只读 IT 侧副本，', '写回按变更流程由人执行。'],
      bottom: [
        '读图：L4 / L3 在 IT 侧，L2 / L1 在 OT 侧；数据经 DMZ 单向副本上行，AI 只读副本，输出经人复核。',
        '红色阻断表示 AI 不直接写回控制回路，也不自动放行质量。',
      ],
    },
    {
      kicker: 'Manufacturing system map',
      title: 'From L4 business systems to L1 equipment: read-only data up, AI assist on the IT side',
      label:
        'Four-layer manufacturing system map: L4 holds ERP, PLM, and SRM for orders, product definition, and procurement; L3 holds MES, QMS, and WMS for execution, quality, and inventory lots; a DMZ and OT/IT boundary sit between L3 and L2; L2 holds SCADA and historian; L1 holds PLC, sensors, and equipment. Arrows on the left show read-only data moving upward; on the right, an AI assist box reads replicas and sends output to human review, while a red box marks blocked write-back paths.',
      caption:
        'Read the four layers top to bottom: L4 manages orders, product definitions, and procurement; L3 records production, quality, and inventory lots; L2 handles line supervision and historical data; L1 runs control logic and generates field signals. Data crosses the DMZ as a one-way replica from OT to IT. AI reads replicas and sends output to human review; any path that writes back to PLCs, control loops, or quality release is blocked.',
      legendRead: 'Read-only data flow',
      legendBoundary: 'OT/IT boundary',
      legendBlocked: 'Write-back blocked',
      levels: ['L4', 'L3', 'L2', 'L1'],
      l4: [
        { name: 'ERP', role: 'Orders · planning · cost', data: ['Sales orders, POs,', 'stock ledger, cost'] },
        { name: 'PLM', role: 'Product definition', data: ['BOM, routings, drawings', 'revisions'] },
        { name: 'SRM', role: 'Suppliers · procurement', data: ['Vendor master, incoming', 'lots, delivery notes'] },
      ] as SystemCopy[],
      l3: [
        { name: 'MES', role: 'Execution · work orders', data: ['Work orders, operations,', 'lot links, labor logs'] },
        { name: 'QMS', role: 'Quality · defects', data: ['Inspections, defects,', 'CAPA, release, complaints'] },
        { name: 'WMS', role: 'Stock · locations · lots', data: ['Stock balance, movements,', 'lots and expiry'] },
      ] as SystemCopy[],
      l2: {
        name: 'SCADA',
        role: 'Line supervision · alarms · historian',
        data: ['Live tags, alarms, trend history', 'Collected via OPC UA / Modbus; read-only for MES and AI'],
      } as SystemCopy,
      l1: [
        { name: 'PLC', role: 'Controllers · logic', data: ['Ladder logic, I/O map,', 'setpoints, state'] },
        {
          name: 'Sensors',
          role: 'Temperature, pressure',
          data: ['Analog / digital signals', 'field instrument readings'],
        },
        {
          name: 'Equipment',
          role: 'Line machines · robots',
          data: ['Run state, cycle time,', 'alarms and fault codes'],
        },
      ] as SystemCopy[],
      dmzTitle: 'DMZ · OT/IT boundary',
      dmzDetail: 'One-way gateway / data diode: read-only historian replica; no control commands down',
      upFlow: 'read-only up',
      aiTitle: 'Where AI sits',
      assistTitle: 'AI assist (read-only)',
      assist: [
        '· Read-only analytics',
        '· Document RAG, cited',
        '· Repair tips, human OK',
        '· Vision inspection assist',
      ],
      review: 'Human review & sign-off',
      blockedTitle: 'Write-back blocked',
      blocked: ['· No direct PLC / loop writes', '· No auto quality release', '· No ERP planning takeover'],
      gapRead: 'replicas',
      gapBlocked: 'Blocked',
      note: ['AI reads IT-side replicas only;', 'writes follow the change process.'],
      bottom: [
        'Read: L4/L3 sit on IT, L2/L1 on OT; data moves up through the DMZ as one-way replicas; AI reads replicas and outputs to human review.',
        'Red blocked paths mean AI never writes directly to control loops or releases quality on its own.',
      ],
    },
  )

  const boxXs = [64, 252, 440]

  const renderBox = (box: SystemCopy, x: number, y: number, w = 172) => (
    <g key={box.name}>
      <rect x={x} y={y} width={w} height={86} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={x + 12} y={y + 21} fontSize={12.5} fill="var(--ni-ink)">
        {box.name}
      </text>
      <text x={x + 12} y={y + 40} fontSize={10} fill="var(--ni-muted)">
        {box.role}
      </text>
      <text x={x + 12} y={y + 58} fontSize={9.5} fill="var(--ni-ink)">
        {box.data[0]}
      </text>
      <text x={x + 12} y={y + 74} fontSize={9.5} fill="var(--ni-muted)">
        {box.data[1]}
      </text>
    </g>
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={600}>
      <ArrowDefs id="fde-mfg-system-map" />

      <rect
        x={24}
        y={16}
        width={14}
        height={12}
        fill="var(--ni-mint)"
        fillOpacity={0.2}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={44} y={26} fontSize={10} fill="var(--ni-mint)">
        {L.legendRead}
      </text>
      <rect
        x={172}
        y={16}
        width={14}
        height={12}
        fill="var(--ni-amber)"
        fillOpacity={0.2}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={192} y={26} fontSize={10} fill="var(--ni-amber)">
        {L.legendBoundary}
      </text>
      <rect
        x={316}
        y={16}
        width={14}
        height={12}
        fill="var(--ni-red)"
        fillOpacity={0.2}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={336} y={26} fontSize={10} fill="var(--ni-red)">
        {L.legendBlocked}
      </text>

      {[
        { label: L.levels[0], y: 101 },
        { label: L.levels[1], y: 211 },
        { label: L.levels[2], y: 373 },
        { label: L.levels[3], y: 483 },
      ].map((item) => (
        <text
          key={item.label}
          x={48}
          y={item.y}
          fontSize={11}
          textAnchor="end"
          fill="var(--ni-muted)"
          className="art-fig-mono"
        >
          {item.label}
        </text>
      ))}

      {L.l4.map((box, i) => renderBox(box, boxXs[i], 54))}
      {L.l3.map((box, i) => renderBox(box, boxXs[i], 164))}

      <rect
        x={64}
        y={266}
        width={548}
        height={44}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <text x={78} y={285} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.dmzTitle}
      </text>
      <text x={78} y={301} fontSize={9.5} fill="var(--ni-ink)">
        {L.dmzDetail}
      </text>

      {renderBox(L.l2, 64, 326, 548)}
      {L.l1.map((box, i) => renderBox(box, boxXs[i], 436))}

      <SvgArrow id="fde-mfg-system-map" d="M 90 436 L 90 414" tone="mint" width={1.3} />
      <SvgArrow id="fde-mfg-system-map" d="M 90 326 L 90 312" tone="mint" width={1.3} />
      <SvgArrow id="fde-mfg-system-map" d="M 90 266 L 90 252" tone="mint" width={1.3} />
      <SvgArrow id="fde-mfg-system-map" d="M 90 164 L 90 142" tone="mint" width={1.3} />
      <text x={100} y={430} fontSize={9.5} fill="var(--ni-mint)">
        {L.upFlow}
      </text>
      <text x={100} y={158} fontSize={9.5} fill="var(--ni-mint)">
        {L.upFlow}
      </text>

      <SvgArrow id="fde-mfg-system-map" d="M 612 100 L 658 100" tone="mint" width={1.3} />
      <SvgArrow id="fde-mfg-system-map" d="M 612 208 L 636 208 L 636 150 L 658 150" tone="mint" width={1.3} />
      <text x={636} y={88} fontSize={9.5} textAnchor="middle" fill="var(--ni-mint)">
        {L.gapRead}
      </text>

      <text x={660} y={62} fontSize={11.5} fill="var(--ni-ink)">
        {L.aiTitle}
      </text>
      <rect
        x={660}
        y={72}
        width={216}
        height={150}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={672} y={92} fontSize={11} fill="var(--ni-mint)">
        {L.assistTitle}
      </text>
      {L.assist.map((line, i) => (
        <text key={line} x={672} y={116 + i * 24} fontSize={9.8} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <SvgArrow id="fde-mfg-system-map" d="M 768 222 L 768 234" tone="mint" width={1.3} />
      <rect
        x={660}
        y={236}
        width={216}
        height={40}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={768} y={261} fontSize={10.5} textAnchor="middle" fill="var(--ni-amber)">
        {L.review}
      </text>
      <rect
        x={660}
        y={292}
        width={216}
        height={112}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={672} y={312} fontSize={11} fill="var(--ni-red)">
        {L.blockedTitle}
      </text>
      {L.blocked.map((line, i) => (
        <text key={line} x={672} y={336 + i * 22} fontSize={9.8} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <SvgArrow id="fde-mfg-system-map" d="M 660 348 L 620 348" tone="red" width={1.4} marker={false} />
      <line x1={630} y1={342} x2={642} y2={354} stroke="var(--ni-red)" strokeWidth={1.5} />
      <line x1={630} y1={354} x2={642} y2={342} stroke="var(--ni-red)" strokeWidth={1.5} />
      <text x={637} y={372} fontSize={9.5} textAnchor="middle" fill="var(--ni-red)">
        {L.gapBlocked}
      </text>

      {L.note.map((line, i) => (
        <text key={line} x={660} y={430 + i * 16} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      {L.bottom.map((line, i) => (
        <text key={line} x={24} y={556 + i * 18} fontSize={9.5} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function FdeMfgScenarioFitFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '场景适配矩阵',
      title: '四个高价值场景的数据就绪度与风险调整价值',
      label:
        '二维场景适配矩阵：横轴是数据就绪度，从散落纸质与 PDF 到干净的 API 与历史库；纵轴是风险调整后的价值与可行性。左上绿色区域标为从这里开始，包含质量追溯与客诉分析、设备维修知识助手、来料检验与文档合规检查；生产报表与 OEE 异常解释位于更高数据就绪度一侧；右下红色区域标为暂不开始，列出闭环实时控制、自动质量放行、替代计划、自动根因与自主排产。右侧四张卡片列出每个场景的数据来源、主要阻塞与起步条件。',
      caption:
        '横轴越往右数据越规整，纵轴越往上业务价值越高且责任边界越清楚。左上绿色区域是建议起步的位置：价值高，数据就绪度中等，用范围控制与人工复核绕过数据缺口。右下红色区域是暂不开始的位置：闭环实时控制、自动质量放行、替代 ERP 计划、自动根因结论与完全自主排产缺少安全边界、数据基础或责任主体。右侧四张卡片按编号对应图中的四个场景。',
      topNote: '点位为讨论用相对坐标，不是统计数据',
      yAxis: '风险调整后的价值与可行性 ↑',
      xAxis: '数据就绪度 →',
      xLeft: '散落纸质 / PDF',
      xRight: '干净 API / 历史库',
      startTitle: '从这里开始',
      startDetail: '高价值 + 变通方案',
      notYetTitle: '暂不开始',
      notYetLines: ['闭环实时控制', '自动质量放行', '替代计划 · 自动根因 · 自主排产'],
      pointLabels: ['质量追溯与客诉', '设备维修知识', '报表与 OEE 解释', '来料检验合规'],
      point3Note: '需只读副本',
      cards: [
        {
          title: '1 质量追溯与客诉分析',
          data: '数据：MES/QMS 批次 + 检验 PDF',
          blocker: '阻塞：PDF 抽取、批次号不一致',
          start: '起步：先接一个车间的批次与检验单',
        },
        {
          title: '2 设备维修知识助手',
          data: '数据：维修日志 + 设备手册',
          blocker: '阻塞：日志口语化、资产编号缺失',
          start: '起步：一台关键设备的日志与手册',
        },
        {
          title: '3 生产报表与 OEE 异常解释',
          data: '数据：MES / SCADA 历史库副本',
          blocker: '阻塞：OEE 口径不一、停机原因码',
          start: '起步：只读历史库 + 固定 OEE 口径',
        },
        {
          title: '4 来料检验与文档合规检查',
          data: '数据：供应商 COA/CoC PDF + QMS 清单',
          blocker: '阻塞：版式差异、抽取准确率',
          start: '起步：单一供应商 + 固定模板',
        },
      ] as ScenarioCard[],
    },
    {
      kicker: 'Scenario fit matrix',
      title: 'Data readiness and risk-adjusted value for four high-value scenarios',
      label:
        'Two-dimensional scenario fit matrix: the horizontal axis is data readiness, from scattered paper and PDF to clean API and historian; the vertical axis is risk-adjusted value and feasibility. The green upper-left zone is marked Start here and contains quality trace and complaints, maintenance knowledge assistant, and incoming inspection and compliance; reporting and OEE explanation sits further right at higher data readiness. The red lower-right zone is marked Not yet and lists closed-loop control, auto quality release, replace planning, auto root cause, and autonomous scheduling. Four cards on the right list each scenario data source, main blocker, and start condition.',
      caption:
        'Moving right on the horizontal axis means cleaner data; moving up on the vertical axis means higher business value and clearer accountability. The green upper-left zone is where to start: high value and moderate data readiness, with scope control and human review working around data gaps. The red lower-right zone is not yet: closed-loop control, automatic quality release, replacing ERP planning, automatic root-cause claims, and fully autonomous scheduling lack safety boundaries, data foundations, or an accountable owner. The four cards on the right match the four numbered points.',
      topNote: 'Relative positions for discussion, not statistics',
      yAxis: 'Risk-adjusted value & feasibility ↑',
      xAxis: 'Data readiness →',
      xLeft: 'Scattered paper / PDF',
      xRight: 'Clean API / historian',
      startTitle: 'Start here',
      startDetail: 'High value + workaround',
      notYetTitle: 'Not yet',
      notYetLines: ['Closed-loop control', 'Auto quality release', 'Planning / RCA / scheduling'],
      pointLabels: ['Quality trace', 'Maintenance', 'Reporting & OEE', 'Incoming compliance'],
      point3Note: 'needs read-only replica',
      cards: [
        {
          title: '1 Quality trace & complaints',
          data: 'Data: MES/QMS lots + PDF reports',
          blocker: 'Blocker: PDF parsing, lot-ID mismatch',
          start: "Start: one line's lots + inspection PDFs",
        },
        {
          title: '2 Maintenance knowledge assistant',
          data: 'Data: repair logs + manuals',
          blocker: 'Blocker: free-text logs, asset IDs',
          start: "Start: one critical machine's logs + manual",
        },
        {
          title: '3 Reporting & OEE explanation',
          data: 'Data: MES/SCADA historian replica',
          blocker: 'Blocker: OEE definitions, downtime codes',
          start: 'Start: historian replica + fixed OEE',
        },
        {
          title: '4 Incoming inspection & compliance',
          data: 'Data: COA/CoC PDFs + QMS checklist',
          blocker: 'Blocker: format variance, OCR accuracy',
          start: 'Start: one supplier, fixed template',
        },
      ] as ScenarioCard[],
    },
  )

  const xOf = (v: number) => 96 + v * 5
  const yOf = (v: number) => 420 - v * 3.4
  const points = [
    { readiness: 54, value: 82 },
    { readiness: 36, value: 74 },
    { readiness: 70, value: 64 },
    { readiness: 30, value: 58 },
  ]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={500}>
      <ArrowDefs id="fde-mfg-scenario-fit" />

      <text x={876} y={26} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)">
        {L.topNote}
      </text>
      <text x={96} y={58} fontSize={10.5} fill="var(--ni-muted)">
        {L.yAxis}
      </text>

      {[25, 50, 75].map((v) => (
        <line key={v} x1={96} y1={yOf(v)} x2={596} y2={yOf(v)} stroke="var(--ni-line)" strokeOpacity={0.4} />
      ))}
      {[25, 50, 75].map((v) => (
        <line key={v} x1={xOf(v)} y1={420} x2={xOf(v)} y2={426} stroke="var(--ni-line)" strokeOpacity={0.6} />
      ))}
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <text x={xOf(v)} y={440} fontSize={9.5} textAnchor="middle" fill="var(--ni-muted)" className="art-fig-mono">
            {v}
          </text>
          <text x={88} y={yOf(v) + 3} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)" className="art-fig-mono">
            {v}
          </text>
        </g>
      ))}
      <SvgArrow id="fde-mfg-scenario-fit" d="M 96 420 L 596 420" tone="muted" width={1.2} />
      <SvgArrow id="fde-mfg-scenario-fit" d="M 96 420 L 96 76" tone="muted" width={1.2} />

      <text x={96} y={458} fontSize={9.5} fill="var(--ni-muted)">
        {L.xLeft}
      </text>
      <text x={596} y={458} fontSize={9.5} textAnchor="end" fill="var(--ni-muted)">
        {L.xRight}
      </text>
      <text x={346} y={480} fontSize={10.5} textAnchor="middle" fill="var(--ni-muted)">
        {L.xAxis}
      </text>

      <rect
        x={206}
        y={108}
        width={198}
        height={144}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <text x={216} y={126} fontSize={11} fill="var(--ni-mint)">
        {L.startTitle}
      </text>
      <text x={216} y={142} fontSize={9.5} fill="var(--ni-mint)">
        {L.startDetail}
      </text>

      <rect
        x={400}
        y={340}
        width={188}
        height={74}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <text x={412} y={358} fontSize={11} fill="var(--ni-red)">
        {L.notYetTitle}
      </text>
      {L.notYetLines.map((line, i) => (
        <text key={line} x={412} y={374 + i * 14} fontSize={9.5} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      {points.map((point, i) => {
        const cx = xOf(point.readiness)
        const cy = yOf(point.value)
        return (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r={10}
              fill="var(--ni-mint)"
              fillOpacity={0.2}
              stroke="var(--ni-mint)"
              strokeOpacity={0.65}
            />
            <text x={cx} y={cy + 3.5} fontSize={10} textAnchor="middle" fill="var(--ni-mint)" className="art-fig-mono">
              {i + 1}
            </text>
          </g>
        )
      })}

      <text x={366} y={122} fontSize={9.5} textAnchor="middle" fill="var(--ni-ink)">
        {L.pointLabels[0]}
      </text>
      <text x={276} y={190} fontSize={9.5} textAnchor="middle" fill="var(--ni-ink)">
        {L.pointLabels[1]}
      </text>
      <text x={460} y={198} fontSize={9.5} fill="var(--ni-ink)">
        {L.pointLabels[2]}
      </text>
      <text x={460} y={214} fontSize={9.5} fill="var(--ni-muted)">
        {L.point3Note}
      </text>
      <text x={260} y={227} fontSize={9.5} fill="var(--ni-ink)">
        {L.pointLabels[3]}
      </text>

      {L.cards.map((card, i) => {
        const y = 80 + i * 86
        return (
          <g key={card.title}>
            <rect x={616} y={y} width={260} height={80} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={628} y={y + 20} fontSize={10.5} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={628} y={y + 38} fontSize={9.5} fill="var(--ni-ink)">
              {card.data}
            </text>
            <text x={628} y={y + 54} fontSize={9.5} fill="var(--ni-muted)">
              {card.blocker}
            </text>
            <text x={628} y={y + 70} fontSize={9.5} fill="var(--ni-mint)">
              {card.start}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}
