import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for a2a-engineering-agent-card-tasks.
 *
 * 1. A2aShapeBoundaryFigure — shared JSON-RPC envelope, MCP vs A2A task ownership, four troubleshooting surfaces.
 * 2. A2aTaskStateFigure — the nine v1.0 TaskState values, interrupted states, terminal rules, CancelTask errors.
 * 3. A2aArtifactContextFigure — runId linking two remote contextIds, artifact handoff, object storage, audit.
 */

export function A2aShapeBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '协议边界',
      title: '同一层 JSON-RPC 外壳，两种任务归属',
      label:
        'A2A 与 MCP 共用 HTTP 与 JSON-RPC 2.0 外壳，但 MCP 核心调用围绕工具，A2A 以 Task 为核心对象；下方列出发现、传输、任务、审计四个工作面的典型失败与第一步检查',
      caption:
        '上方并排对比两类协议：请求都装在 JSON-RPC 2.0 的 jsonrpc、id、method、params 里，MCP 核心调用围绕一次工具执行，长任务由可选 Tasks 扩展提供；A2A 把 Task 作为核心对象，由服务端持有 taskId、status 与 artifacts。下方四行是排查视角，并非规范定义的协议栈：先按症状定位到某一层，再检查该层的入口证据。',
      envelope: '共用外壳：HTTP + JSON-RPC 2.0 · jsonrpc · id · method · params',
      leftTitle: '01 MCP：纵向加深单个 Agent 的能力',
      leftSub: '模型宿主 ↔ 工具、资源、提示',
      leftBoxA: 'tools/call → 工具结果',
      leftBoxB: '每次调用独立返回，核心模型不保存任务状态',
      leftNote1a: '长任务由可选 Tasks 扩展提供：',
      leftNote1b: '轮询、中途输入与持久句柄',
      leftNote2: '工具契约以参数 schema 为中心，失败形态相对确定',
      rightTitle: '02 A2A：横向连接独立 Agent',
      rightSub: '两个不透明 Agent，看不到对方的内部工具与记忆',
      rightBoxA: 'taskId · status · artifacts · history',
      rightBoxB: 'Task 是核心对象，服务端生成 taskId 并维护生命周期',
      rightNote1: '客户端可查询、订阅、取消，并按 artifact 读取结果',
      rightNote2: '远程 Agent 可以创建任务、要求补充输入、要求授权或拒绝',
      diagTitle: '按四个工作面排查：典型症状与第一步检查',
      colLayer: '工作面',
      colSym: '典型症状',
      colChk: '第一步检查',
      layers: [
        {
          name: '发现',
          sym: 'Card 拉取失败、字段校验不通过、签名不可信',
          chk: 'Card 是否有效：路径、schema、版本',
          color: 'var(--ni-muted)',
        },
        {
          name: '传输',
          sym: '连接超时、网关错误、版本不匹配、流式被代理缓冲',
          chk: 'HTTP 与 JSON-RPC 报文、A2A-Version',
          color: 'var(--ni-mint)',
        },
        {
          name: '任务',
          sym: '任务长时间停在某状态、取消被拒、产物缺失、重复创建',
          chk: '任务状态与产物、本地 taskId 记录',
          color: 'var(--ni-ink)',
        },
        {
          name: '审计',
          sym: '401/403、受众错配、日志缺主体、对账字段对不上',
          chk: '凭证主体与受众、审计字段',
          color: 'var(--ni-amber)',
        },
      ],
    },
    {
      kicker: 'Protocol boundary',
      title: 'One JSON-RPC envelope, two kinds of task ownership',
      label:
        'A2A and MCP share HTTP and JSON-RPC 2.0, but MCP core calls revolve around tools while A2A makes Task the core object; the lower rows list typical failures and first checks for discovery, transport, tasks, and auditing',
      caption:
        'The top compares both protocols side by side: requests ride inside JSON-RPC 2.0 jsonrpc, id, method, and params; MCP core calls wrap one tool execution and long tasks come from the optional Tasks extension; A2A makes Task the core object, with the server holding taskId, status, and artifacts. The four rows below are a troubleshooting lens, not a protocol stack defined by the specification: locate the layer from the symptom first, then inspect that layer’s entry evidence.',
      envelope: 'Shared envelope: HTTP + JSON-RPC 2.0 · jsonrpc · id · method · params',
      leftTitle: '01 MCP: depth for a single Agent',
      leftSub: 'Model host ↔ tools, resources, prompts',
      leftBoxA: 'tools/call → tool result',
      leftBoxB: 'Each call is independent; core model keeps no task state',
      leftNote1a: 'Long tasks come from the optional Tasks extension:',
      leftNote1b: 'polling, mid-task input, persistent handles',
      leftNote2: 'Tool contracts center on schemas; failures are predictable',
      rightTitle: '02 A2A: breadth across independent Agents',
      rightSub: 'Two opaque Agents; neither sees the other’s tools or memory',
      rightBoxA: 'taskId · status · artifacts · history',
      rightBoxB: 'Task is the core object; server owns the lifecycle',
      rightNote1: 'Clients query, subscribe, cancel, and read results by artifact',
      rightNote2: 'A remote Agent may create a task, ask for input or auth, or reject',
      diagTitle: 'TROUBLESHOOT BY FOUR SURFACES: SYMPTOM AND FIRST CHECK',
      colLayer: 'Surface',
      colSym: 'Typical symptom',
      colChk: 'First check',
      layers: [
        {
          name: 'Discovery',
          sym: 'Card fetch fails, field validation fails, untrusted signature',
          chk: 'Card valid: path, schema, version',
          color: 'var(--ni-muted)',
        },
        {
          name: 'Transport',
          sym: 'Connection timeout, gateway error, version mismatch, buffered stream',
          chk: 'HTTP & JSON-RPC frames, A2A-Version',
          color: 'var(--ni-mint)',
        },
        {
          name: 'Tasks',
          sym: 'Stuck state, rejected cancel, missing artifacts, duplicates',
          chk: 'Task state & artifacts, local taskIds',
          color: 'var(--ni-ink)',
        },
        {
          name: 'Audit',
          sym: '401/403, audience mismatch, missing principal, reconciliation drift',
          chk: 'Credential subject & audience, audit fields',
          color: 'var(--ni-amber)',
        },
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={496}>
      <rect x={20} y={22} width={860} height={36} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={450} y={44} textAnchor="middle" fontSize={10.6} fill="var(--ni-ink)" className="art-fig-mono">
        {L.envelope}
      </text>

      <rect x={20} y={70} width={416} height={166} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={36} y={94} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.leftTitle}
      </text>
      <text x={36} y={112} fontSize={9.9} fill="var(--ni-muted)">
        {L.leftSub}
      </text>
      <rect x={36} y={124} width={384} height={44} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={228} y={142} textAnchor="middle" fontSize={10.6} fontWeight={500} fill="var(--ni-mint)">
        {L.leftBoxA}
      </text>
      <text x={228} y={158} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.leftBoxB}
      </text>
      <text x={36} y={188} fontSize={9.6} fill="var(--ni-ink)">
        {L.leftNote1a}
      </text>
      <text x={36} y={204} fontSize={9.6} fill="var(--ni-ink)">
        {L.leftNote1b}
      </text>
      <text x={36} y={220} fontSize={9.6} fill="var(--ni-muted)">
        {L.leftNote2}
      </text>

      <rect x={464} y={70} width={416} height={166} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={480} y={94} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.rightTitle}
      </text>
      <text x={480} y={112} fontSize={9.9} fill="var(--ni-muted)">
        {L.rightSub}
      </text>
      <rect x={480} y={124} width={384} height={44} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={672} y={142} textAnchor="middle" fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightBoxA}
      </text>
      <text x={672} y={158} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.rightBoxB}
      </text>
      <text x={480} y={188} fontSize={9.6} fill="var(--ni-ink)">
        {L.rightNote1}
      </text>
      <text x={480} y={206} fontSize={9.6} fill="var(--ni-muted)">
        {L.rightNote2}
      </text>

      <text x={20} y={262} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.diagTitle}
      </text>
      <line x1={20} y1={270} x2={880} y2={270} stroke="var(--ni-line-2)" />
      <text x={32} y={288} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colLayer}
      </text>
      <text x={128} y={288} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colSym}
      </text>
      <text x={560} y={288} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colChk}
      </text>

      {L.layers.map((layer, index) => {
        const y = 298 + index * 46
        return (
          <g key={layer.name}>
            <rect x={20} y={y} width={860} height={42} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={34} y={y + 26} fontSize={10.5} fontWeight={500} fill={layer.color}>
              {layer.name}
            </text>
            <text x={128} y={y + 26} fontSize={10} fill="var(--ni-ink)">
              {layer.sym}
            </text>
            <text x={560} y={y + 26} fontSize={10} fill="var(--ni-muted)">
              {layer.chk}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function A2aTaskStateFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '任务状态',
      title: 'Task 的九个状态：四个终态，两个中断态，一个未知',
      label:
        'A2A v1.0 任务状态迁移图：SUBMITTED 与 WORKING 可进入中断态或终态，终态包含 COMPLETED、FAILED、CANCELED、REJECTED，中断态为 INPUT_REQUIRED 与 AUTH_REQUIRED，UNSPECIFIED 表示状态未知',
      caption:
        '迁移由服务端负责，客户端只读并根据当前状态选择动作：任务创建时就可以被拒绝，WORKING 也可以直接进入 FAILED 或两个中断态；中断态等待客户端补充输入或完成授权，后续请求沿用原 taskId 与同一 contextId；进入终态后任务不再接受新消息，向终态任务发送消息返回 UnsupportedOperationError，CancelTask 只是请求，可能返回 TaskNotCancelableError 或 TaskNotFoundError。',
      submittedEnum: 'TASK_STATE_SUBMITTED',
      submittedSub: '已接收，待处理',
      workingEnum: 'TASK_STATE_WORKING',
      workingSub: '执行中',
      advance: '服务端推进',
      inputEnum: 'TASK_STATE_INPUT_REQUIRED',
      inputSub: '需要补充输入',
      inputAct: '收集输入，带 taskId 继续',
      authEnum: 'TASK_STATE_AUTH_REQUIRED',
      authSub: '需要额外授权',
      authAct: '完成授权或换票后继续',
      interruptTitle: '中断态不是失败',
      interrupt1: '沿用原 taskId 与',
      interrupt2: '同一 contextId 继续',
      interrupt3: '等待补充输入或授权',
      interrupt4: '继续轮询不会前进',
      rejectLabel: '创建时即可拒绝',
      completeLabel: '完成',
      failedLabel: '执行失败',
      pillTitle: 'CancelTask 只是请求',
      pill1: '· TaskNotCancelableError',
      pill2: '· TaskNotFoundError',
      pill3: '重复取消语义幂等',
      rejectedEnum: 'TASK_STATE_REJECTED',
      rejectedSub: '拒绝执行',
      rejectedAct: '换服务或调整输入，不原样重试',
      completedEnum: 'TASK_STATE_COMPLETED',
      completedSub: '成功完成',
      completedAct: '读取并转存产物',
      failedEnum: 'TASK_STATE_FAILED',
      failedSub: '执行失败',
      failedAct: '记录原因，决定重试或重跑',
      canceledEnum: 'TASK_STATE_CANCELED',
      canceledSub: '已取消',
      canceledAct: '停止轮询与订阅，记录结果',
      terminalTitle: '终态之后',
      terminal1: '不再接受新消息，写入返回 UnsupportedOperationError',
      terminal2: 'GetTask 可安全重复调用；创建与取消按幂等规则处理',
      unknownHead: 'TASK_STATE_UNSPECIFIED · 状态未知',
      unknown1: '结合 status.message、最近查询时间与远程日志确认',
      unknown2: '连续返回未知状态时按任务异常处理',
    },
    {
      kicker: 'Task state',
      title: 'Nine Task states: four terminal, two interrupted, one unknown',
      label:
        'A2A v1.0 task state map: SUBMITTED and WORKING can move to interrupted or terminal states; terminal states are COMPLETED, FAILED, CANCELED, and REJECTED; interrupted states are INPUT_REQUIRED and AUTH_REQUIRED; UNSPECIFIED means the state is unknown',
      caption:
        'The server owns transitions; the client only reads the current state and picks its action. A task can be rejected at creation, and WORKING can move directly to FAILED or either interrupted state. Interrupted states wait for the client to supply input or authorization, and follow-up requests reuse the same taskId and contextId. After a terminal state, new messages return UnsupportedOperationError; CancelTask is only a request and may return TaskNotCancelableError or TaskNotFoundError.',
      submittedEnum: 'TASK_STATE_SUBMITTED',
      submittedSub: 'Received, pending',
      workingEnum: 'TASK_STATE_WORKING',
      workingSub: 'In progress',
      advance: 'advance',
      inputEnum: 'TASK_STATE_INPUT_REQUIRED',
      inputSub: 'Needs more input',
      inputAct: 'Send input with taskId',
      authEnum: 'TASK_STATE_AUTH_REQUIRED',
      authSub: 'Needs extra auth',
      authAct: 'Get auth, then continue',
      interruptTitle: 'Interrupted ≠ failure',
      interrupt1: 'Reuse the same taskId',
      interrupt2: 'and contextId to continue',
      interrupt3: 'Wait for input or auth',
      interrupt4: 'Polling cannot advance it',
      rejectLabel: 'may reject on creation',
      completeLabel: 'complete',
      failedLabel: 'execution fails',
      pillTitle: 'CancelTask is a request',
      pill1: '· TaskNotCancelableError',
      pill2: '· TaskNotFoundError',
      pill3: 'Idempotent on repeat',
      rejectedEnum: 'TASK_STATE_REJECTED',
      rejectedSub: 'Rejected',
      rejectedAct: 'Change service or input',
      completedEnum: 'TASK_STATE_COMPLETED',
      completedSub: 'Completed',
      completedAct: 'Read & transfer artifacts',
      failedEnum: 'TASK_STATE_FAILED',
      failedSub: 'Failed',
      failedAct: 'Record cause; retry or rerun',
      canceledEnum: 'TASK_STATE_CANCELED',
      canceledSub: 'Canceled',
      canceledAct: 'Stop polling, record result',
      terminalTitle: 'After a terminal state',
      terminal1: 'No new messages: writes return UnsupportedOperationError',
      terminal2: 'GetTask repeats safely; create and cancel use idempotency keys',
      unknownHead: 'TASK_STATE_UNSPECIFIED · unknown state',
      unknown1: 'Check status.message, last query time, and remote logs',
      unknown2: 'Repeated unknown state → treat the task as abnormal',
    },
  )

  const terminals = [
    { x: 22, title: L.rejectedEnum, sub: L.rejectedSub, act: L.rejectedAct, stroke: 'var(--ni-muted)', op: 0.16 },
    { x: 244, title: L.completedEnum, sub: L.completedSub, act: L.completedAct, stroke: 'var(--ni-mint)', op: 0.16 },
    { x: 466, title: L.failedEnum, sub: L.failedSub, act: L.failedAct, stroke: 'var(--ni-red)', op: 0.12 },
    { x: 688, title: L.canceledEnum, sub: L.canceledSub, act: L.canceledAct, stroke: 'var(--ni-amber)', op: 0.16 },
  ]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={520}>
      <ArrowDefs id="a2a-state" />

      <rect x={20} y={52} width={172} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={106} y={75} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.submittedEnum}
      </text>
      <text x={106} y={95} textAnchor="middle" fontSize={10.4} fill="var(--ni-muted)">
        {L.submittedSub}
      </text>

      <rect x={268} y={52} width={172} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={354} y={75} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.workingEnum}
      </text>
      <text x={354} y={95} textAnchor="middle" fontSize={10.4} fill="var(--ni-muted)">
        {L.workingSub}
      </text>
      <SvgArrow id="a2a-state" d="M 192 84 L 266 84" tone="muted" />
      <text x={229} y={75} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
        {L.advance}
      </text>

      <rect
        x={508}
        y={26}
        width={174}
        height={68}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={595} y={47} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.inputEnum}
      </text>
      <text x={595} y={64} textAnchor="middle" fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.inputSub}
      </text>
      <text x={595} y={82} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.inputAct}
      </text>

      <rect
        x={508}
        y={106}
        width={174}
        height={68}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={595} y={127} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.authEnum}
      </text>
      <text x={595} y={144} textAnchor="middle" fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.authSub}
      </text>
      <text x={595} y={162} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.authAct}
      </text>

      <SvgArrow id="a2a-state" d="M 440 84 H 468 V 60 H 506" tone="amber" />
      <SvgArrow id="a2a-state" d="M 468 84 V 140 H 506" tone="amber" />

      <rect x={704} y={26} width={176} height={148} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={718} y={50} fontSize={10.5} fontWeight={500} fill="var(--ni-amber)">
        {L.interruptTitle}
      </text>
      <text x={718} y={72} fontSize={9.6} fill="var(--ni-ink)">
        {L.interrupt1}
      </text>
      <text x={718} y={89} fontSize={9.6} fill="var(--ni-ink)">
        {L.interrupt2}
      </text>
      <text x={718} y={106} fontSize={9.6} fill="var(--ni-ink)">
        {L.interrupt3}
      </text>
      <text x={718} y={123} fontSize={9.6} fill="var(--ni-muted)">
        {L.interrupt4}
      </text>

      <SvgArrow id="a2a-state" d="M 106 116 V 348" tone="muted" />
      <text x={118} y={232} fontSize={10} fill="var(--ni-muted)">
        {L.rejectLabel}
      </text>

      <SvgArrow id="a2a-state" d="M 300 116 V 300 H 341 V 348" tone="mint" />
      <text x={312} y={240} fontSize={10} fill="var(--ni-mint)">
        {L.completeLabel}
      </text>

      <SvgArrow id="a2a-state" d="M 390 116 V 262 H 563 V 348" tone="red" />
      <text x={402} y={250} fontSize={10} fill="var(--ni-red)">
        {L.failedLabel}
      </text>

      <rect x={692} y={198} width={188} height={78} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={786} y={217} textAnchor="middle" fontSize={9.8} fontWeight={500} fill="var(--ni-ink)">
        {L.pillTitle}
      </text>
      <text x={786} y={234} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.pill1}
      </text>
      <text x={786} y={250} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.pill2}
      </text>
      <text x={786} y={266} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.pill3}
      </text>
      <SvgArrow id="a2a-state" d="M 786 276 V 348" tone="amber" />

      {terminals.map((item) => (
        <g key={item.title}>
          <rect
            x={item.x}
            y={350}
            width={194}
            height={64}
            fill={item.stroke}
            fillOpacity={item.op}
            stroke={item.stroke}
            strokeOpacity={0.45}
          />
          <text
            x={item.x + 97}
            y={370}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {item.title}
          </text>
          <text x={item.x + 97} y={387} textAnchor="middle" fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
            {item.sub}
          </text>
          <text x={item.x + 97} y={403} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
            {item.act}
          </text>
        </g>
      ))}

      <rect x={20} y={440} width={416} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect x={20} y={440} width={3} height={64} fill="var(--ni-muted)" />
      <text x={34} y={460} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.terminalTitle}
      </text>
      <text x={34} y={478} fontSize={9.6} fill="var(--ni-ink)">
        {L.terminal1}
      </text>
      <text x={34} y={494} fontSize={9.6} fill="var(--ni-muted)">
        {L.terminal2}
      </text>

      <rect
        x={456}
        y={440}
        width={424}
        height={64}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-line-2)"
        strokeDasharray="4 4"
      />
      <text x={470} y={460} fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.unknownHead}
      </text>
      <text x={470} y={478} fontSize={9.6} fill="var(--ni-ink)">
        {L.unknown1}
      </text>
      <text x={470} y={494} fontSize={9.6} fill="var(--ni-muted)">
        {L.unknown2}
      </text>
    </FigureFrame>
  )
}

export function A2aArtifactContextFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '产物与上下文',
      title: '两个远程 contextId，一条平台 runId：产物怎样跨服务交接',
      label:
        'A2A 产物与上下文示意图：平台用 runId 串联 research 与 chart 两个远程任务，各自保存 taskId 与 contextId，research 的产物以 data Part 交给 chart，chart 的 PNG 转存对象存储并记录校验和',
      caption:
        '第 8 章的示例运行：平台在 metadata 里携带 runId，两个远程 Agent 各自返回独立的 taskId 与 contextId；research 到 180 秒截止，轮询间隔 1、2、4、5 秒，historyLength 为 20；结构化结果作为 data Part 交给 chart，PNG 的 url 可能带时效签名，需先转存对象存储并记录 mediaType、filename、大小与校验和，最后把结果与两次调用的标识写入审计。',
      badgeTitle: '平台任务记录',
      badgeSub: '只用 runId 串联',
      badgeMono: 'metadata.traceId = runId',
      recATitle: 'research 记录',
      recA1: 'taskId_A · contextId_A',
      recA2: 'messageId_A · 配置版本 + Card 摘要',
      recBTitle: 'chart 记录',
      recB1: 'taskId_B · contextId_B',
      recB2: 'messageId_B · 配置版本 + Card 摘要',
      send: 'SendMessage',
      researchTitle: 'research · web-research',
      researchL1: '任务：检索公开资料 + 带引用摘要',
      researchL2: '输出 artifacts[]：Markdown（text）',
      researchL3: '与结构化数据（JSON / data Part）',
      researchL4: '≤180 s · 轮询 1→2→4→5 s',
      researchL5: 'GetTask · historyLength: 20',
      handoffTitle: '只传产物，不传 contextId',
      handoffL1: 'data Part：结构化数据',
      handoffL2: '同一 runId 写入 metadata',
      handoffN1: '两个远程 contextId 各自独立，',
      handoffN2: '不能复用同一个会话标识',
      chartTitle: 'chart · chart-render',
      chartL1: '输入：data Part + 文本',
      chartL2: '输出 artifacts[]：image/png',
      chartL3: 'url Part 可能带时效签名',
      chartL4: '过期后无法再次下载',
      chartL5: '≤180 s · 轮询 1→2→4→5 s',
      transferLabel: '下载并转存',
      storageTitle: '平台对象存储：先转存，再写回任务结果',
      storageL1: '记录 mediaType=image/png、filename、大小与校验和',
      storageL2: '稳定引用写回任务记录；远程 url 不长期保存',
      storageL3: '转存成功后，远程 URL 失效不影响对账与重放',
      failTitle: '最终状态与失败回收',
      failL1: '两任务终态 + PNG 校验和一致 + 审计可还原 → 成功；缺一记部分完成',
      failL2: '任一失败：取消同一 runId 下其他任务；CancelTask 失败也要记录',
      failL3: 'chart 失败：保留 research 中间产物，用户只重跑绘图',
      failL4: '服务端也可能直接返回 Message、不建 Task：按同步结果结束',
      auditLine:
        '审计记录：runId · 两个 taskId 与 contextId · 各 messageId · 配置版本与 Card 摘要 · 凭证主体与受众 · 起止时间 · 结果或错误原因',
      auditLine2: '任务结束后撤销短期凭证，TTL 清理临时文件与缓存句柄',
    },
    {
      kicker: 'Artifacts & context',
      title: 'Two remote contextIds, one platform runId: how artifacts cross services',
      label:
        'A2A artifact and context map: the platform links two remote tasks, research and chart, with a runId; each keeps its own taskId and contextId; research output travels as a data Part to chart, and chart’s PNG is transferred to object storage with a checksum',
      caption:
        'The worked example from Chapter 8: the platform puts runId in metadata, and each remote Agent returns its own taskId and contextId. research has a 180-second deadline and polls at 1, 2, 4, and 5 seconds with historyLength 20. Structured output goes to chart as a data Part; the PNG url may carry a time-limited signature, so the platform transfers it to object storage with mediaType, filename, size, and checksum, then writes the result and both remote call identifiers into the audit record.',
      badgeTitle: 'Platform task record',
      badgeSub: 'linked only by runId',
      badgeMono: 'metadata.traceId = runId',
      recATitle: 'research record',
      recA1: 'taskId_A · contextId_A',
      recA2: 'messageId_A · config version + Card digest',
      recBTitle: 'chart record',
      recB1: 'taskId_B · contextId_B',
      recB2: 'messageId_B · config version + Card digest',
      send: 'SendMessage',
      researchTitle: 'research · web-research',
      researchL1: 'Job: search sources + cited summary',
      researchL2: 'Output artifacts[]: Markdown (text)',
      researchL3: 'and structured JSON (data Part)',
      researchL4: '≤180 s · poll 1→2→4→5 s',
      researchL5: 'GetTask · historyLength: 20',
      handoffTitle: 'Artifacts only, not contextId',
      handoffL1: 'data Part: structured data',
      handoffL2: 'same runId in metadata',
      handoffN1: 'Each remote contextId is its own;',
      handoffN2: 'never reuse across agents',
      chartTitle: 'chart · chart-render',
      chartL1: 'Input: data Part + text',
      chartL2: 'Output artifacts[]: image/png',
      chartL3: 'url Part may carry an expiring signature',
      chartL4: 'cannot be downloaded after expiry',
      chartL5: '≤180 s · poll 1→2→4→5 s',
      transferLabel: 'download & store',
      storageTitle: 'Platform object storage: transfer first, then write back',
      storageL1: 'Record mediaType=image/png, filename, size, checksum',
      storageL2: 'Write a stable reference back; keep no long-term remote url',
      storageL3: 'After transfer, an expired remote URL breaks no audit or replay',
      failTitle: 'Final state and failure recovery',
      failL1: 'Both terminal, checksum matches, audit intact → success; else partial',
      failL2: 'On any failure: cancel siblings under the runId; log cancel failures',
      failL3: 'chart fails: keep research output; rerun only the chart',
      failL4: 'Server may return a Message directly, no Task: end as sync result',
      auditLine:
        'Audit: runId · two taskId/contextId pairs · messageIds · config version & Card digest · credential & audience · times · result or error',
      auditLine2: 'Revoke short-lived credentials after the run; TTL-clean temp files and cached handles',
    },
  )

  return (
    <FigureFrame fig="FIG. 3.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={556}>
      <ArrowDefs id="a2a-artifact" />

      <rect x={20} y={24} width={860} height={96} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={46} fontSize={11.4} fontWeight={500} fill="var(--ni-mint)">
        {L.badgeTitle}
      </text>
      <text x={34} y={65} fontSize={9.6} fill="var(--ni-muted)">
        {L.badgeSub}
      </text>
      <text x={34} y={88} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.badgeMono}
      </text>

      <rect x={212} y={36} width={320} height={72} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={226} y={57} fontSize={10.8} fontWeight={500} fill="var(--ni-mint)">
        {L.recATitle}
      </text>
      <text x={226} y={77} fontSize={9.8} fill="var(--ni-ink)" className="art-fig-mono">
        {L.recA1}
      </text>
      <text x={226} y={95} fontSize={9.5} fill="var(--ni-muted)">
        {L.recA2}
      </text>

      <rect x={544} y={36} width={324} height={72} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={558} y={57} fontSize={10.8} fontWeight={500} fill="var(--ni-amber)">
        {L.recBTitle}
      </text>
      <text x={558} y={77} fontSize={9.8} fill="var(--ni-ink)" className="art-fig-mono">
        {L.recB1}
      </text>
      <text x={558} y={95} fontSize={9.5} fill="var(--ni-muted)">
        {L.recB2}
      </text>

      <SvgArrow id="a2a-artifact" d="M 151 120 V 154" tone="mint" />
      <text x={159} y={142} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.send}
      </text>
      <SvgArrow id="a2a-artifact" d="M 749 120 V 154" tone="mint" />
      <text x={757} y={142} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.send}
      </text>

      <rect x={20} y={156} width={262} height={174} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={156} width={3} height={174} fill="var(--ni-mint)" />
      <text x={34} y={180} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
        {L.researchTitle}
      </text>
      <text x={34} y={202} fontSize={9.6} fill="var(--ni-ink)">
        {L.researchL1}
      </text>
      <text x={34} y={222} fontSize={9.6} fill="var(--ni-ink)">
        {L.researchL2}
      </text>
      <text x={34} y={238} fontSize={9.6} fill="var(--ni-ink)">
        {L.researchL3}
      </text>
      <text x={34} y={262} fontSize={9.5} fill="var(--ni-muted)">
        {L.researchL4}
      </text>
      <text x={34} y={280} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.researchL5}
      </text>

      <rect x={310} y={156} width={280} height={174} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={324} y={182} fontSize={10.8} fontWeight={500} fill="var(--ni-mint)">
        {L.handoffTitle}
      </text>
      <text x={324} y={206} fontSize={9.6} fill="var(--ni-ink)">
        {L.handoffL1}
      </text>
      <text x={324} y={224} fontSize={9.6} fill="var(--ni-ink)">
        {L.handoffL2}
      </text>
      <text x={324} y={254} fontSize={9.5} fill="var(--ni-muted)">
        {L.handoffN1}
      </text>
      <text x={324} y={271} fontSize={9.5} fill="var(--ni-muted)">
        {L.handoffN2}
      </text>
      <SvgArrow id="a2a-artifact" d="M 282 240 H 308" tone="mint" />
      <SvgArrow id="a2a-artifact" d="M 590 240 H 616" tone="mint" />

      <rect x={618} y={156} width={262} height={174} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={618} y={156} width={3} height={174} fill="var(--ni-amber)" />
      <text x={632} y={180} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
        {L.chartTitle}
      </text>
      <text x={632} y={202} fontSize={9.6} fill="var(--ni-ink)">
        {L.chartL1}
      </text>
      <text x={632} y={222} fontSize={9.6} fill="var(--ni-ink)">
        {L.chartL2}
      </text>
      <text x={632} y={240} fontSize={9.6} fill="var(--ni-ink)">
        {L.chartL3}
      </text>
      <text x={632} y={258} fontSize={9.5} fill="var(--ni-muted)">
        {L.chartL4}
      </text>
      <text x={632} y={280} fontSize={9.5} fill="var(--ni-muted)">
        {L.chartL5}
      </text>

      <rect x={20} y={350} width={432} height={122} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect x={20} y={350} width={3} height={122} fill="var(--ni-amber)" />
      <text x={34} y={372} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.failTitle}
      </text>
      <text x={34} y={392} fontSize={9.6} fill="var(--ni-ink)">
        {L.failL1}
      </text>
      <text x={34} y={410} fontSize={9.6} fill="var(--ni-ink)">
        {L.failL2}
      </text>
      <text x={34} y={428} fontSize={9.6} fill="var(--ni-ink)">
        {L.failL3}
      </text>
      <text x={34} y={446} fontSize={9.6} fill="var(--ni-muted)">
        {L.failL4}
      </text>

      <SvgArrow id="a2a-artifact" d="M 749 330 V 348" tone="mint" />
      <text x={757} y={343} fontSize={9.5} fill="var(--ni-mint)">
        {L.transferLabel}
      </text>
      <rect
        x={480}
        y={350}
        width={400}
        height={122}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={494} y={372} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.storageTitle}
      </text>
      <text x={494} y={394} fontSize={9.6} fill="var(--ni-ink)">
        {L.storageL1}
      </text>
      <text x={494} y={413} fontSize={9.6} fill="var(--ni-ink)">
        {L.storageL2}
      </text>
      <text x={494} y={437} fontSize={9.5} fill="var(--ni-muted)">
        {L.storageL3}
      </text>

      <rect x={20} y={490} width={860} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect x={20} y={490} width={3} height={48} fill="var(--ni-mint)" />
      <text x={34} y={509} fontSize={9.6} fill="var(--ni-ink)">
        {L.auditLine}
      </text>
      <text x={34} y={527} fontSize={9.5} fill="var(--ni-muted)">
        {L.auditLine2}
      </text>
    </FigureFrame>
  )
}
