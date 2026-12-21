import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for browser-agent-cdp-element-index.
 *
 * 1. CdpIndexBudgetFigure — one 16,000-Token snapshot budget before and after truncation (FIG. 3.1).
 * 2. CdpIndexInvalidationFigure — pre-action checks, invalidation codes, recovery and cost ladder (FIG. 4.1).
 * 3. CdpIndexTicketLoopFigure — the login + ticket example: two snapshots, id-to-locator map, verification and fallback (FIG. 8.1).
 */

export function CdpIndexBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: 'Token 预算',
      title: '单次快照的 16,000 Token 怎样分配',
      label:
        '同一比例尺下未裁剪与裁剪后两次快照分配的对比条形图，标出正文 11,250 与索引 9,000 合计 20,250 越界，以及裁剪后 7,000 加 5,400 合计 12,400 并余下 3,600',
      caption:
        '两条预算轴共用同一比例尺，竖线为 16,000 Token 上限。未裁剪时 18,000 字符 Markdown 折 11,250 Token，200 个元素索引折 9,000 Token，合计 20,250 Token，越界 4,250；把正文截到 7,000 Token、索引按可见与角色优先级保留 120 个（5,400 Token）后合计 12,400 Token，留出 3,600 Token。',
      axisCap: '预算上限',
      axisCapValue: '16,000 Token',
      over: '未裁剪',
      overNote: '正文 + 200 元素',
      textLongAbove: '18,000 字符 ÷ 1.6 = 11,250',
      textSeg: '正文 11,250',
      overSeg: '超出 4,250',
      idxAbove: '200 × 45 = 9,000',
      overTotal: '合计 20,250 Token，超出 4,250',
      cut: '裁剪后',
      cutNote: '保留 120 个元素',
      textShortAbove: '截到 7,000 Token（≈ 11,200 字符）',
      idxShortAbove: '保留 120 个 = 5,400',
      cutTextSeg: '正文 7,000',
      cutIdxSeg: '索引 5,400',
      restSeg: '剩余 3,600',
      cutTextNote: '≈ 11,200 字符',
      cutIdxNote: '120 × 45',
      restNote: '未用预算',
      cutTotal: '合计 12,400（预算内）',
      cutTotalNote: '未用 3,600',
      note1: '换算：字符数 ÷ 1.6 = Token；每条索引按 45 Token 估算。',
      note2: '预算上限 16,000 Token 之外另留系统提示、工具定义与上一轮消息。',
      note3: '敏感度：字符/Token 比降到 1.2 时，18,000 字符占 15,000 Token。',
      note4: '索引条目精简后可降到约 30 Token，附 DOM 路径与完整状态后可能超过 70。',
      note5: '越界与余量按同一比例尺绘制：未裁剪超出 4,250 Token，裁剪后剩余 3,600 Token。',
    },
    {
      kicker: 'Token budget',
      title: 'How one snapshot spends 16,000 Tokens',
      label:
        'Two stacked bars on the same scale comparing the snapshot budget before and after truncation: body 11,250 plus index 9,000 overflows at 20,250, while the truncated 7,000 plus 5,400 totals 12,400 with 3,600 left over',
      caption:
        'Both budget rows share one scale, with the vertical line at the 16,000-Token ceiling. Before truncation, 18,000 characters of Markdown convert to 11,250 Tokens and 200 index entries to 9,000 Tokens, totaling 20,250 and overflowing by 4,250. Capping the body at 7,000 Tokens and keeping 120 index entries (5,400 Tokens) totals 12,400 Tokens and leaves 3,600.',
      axisCap: 'Budget cap',
      axisCapValue: '16,000 Tokens',
      over: 'Before trimming',
      overNote: 'body + 200 elements',
      textLongAbove: '18,000 chars ÷ 1.6 = 11,250',
      textSeg: 'Body 11,250',
      overSeg: 'Over 4,250',
      idxAbove: '200 × 45 = 9,000',
      overTotal: 'Total 20,250 Tokens, 4,250 over the cap',
      cut: 'After trimming',
      cutNote: '120 elements kept',
      textShortAbove: 'capped at 7,000 Tokens (≈ 11,200 chars)',
      idxShortAbove: 'keep 120 = 5,400',
      cutTextSeg: 'Body 7,000',
      cutIdxSeg: 'Index 5,400',
      restSeg: 'Left 3,600',
      cutTextNote: '≈ 11,200 chars',
      cutIdxNote: '120 × 45',
      restNote: 'unused budget',
      cutTotal: 'Total 12,400 (within cap)',
      cutTotalNote: '3,600 unused',
      note1: 'Conversion: characters ÷ 1.6 = Tokens; each index entry ≈ 45 Tokens.',
      note2: 'The 16,000-Token cap excludes the system prompt, tool definitions and prior messages.',
      note3: 'Sensitivity: at 1.2 characters/Token, 18,000 characters take 15,000 Tokens.',
      note4: 'An index entry drops to about 30 Tokens when trimmed, or passes 70 with the DOM path and full state.',
      note5: 'Overflow and headroom share one scale: 4,250 over the cap before trimming, 3,600 left after.',
    },
  )

  const x0 = 136
  const scale = 0.036
  const ceiling = x0 + 16000 * scale
  const cutText = x0 + 7000 * scale
  const cutIdx = x0 + 11400 * scale
  const overText = x0 + 11250 * scale
  const axisEnd = x0 + 20250 * scale

  const tick = (value: number, label: string) => {
    const x = x0 + value * scale
    return (
      <g key={value}>
        <line x1={x} y1={48} x2={x} y2={54} stroke="var(--ni-line)" strokeOpacity={0.6} />
        <text x={x} y={36} textAnchor="middle" fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
          {label}
        </text>
      </g>
    )
  }

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={404}>
      <line x1={x0} y1={48} x2={ceiling} y2={48} stroke="var(--ni-line)" strokeOpacity={0.6} />
      {tick(0, '0')}
      {tick(4000, '4,000')}
      {tick(8000, '8,000')}
      {tick(12000, '12,000')}
      {tick(16000, '16,000')}
      <text x={744} y={30} fontSize={10} fill="var(--ni-amber)">
        {L.axisCap}
      </text>
      <text x={744} y={44} fontSize={9.8} fill="var(--ni-amber)" className="art-fig-mono">
        {L.axisCapValue}
      </text>
      <line
        x1={ceiling}
        y1={50}
        x2={ceiling}
        y2={254}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
        strokeDasharray="4 4"
      />

      <text x={20} y={94} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.over}
      </text>
      <text x={20} y={110} fontSize={9.6} fill="var(--ni-muted)">
        {L.overNote}
      </text>
      <text x={x0 + 4} y={72} fontSize={9.8} fill="var(--ni-muted)">
        {L.textLongAbove}
      </text>
      <text x={overText + 6} y={72} fontSize={9.8} fill="var(--ni-muted)">
        {L.idxAbove}
      </text>

      <rect
        x={x0}
        y={80}
        width={overText - x0}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.22}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <rect
        x={overText}
        y={80}
        width={ceiling - overText}
        height={44}
        fill="var(--ni-amber)"
        fillOpacity={0.22}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <rect
        x={ceiling}
        y={80}
        width={axisEnd - ceiling}
        height={44}
        fill="var(--ni-red)"
        fillOpacity={0.24}
        stroke="var(--ni-red)"
        strokeOpacity={0.6}
      />
      <text x={(x0 + overText) / 2} y={107} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
        {L.textSeg}
      </text>
      <text x={(ceiling + axisEnd) / 2} y={107} textAnchor="middle" fontSize={10.4} fill="var(--ni-red)">
        {L.overSeg}
      </text>
      <text x={x0 + 4} y={140} fontSize={10} fill="var(--ni-amber)">
        {L.overTotal}
      </text>

      <text x={20} y={204} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.cut}
      </text>
      <text x={20} y={220} fontSize={9.6} fill="var(--ni-muted)">
        {L.cutNote}
      </text>
      <text x={x0 + 4} y={178} fontSize={9.8} fill="var(--ni-muted)">
        {L.textShortAbove}
      </text>
      <text x={cutText + 6} y={178} fontSize={9.8} fill="var(--ni-muted)">
        {L.idxShortAbove}
      </text>

      <rect
        x={x0}
        y={188}
        width={cutText - x0}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.22}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <rect
        x={cutText}
        y={188}
        width={cutIdx - cutText}
        height={44}
        fill="var(--ni-amber)"
        fillOpacity={0.22}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <rect
        x={cutIdx}
        y={188}
        width={ceiling - cutIdx}
        height={44}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-line)"
        strokeOpacity={0.6}
        strokeDasharray="4 4"
      />
      <text x={(x0 + cutText) / 2} y={215} textAnchor="middle" fontSize={10.6} fill="var(--ni-ink)">
        {L.cutTextSeg}
      </text>
      <text x={(cutText + cutIdx) / 2} y={215} textAnchor="middle" fontSize={10.6} fill="var(--ni-ink)">
        {L.cutIdxSeg}
      </text>
      <text x={(cutIdx + ceiling) / 2} y={215} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
        {L.restSeg}
      </text>
      <text x={(x0 + cutText) / 2} y={250} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
        {L.cutTextNote}
      </text>
      <text x={(cutText + cutIdx) / 2} y={250} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
        {L.cutIdxNote}
      </text>
      <text x={(cutIdx + ceiling) / 2} y={250} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)">
        {L.restNote}
      </text>
      <text x={730} y={206} fontSize={10.4} fill="var(--ni-mint)">
        {L.cutTotal}
      </text>
      <text x={730} y={222} fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.cutTotalNote}
      </text>

      <line x1={20} y1={270} x2={884} y2={270} stroke="var(--ni-line-2)" />
      <text x={20} y={292} fontSize={9.8} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={20} y={311} fontSize={9.8} fill="var(--ni-muted)">
        {L.note2}
      </text>
      <text x={20} y={330} fontSize={9.8} fill="var(--ni-muted)">
        {L.note3}
      </text>
      <text x={20} y={349} fontSize={9.8} fill="var(--ni-muted)">
        {L.note4}
      </text>
      <text x={20} y={368} fontSize={9.8} fill="var(--ni-muted)">
        {L.note5}
      </text>
    </FigureFrame>
  )
}

export function CdpIndexInvalidationFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '索引失效',
      title: '动作前的五道校验、失效类型与恢复代价',
      label:
        '动作前校验依次为目标存在、可见可用、命中测试、快照版本与编号未复用，各行给出对应的 stale_index、disabled、blocked、navigated 与编号复用失效，以及恢复动作和 1 到 4 的代价刻度',
      caption:
        '五行按动作前的校验顺序排列，右侧四格刻度表示相对代价。stale_index、disabled、blocked、navigated 与编号复用各自对应不同恢复动作：重取快照、等待可用、关闭浮层或滚动、重新导航提取，以及比对角色、名称与位置后判失效。连续多次同类校验失败时，保存截图与页面摘要并转人工接管。',
      cols: ['动作前校验', '失效类型与触发条件', '恢复动作', '代价 低→高'],
      passNote: '全部通过时执行动作（代价 1）；任一校验失败都返回具体失效类型，处理完回到校验起点重新判断。',
      failNote: '连续多次同类校验失败：保存当前截图与页面摘要，把已尝试编号、失败类型与时间写入结果，转人工接管。',
      rows: [
        {
          title: '① 目标节点仍存在？',
          check: 'id → node',
          code: 'stale_index',
          reason: '被移除、替换，或整页重渲染后节点重建',
          action: '重新取快照',
          tool: '1 次页面读取',
          cost: 3,
          tone: 'mint' as FigureTone,
        },
        {
          title: '② 可见且可用？',
          check: 'visible · enabled',
          code: 'disabled',
          reason: '节点还在，但 disabled、只读或 aria-disabled',
          action: '等待可用或改参数',
          tool: 'not interactable',
          cost: 2,
          tone: 'amber' as FigureTone,
        },
        {
          title: '③ 命中测试通过？',
          check: 'hit test · no overlay',
          code: 'blocked',
          reason: '弹窗、Cookie 横幅或固定头部盖住目标',
          action: '关闭浮层或滚动到视口',
          tool: 'click intercepted',
          cost: 2,
          tone: 'amber' as FigureTone,
        },
        {
          title: '④ 快照版本一致？',
          check: 'DOM version',
          code: 'navigated',
          reason: '地址或路由已切换，旧快照整体作废',
          action: '重新导航并提取文本',
          tool: 'renavigate + extract',
          cost: 4,
          tone: 'mint' as FigureTone,
        },
        {
          title: '⑤ 编号未被复用？',
          check: 'role · name · bbox',
          code: 'reuse → invalid',
          reason: '新元素占用同一编号，角色、名称或位置对不上',
          action: '判失效，禁止自动映射',
          tool: 'compare role · name · bbox',
          cost: 4,
          tone: 'red' as FigureTone,
        },
      ],
    },
    {
      kicker: 'Index invalidation',
      title: 'Five pre-action checks, their failure codes and recovery cost',
      label:
        'Pre-action checks in order: target exists, visible and enabled, hit test, snapshot version, and number not reused, each row giving stale_index, disabled, blocked, navigated or reuse invalidation, the recovery action and a 1-to-4 cost meter',
      caption:
        'Five rows follow the order of pre-action checks, with a four-cell meter for relative cost. stale_index, disabled, blocked, navigated and number reuse each map to a distinct recovery: refetch the snapshot, wait until enabled, close the overlay or scroll, renavigate and extract, or compare role, name and position and reject the number. After repeated failures of the same check, save the screenshot and page summary and hand off to a human.',
      cols: ['Pre-action check', 'Failure code and trigger', 'Recovery', 'Cost low→high'],
      passNote:
        'When every check passes, act (cost 1); any failure returns a specific invalidation type, and after recovery the check starts again.',
      failNote:
        'Repeated failures of the same check: save the current screenshot and page summary with attempted ids, failure types and timestamps, then hand off to a human.',
      rows: [
        {
          title: '① Target still exists?',
          check: 'id → node',
          code: 'stale_index',
          reason: 'Removed, replaced, or rebuilt after a full re-render',
          action: 'Refetch the snapshot',
          tool: '1 page read',
          cost: 3,
          tone: 'mint' as FigureTone,
        },
        {
          title: '② Visible and enabled?',
          check: 'visible · enabled',
          code: 'disabled',
          reason: 'Present, but disabled, read-only, or aria-disabled',
          action: 'Wait until enabled',
          tool: 'not interactable',
          cost: 2,
          tone: 'amber' as FigureTone,
        },
        {
          title: '③ Hit test passes?',
          check: 'hit test · no overlay',
          code: 'blocked',
          reason: 'Popup, cookie banner, or fixed header covers the target',
          action: 'Close overlay or scroll',
          tool: 'click intercepted',
          cost: 2,
          tone: 'amber' as FigureTone,
        },
        {
          title: '④ Snapshot still current?',
          check: 'DOM version',
          code: 'navigated',
          reason: 'URL or route changed; the whole snapshot is void',
          action: 'Renavigate and extract',
          tool: 'renavigate + extract',
          cost: 4,
          tone: 'mint' as FigureTone,
        },
        {
          title: '⑤ Number not reused?',
          check: 'role · name · bbox',
          code: 'reuse → invalid',
          reason: 'A new element took the number; role, name, or position differs',
          action: 'Reject; no auto-map',
          tool: 'compare role · name · bbox',
          cost: 4,
          tone: 'red' as FigureTone,
        },
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={436}>
      <text x={30} y={42} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.cols[0]}
      </text>
      <text x={234} y={42} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.cols[1]}
      </text>
      <text x={626} y={42} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.cols[2]}
      </text>
      <text x={806} y={42} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.cols[3]}
      </text>

      {L.rows.map((row, index) => {
        const y = 54 + index * 62
        const color = FIGURE_COLOR[row.tone]
        return (
          <g key={row.code}>
            <rect x={20} y={y} width={864} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={56} fill={color} />
            <text x={34} y={y + 22} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={34} y={y + 40} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
              {row.check}
            </text>
            <text x={234} y={y + 22} fontSize={10.5} fill={color} className="art-fig-mono">
              {row.code}
            </text>
            <text x={234} y={y + 40} fontSize={10.1} fill="var(--ni-ink)">
              {row.reason}
            </text>
            <text x={626} y={y + 22} fontSize={10.2} fill="var(--ni-ink)">
              {row.action}
            </text>
            <text x={626} y={y + 40} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {row.tool}
            </text>
            {[0, 1, 2, 3].map((cell) => (
              <rect
                key={cell}
                x={816 + cell * 12}
                y={y + 22}
                width={9}
                height={11}
                fill={cell < row.cost ? color : 'none'}
                fillOpacity={cell < row.cost ? 0.42 : undefined}
                stroke={cell < row.cost ? color : 'var(--ni-line)'}
                strokeOpacity={cell < row.cost ? 0.65 : 0.5}
              />
            ))}
          </g>
        )
      })}

      <text x={20} y={386} fontSize={9.8} fill="var(--ni-muted)">
        {L.passNote}
      </text>
      <text x={20} y={408} fontSize={9.8} fill="var(--ni-muted)">
        {L.failNote}
      </text>
    </FigureFrame>
  )
}

export function CdpIndexTicketLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '登录与工单',
      title: '两次快照、编号映射与提交后的验证回退',
      label:
        '登录页与新建工单页的两次快照，分别列出编号 3、4、5 与 1、2、6、7 的控件，中间是编号到定位器的运行时映射，底部是提交成功提示、工单号正则与失败回退',
      caption:
        '左栏的登录页快照只保留账号、密码与登录按钮的编号 3、4、5，文本截断到 6,000 字符；点击 5 后等待进入 /dashboard 并验证账户菜单，再对 /tickets/new 重新取快照，得到标题 1、描述 2、优先级 6、提交 7。编号到选择器的映射只存在运行时；提交后等待成功提示并用 [A-Z]{2}-\\d{6} 解析工单号，解析失败先查截断再查列表首行，仍找不到就返回摘要与截图转人工。',
      pageA: 'page 1 · /login',
      snapA: '快照 S1 · 文本截断 6,000 字符',
      pageB: 'page 2 · /tickets/new',
      snapB: '快照 S2 · 重新编号（从 1 起）',
      gotoNote: 'goto(..., domcontentloaded, 15000)',
      rowsA: [
        { id: '3', title: '账号输入框', note: 'fill(user) · 只读长度与非空' },
        { id: '4', title: '密码输入框', note: 'password · sensitive · filled' },
        { id: '5', title: '登录按钮', note: 'click → wait_for_url **/dashboard' },
      ],
      rowsB: [
        { id: '1', title: '标题输入框', note: 'fill(title)' },
        { id: '2', title: '描述输入框', note: 'fill(body)' },
        { id: '6', title: '优先级下拉', note: 'select_option(priority)' },
        { id: '7', title: '提交按钮', note: 'click → 等成功提示' },
      ],
      bNote: '每个字段写入后读回当前值，确认没有被改写或清空',
      clickId: '点击 id 5',
      waitUrl: '→ /dashboard',
      verifyMenu: '验证账户菜单可见',
      mapTitle: '运行时映射',
      mapLine: '5 → 定位器',
      mapLine2: '模型只见编号',
      mapLine3: '选择器不外泄',
      bottomTitle: '提交后的验证与回退',
      check1: "wait_for('提交成功', timeout=10000)",
      check2: 'regex [A-Z]{2}-\\d{6} on main.inner_text()',
      parseFail: '成功提示出现但工单号解析失败时：',
      fallback1: '① 检查页面文本是否被截断',
      fallback2: '② 在列表首行按标题与创建时间查找',
      fallback3: '③ 仍未找到：返回摘要与截图，转人工核对',
      guard1: '登录：凭据错误立即停止；5xx 退避重试一次，两次失败停止。',
      guard2: '元素失效：返回 stale_index 等类型，重新取快照后再选目标。',
      guard3: '验证失败：按失败阶段回到重取快照或重新导航，不继续点下一个元素。',
      guard4: '提交超时：先查工单列表确认是否已创建，具备幂等保护才重试一次。',
      budget: '预算：任务 60 秒 · 每步最多重试 2 次 · 仅失败时截图',
    },
    {
      kicker: 'Login and ticket',
      title: 'Two snapshots, the id map, and post-submit verification',
      label:
        'Two snapshots for the login page and the new-ticket page, listing controls 3, 4, 5 and 1, 2, 6, 7, with the runtime id-to-locator map in between and submit verification plus fallback below',
      caption:
        'The login snapshot keeps only ids 3, 4 and 5 for the account, password and login button, with text capped at 6,000 characters. Clicking 5 waits for /dashboard and verifies the account menu; a fresh snapshot of /tickets/new then yields ids 1 and 2 for title and body, 6 for priority and 7 for submit. The id-to-selector map stays in the runtime. After submit, the runtime waits for the success prompt and parses the ticket id with [A-Z]{2}-\\d{6}; if parsing fails, it checks truncation, then the first list row, and otherwise hands page summary plus screenshot to a human.',
      pageA: 'page 1 · /login',
      snapA: 'Snapshot S1 · text capped at 6,000 chars',
      pageB: 'page 2 · /tickets/new',
      snapB: 'Snapshot S2 · renumbered from 1',
      gotoNote: 'goto(..., domcontentloaded, 15000)',
      rowsA: [
        { id: '3', title: 'Account input', note: 'fill(user) · read back length only' },
        { id: '4', title: 'Password input', note: 'password · sensitive · filled' },
        { id: '5', title: 'Login button', note: 'click → wait_for_url **/dashboard' },
      ],
      rowsB: [
        { id: '1', title: 'Title input', note: 'fill(title)' },
        { id: '2', title: 'Description input', note: 'fill(body)' },
        { id: '6', title: 'Priority select', note: 'select_option(priority)' },
        { id: '7', title: 'Submit button', note: 'click → wait for success' },
      ],
      bNote: 'Read each field back; confirm it was not rewritten or cleared',
      clickId: 'click id 5',
      waitUrl: '→ /dashboard',
      verifyMenu: 'Verify account menu',
      mapTitle: 'Runtime map',
      mapLine: '5 → locator',
      mapLine2: 'model sees ids',
      mapLine3: 'no selectors',
      bottomTitle: 'Verification and fallback after submit',
      check1: "wait_for('提交成功', timeout=10000)",
      check2: 'regex [A-Z]{2}-\\d{6} on main.inner_text()',
      parseFail: 'Success prompt appears but the ticket id fails to parse:',
      fallback1: '① Check whether the page text was truncated',
      fallback2: '② Look up title + creation time in the first list row',
      fallback3: '③ Still missing: return summary + screenshot, hand to a human',
      guard1: 'Login: bad credentials stop; 5xx one backoff retry, then stop.',
      guard2: 'Stale target: stale_index → refetch snapshot, re-select.',
      guard3: 'Failed check: return to the snapshot, not the next click.',
      guard4: 'Submit timeout: query list first; retry only if idempotent.',
      budget: 'Budget: 60 s · max 2 retries/step · screenshot on failure only',
    },
  )

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={466}>
      <ArrowDefs id="cdp-ticket" />

      <rect x={20} y={18} width={374} height={252} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={36} y={44} fontSize={10.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.pageA}
      </text>
      <text x={36} y={62} fontSize={9.8} fill="var(--ni-muted)">
        {L.snapA}
      </text>
      <line x1={32} y1={72} x2={382} y2={72} stroke="var(--ni-line-2)" />
      {L.rowsA.map((row, index) => {
        const y = 82 + index * 44
        return (
          <g key={row.id}>
            <rect
              x={36}
              y={y + 6}
              width={36}
              height={26}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-mint)"
              strokeOpacity={0.6}
            />
            <text x={54} y={y + 23.5} textAnchor="middle" fontSize={11} fill="var(--ni-ink)" className="art-fig-mono">
              {row.id}
            </text>
            <text x={82} y={y + 15} fontSize={11} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={82} y={y + 31} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
              {row.note}
            </text>
          </g>
        )
      })}
      <text x={36} y={246} fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.gotoNote}
      </text>

      <text x={450} y={74} textAnchor="middle" fontSize={10} fill="var(--ni-ink)">
        {L.clickId}
      </text>
      <text x={450} y={90} textAnchor="middle" fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.waitUrl}
      </text>
      <SvgArrow id="cdp-ticket" d="M 398 104 L 500 104" tone="mint" />
      <text x={450} y={124} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.verifyMenu}
      </text>
      <rect x={398} y={142} width={104} height={94} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={450} y={162} textAnchor="middle" fontSize={9.4} fill="var(--ni-mint)">
        {L.mapTitle}
      </text>
      <text x={450} y={180} textAnchor="middle" fontSize={9.2} fill="var(--ni-ink)" className="art-fig-mono">
        {L.mapLine}
      </text>
      <text x={450} y={198} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.mapLine2}
      </text>
      <text x={450} y={216} textAnchor="middle" fontSize={9.2} fill="var(--ni-muted)">
        {L.mapLine3}
      </text>

      <rect x={506} y={18} width={378} height={252} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={522} y={44} fontSize={10.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.pageB}
      </text>
      <text x={522} y={62} fontSize={9.8} fill="var(--ni-muted)">
        {L.snapB}
      </text>
      <line x1={518} y1={72} x2={870} y2={72} stroke="var(--ni-line-2)" />
      {L.rowsB.map((row, index) => {
        const y = 82 + index * 38
        return (
          <g key={row.id}>
            <rect
              x={522}
              y={y + 5}
              width={36}
              height={26}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-mint)"
              strokeOpacity={0.6}
            />
            <text
              x={540}
              y={y + 22.5}
              textAnchor="middle"
              fontSize={10.8}
              fill="var(--ni-ink)"
              className="art-fig-mono"
            >
              {row.id}
            </text>
            <text x={566} y={y + 22} fontSize={10.8} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={870} y={y + 22} textAnchor="end" fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {row.note}
            </text>
          </g>
        )
      })}
      <line x1={518} y1={236} x2={870} y2={236} stroke="var(--ni-line-2)" />
      <text x={522} y={256} fontSize={9.4} fill="var(--ni-muted)">
        {L.bNote}
      </text>

      <rect x={20} y={284} width={864} height={160} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={36} y={306} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.bottomTitle}
      </text>
      <line x1={478} y1={296} x2={478} y2={432} stroke="var(--ni-line-2)" />
      <text x={36} y={330} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.check1}
      </text>
      <text x={36} y={348} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.check2}
      </text>
      <text x={36} y={374} fontSize={10} fill="var(--ni-ink)">
        {L.parseFail}
      </text>
      <text x={36} y={392} fontSize={9.6} fill="var(--ni-muted)">
        {L.fallback1}
      </text>
      <text x={36} y={410} fontSize={9.6} fill="var(--ni-muted)">
        {L.fallback2}
      </text>
      <text x={36} y={428} fontSize={9.6} fill="var(--ni-muted)">
        {L.fallback3}
      </text>
      <text x={494} y={330} fontSize={9.7} fill="var(--ni-muted)">
        {L.guard1}
      </text>
      <text x={494} y={348} fontSize={9.7} fill="var(--ni-muted)">
        {L.guard2}
      </text>
      <text x={494} y={366} fontSize={9.7} fill="var(--ni-muted)">
        {L.guard3}
      </text>
      <text x={494} y={384} fontSize={9.7} fill="var(--ni-muted)">
        {L.guard4}
      </text>
      <text x={494} y={412} fontSize={9.5} fill="var(--ni-amber)">
        {L.budget}
      </text>
    </FigureFrame>
  )
}
