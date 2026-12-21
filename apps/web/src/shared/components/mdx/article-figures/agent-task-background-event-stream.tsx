import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for agent-task-background-event-stream.
 *
 * 1. BgTaskLifecycleLanesFigure — request, task, and event lifecycles as three
 *    lanes, with ownership of each stage, the single disconnect point, and the
 *    cursor / snapshot resume path.
 * 2. BgTaskEnvelopeReadFigure — the seven envelope fields, each layer's source
 *    of truth and isolation rule, and the three read paths.
 */

export function BgTaskLifecycleLanesFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '三条生命周期',
      title: '一次后台任务的三条泳道，断线只落在推送这一段',
      label:
        '请求、任务与事件三条生命周期泳道：请求毫秒到几十秒、任务分钟到小时、事件分钟到数天；提交创建任务记录，worker 持租约执行并写事件，SSE 推送与浏览器合并之间断开，客户端带 Last-Event-ID 重连，游标在保留区就从 cursor+1 补发，否则先取 snapshot_seq 快照',
      caption:
        '请求泳道只负责提交、查询、取消与订阅连接，任务记录把执行从连接上解放出来；租约持有者既是执行者也是事件的单写者，推送连接断开只切断 SSE 与浏览器之间这一段，执行、续租与写日志照常进行。客户端带 Last-Event-ID 回来，游标仍在保留区内就从 cursor+1 补发，早于保留范围则先取 snapshot_seq 快照并重置时间线。',
      reqTitle: '请求',
      reqScale: '毫秒到几十秒',
      reqStore: '不持久化',
      reqFail: '失败：幂等重试',
      taskTitle: '任务',
      taskScale: '分钟到小时',
      taskStore: '数据库表 + 快照',
      taskFail: '失败：租约接管',
      evtTitle: '事件',
      evtScale: '分钟到数天',
      evtStore: '追加日志 Stream',
      evtFail: '失败：按序重放',
      submitTitle: '提交 → task_id',
      submitNote: '鉴权 · 幂等键',
      queryTitle: '查询 / 取消',
      queryNote: '状态 · last_seq · updated_at',
      subTitle: 'SSE 订阅',
      subNote: '断开只结束订阅',
      queueTitle: '排队',
      queueNote: 'status=queued',
      runTitle: '运行 · worker 持有租约',
      runNote: 'lease_until 续租 · fencing token',
      endTitle: '等待人工 → 终态',
      endNote: 'done 只写一次 · 过期回收',
      createLabel: '创建任务记录',
      writeLabel: '同一 worker 写事件',
      appendTitle: '写事件',
      appendNote: '单写者 seq+1',
      retainTitle: '保留区',
      retainNote: '500 条 · ≥1230 s',
      pushTitle: 'SSE 推送',
      pushNote: '心跳 15 s',
      mergeTitle: '浏览器合并',
      mergeNote: '排序 · 去重 · 对账',
      dropLabel: '断线',
      resume1: '带 Last-Event-ID 重连：游标在保留区 → 从 cursor+1 补发',
      resume2: '游标早于保留范围 → 先发快照（snapshot_seq）并重置时间线',
    },
    {
      kicker: 'Three lifecycles',
      title: 'Three swimlanes for one background task, and the one link a drop cuts',
      label:
        'Request, task, and event lifecycle swimlanes: requests run milliseconds to tens of seconds, tasks minutes to hours, events minutes to days. Submission creates the task row, the lease-holding worker executes and appends events, a disconnect sits between SSE push and browser merge, and the client returns with Last-Event-ID to replay from cursor+1 or rebuild from snapshot_seq.',
      caption:
        'The request lane only submits, queries, cancels, and holds the subscription; the task row frees execution from any connection. The lease holder both executes and acts as the single event writer, and a disconnect cuts only the SSE push link between server and browser while execution, lease renewal, and log appends continue. The client returns with Last-Event-ID: a cursor still inside retention replays from cursor+1, while an older cursor first receives a snapshot at snapshot_seq and resets its timeline.',
      reqTitle: 'Request',
      reqScale: 'ms to tens of s',
      reqStore: 'not persisted',
      reqFail: 'fail: idempotent retry',
      taskTitle: 'Task',
      taskScale: 'minutes to hours',
      taskStore: 'DB table + snapshots',
      taskFail: 'fail: lease takeover',
      evtTitle: 'Event',
      evtScale: 'minutes to days',
      evtStore: 'append log (Stream)',
      evtFail: 'fail: replay by seq',
      submitTitle: 'Submit → task_id',
      submitNote: 'auth · idempotency key',
      queryTitle: 'Query / Cancel',
      queryNote: 'status · last_seq · updated_at',
      subTitle: 'SSE subscribe',
      subNote: 'drop ends the stream',
      queueTitle: 'Queued',
      queueNote: 'status = queued',
      runTitle: 'Running · worker holds lease',
      runNote: 'renew lease_until · fencing token',
      endTitle: 'Wait → terminal state',
      endNote: 'done once · expiry scan',
      createLabel: 'create task record',
      writeLabel: 'same worker writes events',
      appendTitle: 'Write event',
      appendNote: 'single writer seq+1',
      retainTitle: 'Retention',
      retainNote: '500 · ≥1230 s',
      pushTitle: 'SSE push',
      pushNote: 'heartbeat 15 s',
      mergeTitle: 'Browser merge',
      mergeNote: 'sort, dedup, reconcile',
      dropLabel: 'drop',
      resume1: 'Reconnect with Last-Event-ID: in range → replay from cursor+1',
      resume2: 'older than retention → snapshot first, then resume',
    },
  )

  const color: Record<FigureTone, string> = FIGURE_COLOR

  const lanes: Array<{
    top: number
    h: number
    title: string
    scale: string
    store: string
    fail: string
    tone: FigureTone
  }> = [
    {
      top: 36,
      h: 96,
      title: L.reqTitle,
      scale: L.reqScale,
      store: L.reqStore,
      fail: L.reqFail,
      tone: 'muted',
    },
    {
      top: 162,
      h: 104,
      title: L.taskTitle,
      scale: L.taskScale,
      store: L.taskStore,
      fail: L.taskFail,
      tone: 'mint',
    },
    {
      top: 296,
      h: 180,
      title: L.evtTitle,
      scale: L.evtScale,
      store: L.evtStore,
      fail: L.evtFail,
      tone: 'amber',
    },
  ]

  const link = (x1: number, x2: number, y: number, tone: FigureTone = 'muted', dashed = false) => (
    <SvgArrow id="bgtask-lanes" d={`M ${x1 + 2} ${y} L ${x2 - 2} ${y}`} tone={tone} dashed={dashed} />
  )

  const muted = { fill: 'var(--ni-muted)' }

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={496}>
      <ArrowDefs id="bgtask-lanes" />

      {lanes.map((lane) => (
        <g key={lane.title}>
          <rect
            x={20}
            y={lane.top}
            width={860}
            height={lane.h}
            fill="none"
            stroke="var(--ni-line)"
            strokeOpacity={0.6}
          />
          <rect x={20} y={lane.top} width={146} height={lane.h} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={20} y={lane.top} width={3} height={lane.h} fill={color[lane.tone]} />
          <text x={36} y={lane.top + 28} fontSize={12.4} fontWeight={500} fill="var(--ni-ink)">
            {lane.title}
          </text>
          <text x={36} y={lane.top + 46} fontSize={9.7} fill="var(--ni-muted)">
            {lane.scale}
          </text>
          <text x={36} y={lane.top + 64} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {lane.store}
          </text>
          <text x={36} y={lane.top + 82} fontSize={9.6} fill="var(--ni-ink)">
            {lane.fail}
          </text>
        </g>
      ))}

      <SvgBox
        x={186}
        y={59}
        w={206}
        h={50}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.submitTitle, size: 11.5 },
          { text: L.submitNote, size: 9.6, ...muted },
        ]}
      />
      {link(392, 418, 84)}
      <SvgBox
        x={418}
        y={59}
        w={236}
        h={50}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.queryTitle, size: 11.5 },
          { text: L.queryNote, size: 9.6, ...muted },
        ]}
      />
      {link(654, 680, 84)}
      <SvgBox
        x={680}
        y={59}
        w={198}
        h={50}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.subTitle, size: 11.5 },
          { text: L.subNote, size: 9.6, ...muted },
        ]}
      />

      <SvgArrow id="bgtask-lanes" d="M 270 109 L 270 184" tone="mint" />
      <text x={280} y={150} fontSize={9.5} fill="var(--ni-muted)">
        {L.createLabel}
      </text>

      <SvgBox
        x={186}
        y={186}
        w={126}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.queueTitle, size: 11.5 },
          { text: L.queueNote, size: 9.6, mono: true, ...muted },
        ]}
      />
      {link(312, 334, 214, 'mint')}
      <SvgBox
        x={334}
        y={186}
        w={260}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.runTitle, size: 11.5 },
          { text: L.runNote, size: 9.6, ...muted },
        ]}
      />
      {link(594, 616, 214, 'mint')}
      <SvgBox
        x={616}
        y={186}
        w={262}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.endTitle, size: 11.5 },
          { text: L.endNote, size: 9.6, ...muted },
        ]}
      />

      <SvgArrow id="bgtask-lanes" d="M 460 242 L 460 279 L 261 279 L 261 316" tone="amber" />
      <text x={472} y={282} fontSize={9.5} fill="var(--ni-muted)">
        {L.writeLabel}
      </text>

      <SvgBox
        x={186}
        y={318}
        w={150}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.appendTitle, size: 11.5 },
          { text: L.appendNote, size: 9.6, ...muted },
        ]}
      />
      {link(336, 362, 346, 'amber')}
      <SvgBox
        x={362}
        y={318}
        w={140}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.retainTitle, size: 11.5 },
          { text: L.retainNote, size: 9.6, ...muted },
        ]}
      />
      {link(502, 534, 346, 'amber')}
      <SvgBox
        x={534}
        y={318}
        w={150}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.pushTitle, size: 11.5 },
          { text: L.pushNote, size: 9.6, ...muted },
        ]}
      />
      {link(684, 712, 346, 'amber', true)}
      <line x1={693} y1={341} x2={703} y2={351} stroke="var(--ni-red)" strokeWidth={1.5} />
      <line x1={693} y1={351} x2={703} y2={341} stroke="var(--ni-red)" strokeWidth={1.5} />
      <text x={698} y={365} textAnchor="middle" fontSize={9.5} fill="var(--ni-red)">
        {L.dropLabel}
      </text>
      <SvgBox
        x={712}
        y={318}
        w={166}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.mergeTitle, size: 11.5 },
          { text: L.mergeNote, size: 9.6, ...muted },
        ]}
      />

      <SvgArrow id="bgtask-lanes" d="M 795 374 L 795 450 L 432 450 L 432 376" tone="mint" dashed />
      <text x={614} y={412} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
        {L.resume1}
      </text>
      <text x={614} y={428} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.resume2}
      </text>
    </FigureFrame>
  )
}

export function BgTaskEnvelopeReadFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '事件信封与读取',
      title: '一条信封字段的分工，与三层的三种读法',
      label:
        '事件信封七个字段 event_id、task_id、seq、type、occurred_at、schema_version、payload 的职责，状态层、事件层、传输层各自的存储与隔离规则，以及判断当前状态、展示时间线、游标失效后取快照三条读取路径',
      caption:
        '信封把去重键 event_id 与排序键 seq 分开：重试保持 event_id 不变，客户端按 seq 排序、按 event_id 去重，payload 只随 type 变化。下半部三条读取路径对应三种失败处理：查当前状态直接读状态层，看时间线从事件层经传输层送出，游标失效时先从状态层取 snapshot_seq 快照再补后续事件；传输层断开只清订阅，不回写状态层。',
      envLabel: '01 事件信封：先读统一字段，再按 type 解析 payload',
      fEventId: '全局唯一 · 去重',
      fTaskId: '归属 · 聚合',
      fSeq: '任务内递增',
      fType: '有限枚举',
      fOccurredAt: '服务端时间戳',
      fSchemaVersion: '滚动发布兼容',
      fPayload: '随 type 变化 · 大内容放引用',
      note1: 'event_id 与 seq 分开：重试保持 event_id 不变，seq 按写入顺序分配；客户端按 seq 排序、按 event_id 去重。',
      note2: 'schema_version 让旧页面忽略新增字段；删除字段先停写并保留解析分支，再在后续版本移除。',
      layersLabel: '02 三层的存储、失败处理与三条读取路径',
      stateTitle: '状态层',
      stateSub: '任务表 · 快照 · 租约',
      state1: '任务表：status · last_seq',
      state2: 'lease_owner · lease_until',
      state3: '快照：snapshot_seq · snapshot_ref',
      state4: '校验和 · 按步骤结束生成',
      eventTitle: '事件层',
      eventSub: '追加日志（Stream）',
      event1: 'seq 从 1 递增 · 单写者追加',
      event2: '保留 500 条/任务，或时间下界 1230 s',
      event3: '裁剪前：已有快照序号 ≥ 删除边界 C',
      event4: 'last_seq：先写日志、后补任务表',
      transportTitle: '传输层',
      transportSub: 'SSE · 心跳 · 游标',
      transport1: 'id = task_id:seq → Last-Event-ID',
      transport2: '心跳 : ping 每 15 s；50 s 判定断线',
      transport3: '断开只清订阅、释放缓冲区',
      transport4: '不回写状态层，也不写终态',
      path1Tag: '① 当前状态',
      path1: '判断当前状态：直接读状态层（任务表 status 与 last_seq），不重放事件历史。',
      path2Tag: '② 时间线',
      path2: '展示时间线：事件层按 seq 读信封，经传输层 SSE 送出，由浏览器合并。',
      path3Tag: '③ 游标失效',
      path3: '游标失效：先从状态层取快照（snapshot_seq），再从事件层补该序号之后的信封。',
      footer: '隔离规则：传输层断开只清订阅；事件写入失败可重试或停任务；状态层迁移失败时条件更新重读事实。',
    },
    {
      kicker: 'Envelope & read paths',
      title: 'One envelope, three layers, three read paths',
      label:
        'The seven envelope fields event_id, task_id, seq, type, occurred_at, schema_version, payload; what the state, event, and transport layers store and isolate; and three read paths for current state, timeline display, and stale-cursor snapshot rebuild',
      caption:
        'The envelope separates the dedup key event_id from the ordering key seq: retries keep event_id unchanged, clients sort by seq and deduplicate by event_id, and only payload varies by type. The three read paths below match three failure rules: read the state layer directly for current state, stream the event layer through the transport layer for the timeline, and fetch snapshot_seq from the state layer before backfilling events when a cursor is stale; a transport drop only clears the subscription and never writes back.',
      envLabel: '01 ENVELOPE: READ COMMON FIELDS, THEN PARSE payload BY type',
      fEventId: 'unique · dedup',
      fTaskId: 'owner · group',
      fSeq: 'sort · cursor',
      fType: 'finite enum',
      fOccurredAt: 'server timestamp',
      fSchemaVersion: 'rolling compat',
      fPayload: 'per type · large content as ref',
      note1:
        'event_id and seq are separate: retries keep event_id unchanged while seq follows write order; clients sort by seq and deduplicate by event_id.',
      note2:
        'schema_version lets cached pages ignore new fields; removing a field stops writes first, keeps the parsing branch, and drops it in a later release.',
      layersLabel: '02 THREE LAYERS, THEIR FAILURE RULES, AND THREE READ PATHS',
      stateTitle: 'State layer',
      stateSub: 'task row · snapshot · lease',
      state1: 'task row: status · last_seq',
      state2: 'lease_owner · lease_until',
      state3: 'snapshot: snapshot_seq · snapshot_ref',
      state4: 'checksum · per finished step',
      eventTitle: 'Event layer',
      eventSub: 'append-only log (Stream)',
      event1: 'seq from 1 · single-writer append',
      event2: 'retain 500/task or ≥1230 s',
      event3: 'trim only if snapshot_seq ≥ boundary C',
      event4: 'last_seq: log first, task row second',
      transportTitle: 'Transport layer',
      transportSub: 'SSE · heartbeat · cursor',
      transport1: 'id = task_id:seq → Last-Event-ID',
      transport2: 'heartbeat : ping 15 s; timeout 50 s',
      transport3: 'drop clears subscription + buffers',
      transport4: 'never writes task state or terminal',
      path1Tag: '① CURRENT STATE',
      path1: 'Current state: read the state layer directly (task status and last_seq); do not replay history.',
      path2Tag: '② TIMELINE',
      path2: 'Timeline: event layer reads envelopes by seq → transport layer SSE → browser merge.',
      path3Tag: '③ STALE CURSOR',
      path3: 'Cursor out of range: fetch snapshot_seq from the state layer, then backfill envelopes after that seq.',
      footer:
        'Isolation: transport drops clear only the subscription; failed event writes retry or stop the task; failed state transitions re-read the row.',
    },
  )

  const fields = [
    { x: 20, w: 150, name: 'event_id', role: L.fEventId },
    { x: 170, w: 96, name: 'task_id', role: L.fTaskId },
    { x: 266, w: 92, name: 'seq', role: L.fSeq },
    { x: 358, w: 92, name: 'type', role: L.fType },
    { x: 450, w: 120, name: 'occurred_at', role: L.fOccurredAt },
    { x: 570, w: 110, name: 'schema_version', role: L.fSchemaVersion },
    { x: 680, w: 200, name: 'payload', role: L.fPayload },
  ]

  const columns = [
    {
      x: 20,
      tone: 'mint' as FigureTone,
      title: L.stateTitle,
      sub: L.stateSub,
      lines: [L.state1, L.state2, L.state3, L.state4],
    },
    {
      x: 322,
      tone: 'amber' as FigureTone,
      title: L.eventTitle,
      sub: L.eventSub,
      lines: [L.event1, L.event2, L.event3, L.event4],
    },
    {
      x: 624,
      tone: 'muted' as FigureTone,
      title: L.transportTitle,
      sub: L.transportSub,
      lines: [L.transport1, L.transport2, L.transport3, L.transport4],
    },
  ]

  const paths = [
    { y: 338, tag: L.path1Tag, text: L.path1, tone: 'mint' as FigureTone },
    { y: 386, tag: L.path2Tag, text: L.path2, tone: 'amber' as FigureTone },
    { y: 434, tag: L.path3Tag, text: L.path3, tone: 'mint' as FigureTone },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={514}>
      <text x={20} y={26} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.envLabel}
      </text>

      {fields.map((field) => (
        <g key={field.name}>
          <rect x={field.x} y={42} width={field.w} height={50} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text
            x={field.x + field.w / 2}
            y={64}
            textAnchor="middle"
            fontSize={10.2}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {field.name}
          </text>
          <text x={field.x + field.w / 2} y={81} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
            {field.role}
          </text>
        </g>
      ))}

      <text x={20} y={112} fontSize={9.6} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={20} y={130} fontSize={9.6} fill="var(--ni-muted)">
        {L.note2}
      </text>

      <text x={20} y={162} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.layersLabel}
      </text>

      {columns.map((column) => (
        <g key={column.title}>
          <rect x={column.x} y={174} width={256} height={142} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={column.x} y={174} width={3} height={142} fill={FIGURE_COLOR[column.tone]} />
          <text x={column.x + 18} y={198} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
            {column.title}
          </text>
          <text x={column.x + 18} y={216} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {column.sub}
          </text>
          <line x1={column.x + 14} y1={226} x2={column.x + 242} y2={226} stroke="var(--ni-line-2)" />
          {column.lines.map((line, index) => (
            <text key={line} x={column.x + 14} y={244 + index * 17} fontSize={9.5} fill="var(--ni-ink)">
              {line}
            </text>
          ))}
        </g>
      ))}

      {paths.map((path) => (
        <g key={path.tag}>
          <rect x={20} y={path.y} width={158} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={20} y={path.y} width={3} height={40} fill={FIGURE_COLOR[path.tone]} />
          <text x={99} y={path.y + 24} textAnchor="middle" fontSize={10} fontWeight={500} fill="var(--ni-ink)">
            {path.tag}
          </text>
          <rect x={186} y={path.y} width={694} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text x={200} y={path.y + 24} fontSize={10.1} fill="var(--ni-ink)">
            {path.text}
          </text>
        </g>
      ))}

      <text x={20} y={494} fontSize={9.5} fill="var(--ni-muted)">
        {L.footer}
      </text>
    </FigureFrame>
  )
}
