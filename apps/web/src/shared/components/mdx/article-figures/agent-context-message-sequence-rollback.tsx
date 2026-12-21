import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for agent-context-message-sequence-rollback.
 *
 * 1. CtxSeqWindowRetentionFigure — message layout near the front/end and retention rules for four sources.
 * 2. CtxSeqRollbackRoundFigure — seq 1–9 worked rollback: enqueue, wait, truncate whole round r3, append seq 9, replay.
 * 3. CtxSeqCompactionMathFigure — 128K budget with three trigger tiers and the 5.2 compression arithmetic.
 */

export function CtxSeqWindowRetentionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '上下文版式',
      title: '四类来源各留多久：靠前放约束，末尾留原文',
      label:
        '上下文消息序列的版式与四类来源的保留方式：稳定约束与计划摘要放在靠前位置，最近 6–10 轮工具观察原文留在末尾，更早轮次转摘要或冷存储，附件只保留文件 id、哈希与元数据',
      caption:
        '上半部分按消息顺序摆放四类内容：系统规则与计划摘要放在靠前位置，更早轮次进入摘要或冷存储，长上下文中部的信息利用通常弱于开头和结尾，最近 6 到 10 轮原文留在末尾，批处理任务可从 2 到 4 轮起步。下半部分列出四类来源的保留方式与生命周期：系统规则每轮原样保留，计划只留结论与未决问题并控制在大约 2,000 token 以内，工具观察按轮次成组淘汰并把截断标志写回结果，附件在消息中只存引用。',
      topLabel: '01 消息序列的版式与注意力的两个好位置',
      blocks: [
        { a: '系统规则', b: '计划摘要（靠前）' },
        { a: '更早轮次', b: '摘要或冷存储，按 seq 回查' },
        { a: '长上下文中部', b: '信息利用较弱' },
        { a: '最近 6–10 轮原文（末尾）', b: '批处理任务 2–4 轮' },
      ],
      topNote: 'Lost in the Middle：关键数字放在开头约束或末尾最近轮次，不要依赖中段深处保存。',
      tableLabel: '02 四类来源的保留方式与生命周期',
      colSource: '来源',
      colKeep: '保留方式',
      colLife: '生命周期',
      rows: [
        {
          name: '系统规则',
          sub: '原文不压缩',
          keep1: '身份、工具与输出格式',
          keep2: '每轮请求原样保留',
          life1: '整个任务期间不变',
          life2: '',
        },
        {
          name: '计划（Planner）',
          sub: '版本化',
          keep1: '只留结论与未决问题，不存原始输出',
          keep2: '起始预算约 2,000 token',
          life1: '随步骤推进更新',
          life2: '旧版本只读保留',
        },
        {
          name: '工具观察（ReAct）',
          sub: '按轮次成组',
          keep1: '最近 6–10 轮原文（交互式）；批处理 2–4 轮',
          keep2: '更早轮次转摘要或冷存储；截断标志写回结果',
          life1: '超过上限从最旧轮次淘汰',
          life2: '错误消息保留原文',
        },
        {
          name: '附件',
          sub: '只存引用',
          keep1: '消息里只放文件 id、哈希与元数据',
          keep2: '正文留在对象存储，压缩不改变引用',
          life1: '随文件生命周期同步',
          life2: '任务结束路径失效',
        },
      ],
    },
    {
      kicker: 'Context layout',
      title: 'How long each source stays: constraints first, raw turns last',
      label:
        'Layout of the message sequence and retention for four sources: stable constraints and plan summaries sit near the front, the latest 6–10 raw tool turns stay at the end, older turns become summaries or cold storage, and attachments keep only file id, hash, and metadata',
      caption:
        'The top half arranges four kinds of content along the message sequence: system rules and the plan summary sit near the front, older turns move into summaries or cold storage, the middle of a long context is used less well than the beginning and end, and the latest 6 to 10 raw turns stay at the end, starting from 2 to 4 for batch tasks. The bottom half lists retention and lifecycle: system rules stay verbatim in every request; the plan keeps only conclusions and open questions within about 2,000 tokens; tool observations are evicted by whole turns with the truncation flag written back into the result; attachments are stored as references only.',
      topLabel: '01 MESSAGE LAYOUT AND THE TWO GOOD POSITIONS FOR ATTENTION',
      blocks: [
        { a: 'System rules', b: 'Plan summary (front)' },
        { a: 'Older turns', b: 'Summary or cold storage (by seq)' },
        { a: 'Middle of long context', b: 'weaker information use' },
        { a: 'Last 6–10 turns verbatim (end)', b: 'batch tasks: start with 2–4' },
      ],
      topNote:
        'Lost in the Middle: keep key numbers in front constraints or the final recent turns, not deep in the middle.',
      tableLabel: '02 RETENTION AND LIFECYCLE OF THE FOUR SOURCES',
      colSource: 'Source',
      colKeep: 'How it is kept',
      colLife: 'Lifecycle',
      rows: [
        {
          name: 'System rules',
          sub: 'verbatim, never compressed',
          keep1: 'Identity, tools, output format',
          keep2: 'kept verbatim in every request',
          life1: 'unchanged for the whole task',
          life2: '',
        },
        {
          name: 'Plan (Planner)',
          sub: 'versioned',
          keep1: 'Conclusions and open questions only; no raw tool output',
          keep2: 'starting budget about 2,000 tokens',
          life1: 'updated as steps advance',
          life2: 'old versions kept read-only',
        },
        {
          name: 'Tool observations (ReAct)',
          sub: 'grouped by turn',
          keep1: 'last 6–10 turns verbatim (interactive); 2–4 for batch',
          keep2: 'older turns summarized or cold-stored; truncation flag kept',
          life1: 'evict oldest turns past the cap',
          life2: 'error messages kept verbatim',
        },
        {
          name: 'Attachments',
          sub: 'references only',
          keep1: 'only file id, hash, and metadata in messages',
          keep2: 'body stays in object storage; compression keeps references',
          life1: 'follows file lifecycle',
          life2: 'sandbox path expires at task end',
        },
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={470}>
      <text x={20} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLabel}
      </text>

      <rect
        x={20}
        y={44}
        width={220}
        height={76}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={130} y={74} textAnchor="middle" fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.blocks[0].a}
      </text>
      <text x={130} y={95} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
        {L.blocks[0].b}
      </text>

      <rect x={240} y={44} width={230} height={76} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={355} y={74} textAnchor="middle" fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.blocks[1].a}
      </text>
      <text x={355} y={95} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.blocks[1].b}
      </text>

      <rect
        x={470}
        y={44}
        width={180}
        height={76}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <text x={560} y={74} textAnchor="middle" fontSize={10.6} fontWeight={500} fill="var(--ni-amber)">
        {L.blocks[2].a}
      </text>
      <text x={560} y={95} textAnchor="middle" fontSize={9.6} fill="var(--ni-amber)">
        {L.blocks[2].b}
      </text>

      <rect
        x={650}
        y={44}
        width={230}
        height={76}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={765} y={74} textAnchor="middle" fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
        {L.blocks[3].a}
      </text>
      <text x={765} y={95} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
        {L.blocks[3].b}
      </text>

      <text x={20} y={142} fontSize={9.7} fill="var(--ni-muted)">
        {L.topNote}
      </text>

      <text x={20} y={176} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.tableLabel}
      </text>
      <text x={34} y={200} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colSource}
      </text>
      <text x={206} y={200} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colKeep}
      </text>
      <text x={616} y={200} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.colLife}
      </text>

      {L.rows.map((row, index) => {
        const y = 212 + index * 60
        return (
          <g key={row.name}>
            <rect x={20} y={y} width={860} height={54} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={34} y={y + 22} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
              {row.name}
            </text>
            <text x={34} y={y + 40} fontSize={9.5} fill="var(--ni-muted)">
              {row.sub}
            </text>
            <text x={206} y={y + 22} fontSize={9.7} fill="var(--ni-ink)">
              {row.keep1}
            </text>
            <text x={206} y={y + 40} fontSize={9.7} fill="var(--ni-muted)">
              {row.keep2}
            </text>
            <text x={616} y={y + 22} fontSize={9.6} fill="var(--ni-ink)">
              {row.life1}
            </text>
            {row.life2 ? (
              <text x={616} y={y + 40} fontSize={9.6} fill="var(--ni-muted)">
                {row.life2}
              </text>
            ) : null}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function CtxSeqRollbackRoundFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '整轮回滚',
      title: '用户插入后的回滚：seq 1–8 里只丢弃整轮 r3',
      label:
        '用户插入后的回滚时间线：seq 1 到 8 分成初始、r1、r2、r3，用户在第 2 步后插入“只看最近 12 个月”，等 r3 落地后按整轮丢弃 seq 7 与 8，追加 seq 9 并重放',
      caption:
        '这是第 8 章示例的回滚路径：用户在第 2 步后发送“只看最近 12 个月”，此时第 3 步的分群查询仍在执行；插入先入队，等 seq 7–8 落地后按 round id 截断整轮，保留 seq 1–6，丢弃的 2 条消息合计 2,000 token，排队的用户消息作为新 turn 追加为 seq 9（约 100 token），序列占用净下降约 1,900 token；被丢弃轮次若含副作用，由补偿表单独处理，重放使用新的调用 id。',
      top1: '插入时机：第 2 步后用户发送“只看最近 12 个月”，此时 r3（seq 7–8）仍在途',
      top2: '顺序：先入队（原文、优先级、客户端 id）→ 等 r3 落地或超时 → 用 round id 定位边界',
      stripLabel: '回滚前：seq 1–8（每轮 2 条 × 1,000 = 2,000 token）',
      stripNote: '红框 = 整轮 r3（seq 7–8），软删除或归档',
      cells: [
        ['seq 1', 'user', '初始', '目标+约束'],
        ['seq 2', 'assistant', '初始', '计划 v1'],
        ['seq 3', 'assistant', 'r1 · call_1', 'read_csv'],
        ['seq 4', 'tool', 'r1 · 结果', '结构预览'],
        ['seq 5', 'assistant', 'r2 · call_2', '全量聚合'],
        ['seq 6', 'tool', 'r2 · 结果', '聚合值'],
        ['seq 7', 'assistant', 'r3 · call_3', '分群聚合'],
        ['seq 8', 'tool', 'r3 · 结果', '分群结果'],
      ],
      brackets: ['初始 turn', 'r1', 'r2', 'r3'],
      panelA: {
        title: '保留 · seq 1–6',
        lines: ['初始目标/计划 + 两轮已完成调用', '6 条 × 1,000 = 6,000 token', '已完成步骤直接引用 Planner'],
      },
      panelB: {
        title: '丢弃 · seq 7–8（整轮 r3）',
        lines: [
          'call_3 与其结果成组截掉',
          '2 条 × 1,000 = 2,000 token',
          '软删除或归档，不回填 seq 号',
          '回滚事件记原因、目标 seq、round id',
        ],
      },
      panelC: {
        title: '新边界 · seq 9 起重放',
        lines: [
          'seq 9：用户插入（≈100 token）',
          '计划 v2；call_4、call_5 重新生成',
          '业务幂等键沿用原任务 id',
          '旧 seq 7–8 只读，不重新激活',
        ],
      },
      warnTitle: '反例：为什么必须按整轮截断',
      warns: [
        '只删 tool 结果 → 调用没有结果',
        '只删 assistant 调用 → 留下孤儿结果',
        '在途结果若在截断后到达，也会成为孤儿',
      ],
      noteTitle: '净变化与重放约束',
      notes: [
        '净下降约 1,900 token：−2,000 + 100',
        '回滚改变前缀，该点后的缓存需重新计算',
        '副作用进补偿表：写文件、调 API、发通知不能靠删消息撤销',
      ],
    },
    {
      kicker: 'Whole-round rollback',
      title: 'Rollback after user insertion: only round r3 leaves seq 1–8',
      label:
        'Rollback timeline after a user insertion: seq 1 to 8 split into initial, r1, r2, and r3; the user inserts “last 12 months only” after step 2; once r3 lands, seq 7 and 8 are discarded as one whole round, seq 9 is appended, and replay starts',
      caption:
        'This is the rollback path from the Chapter 8 example: the user sends “last 12 months only” after step 2 while the step-3 grouped query is still running. The insertion queues first; after seq 7–8 land, rollback truncates the whole round by round id, keeps seq 1–6, discards 2 messages totaling 2,000 tokens, and appends the queued user message as a new turn at seq 9 (about 100 tokens), a net drop of about 1,900 tokens. Side effects of the dropped round go to the compensation table, and replay uses new call ids.',
      top1: 'Timing: after step 2 the user sends “last 12 months only” while r3 (seq 7–8) is still in flight',
      top2: 'Order: enqueue first (text, priority, client id) → wait for r3 to land or time out → locate the boundary by round id',
      stripLabel: 'Before rollback: seq 1–8 (2 messages per round × 1,000 = 2,000 tokens)',
      stripNote: 'Red box = whole round r3 (seq 7–8)',
      cells: [
        ['seq 1', 'user', 'initial', 'goal+rules'],
        ['seq 2', 'assistant', 'initial', 'plan v1'],
        ['seq 3', 'assistant', 'r1 · call_1', 'read_csv'],
        ['seq 4', 'tool', 'r1 · result', 'columns'],
        ['seq 5', 'assistant', 'r2 · call_2', 'full query'],
        ['seq 6', 'tool', 'r2 · result', 'aggregate'],
        ['seq 7', 'assistant', 'r3 · call_3', 'by group'],
        ['seq 8', 'tool', 'r3 · result', 'groups'],
      ],
      brackets: ['initial turn', 'r1', 'r2', 'r3'],
      panelA: {
        title: 'Kept · seq 1–6',
        lines: [
          'Initial goal/plan + two completed calls',
          '6 messages × 1,000 = 6,000 tokens',
          'Completed steps reference Planner directly',
        ],
      },
      panelB: {
        title: 'Discarded · seq 7–8 (round r3)',
        lines: [
          'call_3 and its result cut as a group',
          '2 messages × 1,000 = 2,000 tokens',
          'Soft-deleted or archived; no seq backfill',
          'Event: reason, target seq, round id',
        ],
      },
      panelC: {
        title: 'New boundary · replay from seq 9',
        lines: [
          'seq 9: user insertion (≈100 tokens)',
          'plan v2; new call_4 and call_5 ids',
          'business idempotency key keeps task id',
          'old seq 7–8 stay read-only',
        ],
      },
      warnTitle: 'Counterexample: why whole rounds must go',
      warns: [
        'Delete one tool result → a call with no result',
        'Delete the assistant call → an orphan result',
        'A late in-flight result after truncation is also orphaned',
      ],
      noteTitle: 'Net change and replay constraints',
      notes: [
        'Net drop about 1,900 tokens: −2,000 + 100',
        'Rollback changes the prefix; cache after it recomputes',
        'Side effects go to a compensation table, not message deletion',
      ],
    },
  )

  const panels = [
    { x: 20, w: 280, data: L.panelA, stripe: 'var(--ni-mint)', tone: 'var(--ni-mint)' },
    { x: 316, w: 280, data: L.panelB, stripe: 'var(--ni-red)', tone: 'var(--ni-red)' },
    { x: 612, w: 268, data: L.panelC, stripe: 'var(--ni-mint)', tone: 'var(--ni-mint)' },
  ]
  const groups = [
    { x1: 20, x2: 216, label: L.brackets[0] },
    { x1: 224, x2: 420, label: L.brackets[1] },
    { x1: 428, x2: 624, label: L.brackets[2] },
    { x1: 632, x2: 828, label: L.brackets[3] },
  ]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={520}>
      <ArrowDefs id="ctxseq-rollback" />

      <rect x={20} y={20} width={860} height={44} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect x={20} y={20} width={3} height={44} fill="var(--ni-amber)" />
      <text x={34} y={39} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.top1}
      </text>
      <text x={34} y={56} fontSize={9.6} fill="var(--ni-muted)">
        {L.top2}
      </text>

      <text x={20} y={94} fontSize={9.8} fill="var(--ni-muted)">
        {L.stripLabel}
      </text>
      <text x={880} y={94} textAnchor="end" fontSize={9.8} fill="var(--ni-amber)">
        {L.stripNote}
      </text>

      {L.cells.map((cell, index) => {
        const x = 20 + index * 102
        const dropped = index >= 6
        const cx = x + 47
        return (
          <g key={cell[0]}>
            <rect
              x={x}
              y={110}
              width={94}
              height={84}
              fill={dropped ? 'var(--ni-red)' : 'var(--ni-panel-2)'}
              stroke={dropped ? 'var(--ni-red)' : 'var(--ni-line)'}
              {...(dropped ? { fillOpacity: 0.12, strokeOpacity: 0.45 } : {})}
            />
            <text x={cx} y={128} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {cell[0]}
            </text>
            <text x={cx} y={145} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
              {cell[1]}
            </text>
            <text
              x={cx}
              y={162}
              textAnchor="middle"
              fontSize={9.5}
              fill={dropped ? 'var(--ni-red)' : 'var(--ni-ink)'}
              className="art-fig-mono"
            >
              {cell[2]}
            </text>
            <text x={cx} y={179} textAnchor="middle" fontSize={9.6} fill="var(--ni-ink)">
              {cell[3]}
            </text>
          </g>
        )
      })}

      <rect
        x={626}
        y={103}
        width={208}
        height={97}
        fill="none"
        stroke="var(--ni-red)"
        strokeDasharray="4 4"
        strokeOpacity={0.6}
      />
      {groups.map((g, index) => (
        <g key={g.label}>
          <path
            d={`M ${g.x1} 204 V 209 H ${g.x2} V 204`}
            fill="none"
            stroke={index === 3 ? 'var(--ni-red)' : 'var(--ni-line-2)'}
            {...(index === 3 ? { strokeOpacity: 0.6 } : {})}
          />
          <text
            x={(g.x1 + g.x2) / 2}
            y={222}
            textAnchor="middle"
            fontSize={9.5}
            fill={index === 3 ? 'var(--ni-red)' : 'var(--ni-muted)'}
            className="art-fig-mono"
          >
            {g.label}
          </text>
        </g>
      ))}

      <SvgArrow id="ctxseq-rollback" d="M 834 200 V 232 H 520 V 246" tone="amber" />

      {panels.map((panel) => (
        <g key={panel.data.title}>
          <rect x={panel.x} y={248} width={panel.w} height={124} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
          <rect x={panel.x} y={248} width={3} height={124} fill={panel.stripe} />
          <text x={panel.x + 14} y={271} fontSize={10.8} fontWeight={500} fill={panel.tone}>
            {panel.data.title}
          </text>
          {panel.data.lines.map((line, lineIndex) => (
            <text key={line} x={panel.x + 14} y={293 + lineIndex * 18} fontSize={9.7} fill="var(--ni-ink)">
              {line}
            </text>
          ))}
        </g>
      ))}

      <rect x={20} y={392} width={416} height={104} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect x={20} y={392} width={3} height={104} fill="var(--ni-amber)" />
      <text x={34} y={414} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.warnTitle}
      </text>
      {L.warns.map((line, index) => (
        <text key={line} x={34} y={434 + index * 18} fontSize={9.6} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect x={456} y={392} width={424} height={104} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect x={456} y={392} width={3} height={104} fill="var(--ni-muted)" />
      <text x={470} y={414} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.noteTitle}
      </text>
      {L.notes.map((line, index) => (
        <text
          key={line}
          x={470}
          y={434 + index * 18}
          fontSize={9.6}
          fill={index === 2 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function CtxSeqCompactionMathFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '压缩阈值',
      title: '128K 窗口的三档触发线，与一次压缩的算式',
      label:
        '128K 窗口的压缩预算图：可用消息预算 96,000 token，70%、85%、95% 三档触发线分别为 67,200、81,600 与 91,200；按标称窗口算 70% 得到的 89,600 已占可用预算 93%；下方是 100,000 token 压缩为 66,000 token 的算例',
      caption:
        '上半部分把 128K 窗口拆成输出预留 8,000、系统与工具 schema 8,000、安全余量 16,000 与可用消息预算 96,000；70% 触发点是 96,000 × 0.70 = 67,200，按标称窗口计算得到的 89,600 已经占可用预算的 93%，留给后续工具输出与重试的空间很小。下半部分重算 5.2 节的参数算例：50 步 × 4 条 × 500 token 共 100,000 token，工具输出占 60%，压缩掉其中 60% 即 36,000 token，加上 2,000 token 摘要后为 66,000 token，净省 34,000 token（下降 34%）。',
      topLabel: '01 128K 窗口与三档触发线（参数假设）',
      segSys: '系统 + 工具 8,000',
      segOut: '输出预留 8,000',
      segBudget: '可用消息预算 96,000',
      segSafety1: '安全余量',
      segSafety2: '16,000',
      tier70: '70% 轻截断 · 67,200',
      tier85: '85% 摘要 · 81,600',
      tier95: '95% 收尾 · 91,200',
      wrong: '标称窗口 70% = 89,600（占可用预算 93%）',
      bottomLabel: '02 一次压缩的算式（5.2 节算例）',
      beforeTitle: '压缩前 100,000',
      beforeA: '工具输出 60,000',
      beforeB: '其他 40,000',
      afterTitle: '压缩后 66,000',
      origLen: '原长 100,000',
      afterA: '24,000',
      afterB: '40,000',
      afterSummary: '摘要 2,000',
      delta: '−36,000 + 2,000',
      note1: '工具输出占比 r = 0.60，压缩比例 c = 0.60，摘要 s = 2,000',
      afterLegend: '工具输出 24,000 + 其他 40,000 + 摘要 2,000 = 66,000',
      result: '净节省 36,000 − 2,000 = 34,000 token（下降 34%）',
      eqTitle: '算式',
      eqs: [
        'T = 50 × 4 × 500 = 100,000',
        '工具输出 T × r = 60,000（r = 0.60）',
        '压缩掉 60,000 × 0.60 = 36,000（c = 0.60）',
        '压缩后 100,000 − 36,000 + 2,000 = 66,000（s = 2,000）',
        '净省 34,000，下降 34%',
        '若 r = 0.40：净省 22,000',
      ],
      eqNote: '阈值、比例与摘要大小均为参数假设，实际按分词器计量校准。',
      eqNote2: '单档触发容易在临界点抖动；70% 轻截断、85% 摘要、95% 收尾分级更稳。',
    },
    {
      kicker: 'Compression thresholds',
      title: 'Three trigger tiers in a 128K window, and one compression sum',
      label:
        'Compression budget chart for a 128K window: available message budget 96,000 tokens; the 70%, 85%, and 95% trigger tiers are 67,200, 81,600, and 91,200; 70% of the nominal window gives 89,600, already 93% of the available budget; below is the worked example compressing 100,000 tokens to 66,000',
      caption:
        'The top splits the 128K window into 8,000 output reserve, 8,000 system and tool schemas, 16,000 safety margin, and a 96,000 message budget; the 70% trigger is 96,000 × 0.70 = 67,200, while 70% of the nominal window gives 89,600, already 93% of the available budget, leaving little room for tool output and retries. The bottom recomputes the Section 5.2 example: 50 steps × 4 messages × 500 tokens is 100,000 tokens; tool output is 60%, of which 60% is compressed away for 36,000 tokens, and adding a 2,000-token summary yields 66,000 tokens, a net saving of 34,000 tokens (34% lower).',
      topLabel: '01 128K WINDOW AND THREE TRIGGER TIERS (ASSUMED PARAMETERS)',
      segSys: 'system + tools 8,000',
      segOut: 'output reserve 8,000',
      segBudget: 'message budget 96,000',
      segSafety1: 'safety margin',
      segSafety2: '16,000',
      tier70: '70% trim · 67,200',
      tier85: '85% summary · 81,600',
      tier95: '95% wrap-up · 91,200',
      wrong: 'nominal 70% = 89,600 → 93% of budget',
      bottomLabel: '02 ONE COMPRESSION WORKED EXAMPLE (SECTION 5.2)',
      beforeTitle: 'Before: 100,000',
      beforeA: 'tool output 60,000',
      beforeB: 'other 40,000',
      afterTitle: 'After: 66,000',
      origLen: 'original 100,000',
      afterA: '24,000',
      afterB: '40,000',
      afterSummary: 'summary 2,000',
      delta: '−36,000 + 2,000',
      note1: 'r = 0.60 tool share · c = 0.60 compressed · s = 2,000 summary',
      afterLegend: 'tool output 24,000 + other 40,000 + summary 2,000 = 66,000',
      result: 'Net saving 36,000 − 2,000 = 34,000 tokens (34% lower)',
      eqTitle: 'The arithmetic',
      eqs: [
        'T = 50 × 4 × 500 = 100,000',
        'tool output T × r = 60,000 (r = 0.60)',
        'removed 60,000 × 0.60 = 36,000 (c = 0.60)',
        'after 100,000 − 36,000 + 2,000 = 66,000 (s = 2,000)',
        'net saving 34,000, down 34%',
        'if r = 0.40: net saving 22,000',
      ],
      eqNote: 'Thresholds and ratios are assumed; calibrate with a tokenizer.',
      eqNote2: 'One tier alone oscillates at the boundary; 70/85/95% step up.',
    },
  )

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={490}>
      <ArrowDefs id="ctxseq-compact" />

      <text x={20} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLabel}
      </text>

      <text x={100.75} y={48} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.segSys}
      </text>
      <line x1={100.75} y1={52} x2={100.75} y2={64} stroke="var(--ni-muted)" strokeOpacity={0.6} />

      <rect
        x={20}
        y={64}
        width={53.75}
        height={52}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <rect x={73.75} y={64} width={53.75} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={127.5} y={64} width={645} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={772.5} y={64} width={107.5} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />

      <text x={142} y={89} fontSize={10.2} fill="var(--ni-ink)">
        {L.segBudget}
      </text>
      <text x={826.25} y={85} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
        {L.segSafety1}
      </text>
      <text x={826.25} y={101} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.segSafety2}
      </text>

      <line x1={46} y1={116} x2={46} y2={128} stroke="var(--ni-amber)" strokeOpacity={0.6} />
      <text x={20} y={140} fontSize={9.6} fill="var(--ni-muted)">
        {L.segOut}
      </text>

      <line x1={579} y1={54} x2={579} y2={116} stroke="var(--ni-mint)" strokeDasharray="4 3" strokeOpacity={0.65} />
      <text x={579} y={46} textAnchor="middle" fontSize={9.6} fill="var(--ni-mint)">
        {L.tier70}
      </text>
      <line
        x1={675.75}
        y1={58}
        x2={675.75}
        y2={128}
        stroke="var(--ni-amber)"
        strokeDasharray="4 3"
        strokeOpacity={0.65}
      />
      <text x={675.75} y={138} textAnchor="middle" fontSize={9.6} fill="var(--ni-amber)">
        {L.tier85}
      </text>
      <line x1={740.25} y1={54} x2={740.25} y2={116} stroke="var(--ni-red)" strokeDasharray="4 3" strokeOpacity={0.6} />
      <text x={740.25} y={46} textAnchor="middle" fontSize={9.6} fill="var(--ni-red)">
        {L.tier95}
      </text>
      <line x1={622} y1={116} x2={622} y2={130} stroke="var(--ni-red)" strokeDasharray="2 3" strokeOpacity={0.6} />
      <text x={630} y={158} fontSize={9.6} fill="var(--ni-red)">
        {L.wrong}
      </text>

      <text x={20} y={192} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.bottomLabel}
      </text>

      <rect x={20} y={208} width={420} height={262} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={34} y={232} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.beforeTitle}
      </text>
      <rect
        x={34}
        y={244}
        width={228}
        height={36}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={148} y={266} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.beforeA}
      </text>
      <rect x={262} y={244} width={152} height={36} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={338} y={266} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.beforeB}
      </text>

      <SvgArrow id="ctxseq-compact" d="M 404 282 V 324" tone="amber" />
      <text x={396} y={296} textAnchor="end" fontSize={9.6} fill="var(--ni-amber)">
        {L.delta}
      </text>

      <text x={34} y={316} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.afterTitle}
      </text>
      <text x={414} y={316} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.origLen}
      </text>
      <rect
        x={34}
        y={326}
        width={91.2}
        height={36}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={79.6} y={348} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.afterA}
      </text>
      <rect x={125.2} y={326} width={152} height={36} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={201.2} y={348} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
        {L.afterB}
      </text>
      <rect
        x={277.2}
        y={326}
        width={7.6}
        height={36}
        fill="var(--ni-amber)"
        fillOpacity={0.42}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <line x1={285} y1={344} x2={293} y2={344} stroke="var(--ni-amber)" strokeOpacity={0.6} />
      <text x={296} y={348} fontSize={9.5} fill="var(--ni-amber)">
        {L.afterSummary}
      </text>

      <text x={34} y={392} fontSize={9.5} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={34} y={424} fontSize={9.6} fill="var(--ni-ink)">
        {L.afterLegend}
      </text>
      <text x={34} y={452} fontSize={9.8} fontWeight={500} fill="var(--ni-mint)">
        {L.result}
      </text>

      <rect x={460} y={208} width={420} height={262} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={474} y={232} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.eqTitle}
      </text>
      {L.eqs.map((line, index) => (
        <text
          key={line}
          x={474}
          y={258 + index * 26}
          fontSize={9.8}
          fill={index === 4 ? 'var(--ni-mint)' : 'var(--ni-ink)'}
          className="art-fig-mono"
        >
          {line}
        </text>
      ))}
      <text x={474} y={420} fontSize={9.5} fill="var(--ni-muted)">
        {L.eqNote}
      </text>
      <text x={474} y={442} fontSize={9.5} fill="var(--ni-muted)">
        {L.eqNote2}
      </text>
    </FigureFrame>
  )
}
