import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for agent-memory-and-planning.
 *
 * 1. AgentMemBudgetSqueezeFigure — 32K window split into five blocks, the history→retrieval squeeze, lock vs assembly order.
 * 2. AgentMemToolBudgetFigure — hidden tool-definition budget: 30 tools vs 8 tools against the 10%–15% review line.
 * 3. AgentMemRetrievalTradeoffFigure — trigger cost, storage-layer filters, top-3 vs top-10 trade-off, weighted score bars.
 * 4. AgentMemForgettingLifecycleFigure — persistence × sensitivity map, controls, conflict order, deletion propagation.
 */

export function AgentMemBudgetSqueezeFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '32K 预算',
      title: '五块支出与一次挤占：历史多 4,000，检索少 4,000',
      label:
        '32K 上下文预算图：系统提示 2,000、工具定义 1,000、对话历史 10,000、检索与记忆 15,000、输出预留 4,000；历史涨到 14,000 后检索被压到 11,000；下方对比预算锁定顺序与提示组装顺序',
      caption:
        '这是 1.2 节的假设算例：32,000 token 窗口正好分成系统提示 2,000、工具定义 1,000、对话历史 10,000、检索与记忆 15,000 与输出预留 4,000；历史从 10,000 涨到 14,000 时，检索与记忆降到 11,000，少掉的 4,000 token 约等于 8 到 10 段 400–500 token 的资料。预算锁定先锁定输出预留 4,000，再安排系统提示与工具定义，剩余 25,000 分给历史与检索；提示组装则把检索块与近期轮次放在当前用户消息之前。',
      top1: '01 初始算例：32,000 token 正好分完',
      sysTools: '系统 2,000 · 工具 1,000',
      output: '输出预留 4,000',
      historyTitle: '对话历史 10,000',
      historySub: '含当前输入',
      retrievalTitle: '检索与记忆 15,000',
      retrievalSub: '取回事实、偏好与状态',
      lockNote: '锁定顺序：先锁输出预留 4,000，再排系统 2,000 与工具 1,000，剩余 25,000 分给历史与检索',
      top2: '02 历史从 10,000 涨到 14,000：检索被挤掉 4,000',
      historyTitle2: '对话历史 14,000（+4,000）',
      historySub2: '多出的 4,000 来自检索',
      retrievalTitle2: '检索与记忆 11,000（−4,000）',
      retrievalSub2: '少 8–10 段 400–500 token 资料',
      squeezeNote: '模型输出仍然流畅，依据却明显变薄；按标称窗口写死比例，会错过这种挤占。',
      top3: '03 两种顺序：预算锁定与提示组装不同',
      orderLock: '锁定顺序',
      lock1: '① 输出预留 4,000',
      lock2: '② 系统 2,000 + 工具 1,000',
      lock3: '③ 剩余 25,000 → 历史 / 检索',
      orderAsm: '组装顺序',
      asm: ['系统提示', '工具定义', '检索记忆块', '近期轮次', '当前用户消息'],
      foot: '检索块与近期轮次放在当前用户消息之前；检索块附带来源与时间标签。',
    },
    {
      kicker: '32K budget',
      title: 'Five spending blocks and one squeeze: history +4,000, retrieval −4,000',
      label:
        '32K context budget chart: system prompt 2,000, tool definitions 1,000, conversation history 10,000, retrieval and memory 15,000, output reservation 4,000; when history grows to 14,000 retrieval is pushed down to 11,000; below, budget lock order is compared with prompt assembly order',
      caption:
        'This is the assumed example from Section 1.2: a 32,000-token window splits exactly into 2,000 system prompt, 1,000 tool definitions, 10,000 conversation history, 15,000 retrieval and memory, and 4,000 output reservation. When history rises from 10,000 to 14,000, retrieval and memory drop to 11,000, and the lost 4,000 tokens equal about 8 to 10 chunks of 400–500 tokens. The budget locks the 4,000 output reservation first, then system prompt and tool definitions, leaving 25,000 split between history and retrieval; prompt assembly places the retrieval block and recent turns before the current user message.',
      top1: '01 INITIAL EXAMPLE: 32,000 TOKENS SPLIT EXACTLY',
      sysTools: 'system 2,000 · tools 1,000',
      output: 'output reserve 4,000',
      historyTitle: 'history 10,000',
      historySub: 'includes current input',
      retrievalTitle: 'retrieval & memory 15,000',
      retrievalSub: 'facts, preferences, state on demand',
      lockNote:
        'Lock order: output reserve 4,000 first, then system 2,000 and tools 1,000; the remaining 25,000 is split between history and retrieval',
      top2: '02 HISTORY RISES FROM 10,000 TO 14,000: RETRIEVAL LOSES 4,000',
      historyTitle2: 'history 14,000 (+4,000)',
      historySub2: 'the extra 4,000 comes from retrieval',
      retrievalTitle2: 'retrieval & memory 11,000 (−4,000)',
      retrievalSub2: '8–10 chunks of 400–500 tokens gone',
      squeezeNote:
        'Answers stay fluent while the evidence thins; hard-coding ratios against the nominal window misses this squeeze.',
      top3: '03 TWO ORDERS: BUDGET LOCK vs PROMPT ASSEMBLY',
      orderLock: 'Lock order',
      lock1: '① output reserve 4,000',
      lock2: '② system 2,000 + tools 1,000',
      lock3: '③ rest 25,000 → history / retrieval',
      orderAsm: 'Prompt order',
      asm: ['System prompt', 'Tool definitions', 'Retrieval block', 'Recent turns', 'Current user msg'],
      foot: 'The retrieval block and recent turns sit before the current user message; the retrieval block carries source and time labels.',
    },
  )

  const chipsA = [
    { x: 92, w: 238, text: L.lock1 },
    { x: 367, w: 238, text: L.lock2 },
    { x: 642, w: 238, text: L.lock3 },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={448}>
      <ArrowDefs id="agentmem-budget" />

      <text x={20} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top1}
      </text>

      <text x={20} y={48} fontSize={9.8} fill="var(--ni-muted)">
        {L.sysTools}
      </text>
      <line x1={46.9} y1={52} x2={46.9} y2={58} stroke="var(--ni-muted)" strokeOpacity={0.6} />
      <line x1={87.2} y1={52} x2={87.2} y2={58} stroke="var(--ni-muted)" strokeOpacity={0.6} />
      <text x={880} y={48} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.output}
      </text>
      <line x1={826.25} y1={52} x2={826.25} y2={58} stroke="var(--ni-muted)" strokeOpacity={0.6} />

      <rect x={20} y={58} width={53.75} height={48} fill="var(--ni-ink)" fillOpacity={0.12} stroke="var(--ni-line)" />
      <rect
        x={73.75}
        y={58}
        width={26.875}
        height={48}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <rect x={100.625} y={58} width={268.75} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect
        x={369.375}
        y={58}
        width={403.125}
        height={48}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <rect
        x={772.5}
        y={58}
        width={107.5}
        height={48}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />

      <text x={235} y={79} textAnchor="middle" fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.historyTitle}
      </text>
      <text x={235} y={96} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.historySub}
      </text>
      <text x={571} y={79} textAnchor="middle" fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.retrievalTitle}
      </text>
      <text x={571} y={96} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.retrievalSub}
      </text>
      <text x={20} y={126} fontSize={9.7} fill="var(--ni-muted)">
        {L.lockNote}
      </text>

      <text x={20} y={158} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top2}
      </text>

      <rect x={20} y={184} width={53.75} height={46} fill="var(--ni-ink)" fillOpacity={0.12} stroke="var(--ni-line)" />
      <rect
        x={73.75}
        y={184}
        width={26.875}
        height={46}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <rect x={100.625} y={184} width={376.25} height={46} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect
        x={476.875}
        y={184}
        width={295.625}
        height={46}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <rect
        x={772.5}
        y={184}
        width={107.5}
        height={46}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />

      <text x={288.75} y={203} textAnchor="middle" fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.historyTitle2}
      </text>
      <text x={288.75} y={220} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.historySub2}
      </text>
      <text x={624.7} y={203} textAnchor="middle" fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.retrievalTitle2}
      </text>
      <text x={624.7} y={220} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.retrievalSub2}
      </text>
      <text x={20} y={250} fontSize={9.7} fill="var(--ni-muted)">
        {L.squeezeNote}
      </text>

      <line x1={20} y1={268} x2={880} y2={268} stroke="var(--ni-line-2)" />
      <text x={20} y={292} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top3}
      </text>

      <text x={20} y={330} fontSize={9.8} fill="var(--ni-muted)">
        {L.orderLock}
      </text>
      {chipsA.map((chip, index) => (
        <g key={chip.text}>
          <rect x={chip.x} y={304} width={chip.w} height={42} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <text
            x={chip.x + chip.w / 2}
            y={330}
            textAnchor="middle"
            fontSize={9.9}
            fontWeight={500}
            fill="var(--ni-ink)"
          >
            {chip.text}
          </text>
          {index < 2 ? (
            <SvgArrow id="agentmem-budget" d={`M ${chip.x + chip.w + 1} 325 H ${chip.x + chip.w + 35}`} tone="muted" />
          ) : null}
        </g>
      ))}

      <text x={20} y={386} fontSize={9.8} fill="var(--ni-muted)">
        {L.orderAsm}
      </text>
      {L.asm.map((item, index) => {
        const x = 92 + index * 162
        return (
          <g key={item}>
            <rect x={x} y={360} width={140} height={42} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 70} y={386} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
              {item}
            </text>
            {index < 4 ? <SvgArrow id="agentmem-budget" d={`M ${x + 141} 381 H ${x + 160}`} tone="muted" /> : null}
          </g>
        )
      })}

      <text x={20} y={424} fontSize={9.7} fill="var(--ni-muted)">
        {L.foot}
      </text>
    </FigureFrame>
  )
}

export function AgentMemToolBudgetFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '工具定义预算',
      title: '不进入预算讨论的 28.1%：30 个工具与 8 个工具',
      label:
        '工具定义的隐性预算图：30 个工具按每个 300 token 计为 9,000 token，占 32K 窗口的 28.1%，越过 10%–15% 的复核线；客服场景只加载 8 个工具共 2,400 token，省下 6,600 token',
      caption:
        '按每个工具平均 300 token 估算，30 个常驻工具每次请求都要重复发送 9,000 token，占 32K 窗口的 28.1%，已经越过 10%–15%（3,200–4,800 token）的复核线。客服场景只加载订单查询、退款、物流与账户等 8 个工具，共 2,400 token，省下 6,600 token，约等于 5.5 段 1,200 token 的检索资料，候选工具也从 30 个降到 8 个。这些数值是估算参数，实际占用应以自己工具集的 tokenizer 统计为准。',
      top1: '01 30 个工具常驻：9,000 token，占 32K 窗口 28.1%',
      rest: '其余窗口 23,000',
      review: '复核线 10%–15% = 3,200–4,800 token',
      ann1: '常驻工具已越过复核线；90 天未被调用的工具进入下线评审',
      top2: '02 按场景加载：客服只留 8 个工具',
      loaded: '8 个工具 2,400',
      freed1: '省下 6,600',
      freed2: '≈ 5.5 段 1,200',
      ann2: '候选工具从 30 个降到 8 个，省下 6,600 token ≈ 5.5 段 1,200 token 检索资料',
      note1: '复核线：占窗口 10%–15%，按 32K 计为 3,200–4,800 token；9,000 已越线。',
      note2: '工具定义每次请求重复发送；裁剪、合并重复工具就是给历史与检索腾空间。',
    },
    {
      kicker: 'Tool-definition budget',
      title: 'The 28.1% missing from budget talks: 30 tools versus 8 tools',
      label:
        'Hidden tool-definition budget chart: 30 tools at 300 tokens each consume 9,000 tokens, 28.1% of a 32K window, past the 10%–15% review line; a customer-service scenario loads only 8 tools for 2,400 tokens, saving 6,600 tokens',
      caption:
        'At an estimated 300 tokens per tool, 30 resident tools resend 9,000 tokens on every request, 28.1% of a 32K window, already past the 10%–15% review line (3,200–4,800 tokens). A customer-service scenario loads only 8 tools for order lookup, refunds, shipping, and account, totaling 2,400 tokens and saving 6,600 tokens, about 5.5 chunks of 1,200-token retrieval, while the candidate set drops from 30 to 8. These values are estimates; measure actual usage with your own tokenizer.',
      top1: '01 30 RESIDENT TOOLS: 9,000 TOKENS, 28.1% OF A 32K WINDOW',
      rest: 'rest of window 23,000',
      review: 'review line 10%–15% = 3,200–4,800 tokens',
      ann1: 'Resident tools already cross the line; tools unused for 90 days enter retirement review',
      top2: '02 LOAD BY SCENARIO: CUSTOMER SERVICE KEEPS 8 TOOLS',
      loaded: '8 tools 2,400',
      freed1: 'saves 6,600',
      freed2: '≈ 5.5 × 1,200',
      ann2: 'Candidate set drops from 30 to 8; 6,600 saved ≈ 5.5 chunks of 1,200-token retrieval',
      note1: 'Review line: 10%–15% of the window = 3,200–4,800 tokens at 32K; 9,000 is past it.',
      note2:
        'Tool definitions are resent every request; trimming and merging duplicates buys room for history and retrieval.',
    },
  )

  return (
    <FigureFrame fig="FIG. 1.2" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={386}>
      <text x={20} y={26} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top1}
      </text>

      <rect
        x={20}
        y={62}
        width={241.9}
        height={48}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <rect x={106} y={62} width={43} height={48} fill="var(--ni-amber)" fillOpacity={0.42} />
      <rect x={261.9} y={62} width={618.1} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={570} y={91} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
        {L.rest}
      </text>

      <line x1={127.5} y1={110} x2={127.5} y2={122} stroke="var(--ni-amber)" strokeOpacity={0.6} />
      <text x={106} y={136} fontSize={9.6} fill="var(--ni-amber)">
        {L.review}
      </text>
      <text x={20} y={158} fontSize={9.7} fill="var(--ni-muted)">
        {L.ann1}
      </text>

      <line x1={20} y1={174} x2={880} y2={174} stroke="var(--ni-line-2)" />
      <text x={20} y={196} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.top2}
      </text>

      <text x={20} y={214} fontSize={10} fill="var(--ni-ink)">
        {L.loaded}
      </text>
      <line x1={50} y1={218} x2={50} y2={226} stroke="var(--ni-muted)" strokeOpacity={0.6} />

      <rect
        x={20}
        y={226}
        width={64.5}
        height={48}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <rect
        x={84.5}
        y={226}
        width={177.4}
        height={48}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
        strokeDasharray="4 4"
      />
      <rect x={261.9} y={226} width={618.1} height={48} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={173.2} y={248} textAnchor="middle" fontSize={9.7} fill="var(--ni-ink)">
        {L.freed1}
      </text>
      <text x={173.2} y={264} textAnchor="middle" fontSize={9.7} fill="var(--ni-ink)">
        {L.freed2}
      </text>
      <text x={570} y={255} textAnchor="middle" fontSize={10.2} fill="var(--ni-ink)">
        {L.rest}
      </text>

      <text x={20} y={292} fontSize={9.7} fill="var(--ni-muted)">
        {L.ann2}
      </text>

      <rect x={20} y={306} width={860} height={64} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect x={20} y={306} width={3} height={64} fill="var(--ni-amber)" />
      <text x={34} y={326} fontSize={9.7} fill="var(--ni-ink)">
        {L.note1}
      </text>
      <text x={34} y={346} fontSize={9.7} fill="var(--ni-muted)">
        {L.note2}
      </text>
    </FigureFrame>
  )
}

export function AgentMemRetrievalTradeoffFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '检索约束',
      title: '检索的四个约束：触发成本、硬过滤、条数与得分',
      label:
        '检索策略四面板图：每天 120,000 次读取机会在 40% 与 80% 触发率下的调用与成本；存储层的用户、任务、权限与时间过滤；top-3 与 top-10 的覆盖率、token 与干扰率交换；两条记忆按相关性、来源、时间与置信度加权的得分条',
      caption:
        '左上是触发成本：每天 120,000 次读取机会，40% 触发为 48,000 次、72 元/天，80% 触发为 96,000 次、144 元/天。右上是存储层硬过滤与两个反例。左下对比 top-3 与 top-10：覆盖率从 80% 升到 85%，多花 2,100 token，干扰率从 48.8% 升到 89.3%。右下按 0.5、0.2、0.2、0.1 的权重算两条记忆的得分：180 天前用户明确说的“喜欢简洁”得 0.79，7 天前系统推断的“喜欢详细”得 0.745。',
      trigTitle: '01 触发：每天 120,000 次读取机会',
      trig1: '触发率 40% → 48,000 次/天',
      trig1r: '36M token · 约 72 元/天',
      trig2: '触发率 80% → 96,000 次/天',
      trig2r: '72M token · 约 144 元/天',
      trigNote: '每次 250ms、750 token；2 元/百万 token；延迟影响面 40% → 80%',
      trigCond: '触发条件：提到过去的人 / 事 / 偏好；缺关键信息；需读历史状态',
      filterTitle: '02 范围：过滤在存储层完成',
      filters: ['user_id', '当前任务', '角色权限', '12 个月'],
      scope1: '反例 1：A、B 都存了“家庭地址”，缺 user_id 会同时取回',
      scope2: '反例 2：跨任务把上一单“已退款”带进新订单',
      scope3: '默认范围：当前用户、当前任务、未过期',
      scopeNote: '提示是软约束，存储层过滤是硬约束',
      countTitle: '03 数量：多取 7 条的代价',
      colA: 'top-3',
      colB: 'top-10',
      colASub: '3 × 300 = 900 token',
      colBSub: '10 × 300 = 3,000（+2,100）',
      covA: '覆盖 80%',
      covB: '覆盖 85%',
      intA: '干扰 48.8%',
      intB: '干扰 89.3%',
      countL1: '起步 top-3；命中率 < 90% 且干扰率 < 20% 才加到 5 条',
      countL2: '干扰率 > 30%：先修排序或收紧范围，继续加条数放大噪音',
      countL3: '每条 300 token；20% 独立无关概率：1−0.8³ / 1−0.8¹⁰',
      scoreTitle: '04 排序：加权得分与时间半衰期',
      scoreFormula: '得分 = 0.5·相关性 + 0.2·来源 + 0.2·时间 + 0.1·置信度',
      legend: ['相关性 .5', '来源 .2', '时间 .2', '置信度 .1'],
      barATitle: '180 天前 · 用户明说“喜欢简洁”',
      barA: '0.45 + 0.20 + 0.05 + 0.09 = 0.79',
      barBTitle: '7 天前 · 系统推断“喜欢详细”',
      barB: '0.425 + 0.08 + 0.19 + 0.05 = 0.745',
      scoreNote: '时间项 = 0.5^(距今天数 ÷ 90)：0.25 vs 0.95；显式陈述总分仍胜出',
    },
    {
      kicker: 'Retrieval constraints',
      title: 'Four retrieval constraints: trigger cost, hard filters, count, and score',
      label:
        'Four-panel retrieval strategy chart: 120,000 daily read opportunities at 40% and 80% trigger rates; storage-layer user, task, role, and time filters; top-3 vs top-10 coverage, token, and interference trade-off; two weighted score bars across relevance, source, time, and confidence',
      caption:
        'Top left is trigger cost: 120,000 daily read opportunities at 40% means 48,000 calls and 72 CNY/day, while 80% means 96,000 calls and 144 CNY/day. Top right shows storage-layer filters and two counterexamples. Bottom left compares top-3 and top-10: coverage rises from 80% to 85% for 2,100 extra tokens while interference climbs from 48.8% to 89.3%. Bottom right scores two memories with weights 0.5, 0.2, 0.2, 0.1: an explicit “concise” from 180 days ago scores 0.79, while a 7-day-old system inference of “detailed” scores 0.745.',
      trigTitle: '01 TRIGGER: 120,000 READ OPPORTUNITIES PER DAY',
      trig1: 'trigger 40% → 48,000 calls/day',
      trig1r: '36M tokens · ≈ 72 CNY/day',
      trig2: 'trigger 80% → 96,000 calls/day',
      trig2r: '72M tokens · ≈ 144 CNY/day',
      trigNote: 'Each call 250ms, 750 tokens; 2 CNY/M tokens; latency hits 40% → 80%',
      trigCond: 'Triggers: past people/events/prefs; missing info; past state',
      filterTitle: '02 SCOPE: FILTERING AT THE STORAGE LAYER',
      filters: ['user_id', 'task', 'role', '12 months'],
      scope1: 'Example 1: A & B both have “home address”; no user_id returns both',
      scope2: 'Example 2: cross-task pulls “refunded” into a new order',
      scope3: 'Default scope: current user, current task, not expired',
      scopeNote: 'A prompt is a soft constraint; storage-layer filtering is hard',
      countTitle: '03 COUNT: THE COST OF 7 MORE ITEMS',
      colA: 'top-3',
      colB: 'top-10',
      colASub: '3 × 300 = 900 tokens',
      colBSub: '10 × 300 = 3,000 (+2,100)',
      covA: 'coverage 80%',
      covB: 'coverage 85%',
      intA: 'interference 48.8%',
      intB: 'interference 89.3%',
      countL1: 'Start at top-3; raise to 5 only if hit < 90% and interference < 20%',
      countL2: 'Interference > 30%: fix ranking or scope; more items amplify noise',
      countL3: '300 tokens each; 20% independent irrelevance: 1−0.8³ / 1−0.8¹⁰',
      scoreTitle: '04 RANKING: WEIGHTED SCORE AND TIME HALF-LIFE',
      scoreFormula: 'score = 0.5·relevance + 0.2·source + 0.2·time + 0.1·confidence',
      legend: ['relevance .5', 'source .2', 'time .2', 'confidence .1'],
      barATitle: '180 days ago · user explicitly said “concise”',
      barA: '0.45 + 0.20 + 0.05 + 0.09 = 0.79',
      barBTitle: '7 days ago · system inferred “detailed”',
      barB: '0.425 + 0.08 + 0.19 + 0.05 = 0.745',
      scoreNote: 'Time = 0.5^(days ÷ 90): 0.25 vs 0.95; explicit still wins on total',
    },
  )

  const legendColors = ['var(--ni-mint)', 'var(--ni-amber)', 'var(--ni-muted)', 'var(--ni-ink)']
  const legendX = [470, 562, 654, 746]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={448}>
      <ArrowDefs id="agentmem-retrieval" />

      <rect x={20} y={24} width={416} height={166} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={44} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.trigTitle}
      </text>
      <text x={34} y={68} fontSize={10.1} fill="var(--ni-ink)">
        {L.trig1}
      </text>
      <text x={422} y={68} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.trig1r}
      </text>
      <rect x={34} y={76} width={388} height={14} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <rect
        x={34}
        y={76}
        width={155.2}
        height={14}
        fill="var(--ni-mint)"
        fillOpacity={0.36}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={34} y={114} fontSize={10.1} fill="var(--ni-ink)">
        {L.trig2}
      </text>
      <text x={422} y={114} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.trig2r}
      </text>
      <rect x={34} y={122} width={388} height={14} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <rect
        x={34}
        y={122}
        width={310.4}
        height={14}
        fill="var(--ni-amber)"
        fillOpacity={0.36}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <text x={34} y={154} fontSize={9.5} fill="var(--ni-muted)">
        {L.trigNote}
      </text>
      <text x={34} y={172} fontSize={9.5} fill="var(--ni-muted)">
        {L.trigCond}
      </text>

      <rect x={456} y={24} width={424} height={166} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={470} y={44} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.filterTitle}
      </text>
      {L.filters.map((item, index) => {
        const x = 470 + index * 104
        return (
          <g key={item}>
            <rect x={x} y={56} width={84} height={32} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <text x={x + 42} y={76} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
              {item}
            </text>
            {index < 3 ? <SvgArrow id="agentmem-retrieval" d={`M ${x + 85} 72 H ${x + 103}`} tone="muted" /> : null}
          </g>
        )
      })}
      <text x={470} y={110} fontSize={9.5} fill="var(--ni-ink)">
        {L.scope1}
      </text>
      <text x={470} y={128} fontSize={9.5} fill="var(--ni-ink)">
        {L.scope2}
      </text>
      <text x={470} y={146} fontSize={9.5} fill="var(--ni-ink)">
        {L.scope3}
      </text>
      <text x={470} y={164} fontSize={9.5} fill="var(--ni-muted)">
        {L.scopeNote}
      </text>

      <rect x={20} y={206} width={416} height={224} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={226} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.countTitle}
      </text>
      <text x={34} y={250} fontSize={10.3} fontWeight={500} fill="var(--ni-mint)">
        {L.colA}
      </text>
      <text x={34} y={268} fontSize={9.5} fill="var(--ni-muted)">
        {L.colASub}
      </text>
      <text x={34} y={288} fontSize={9.5} fill="var(--ni-ink)">
        {L.covA}
      </text>
      <rect x={34} y={294} width={160} height={12} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <rect
        x={34}
        y={294}
        width={128}
        height={12}
        fill="var(--ni-mint)"
        fillOpacity={0.36}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={34} y={322} fontSize={9.5} fill="var(--ni-ink)">
        {L.intA}
      </text>
      <rect x={34} y={328} width={160} height={12} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <rect
        x={34}
        y={328}
        width={78.08}
        height={12}
        fill="var(--ni-amber)"
        fillOpacity={0.42}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />

      <text x={236} y={250} fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.colB}
      </text>
      <text x={236} y={268} fontSize={9.5} fill="var(--ni-muted)">
        {L.colBSub}
      </text>
      <text x={236} y={288} fontSize={9.5} fill="var(--ni-ink)">
        {L.covB}
      </text>
      <rect x={236} y={294} width={160} height={12} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <rect
        x={236}
        y={294}
        width={136}
        height={12}
        fill="var(--ni-mint)"
        fillOpacity={0.36}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={236} y={322} fontSize={9.5} fill="var(--ni-ink)">
        {L.intB}
      </text>
      <rect x={236} y={328} width={160} height={12} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <rect
        x={236}
        y={328}
        width={142.88}
        height={12}
        fill="var(--ni-amber)"
        fillOpacity={0.42}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />

      <text x={34} y={360} fontSize={9.6} fill="var(--ni-ink)">
        {L.countL1}
      </text>
      <text x={34} y={380} fontSize={9.6} fill="var(--ni-ink)">
        {L.countL2}
      </text>
      <text x={34} y={400} fontSize={9.6} fill="var(--ni-muted)">
        {L.countL3}
      </text>

      <rect x={456} y={206} width={424} height={224} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={470} y={226} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.scoreTitle}
      </text>
      <text x={470} y={246} fontSize={9.6} fill="var(--ni-ink)">
        {L.scoreFormula}
      </text>
      {L.legend.map((item, index) => (
        <g key={item}>
          <rect
            x={legendX[index]}
            y={254}
            width={8}
            height={8}
            fill={legendColors[index]}
            fillOpacity={index === 3 ? 0.36 : 0.42}
          />
          <text x={legendX[index] + 12} y={263} fontSize={9.5} fill="var(--ni-muted)">
            {item}
          </text>
        </g>
      ))}

      <text x={470} y={282} fontSize={9.5} fill="var(--ni-ink)">
        {L.barATitle}
      </text>
      <rect
        x={470}
        y={288}
        width={157.5}
        height={22}
        fill="var(--ni-mint)"
        fillOpacity={0.42}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <rect
        x={627.5}
        y={288}
        width={70}
        height={22}
        fill="var(--ni-amber)"
        fillOpacity={0.42}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <rect
        x={697.5}
        y={288}
        width={17.5}
        height={22}
        fill="var(--ni-muted)"
        fillOpacity={0.42}
        stroke="var(--ni-muted)"
        strokeOpacity={0.6}
      />
      <rect
        x={715}
        y={288}
        width={31.5}
        height={22}
        fill="var(--ni-ink)"
        fillOpacity={0.36}
        stroke="var(--ni-ink)"
        strokeOpacity={0.6}
      />
      <text x={756} y={304} fontSize={10.3} fontWeight={500} fill="var(--ni-mint)">
        0.79
      </text>
      <text x={470} y={326} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.barA}
      </text>

      <text x={470} y={350} fontSize={9.5} fill="var(--ni-ink)">
        {L.barBTitle}
      </text>
      <rect
        x={470}
        y={356}
        width={148.75}
        height={22}
        fill="var(--ni-mint)"
        fillOpacity={0.42}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <rect
        x={618.75}
        y={356}
        width={28}
        height={22}
        fill="var(--ni-amber)"
        fillOpacity={0.42}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <rect
        x={646.75}
        y={356}
        width={66.5}
        height={22}
        fill="var(--ni-muted)"
        fillOpacity={0.42}
        stroke="var(--ni-muted)"
        strokeOpacity={0.6}
      />
      <rect
        x={713.25}
        y={356}
        width={17.5}
        height={22}
        fill="var(--ni-ink)"
        fillOpacity={0.36}
        stroke="var(--ni-ink)"
        strokeOpacity={0.6}
      />
      <text x={740} y={372} fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        0.745
      </text>
      <text x={470} y={394} fontSize={9.6} fill="var(--ni-muted)" className="art-fig-mono">
        {L.barB}
      </text>
      <text x={470} y={416} fontSize={9.5} fill="var(--ni-muted)">
        {L.scoreNote}
      </text>
    </FigureFrame>
  )
}

export function AgentMemForgettingLifecycleFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '遗忘与删除',
      title: '四类记忆的控制升级、冲突裁决顺序与删除清单',
      label:
        '记忆遗忘与删除图：左上按敏感度与持久性标出会话记忆、任务检查点、长期偏好、身份与健康；右上列出四类记忆的写入、访问与到期控制；左下是冲突裁决四步；右下是以过敏史为例的六步删除传播与回执',
      caption:
        '左上用敏感度与持久性两个维度定位四类记忆，越靠右上，写入确认、访问范围、留存期限与删除证明越严格；这张图是设计对照，同一条信息在不同产品中的位置会变化，例如地址在电商订单里敏感度较低，在医疗场景里需要更强保护。左下把冲突裁决拆成来源、时间、置信度与具体程度四步，规则无法裁决且后果重时询问用户；右下以“过敏史”为例列出主记录、摘要、向量索引、缓存、日志与备份的删除传播，以及不复制被删内容的回执。',
      mapTitle: '01 持久性 × 敏感度：控制随位置升级',
      xAxis: '敏感度 低 → 高',
      yAxis: '持久性 短 → 长',
      mapNames: ['会话记忆', '任务检查点', '长期偏好', '身份与健康'],
      mapNote: '同一条信息的位置随产品变化：地址在电商订单里敏感较低，医疗场景里需更强保护。',
      ctrlTitle: '02 四类记忆的写入、访问与到期',
      rows: [
        {
          name: '会话记忆',
          tone: 'var(--ni-mint)',
          line1: '会话内短存，结束清空；敏感度最低',
          line2: '不进入跨会话检索，也不需要长期审计',
        },
        {
          name: '任务检查点',
          tone: 'var(--ni-ink)',
          line1: '任务周期内保存，任务结束到期',
          line2: '中等敏感，仅当前任务可读',
        },
        {
          name: '长期偏好',
          tone: 'var(--ni-amber)',
          line1: '跨会话复用，写入需确认',
          line2: '12 个月复核；TTL 与事件触发失效',
        },
        {
          name: '身份与健康',
          tone: 'var(--ni-red)',
          line1: '高敏感，强保护与完整审计',
          line2: '不设自然到期，安排年度复核',
        },
      ],
      confTitle: '03 冲突裁决顺序（5.1–5.2）',
      confSteps: [
        '1 来源：用户显式陈述 > 系统推断；外部同步按源系统质量',
        '2 时间：来源相同，近期优先',
        '3 置信度与具体程度：“喜欢寿司” > “喜欢日本菜”',
        '4 规则无法裁决且后果重（金钱、健康、法律、长期偏好）→ 询问用户',
      ],
      confScope1: '范围冲突保留两条并标注条件：个人吃素 / 家庭聚餐吃荤，',
      confScope2: '不按“新的赢”合并。',
      confFoot: '规则按顺序逐层过滤，不混成一个不透明分数。',
      delTitle: '04 删除传播：以“过敏史”为例',
      chips: [
        ['关系表', '删除主记录'],
        ['摘要', '重建或删除'],
        ['向量索引', '重建'],
        ['缓存', '立即失效'],
        ['日志', '打码'],
        ['备份', '标记到期'],
      ],
      delNote: '任一步缺失，检索都可能把信息带回来。',
      receipt1: '回执：删除 3 条记忆、2 条摘要、1 个向量；',
      receipt2: '1 条财务记录按适用法规保留，访问受限。',
    },
    {
      kicker: 'Forgetting & deletion',
      title: 'Controls step up, conflicts filter in order, deletion follows a checklist',
      label:
        'Memory forgetting and deletion chart: top left maps session memory, task checkpoints, long-term preferences, and identity and health across sensitivity and persistence; top right lists writing, access, and expiry controls; bottom left gives four conflict adjudication steps; bottom right shows the six-step deletion chain for allergy history and a receipt',
      caption:
        'The map places four memory types along sensitivity and persistence; toward the upper right, write confirmation, access scope, retention, and proof of deletion become stricter. It is a design reference, not a natural law: the same fact moves between products, such as an address that has low sensitivity in e-commerce orders but needs stronger protection in medical care. Bottom left splits conflict adjudication into source, time, confidence, and specificity, asking the user when rules cannot decide and stakes are high; bottom right traces deletion of “allergy history” across primary records, summaries, vector indexes, caches, logs, and backups, with a receipt that never copies deleted content.',
      mapTitle: '01 PERSISTENCE × SENSITIVITY: CONTROLS STEP UP',
      xAxis: 'sensitivity low → high',
      yAxis: 'persistence short → long',
      mapNames: ['Session memory', 'Task checkpoint', 'Long-term preference', 'Identity & health'],
      mapNote: 'Position varies: an address is low-risk in retail, higher in care.',
      ctrlTitle: '02 WRITING, ACCESS, AND EXPIRY BY MEMORY TYPE',
      rows: [
        {
          name: 'Session memory',
          tone: 'var(--ni-mint)',
          line1: 'Short-lived within a session; cleared at the end',
          line2: 'Not retrieved across sessions; no long-term audit',
        },
        {
          name: 'Task checkpoint',
          tone: 'var(--ni-ink)',
          line1: 'Kept for the task duration; expires when the task ends',
          line2: 'Medium sensitivity; readable only by the current task',
        },
        {
          name: 'Long-term preference',
          tone: 'var(--ni-amber)',
          line1: 'Reused across sessions; writes need confirmation',
          line2: '12-month review; TTL plus event triggers',
        },
        {
          name: 'Identity and health',
          tone: 'var(--ni-red)',
          line1: 'High sensitivity; strong protection and full audit',
          line2: 'No natural expiry; annual review scheduled',
        },
      ],
      confTitle: '03 CONFLICT ADJUDICATION ORDER (5.1–5.2)',
      confSteps: [
        '1 Source: explicit user > inference; sync scored by source quality',
        '2 Time: same source → more recent wins',
        '3 Confidence / specificity: “sushi” > “Japanese food”',
        '4 Undecidable and high stakes (money, health, law) → ask the user',
      ],
      confScope1: 'Scope conflict keeps both: vegetarian alone, meat at family meals;',
      confScope2: 'do not merge into one with “newer wins”.',
      confFoot: 'Rules filter in order, not as one opaque score.',
      delTitle: '04 DELETION PROPAGATION: “ALLERGY HISTORY”',
      chips: [
        ['Relational table', 'delete primary'],
        ['Summaries', 'rebuild or drop'],
        ['Vector index', 'rebuild'],
        ['Cache', 'invalidate now'],
        ['Logs', 'mask fields'],
        ['Backups', 'mark for expiry'],
      ],
      delNote: 'Miss one step and retrieval may bring the data back.',
      receipt1: 'Receipt: deleted 3 memories, 2 summaries, 1 vector;',
      receipt2: '1 financial record retained under rules, restricted access.',
    },
  )

  const points = [
    { x: 140.4, y: 242, tone: 'var(--ni-mint)', dot: 'var(--ni-mint)' },
    { x: 225.9, y: 179, tone: 'var(--ni-ink)', dot: 'var(--ni-ink)' },
    { x: 311.4, y: 116, tone: 'var(--ni-amber)', dot: 'var(--ni-amber)' },
    { x: 379.8, y: 95, tone: 'var(--ni-red)', dot: 'var(--ni-red)' },
  ]
  const chipPositions = [
    { x: 474, y: 384 },
    { x: 606, y: 384 },
    { x: 738, y: 384 },
    { x: 474, y: 446 },
    { x: 606, y: 446 },
    { x: 738, y: 446 },
  ]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={566}>
      <rect x={20} y={24} width={420} height={314} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={44} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.mapTitle}
      </text>
      <line x1={72} y1={284} x2={414} y2={284} stroke="var(--ni-line)" />
      <line x1={72} y1={284} x2={72} y2={74} stroke="var(--ni-line)" />
      <text x={243} y={304} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.xAxis}
      </text>
      <text x={42} y={186} transform="rotate(-90 42 186)" textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.yAxis}
      </text>

      {points.map((point, index) => (
        <circle
          key={L.mapNames[index]}
          cx={point.x}
          cy={point.y}
          r={5}
          fill={point.dot}
          fillOpacity={0.36}
          stroke={point.dot}
          strokeOpacity={0.6}
        />
      ))}
      <text x={152} y={246} fontSize={9.8} fill="var(--ni-ink)">
        {L.mapNames[0]}
      </text>
      <text x={238} y={183} fontSize={9.8} fill="var(--ni-ink)">
        {L.mapNames[1]}
      </text>
      <text x={299} y={134} textAnchor="end" fontSize={9.8} fill="var(--ni-ink)">
        {L.mapNames[2]}
      </text>
      <text x={404} y={80} textAnchor="end" fontSize={9.8} fill="var(--ni-ink)">
        {L.mapNames[3]}
      </text>
      <text x={34} y={322} fontSize={9.5} fill="var(--ni-muted)">
        {L.mapNote}
      </text>

      <rect x={460} y={24} width={420} height={314} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={474} y={44} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.ctrlTitle}
      </text>
      {L.rows.map((row, index) => {
        const y = 58 + index * 66
        return (
          <g key={row.name}>
            <rect x={474} y={y} width={392} height={62} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <rect x={474} y={y} width={3} height={62} fill={row.tone} />
            <text x={488} y={y + 19} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
              {row.name}
            </text>
            <text x={488} y={y + 35} fontSize={9.5} fill="var(--ni-ink)">
              {row.line1}
            </text>
            <text x={488} y={y + 51} fontSize={9.5} fill="var(--ni-muted)">
              {row.line2}
            </text>
          </g>
        )
      })}

      <rect x={20} y={352} width={420} height={198} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={34} y={372} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.confTitle}
      </text>
      {L.confSteps.map((step, index) => (
        <text
          key={step}
          x={34}
          y={396 + index * 22}
          fontSize={9.5}
          fill={index === 3 ? 'var(--ni-amber)' : 'var(--ni-ink)'}
        >
          {step}
        </text>
      ))}
      <text x={34} y={488} fontSize={9.5} fill="var(--ni-ink)">
        {L.confScope1}
      </text>
      <text x={34} y={506} fontSize={9.5} fill="var(--ni-ink)">
        {L.confScope2}
      </text>
      <text x={34} y={528} fontSize={9.5} fill="var(--ni-muted)">
        {L.confFoot}
      </text>

      <rect x={460} y={352} width={420} height={198} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={474} y={372} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.delTitle}
      </text>
      {L.chips.map((chip, index) => {
        const pos = chipPositions[index]
        return (
          <g key={chip[0]}>
            <rect x={pos.x} y={pos.y} width={124} height={42} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <text
              x={pos.x + 62}
              y={pos.y + 17}
              textAnchor="middle"
              fontSize={9.6}
              fontWeight={500}
              fill="var(--ni-ink)"
            >
              {chip[0]}
            </text>
            <text x={pos.x + 62} y={pos.y + 34} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
              {chip[1]}
            </text>
          </g>
        )
      })}
      <text x={474} y={502} fontSize={9.5} fill="var(--ni-muted)">
        {L.delNote}
      </text>
      <text x={474} y={520} fontSize={9.5} fill="var(--ni-ink)">
        {L.receipt1}
      </text>
      <text x={474} y={536} fontSize={9.5} fill="var(--ni-ink)">
        {L.receipt2}
      </text>
    </FigureFrame>
  )
}
