import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for agent-ui-event-timeline-vnc.
 *
 * 1. AgentUiMessagePartsFigure — a message's four part types, attachment
 *    upload states and record fields, the 20 MB preview threshold, and the
 *    clientMessageId → messageId swap.
 * 2. AgentUiEnvelopeNormalizeFigure — SSE, WebSocket, and polling ingress
 *    converging on one six-field envelope, with the dead-letter branch, then
 *    dedup, merge, and component slices.
 * 3. AgentUiReconnectStateFigure — the five reconnect states, their triggers,
 *    backoff parameters, and the snapshot path out of gap.
 */

export function AgentUiMessagePartsFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '消息与附件',
      title: '一条消息的四种 parts、附件的上传状态与 20 MB 预览分界',
      label:
        '消息 parts 结构包含 text、toolRef、attachmentRef 与 error 四类片段；附件记录包含名称、MIME、大小、签名 URL 与缩略图状态，上传状态 uploading、ready、failed 独立维护；20 MB 为可配置的预览阈值，超过只提供下载入口；发送时 clientMessageId 替换为正式 messageId',
      caption:
        '消息用 parts 承载正文、工具引用、附件引用与错误字段：工具结果只留 callId 引用，附件在 ready 之前不会被消息引用。附件记录保存名称、MIME、大小、签名 URL 与缩略图状态，20 MB 是可配置的预览分界，超过后只提供下载入口；签名 URL 过期后由刷新接口重新签名。发送时客户端先用带独立前缀的 clientMessageId 建临时条目，服务端确认后替换为正式 messageId，滚动锚点绑定稳定逻辑键并做高度补偿。',
      partsHead: '01 一条消息的 parts 结构（按服务端序号排序）',
      msgTitle: '消息 messageId',
      msgOrder: '按服务端序号排序',
      parts: [
        {
          name: 'text · Markdown',
          desc: '正文文本，按 Markdown 渲染',
        },
        {
          name: 'toolRef · callId',
          desc: '只存 callId 引用，不拼进正文',
        },
        {
          name: 'attachmentRef · attachmentId',
          desc: '指向 attachmentId；uploading 完成后才挂上',
        },
        {
          name: 'error',
          desc: '附加错误字段，与消息状态分开维护',
        },
      ],
      attHead: '02 附件记录与上传状态',
      attTitle: '附件 attachmentId',
      attFields: '名称 · MIME · 大小 · 签名 URL · 缩略图状态',
      attSigned: '签名 URL 过期 → 刷新接口重新签名',
      stUploading: 'uploading',
      stReady: 'ready',
      stFailed: 'failed',
      stDone: '上传完成',
      stFail: '失败',
      stNote: 'ready 前消息不引用；failed 保留文件，可重试',
      limitHead: '03 下载与预览的分界：20 MB（可配置）',
      barLeft: '≤ 20 MB · 预览',
      barRight: '> 20 MB · 仅下载',
      limit1: '图片：缩略图 + 预留宽高；PDF、Markdown：图标 + 大小',
      limit2: '超过阈值只提供下载入口，不在浏览器内预览',
      swap1: '发送替换：clientMessageId（独立前缀）→ 服务端确认 → 正式 messageId',
      swap2: '临时条目替换时，滚动锚点绑定稳定逻辑键，条目高度变化做滚动补偿',
      swap3: '消息顺序由服务端序号决定；客户端发送状态与附件上传状态分开维护',
    },
    {
      kicker: 'Messages & attachments',
      title: 'Four message parts, the attachment upload states, and the 20 MB preview line',
      label:
        'Message parts hold text, toolRef, attachmentRef, and error; the attachment record carries name, MIME, size, signed URL, and thumbnail status, with upload states uploading, ready, and failed kept apart; 20 MB is the configurable preview threshold above which only a download entry appears; clientMessageId is swapped for the official messageId on acknowledgement',
      caption:
        'A message carries body text, tool references, attachment references, and an error field in its parts: tool results stay as a callId reference, and a message references an attachment only after it is ready. The attachment record keeps name, MIME, size, signed URL, and thumbnail status; 20 MB is a configurable preview threshold above which only a download entry appears, and an expired signed URL is re-signed through the refresh endpoint. On send, the client creates a temporary entry with a separately prefixed clientMessageId and swaps it for the official messageId after server acknowledgement, keeping the scroll anchor on a stable logical key with height compensation.',
      partsHead: '01 PARTS OF ONE MESSAGE (ORDERED BY SERVER SEQ)',
      msgTitle: 'Message messageId',
      msgOrder: 'ordered by server seq',
      parts: [
        {
          name: 'text · Markdown',
          desc: 'body text, rendered as Markdown',
        },
        {
          name: 'toolRef · callId',
          desc: 'stores a callId reference; result JSON is never parsed as Markdown',
        },
        {
          name: 'attachmentRef · attachmentId',
          desc: 'points to attachmentId; only attached after upload is ready',
        },
        {
          name: 'error',
          desc: 'error field, separate from message status',
        },
      ],
      attHead: '02 ATTACHMENT RECORD AND UPLOAD STATES',
      attTitle: 'Attachment attachmentId',
      attFields: 'name · MIME · size · signed URL · thumbnail',
      attSigned: 'expired signed URL → refresh endpoint re-signs',
      stUploading: 'uploading',
      stReady: 'ready',
      stFailed: 'failed',
      stDone: 'done',
      stFail: 'fail',
      stNote: 'not referenced until ready; failed keeps the file for retry',
      limitHead: '03 DOWNLOAD VS PREVIEW THRESHOLD: 20 MB (configurable)',
      barLeft: '≤ 20 MB · preview',
      barRight: '> 20 MB · download only',
      limit1: 'Images: thumbnail + reserved dimensions; PDF, Markdown: icon + size',
      limit2: 'over the threshold: download entry only, no in-browser preview',
      swap1: 'Send swap: clientMessageId (separate prefix) → server ack → official messageId',
      swap2: 'The scroll anchor binds to a stable logical key; height changes trigger scroll compensation',
      swap3: 'Message order comes from server seq; message send state and attachment upload state stay separate',
    },
  )

  const partTones: FigureTone[] = ['mint', 'muted', 'amber', 'red']

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={458}>
      <ArrowDefs id="agentui-parts" />

      <text x={20} y={28} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.partsHead}
      </text>

      <rect x={20} y={44} width={410} height={252} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={44} width={3} height={252} fill={FIGURE_COLOR.mint} />
      <text x={34} y={68} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.msgTitle}
      </text>
      <text x={416} y={68} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.msgOrder}
      </text>
      <line x1={34} y1={78} x2={416} y2={78} stroke="var(--ni-line-2)" />

      {L.parts.map((part, index) => {
        const y = 90 + index * 50
        return (
          <g key={part.name}>
            <rect x={34} y={y} width={382} height={42} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={34} y={y} width={3} height={42} fill={FIGURE_COLOR[partTones[index]]} />
            <text x={48} y={y + 16} fontSize={10} fill="var(--ni-ink)" className="art-fig-mono">
              {part.name}
            </text>
            <text x={48} y={y + 32} fontSize={9.5} fill="var(--ni-muted)">
              {part.desc}
            </text>
          </g>
        )
      })}

      <text x={450} y={28} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.attHead}
      </text>

      <rect x={450} y={44} width={430} height={76} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={450} y={44} width={3} height={76} fill={FIGURE_COLOR.mint} />
      <text x={464} y={66} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.attTitle}
      </text>
      <text x={464} y={85} fontSize={9.5} fill="var(--ni-ink)">
        {L.attFields}
      </text>
      <text x={464} y={103} fontSize={9.5} fill="var(--ni-muted)">
        {L.attSigned}
      </text>

      <rect x={450} y={130} width={430} height={104} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={450} y={130} width={3} height={104} fill={FIGURE_COLOR.amber} />
      {[
        { x: 464, w: 96, label: L.stUploading },
        { x: 610, w: 100, label: L.stReady },
        { x: 752, w: 114, label: L.stFailed },
      ].map((state, index) => (
        <g key={state.label}>
          <rect
            x={state.x}
            y={142}
            width={state.w}
            height={30}
            fill={index === 2 ? FIGURE_COLOR.red : index === 1 ? FIGURE_COLOR.mint : FIGURE_COLOR.amber}
            fillOpacity={0.2}
            stroke={index === 2 ? FIGURE_COLOR.red : index === 1 ? FIGURE_COLOR.mint : FIGURE_COLOR.amber}
            strokeOpacity={0.6}
          />
          <text
            x={state.x + state.w / 2}
            y={161.3}
            textAnchor="middle"
            fontSize={9.6}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {state.label}
          </text>
        </g>
      ))}
      <SvgArrow id="agentui-parts" d="M 562 157 L 606 157" tone="mint" />
      <text x={585} y={150} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.stDone}
      </text>
      <SvgArrow id="agentui-parts" d="M 512 173 L 512 183 L 809 183 L 809 176" tone="red" />
      <text x={660} y={196} textAnchor="middle" fontSize={9.5} fill="var(--ni-red)">
        {L.stFail}
      </text>
      <text x={464} y={218} fontSize={9.5} fill="var(--ni-muted)">
        {L.stNote}
      </text>

      <rect x={450} y={244} width={430} height={102} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={450} y={244} width={3} height={102} fill={FIGURE_COLOR.amber} />
      <text x={464} y={264} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.limitHead}
      </text>
      <rect
        x={464}
        y={274}
        width={270}
        height={18}
        fill={FIGURE_COLOR.mint}
        fillOpacity={0.22}
        stroke={FIGURE_COLOR.mint}
        strokeOpacity={0.6}
      />
      <rect
        x={734}
        y={274}
        width={132}
        height={18}
        fill={FIGURE_COLOR.amber}
        fillOpacity={0.22}
        stroke={FIGURE_COLOR.amber}
        strokeOpacity={0.6}
      />
      <text x={474} y={286.8} fontSize={9.5} fill="var(--ni-ink)">
        {L.barLeft}
      </text>
      <text x={800} y={286.8} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.barRight}
      </text>
      <text x={464} y={312} fontSize={9.5} fill="var(--ni-ink)">
        {L.limit1}
      </text>
      <text x={464} y={330} fontSize={9.5} fill="var(--ni-muted)">
        {L.limit2}
      </text>

      <rect x={20} y={356} width={860} height={82} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={356} width={3} height={82} fill={FIGURE_COLOR.muted} />
      <text x={34} y={380} fontSize={9.9} fill="var(--ni-ink)">
        {L.swap1}
      </text>
      <text x={34} y={398} fontSize={9.6} fill="var(--ni-ink)">
        {L.swap2}
      </text>
      <text x={34} y={416} fontSize={9.6} fill="var(--ni-muted)">
        {L.swap3}
      </text>
    </FigureFrame>
  )
}

export function AgentUiEnvelopeNormalizeFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '传输分帧与信封',
      title: '三条传输通道，一种六字段信封，两处分流',
      label:
        'SSE 帧、WebSocket 帧与轮询快照三条入口进入同一个归一化层，统一为 id、seq、type、taskId、ts、payload 六字段信封；id 或 seq 缺失才拒绝，坏事件进入有界 dead-letter 队列；之后按 event.id 去重、按稳定键合并、组件按 id 取切片',
      caption:
        'SSE 帧按行解析、WebSocket 在 101 Switching Protocols 之后收发消息帧、轮询作为推送不可用时的兜底，三条路径进入同一个归一化层，统一收敛为含 id、seq、type、taskId、ts 与 payload 的六字段信封。归一化只做校验、补默认值与单位归一：只有 id 或 seq 缺失才拒绝，坏事件写入有界 dead-letter 队列而不阻塞整条流；之后的去重按 event.id 与游标判定，合并按实体稳定键归约，组件按 id 取切片，不再接触原始报文。',
      cardTitles: ['SSE 帧', 'WebSocket 帧', '轮询快照（兜底）'],
      sseLines: ['event: step.completed', 'data: {…}', 'id: 42 → Last-Event-ID'],
      wsLines: ['Upgrade: websocket', '101 Switching Protocols', '双向消息帧'],
      pollLines: ['GET 快照 + 增量分页', 'WebSocket 之外的兜底通道', '字段命名可不同，归一后同构'],
      normTitle: '归一化（仅做三件事）',
      norm1: '① 校验必填：只有 id 或 seq 缺失才拒绝',
      norm2: '② 补默认值：type→unknown · ts→接收时间 · payload→{}',
      norm3: '③ 单位归一：时间统一为 Unix 毫秒',
      dlTitle: 'dead-letter 队列',
      dlNote: '有界 · 不阻塞整条流',
      dlArrow: '坏事件',
      envHead: '02 统一信封：六个字段（归一化只输出合法信封）',
      envFields: [
        { name: 'id', role: '全局唯一 · 去重' },
        { name: 'seq', role: '递增 · 排序/游标' },
        { name: 'type', role: '领域事件名' },
        { name: 'taskId', role: '路由 · 隔离' },
        { name: 'ts', role: '服务端毫秒 · 显示' },
        { name: 'payload', role: '类型各自字段' },
      ],
      stage1: '去重：event.id；seq ≤ cursor 丢弃',
      stage2: '合并：按稳定键归约，终态优先',
      stage3: '组件：按 id 取切片，不碰原始帧',
      foot: '同一组原始样例可以测试 SSE、WebSocket 与轮询三条路径；任一通道改协议，改动止于归一化边界。',
    },
    {
      kicker: 'Framing & envelope',
      title: 'Three transports, one six-field envelope, two branches',
      label:
        'SSE frames, WebSocket frames, and polling snapshots enter the same normalization layer and converge on a six-field envelope: id, seq, type, taskId, ts, payload. Only a missing id or seq is rejected, and bad events enter a bounded dead-letter queue; then dedup uses event.id, merge reduces by stable keys, and components read slices by id',
      caption:
        'SSE frames parse line by line, WebSocket exchanges message frames after 101 Switching Protocols, and polling is the fallback when push is blocked; all three enter the same normalization layer and converge on a six-field envelope: id, seq, type, taskId, ts, payload. Normalization only validates, fills defaults, and unifies units: it rejects an event only when id or seq is missing, and routes bad events to a bounded dead-letter queue without blocking the stream; deduplication then uses event.id and the cursor, merge reduces by stable entity keys, and components read slices by id without touching raw frames.',
      cardTitles: ['SSE frame', 'WebSocket frame', 'Polling snapshot (fallback)'],
      sseLines: ['event: step.completed', 'data: {…}', 'id: 42 → Last-Event-ID'],
      wsLines: ['Upgrade: websocket', '101 Switching Protocols', 'bidirectional message frames'],
      pollLines: ['GET snapshot + paged events', 'fallback when push is blocked', 'normalizes to the same envelope'],
      normTitle: 'Normalization (three jobs only)',
      norm1: '① validate: reject only when id or seq is missing',
      norm2: '② defaults: type→unknown · ts→receive time · payload→{}',
      norm3: '③ units: timestamps as Unix milliseconds',
      dlTitle: 'dead-letter queue',
      dlNote: 'bounded · stream keeps going',
      dlArrow: 'bad',
      envHead: '02 UNIFIED ENVELOPE: SIX FIELDS (NORMALIZATION OUTPUTS ONLY LEGAL ENVELOPES)',
      envFields: [
        { name: 'id', role: 'unique · dedup' },
        { name: 'seq', role: 'order · cursor' },
        { name: 'type', role: 'domain event name' },
        { name: 'taskId', role: 'route · isolate' },
        { name: 'ts', role: 'server ms · display' },
        { name: 'payload', role: 'fields per type' },
      ],
      stage1: 'Dedup: event.id; seq ≤ cursor dropped',
      stage2: 'Merge: stable key, terminal state wins',
      stage3: 'Components: slice by id, no raw frames',
      foot: 'One raw fixture set can test all three paths; a protocol change stops at the normalization boundary.',
    },
  )

  const cards = [
    {
      x: 20,
      title: L.cardTitles[0],
      lines: L.sseLines,
      mono: [true, true, true],
      tone: 'muted' as FigureTone,
    },
    {
      x: 315,
      title: L.cardTitles[1],
      lines: L.wsLines,
      mono: [true, true, false],
      tone: 'mint' as FigureTone,
    },
    {
      x: 610,
      title: L.cardTitles[2],
      lines: L.pollLines,
      mono: [false, false, false],
      tone: 'amber' as FigureTone,
    },
  ]

  const envCells = [
    { x: 20, w: 156 },
    { x: 176, w: 118 },
    { x: 294, w: 140 },
    { x: 434, w: 116 },
    { x: 550, w: 140 },
    { x: 690, w: 190 },
  ]

  const stages = [
    { title: L.stage1, tone: 'mint' as FigureTone },
    { title: L.stage2, tone: 'mint' as FigureTone },
    { title: L.stage3, tone: 'amber' as FigureTone },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={494}>
      <ArrowDefs id="agentui-envelope" />

      {cards.map((card) => (
        <g key={card.title}>
          <rect x={card.x} y={52} width={270} height={84} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={card.x} y={52} width={3} height={84} fill={FIGURE_COLOR[card.tone]} />
          <text x={card.x + 14} y={74} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
            {card.title}
          </text>
          {card.lines.map((line, index) => (
            <text
              key={line}
              x={card.x + 14}
              y={93 + index * 15}
              fontSize={9.5}
              fill="var(--ni-muted)"
              className={card.mono[index] ? 'art-fig-mono' : undefined}
            >
              {line}
            </text>
          ))}
        </g>
      ))}

      <SvgArrow id="agentui-envelope" d="M 155 136 L 318 168" tone="muted" />
      <SvgArrow id="agentui-envelope" d="M 450 136 L 450 168" tone="muted" />
      <SvgArrow id="agentui-envelope" d="M 745 136 L 582 168" tone="muted" />

      <rect x={250} y={170} width={400} height={102} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={250} y={170} width={3} height={102} fill={FIGURE_COLOR.mint} />
      <text x={264} y={194} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.normTitle}
      </text>
      <line x1={264} y1={204} x2={636} y2={204} stroke="var(--ni-line-2)" />
      <text x={264} y={222} fontSize={9.5} fill="var(--ni-ink)">
        {L.norm1}
      </text>
      <text x={264} y={239} fontSize={9.5} fill="var(--ni-ink)">
        {L.norm2}
      </text>
      <text x={264} y={256} fontSize={9.5} fill="var(--ni-ink)">
        {L.norm3}
      </text>

      <SvgArrow id="agentui-envelope" d="M 652 232 L 696 232" tone="amber" />
      <text x={674} y={223} textAnchor="middle" fontSize={9.5} fill="var(--ni-amber)">
        {L.dlArrow}
      </text>
      <rect x={700} y={202} width={180} height={60} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={700} y={202} width={3} height={60} fill={FIGURE_COLOR.red} />
      <text x={714} y={226} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.dlTitle}
      </text>
      <text x={714} y={245} fontSize={9.5} fill="var(--ni-muted)">
        {L.dlNote}
      </text>

      <text x={20} y={294} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.envHead}
      </text>
      <SvgArrow id="agentui-envelope" d="M 450 272 L 450 302" tone="mint" />

      {envCells.map((cell, index) => (
        <g key={L.envFields[index].name}>
          <rect x={cell.x} y={304} width={cell.w} height={68} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text
            x={cell.x + cell.w / 2}
            y={330}
            textAnchor="middle"
            fontSize={10.4}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {L.envFields[index].name}
          </text>
          <text x={cell.x + cell.w / 2} y={351} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
            {L.envFields[index].role}
          </text>
        </g>
      ))}

      <SvgArrow id="agentui-envelope" d="M 98 372 L 98 396" tone="muted" />

      {stages.map((stage, index) => {
        const x = 20 + index * 300
        const w = index === 2 ? 260 : 280
        return (
          <g key={stage.title}>
            <rect x={x} y={398} width={w} height={54} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={398} width={3} height={54} fill={FIGURE_COLOR[stage.tone]} />
            <text x={x + w / 2} y={429.5} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
              {stage.title}
            </text>
          </g>
        )
      })}
      <SvgArrow id="agentui-envelope" d="M 302 425 L 316 425" tone="muted" />
      <SvgArrow id="agentui-envelope" d="M 602 425 L 616 425" tone="muted" />

      <text x={20} y={474} fontSize={9.5} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}

export function AgentUiReconnectStateFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '重连状态机',
      title: '五种连接状态、三条退出路径，以及退避参数',
      label:
        '连接状态机包含 connecting、open、reconnecting、gap、closed 五种状态：首次打开进入 connecting，建立成功到 open；瞬时失败进入 reconnecting，按 1 秒起点、每次乘 2、上限 30 秒、抖动 0–500 ms 退避重连；401、403、404 与终态进入 closed；游标过旧或序号跳变进入 gap，拉取快照后回到 open',
      caption:
        '连接状态集中在控制器里，UI 只读取五种状态：首次打开进入 connecting，建立成功后 open；瞬时失败进入 reconnecting，按 1 秒起点、每次乘 2、上限 30 秒、叠加 0 到 500 毫秒抖动退避，连接成功并收到有效事件后重置；401、403、404 等永久错误与任务终态进入 closed，不自动重试。游标早于保留窗口或序号跳变时进入 gap，缓冲事件并拉取快照，快照落地后回到 open 续传。',
      topNote: '状态迁移只由控制器完成，UI 只读取状态',
      entry: '首次打开或切换任务',
      stConnecting: 'connecting',
      conn1: '首次打开或切换任务',
      conn2: '拉快照并建立连接',
      stOpen: 'open',
      open1: '连接可用 · 实时渲染',
      open2: '处理事件、推进游标',
      open3: 'UI 只读状态，不自行决策',
      stGap: 'gap',
      gap1: '游标过旧或序号跳变',
      gap2: '缓冲事件、拉取快照',
      gap3: '快照落地后续传',
      stReconnecting: 'reconnecting',
      reconn1: '退避后重连，不跳过状态机',
      stClosed: 'closed',
      closed1: '清理连接、定时器与监听',
      connected: '建立成功',
      toGap: '缺口或游标过旧',
      resume: '快照落地后续传',
      transient1: '瞬时失败 · 断开',
      transient2: '5xx · 网络失败',
      reconnOk1: '重连成功并收到有效事件',
      reconnOk2: '重置退避与尝试次数',
      permanent: '401 / 403 / 404',
      noRetry: '不自动重试',
      toClosed: '终态 / 主动关闭',
      backoff: '退避：1 s 起 · 每次 ×2 · 上限 30 s · 抖动 0–500 ms',
    },
    {
      kicker: 'Reconnect state machine',
      title: 'Five connection states, three exits, and the backoff parameters',
      label:
        'Connection state machine with connecting, open, reconnecting, gap, and closed: first open enters connecting and success reaches open; transient failures enter reconnecting with backoff from 1 s, doubling to a 30 s cap plus 0–500 ms jitter; 401, 403, 404 and terminal states go to closed; a stale cursor or sequence jump enters gap and fetches a snapshot before returning to open',
      caption:
        'Connection state lives in the controller, and the UI only reads five states: first open enters connecting and success reaches open; a transient failure enters reconnecting with backoff starting at 1 s, doubling each time to a 30 s cap plus 0 to 500 ms of jitter, reset once a connection succeeds and a valid event arrives; permanent errors such as 401, 403, and 404 and terminal task states enter closed without auto-retry. A cursor older than the retention window or a sequence jump enters gap, buffers events, and fetches a snapshot, then returns to open once the snapshot lands.',
      topNote: 'ONLY THE CONTROLLER MOVES STATES; THE UI ONLY READS THEM',
      entry: 'first open or switch task',
      stConnecting: 'connecting',
      conn1: 'first open or task switch',
      conn2: 'fetch snapshot, connect',
      stOpen: 'open',
      open1: 'live: render, advance cursor',
      open2: 'events applied by seq',
      open3: 'UI only reads this state',
      stGap: 'gap',
      gap1: 'stale cursor or seq jump',
      gap2: 'buffer events, fetch snapshot',
      gap3: 'resume after snapshot',
      stReconnecting: 'reconnecting',
      reconn1: 'backoff, then retry via the machine',
      stClosed: 'closed',
      closed1: 'clear socket, timers, listeners',
      connected: 'connected',
      toGap: 'gap or stale cursor',
      resume: 'resume after snapshot',
      transient1: 'drop · 5xx',
      transient2: 'network error',
      reconnOk1: 'reconnect OK + valid event',
      reconnOk2: 'reset backoff + attempts',
      permanent: '401 / 403 / 404',
      noRetry: 'no auto-retry',
      toClosed: 'terminal / user close',
      backoff: 'Backoff: 1 s start · ×2 · 30 s cap · jitter 0–500 ms',
    },
  )

  const stateBox = (x: number, y: number, w: number, h: number, title: string, lines: string[], tone: FigureTone) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={x} y={y} width={3} height={h} fill={FIGURE_COLOR[tone]} />
      <text x={x + 14} y={y + 22} fontSize={11.8} fill="var(--ni-ink)" className="art-fig-mono">
        {title}
      </text>
      {lines.map((line, index) => (
        <text
          key={line}
          x={x + 14}
          y={y + 43 + index * 18}
          fontSize={9.5}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}
    </g>
  )

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={404}>
      <ArrowDefs id="agentui-reconnect" />

      <text x={20} y={26} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topNote}
      </text>

      <SvgArrow id="agentui-reconnect" d="M 105 112 L 105 142" tone="mint" />
      <text x={116} y={128} fontSize={9.5} fill="var(--ni-muted)">
        {L.entry}
      </text>

      {stateBox(20, 144, 176, 76, L.stConnecting, [L.conn1, L.conn2], 'muted')}
      {stateBox(310, 138, 210, 98, L.stOpen, [L.open1, L.open2, L.open3], 'mint')}
      {stateBox(680, 138, 200, 98, L.stGap, [L.gap1, L.gap2, L.gap3], 'amber')}
      {stateBox(330, 292, 230, 64, L.stReconnecting, [L.reconn1], 'amber')}
      {stateBox(680, 292, 200, 64, L.stClosed, [L.closed1], 'red')}

      <SvgArrow id="agentui-reconnect" d="M 198 172 L 306 172" tone="mint" />
      <text x={252} y={163} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.connected}
      </text>

      <SvgArrow id="agentui-reconnect" d="M 522 164 L 676 164" tone="amber" />
      <text x={600} y={155} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.toGap}
      </text>
      <SvgArrow id="agentui-reconnect" d="M 678 204 L 524 204" tone="mint" />
      <text x={600} y={221} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.resume}
      </text>

      <SvgArrow id="agentui-reconnect" d="M 390 236 L 390 290" tone="amber" />
      <text x={402} y={256} fontSize={9.5} fill="var(--ni-muted)">
        {L.transient1}
      </text>
      <text x={402} y={270} fontSize={9.5} fill="var(--ni-muted)">
        {L.transient2}
      </text>

      <SvgArrow id="agentui-reconnect" d="M 328 324 L 286 324 L 286 214 L 306 214" tone="mint" />
      <text x={276} y={246} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.reconnOk1}
      </text>
      <text x={276} y={262} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.reconnOk2}
      </text>

      <SvgArrow id="agentui-reconnect" d="M 562 324 L 676 324" tone="red" />
      <text x={620} y={297} textAnchor="middle" fontSize={9.5} fill="var(--ni-red)" className="art-fig-mono">
        {L.permanent}
      </text>
      <text x={620} y={311} textAnchor="middle" fontSize={9.5} fill="var(--ni-red)">
        {L.noRetry}
      </text>

      <SvgArrow id="agentui-reconnect" d="M 512 236 L 512 274 L 700 274 L 700 290" tone="muted" />
      <text x={606} y={261} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.toClosed}
      </text>

      <text x={445} y={380} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.backoff}
      </text>
    </FigureFrame>
  )
}
