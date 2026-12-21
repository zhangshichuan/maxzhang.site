import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for function-call-mcp-skills-subagent-guide.
 *
 * 1. CapLayersRefundRequestFigure — a refund_order call across model, runtime, optional protocol plane, order system, and audit store.
 * 2. CapLayersContextCrossoverFigure — total input tokens of direct reading vs a subagent as k_s grows, with the k_s = 5.9 crossover.
 * 3. CapLayersSplitGateFigure — AND / OR / VETO split conditions, the three checks, latency cost, and write conflicts.
 */

export function CapLayersRefundRequestFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '一次退款调用',
      title: 'refund_order 穿过五个平面，凭证留在模型之外',
      label:
        '一次退款调用从左到右经过模型、运行时、可选的协议层与订单系统：模型输出 refund_order 的参数且不持有凭证，运行时校验参数、鉴权并持有服务身份凭证，协议层只在外部能力前出现，订单系统执行退款并返回单号，审计存储记录调用、策略拒绝、确认与下游返回',
      caption:
        '模型只输出 refund_order 的参数，全程不接触支付网关，也不决定能否退款；运行时校验参数、订单状态、金额上限与操作者身份，用服务身份凭证调用订单系统，再把退款单号写回模型上下文。协议层只在能力来自独立 MCP server 或 A2A 代理时出现，进程内函数调用由运行时直接执行。审计存储不只记录执行结果：策略拒绝、要求确认、确认结果与下游返回都留下记录，才能区分“没有执行”和“执行了但没记下来”。',
      head: '一次退款调用：refund_order(订单号, 金额, 原因码)',
      modelTitle: '模型',
      modelTag: '无网络、无凭证',
      modelLines: ['输出工具名与参数，', '形成调用请求；', '不能决定能否退款'],
      runtimeTitle: '运行时（宿主应用）',
      runtimeTag: '持有服务身份凭证',
      runtimeLines: ['校验参数格式、订单状态、', '金额上限与操作者身份', '发起下游请求并记录结果'],
      protocolTitle: '协议层 · 按需出现',
      protocolLines: ['MCP 工具与资源', 'A2A 任务协作'],
      orderTitle: '订单系统',
      orderTag: '下游服务',
      orderLines: ['接收服务凭证，执行退款', '并返回退款单号'],
      directLane: '进程内：运行时直接执行',
      refundId: '退款单号',
      responseRoute: '运行时把退款单号写回模型上下文',
      auditTitle: '审计存储 · 不只记录执行之后',
      auditNote: '策略拒绝、要求确认、确认结果与下游返回都留下记录，才能区分「没有执行」和「执行了但没记下来」',
      chips: ['调用与结果', '策略拒绝', '要求确认', '确认结果', '下游返回'],
    },
    {
      kicker: 'One refund call',
      title: 'refund_order crosses five planes while credentials stay outside the model',
      label:
        'A refund call passes left to right through the model, runtime, optional protocol layer, and order system: the model emits refund_order arguments and holds no credentials, the runtime validates and holds the service credential, the protocol layer appears only for external capabilities, the order system executes the refund, and the audit store records the call, policy denials, confirmations, and downstream return',
      caption:
        'The model only emits refund_order arguments; it never touches the payment gateway and does not decide whether the money can be refunded. The runtime validates parameter format, order state, amount cap, and caller identity, calls the order system with the service identity credential, and writes the refund id back into the model context. The protocol layer appears only when the capability comes from an independent MCP server or an A2A agent; an in-process function call is executed directly by the runtime. The audit store records more than the result: policy denials, confirmation requests and results, and downstream returns all leave records, so "did not execute" is distinguishable from "executed but not recorded."',
      head: 'WORKED REFUND CALL: refund_order(order no., amount, reason code)',
      modelTitle: 'Model',
      modelTag: 'no network, no creds',
      modelLines: ['Emits tool name + args,', 'forms the call request;', 'cannot approve refunds'],
      runtimeTitle: 'Runtime (host app)',
      runtimeTag: 'holds service credential',
      runtimeLines: [
        'Validates format, order state,',
        'amount cap and caller identity;',
        'issues the downstream request',
      ],
      protocolTitle: 'Protocol (optional)',
      protocolLines: ['MCP tools & resources', 'A2A collaboration'],
      orderTitle: 'Order system',
      orderTag: 'downstream service',
      orderLines: ['Called with the service', 'credential; performs the', 'refund, returns its id'],
      directLane: 'In-process: runtime executes directly',
      refundId: 'refund id',
      responseRoute: 'Runtime writes the refund id back into the model context',
      auditTitle: 'Audit store · not only after execution',
      auditNote:
        "Policy denials, confirmation requests and results, downstream returns: all leave records, so 'not executed' differs from 'executed but not recorded'",
      chips: ['call + result', 'policy denial', 'confirm request', 'confirm result', 'downstream return'],
    },
  )

  const chipX = [36, 188, 336, 492, 648]
  const chipW = [142, 138, 146, 146, 176]
  const chipTones: FigureTone[] = ['mint', 'amber', 'amber', 'mint', 'muted']

  const box = (x: number, w: number, no: string, title: string, tag: string, tagColor: string, lines: string[]) => (
    <g>
      <rect x={x} y={62} width={w} height={130} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={x + w - 14} y={82} textAnchor="end" fontSize={9.2} fill="var(--ni-muted-2)" className="art-fig-mono">
        {no}
      </text>
      <text x={x + 14} y={87} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
        {title}
      </text>
      <text x={x + 14} y={104} fontSize={9.2} fill={tagColor}>
        {tag}
      </text>
      {lines.map((line, index) => (
        <text key={line} x={x + 14} y={128 + index * 16} fontSize={9.5} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
    </g>
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={380}>
      <ArrowDefs id="caplayers-refund" />

      <text x={20} y={26} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.head}
      </text>

      {box(20, 160, '01', L.modelTitle, L.modelTag, 'var(--ni-amber)', L.modelLines)}
      {box(226, 236, '02', L.runtimeTitle, L.runtimeTag, 'var(--ni-mint)', L.runtimeLines)}
      {box(712, 168, '03', L.orderTitle, L.orderTag, 'var(--ni-muted)', L.orderLines)}

      <rect
        x={508}
        y={34}
        width={156}
        height={60}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
        strokeDasharray="4 3"
      />
      <text x={586} y={53} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.protocolTitle}
      </text>
      {L.protocolLines.map((line, index) => (
        <text key={line} x={586} y={69 + index * 14} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <SvgArrow id="caplayers-refund" d="M 182 124 L 222 124" tone="ink" width={1.3} />
      <SvgArrow id="caplayers-refund" d="M 464 66 L 504 66" tone="amber" width={1.2} dashed />
      <SvgArrow id="caplayers-refund" d="M 666 66 L 708 66" tone="amber" width={1.2} dashed />
      <SvgArrow id="caplayers-refund" d="M 464 128 L 708 128" tone="mint" width={1.3} />
      <text x={586} y={119} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)">
        {L.directLane}
      </text>
      <SvgArrow id="caplayers-refund" d="M 710 158 L 466 158" tone="muted" width={1.1} dashed />
      <text x={588} y={150} textAnchor="middle" fontSize={9.3} fill="var(--ni-muted)">
        {L.refundId}
      </text>

      <SvgArrow id="caplayers-refund" d="M 796 192 L 796 214 L 100 214 L 100 196" tone="mint" width={1.2} />
      <text x={450} y={232} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
        {L.responseRoute}
      </text>

      <rect x={20} y={260} width={860} height={96} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={260} width={3} height={96} fill="var(--ni-mint)" />
      <text x={36} y={284} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
        {L.auditTitle}
      </text>
      <text x={866} y={284} textAnchor="end" fontSize={9.2} fill="var(--ni-muted-2)" className="art-fig-mono">
        04
      </text>
      <text x={36} y={303} fontSize={9.5} fill="var(--ni-muted)">
        {L.auditNote}
      </text>
      {L.chips.map((chip, index) => (
        <g key={chip}>
          <rect
            x={chipX[index]}
            y={316}
            width={chipW[index]}
            height={26}
            fill={FIGURE_COLOR[chipTones[index]]}
            fillOpacity={0.12}
            stroke={FIGURE_COLOR[chipTones[index]]}
            strokeOpacity={0.45}
          />
          <text x={chipX[index] + chipW[index] / 2} y={333} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)">
            {chip}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function CapLayersContextCrossoverFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '上下文算例',
      title: '子代理省下的 Token，在第 6 次模型调用时被吃回去',
      label:
        '总输入 Token 随子代理模型调用次数 k_s 变化的折线图：直接在主对话读取固定为 860,000 Token，子代理方案从 152,000 加 120,000 乘 k_s，k_s 等于 1 时为 272,000，k_s 等于 6 时为 872,000，两条线在 k_s 约 5.9 处相交',
      caption:
        '算例取自 6.1 节：主对话历史 H = 20,000 Token，材料 F = 40 × 3,000 = 120,000 Token，读完后还有 R = 6 轮调用，子代理摘要 S = 2,000 Token。直接读取总量为 20,000 + 6 × 140,000 = 860,000 Token；子代理方案为 20,000 + k_s × 120,000 + 6 × 22,000 = 152,000 + 120,000 k_s。两条线在 k_s = 5.9 相交：k_s = 1 时 272,000 Token、按 1 元/百万 Token 计 0.272 元，单任务省 0.588 元；k_s = 6 时达到 872,000 Token，超过直接读取。数值为原文算例假设。',
      chartTitle: '总输入 Token 随子代理模型调用次数 k_s 的变化',
      directLabel: '直接在主对话读取：860,000 Token',
      savingLabel: '子代理更省',
      crossoverLabel: 'k_s ≈ 5.9',
      exceedLabel: '872k > 860k',
      xAxisTitle: '子代理模型调用次数 k_s（每轮重发 120,000 Token）',
      yTicks: ['0', '250k', '500k', '750k', '1M'],
      blockATitle: '直接在主对话读取',
      blockALines: [
        'H = 20,000 · F = 40 × 3,000 = 120,000',
        'R = 6 轮，每轮带入 H + F = 140,000',
        '20,000 + 6 × 140,000 = 860,000',
      ],
      blockBTitle: '拆出子代理（k_s 次模型调用）',
      blockBLines: [
        'H + k_s × 120,000 + 6 × 22,000',
        '= 152,000 + 120,000 × k_s',
        'k_s = 1 → 272,000 Token，0.272 元',
        'k_s = 2 → 392,000 · 3 → 512,000',
      ],
      blockCLine1: 'k_s = 6 → 872,000 > 860,000',
      blockCLine2: '子代理超过直接读取：没有预算上限会反复重读',
    },
    {
      kicker: 'Context worked example',
      title: 'The subagent saving is eaten back at the sixth model call',
      label:
        'A line chart of total input tokens against the subagent model-call count k_s: direct reading in the main chat stays at 860,000 tokens, while the subagent path is 152,000 plus 120,000 times k_s, giving 272,000 at k_s = 1 and 872,000 at k_s = 6; the two lines cross near k_s = 5.9',
      caption:
        'From Section 6.1: main conversation history H = 20,000 tokens, material F = 40 × 3,000 = 120,000 tokens, R = 6 more calls after reading, and a subagent summary S = 2,000 tokens. Direct reading totals 20,000 + 6 × 140,000 = 860,000 tokens; the subagent path is 20,000 + k_s × 120,000 + 6 × 22,000 = 152,000 + 120,000 k_s. The lines cross at k_s = 5.9: at k_s = 1 the total is 272,000 tokens, or 0.272 CNY at 1 CNY per million input tokens, saving 0.588 CNY per task; at k_s = 6 the total reaches 872,000 tokens, above direct reading. The numbers are the article’s worked-example assumptions.',
      chartTitle: 'TOTAL INPUT TOKENS VS. SUBAGENT MODEL CALLS k_s',
      directLabel: 'Direct in main chat: 860,000 tokens',
      savingLabel: 'subagent saves',
      crossoverLabel: 'k_s ≈ 5.9',
      exceedLabel: '872k > 860k',
      xAxisTitle: 'Subagent model calls k_s (resends 120,000 tokens per call)',
      yTicks: ['0', '250k', '500k', '750k', '1M'],
      blockATitle: 'Read directly in main chat',
      blockALines: [
        'H = 20,000; F = 40 × 3,000 = 120,000',
        'R = 6 rounds; each sends H + F = 140,000',
        '20,000 + 6 × 140,000 = 860,000',
      ],
      blockBTitle: 'Split to a subagent (k_s model calls)',
      blockBLines: [
        'H + k_s × 120,000 + 6 × 22,000',
        '= 152,000 + 120,000 × k_s',
        'k_s = 1 → 272,000 tokens, 0.272 CNY',
        'k_s = 2 → 392,000 · 3 → 512,000',
      ],
      blockCLine1: 'k_s = 6 → 872,000 > 860,000',
      blockCLine2: 'Subagent costs more: no budget cap means rereads',
    },
  )

  const x0 = 92
  const step = 66.86
  const yOf = (value: number) => 330 - value * 0.00027
  const xOf = (k: number) => x0 + k * step
  const gridValues = [0, 250000, 500000, 750000, 1000000]
  const subagentY = (k: number) => yOf(152000 + 120000 * k)

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={396}>
      <ArrowDefs id="caplayers-crossover" />

      <text x={20} y={32} fontSize={9.7} fill="var(--ni-mint)" className="art-fig-mono">
        {L.chartTitle}
      </text>

      {gridValues.map((value, index) => (
        <g key={value}>
          <line
            x1={x0}
            y1={yOf(value)}
            x2={570}
            y2={yOf(value)}
            stroke="var(--ni-line-2)"
            strokeDasharray={value === 0 ? undefined : '3 4'}
          />
          <text
            x={84}
            y={yOf(value) + 3}
            textAnchor="end"
            fontSize={9.4}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {L.yTicks[index]}
          </text>
        </g>
      ))}
      <line x1={x0} y1={56} x2={570} y2={56} stroke="var(--ni-line-2)" />

      {Array.from({ length: 8 }, (_, k) => k).map((k) => (
        <g key={k}>
          <line x1={xOf(k)} y1={330} x2={xOf(k)} y2={336} stroke="var(--ni-line)" />
          <text x={xOf(k)} y={352} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {k}
          </text>
        </g>
      ))}
      <text x={331} y={372} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.xAxisTitle}
      </text>

      <polygon points={`${x0},${subagentY(0)} 486.5,97.8 ${x0},97.8`} fill="var(--ni-mint)" fillOpacity={0.12} />

      <line x1={x0} y1={97.8} x2={566} y2={97.8} stroke="var(--ni-amber)" strokeWidth={1.6} />
      <text x={102} y={88} fontSize={10} fontWeight={500} fill="var(--ni-amber)">
        {L.directLabel}
      </text>

      <line x1={x0} y1={subagentY(0)} x2={560} y2={subagentY(7)} stroke="var(--ni-mint)" strokeWidth={1.8} />
      <text x={112} y={140} fontSize={10} fontWeight={500} fill="var(--ni-mint)">
        {L.savingLabel}
      </text>

      <line
        x1={486.5}
        y1={97.8}
        x2={486.5}
        y2={330}
        stroke="var(--ni-mint)"
        strokeDasharray="3 4"
        strokeOpacity={0.6}
      />
      <circle cx={486.5} cy={97.8} r={3} fill="var(--ni-mint)" />
      <text x={478} y={318} textAnchor="end" fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
        {L.crossoverLabel}
      </text>

      {[1, 2, 3].map((k) => (
        <g key={k}>
          <circle cx={xOf(k)} cy={subagentY(k)} r={3.2} fill="var(--ni-mint)" />
          <text
            x={xOf(k)}
            y={subagentY(k) + 16}
            textAnchor="middle"
            fontSize={9.3}
            fill="var(--ni-mint)"
            className="art-fig-mono"
          >
            {`${152 + 120 * k}k`}
          </text>
        </g>
      ))}
      <circle cx={xOf(6)} cy={subagentY(6)} r={3.2} fill="var(--ni-red)" />
      <text x={500} y={84} fontSize={9.3} fill="var(--ni-red)" className="art-fig-mono">
        {L.exceedLabel}
      </text>

      <rect x={592} y={52} width={288} height={94} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={592} y={52} width={3} height={94} fill="var(--ni-amber)" />
      <text x={608} y={76} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.blockATitle}
      </text>
      {L.blockALines.map((line, index) => (
        <text key={line} x={608} y={97 + index * 16} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
          {line}
        </text>
      ))}

      <rect x={592} y={158} width={288} height={118} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={592} y={158} width={3} height={118} fill="var(--ni-mint)" />
      <text x={608} y={182} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.blockBTitle}
      </text>
      {L.blockBLines.map((line, index) => (
        <text
          key={line}
          x={608}
          y={203 + index * 16}
          fontSize={9.2}
          fill={index >= 2 ? 'var(--ni-mint)' : 'var(--ni-muted)'}
          className="art-fig-mono"
        >
          {line}
        </text>
      ))}

      <rect x={592} y={288} width={288} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={592} y={288} width={3} height={64} fill="var(--ni-red)" />
      <text x={608} y={313} fontSize={9.6} fill="var(--ni-red)" className="art-fig-mono">
        {L.blockCLine1}
      </text>
      <text x={608} y={333} fontSize={9.5} fill="var(--ni-ink)">
        {L.blockCLine2}
      </text>
    </FigureFrame>
  )
}

type CapLayersGateChip = { x: number; w: number; text: string; mono?: boolean; tone?: FigureTone }
type CapLayersGateRow = {
  title: string
  tone: FigureTone
  gate: string
  verdict: string
  vnote: string
  note: string
  chips: CapLayersGateChip[]
}

export function CapLayersSplitGateFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '拆分判据',
      title: '三组条件，三种判定，再算三笔账与一次延迟',
      label:
        '拆分子代理的三组条件：上下文与可验证性两项取 AND，权限与并行需求任一项取 OR，强耦合或需频繁确认直接 VETO 留在主代理；右侧列出拆分前要算的三笔账、子代理调度每轮 0.40 秒的延迟代价，以及多个子代理写同一批文件的写冲突',
      caption:
        '第③组是留在主代理的否决项：强耦合或需要频繁确认时，即使上下文量大，也先压缩材料或让主代理分步读取。第①组两项需同时成立：材料量大且结论可独立验证，隔离才可能带来净收益。第②组任一项成立就加分：工具集可收窄、失败可局部隔离或可并行探索。右侧的三笔账要求权限、上下文或可验证性至少一项明确改善，再付新增的调度与传输成本；决定拆分后仍要让子代理只读或按目录与数据划分读写范围，避免后写覆盖先写。',
      h1: '01 三组条件',
      h2: '02 拆分前算三笔账',
      panelTitle: '三笔账、延迟代价与写冲突',
      rows: [
        {
          title: '① 上下文与可验证性',
          tone: 'mint' as FigureTone,
          gate: 'AND',
          verdict: '两项同时成立',
          vnote: '才考虑拆',
          note: '材料多但无法验证：拆出去只把不确定性藏进摘要',
          chips: [
            { x: 34, w: 172, text: '大量材料只用一次' },
            { x: 210, w: 42, text: 'AND', mono: true, tone: 'mint' as FigureTone },
            { x: 258, w: 158, text: '结论可独立验证' },
          ],
        },
        {
          title: '② 权限与并行需求',
          tone: 'amber' as FigureTone,
          gate: 'OR',
          verdict: '任一项成立',
          vnote: '理由更充分',
          note: '任一项成立，拆分的理由更充分',
          chips: [
            { x: 34, w: 122, text: '工具集可收窄' },
            { x: 164, w: 42, text: 'OR', mono: true, tone: 'amber' as FigureTone },
            { x: 212, w: 188, text: '失败可局部隔离 · 可并行探索' },
          ],
        },
        {
          title: '③ 强耦合或需频繁确认',
          tone: 'red' as FigureTone,
          gate: 'VETO',
          verdict: '留在主代理',
          vnote: '耦合或高频确认',
          note: '即使上下文量大，也先压缩材料或分步读取',
          chips: [{ x: 34, w: 300, text: '中间结果决定下一步 · 来回确认频繁' }],
        },
      ],
      checks: ['权限是否真的收窄', '上下文占用是否下降', '结果是否可独立验证'],
      costLabel: '代价',
      costLines: ['子代理调度 +0.40 s/轮', '单轮 1.95 → 2.35 s（+20.5%）', '5 轮 9.75 → 11.75 s，多 2 s'],
      ruleLines: ['三项里至少一项明确改善，再付', '新增的调度与传输成本'],
      conflictLabel: '写冲突',
      conflictLines: [
        '多个子代理改同一批文件，后写覆盖先写；',
        '让子代理只读，把写操作集中到主代理，',
        '或按目录与数据范围划分读写分工',
      ],
      readOrder: '读法：第③组是留在主代理的否决项；第①组两项需同时成立；第②组任一项成立即可加分。',
    },
    {
      kicker: 'Split test',
      title: 'Three condition groups, three verdicts, three checks and one latency cost',
      label:
        'Three condition groups for splitting a subagent: context and verifiability need AND, permission and parallelism needs need only one OR item, and strong coupling or frequent confirmation is a VETO to keep the task; on the right, three checks, the 0.40-second per-round scheduling cost, and the write-conflict warning',
      caption:
        'Group ③ is the veto that keeps the task in the main agent: with strong coupling or frequent confirmation, compact the material or read in steps even when context is large. Group ① needs both items: large material and an independently verifiable conclusion before isolation can pay off. Either item in group ② strengthens the case: a narrower tool set, locally isolated failures, or parallel exploration. The three checks on the right ask for at least one clear gain in permissions, context, or verifiability before paying the new scheduling and transfer cost; once split, keep subagents read-only or partition directories and data by read/write scope so a later write cannot overwrite an earlier one.',
      h1: '01 THREE CONDITION GROUPS',
      h2: '02 CHECK BEFORE SPLITTING',
      panelTitle: 'Checks, cost, write conflicts',
      rows: [
        {
          title: '① Context and verifiability',
          tone: 'mint' as FigureTone,
          gate: 'AND',
          verdict: 'both must hold',
          vnote: 'then split',
          note: 'Unverifiable output: splitting only hides uncertainty in the summary',
          chips: [
            { x: 34, w: 172, text: 'bulk material used once' },
            { x: 210, w: 42, text: 'AND', mono: true, tone: 'mint' as FigureTone },
            { x: 258, w: 158, text: 'independently verifiable' },
          ],
        },
        {
          title: '② Permission and parallelism needs',
          tone: 'amber' as FigureTone,
          gate: 'OR',
          verdict: 'either one holds',
          vnote: 'stronger case',
          note: 'Either one strengthens the case for splitting',
          chips: [
            { x: 34, w: 122, text: 'narrower tool set' },
            { x: 164, w: 42, text: 'OR', mono: true, tone: 'amber' as FigureTone },
            { x: 212, w: 188, text: 'local failures · parallel runs' },
          ],
        },
        {
          title: '③ Strong coupling or frequent confirmation',
          tone: 'red' as FigureTone,
          gate: 'VETO',
          verdict: 'keep in main agent',
          vnote: 'coupling / confirm',
          note: 'Even with large context: compact material or read in steps',
          chips: [{ x: 34, w: 300, text: 'intermediate results · frequent confirmation' }],
        },
      ],
      checks: ['Did permissions actually narrow?', 'Did context use drop?', 'Is the result independently verifiable?'],
      costLabel: 'COST',
      costLines: [
        'Subagent dispatch +0.40 s/round',
        'per round 1.95 → 2.35 s (+20.5%)',
        '5 rounds 9.75 → 11.75 s (+2 s)',
      ],
      ruleLines: ['At least one clear gain before paying', 'new scheduling and transfer cost'],
      conflictLabel: 'WRITE CONFLICT',
      conflictLines: [
        'Parallel writers to the same files: the later',
        'write wins; keep subagents read-only, put',
        'writes in the main agent, or split read/write',
        'scope by directory and data',
      ],
      readOrder:
        'Read order: group ③ is the veto for keeping the task; group ① needs both items; either item in group ② strengthens the case.',
    },
  )

  const rows: CapLayersGateRow[] = L.rows
  const rowTops = [42, 150, 258]

  return (
    <FigureFrame fig="FIG. 6.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={424}>
      <ArrowDefs id="caplayers-gate" />

      <text x={20} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.h1}
      </text>
      <text x={596} y={28} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.h2}
      </text>

      {rows.map((row, index) => {
        const y = rowTops[index]
        return (
          <g key={row.title}>
            <rect x={20} y={y} width={552} height={96} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={96} fill={FIGURE_COLOR[row.tone]} />
            <text x={34} y={y + 22} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            {row.chips.map((chip) => (
              <g key={chip.text}>
                <rect
                  x={chip.x}
                  y={y + 36}
                  width={chip.w}
                  height={24}
                  fill={chip.tone ? FIGURE_COLOR[chip.tone] : 'var(--ni-bg)'}
                  fillOpacity={chip.tone ? 0.12 : undefined}
                  stroke={chip.tone ? FIGURE_COLOR[chip.tone] : 'var(--ni-line-2)'}
                  strokeOpacity={chip.tone ? 0.45 : undefined}
                />
                <text
                  x={chip.x + chip.w / 2}
                  y={y + 52}
                  textAnchor="middle"
                  fontSize={chip.mono ? 9.1 : 9.4}
                  fontWeight={chip.mono ? 500 : undefined}
                  fill={chip.tone ? FIGURE_COLOR[chip.tone] : 'var(--ni-ink)'}
                  className={chip.mono ? 'art-fig-mono' : undefined}
                >
                  {chip.text}
                </text>
              </g>
            ))}
            <text x={34} y={y + 81} fontSize={9.4} fill="var(--ni-muted)">
              {row.note}
            </text>

            <rect
              x={428}
              y={y + 14}
              width={132}
              height={68}
              fill={FIGURE_COLOR[row.tone]}
              fillOpacity={0.12}
              stroke={FIGURE_COLOR[row.tone]}
              strokeOpacity={0.45}
            />
            <text
              x={494}
              y={y + 31}
              textAnchor="middle"
              fontSize={9.1}
              fill={FIGURE_COLOR[row.tone]}
              className="art-fig-mono"
            >
              {row.gate}
            </text>
            <text x={494} y={y + 50} textAnchor="middle" fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
              {row.verdict}
            </text>
            <text x={494} y={y + 66} textAnchor="middle" fontSize={9.1} fill="var(--ni-muted)">
              {row.vnote}
            </text>
          </g>
        )
      })}

      <rect x={596} y={42} width={284} height={318} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={596} y={42} width={3} height={318} fill="var(--ni-amber)" />
      <text x={612} y={66} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>
      {L.checks.map((check, index) => (
        <g key={check}>
          <rect x={612} y={83 + index * 18} width={9} height={9} fill="none" stroke="var(--ni-muted)" />
          <text x={630} y={92 + index * 18} fontSize={9.5} fill="var(--ni-ink)">
            {check}
          </text>
        </g>
      ))}
      <line x1={612} y1={140} x2={864} y2={140} stroke="var(--ni-line-2)" />
      <text x={612} y={158} fontSize={9.1} fill="var(--ni-amber)" className="art-fig-mono">
        {L.costLabel}
      </text>
      {L.costLines.map((line, index) => (
        <text key={line} x={612} y={176 + index * 16} fontSize={9.3} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      {L.ruleLines.map((line, index) => (
        <text key={line} x={612} y={230 + index * 16} fontSize={9.3} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <line x1={612} y1={260} x2={864} y2={260} stroke="var(--ni-line-2)" />
      <text x={612} y={278} fontSize={9.1} fill="var(--ni-amber)" className="art-fig-mono">
        {L.conflictLabel}
      </text>
      {L.conflictLines.map((line, index) => (
        <text key={line} x={612} y={296 + index * 16} fontSize={9.3} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <rect x={20} y={372} width={860} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={372} width={3} height={34} fill="var(--ni-mint)" />
      <text x={34} y={393} fontSize={9.5} fill="var(--ni-ink)">
        {L.readOrder}
      </text>
    </FigureFrame>
  )
}
