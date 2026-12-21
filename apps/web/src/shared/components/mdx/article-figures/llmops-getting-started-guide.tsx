import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for llmops-getting-started-guide.
 *
 * 1. LlmopsMinimalLoopFigure — the six-step loop, the record each step persists, and the rollback switch outside it.
 * 2. LlmopsGatewayContractFigure — where the gateway sits on the request path and what each of the four layers owns.
 * 3. LlmopsUnitCostFigure — stacked cost per solved task across the four scenarios of section 6.4.
 */

export function LlmopsMinimalLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '最小回路',
      title: '六步回路，以及每一步落盘的记录',
      label:
        '最小 LLMOps 回路：请求、路由、生成与校验、抽样、复核、回流六步顺时针成环，每步对应一类落盘记录，回滚开关位于回路之外',
      caption:
        '回路顺时针走完六步：请求带上场景、发布版本与 request_id，路由选定模型快照、提示与索引，生成与校验执行格式、引用与拒答检查，抽样把随机留样与用户反馈分开标记，复核按失败类型标注，回流去重后生成新的评测集版本。回滚开关位于回路之外，平时不参与日常流转，只在偏差不可接受时切回上一组已评测的版本组合。',
      steps: [
        { title: '01 请求', detail: '带上场景、发布版本与请求标识', record: '写入日志与追踪入口' },
        { title: '02 路由', detail: '选快照、提示、参数与检索索引', record: '写入同一请求的上下文' },
        { title: '03 生成与校验', detail: '格式 / 引用 / 拒答三项检查', record: '校验失败按预定策略降级' },
        { title: '04 抽样', detail: '随机留样 + 用户主动反馈', record: '两类样本分开标记' },
        { title: '05 复核', detail: '按统一失败类型标注', record: '形成可统计的失败标签' },
        { title: '06 回流', detail: '去重后补进对应分层', record: '生成新的评测集版本' },
      ],
      hub1: '每一步落盘，按版本与场景聚合',
      hub2: '场景 · 发布版本 · request_id',
      back: '下一版门槛',
      rollbackTitle: '回滚开关 · 位于回路之外',
      rollbackNote: '平时不参与日常流转，只在偏差不可接受时动作',
      rollbackAction1: '异常时切回上一组已评测的版本组合',
      rollbackAction2: '目标 5 分钟内生效，不依赖重新部署',
      onlyDrift: '仅在偏差不可接受时',
    },
    {
      kicker: 'Minimal loop',
      title: 'Six steps, and the record each step persists',
      label:
        'The minimal LLMOps loop: request, routing, generation and validation, sampling, review and backflow form a clockwise ring, each step persisting one kind of record, with the rollback switch outside the loop',
      caption:
        'The loop runs clockwise through six steps: the request carries scenario, release version and request_id; routing picks the snapshot, prompt and index; generation and validation run format, citation and refusal checks; sampling marks random retention and user feedback separately; review labels by failure taxonomy; backflow deduplicates and produces a new evaluation set version. The rollback switch sits outside the loop, stays out of daily flow, and only switches back to the last evaluated version set when drift becomes unacceptable.',
      steps: [
        { title: '01 Request', detail: 'Scenario · release · request_id', record: 'Written to logs and trace entry' },
        {
          title: '02 Routing',
          detail: 'Snapshot, prompt, parameters, index',
          record: 'Written into the request context',
        },
        {
          title: '03 Generate & validate',
          detail: 'Format, citation and refusal checks',
          record: 'Failures degrade per policy',
        },
        { title: '04 Sampling', detail: 'Random retention + user feedback', record: 'Two kinds kept separately' },
        { title: '05 Review', detail: 'Label by a unified failure taxonomy', record: 'Countable failure tags' },
        { title: '06 Backflow', detail: 'Dedupe and add to its stratum', record: 'New evaluation set version' },
      ],
      hub1: 'Every step writes a record, grouped by version',
      hub2: 'scenario · release version · request_id',
      back: 'next gate',
      rollbackTitle: 'Rollback switch · outside the loop',
      rollbackNote: 'Not part of daily flow; acts only on unacceptable drift',
      rollbackAction1: 'On drift, restore the last evaluated version set',
      rollbackAction2: 'Target: live within 5 min, no redeploy',
      onlyDrift: 'only on unacceptable drift',
    },
  )

  const xs = [20, 330, 640]
  const tones: FigureTone[] = ['muted', 'mint', 'muted', 'amber', 'muted', 'muted']
  const slots = [
    { x: xs[0], y: 36 },
    { x: xs[1], y: 36 },
    { x: xs[2], y: 36 },
    { x: xs[2], y: 208 },
    { x: xs[1], y: 208 },
    { x: xs[0], y: 208 },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={402}>
      <ArrowDefs id="llmops-loop" />
      {L.steps.map((step, index) => {
        const { x, y } = slots[index]
        return (
          <g key={step.title}>
            <rect x={x} y={y} width={240} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={3} height={86} fill={FIGURE_COLOR[tones[index]]} />
            <text x={x + 16} y={y + 25} fontSize={12.4} fontWeight={500} fill="var(--ni-ink)">
              {step.title}
            </text>
            <text x={x + 16} y={y + 47} fontSize={10} fill="var(--ni-ink)">
              {step.detail}
            </text>
            <text x={x + 16} y={y + 65} fontSize={9.6} fill="var(--ni-muted)">
              {step.record}
            </text>
          </g>
        )
      })}

      <SvgArrow id="llmops-loop" d="M 264 79 L 326 79" tone="mint" />
      <SvgArrow id="llmops-loop" d="M 574 79 L 636 79" tone="mint" />
      <SvgArrow id="llmops-loop" d="M 760 126 L 760 204" tone="amber" />
      <SvgArrow id="llmops-loop" d="M 636 251 L 574 251" tone="amber" />
      <SvgArrow id="llmops-loop" d="M 326 251 L 264 251" tone="mint" />
      <SvgArrow id="llmops-loop" d="M 140 204 L 140 126" tone="mint" />

      <rect x={282} y={140} width={336} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={450} y={162} textAnchor="middle" fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.hub1}
      </text>
      <text x={450} y={180} textAnchor="middle" fontSize={9.7} fill="var(--ni-muted)" className="art-fig-mono">
        {L.hub2}
      </text>
      <text x={130} y={171} textAnchor="end" fontSize={9.6} fill="var(--ni-muted)">
        {L.back}
      </text>

      <rect x={20} y={322} width={860} height={58} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <rect x={20} y={322} width={3} height={58} fill="var(--ni-amber)" />
      <text x={36} y={345} fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
        {L.rollbackTitle}
      </text>
      <text x={36} y={364} fontSize={9.7} fill="var(--ni-muted)">
        {L.rollbackNote}
      </text>
      <line x1={522} y1={332} x2={522} y2={370} stroke="var(--ni-line-2)" strokeDasharray="3 4" />
      <text x={544} y={345} fontSize={9.8} fill="var(--ni-ink)">
        {L.rollbackAction1}
      </text>
      <text x={544} y={363} fontSize={9.8} fill="var(--ni-ink)">
        {L.rollbackAction2}
      </text>
      <SvgArrow id="llmops-loop" d="M 605 320 L 605 298" tone="amber" dashed opacity={0.65} />
      <text x={616} y={313} fontSize={9.5} fill="var(--ni-muted)">
        {L.onlyDrift}
      </text>
    </FigureFrame>
  )
}

export function LlmopsGatewayContractFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '网关与四层',
      title: '网关在请求路径上的位置，以及四层各自写入的数据',
      label:
        '模型网关在请求路径中的位置与 10 毫秒一跳；接入、编排、评测、观测四层各自的职责、写入的版本记录、两处常见绕过缺口，以及网关不可用时按风险区分的失败策略',
      caption:
        '网关在请求入口集中完成鉴权、限流、重试、计费与版本注入，10 毫秒一跳要计入超时预算。四层按职责与数据责任划分：接入层把模型快照、提示版本与索引版本写进响应元数据和日志，编排层消费这些版本并记录校验结果，观测层按版本与场景聚合各层数据，评测层离线消费观测层回流的标注样本并守住发布门槛。两处绕过会留下缺口：在网关里临时改提示却不经评测层，或在编排层直接改模型却不记录版本。网关不可用时，低风险只读问答可返回缓存或友好失败，高风险操作失败关闭并转人工。',
      s1: '01 网关在请求路径上的位置',
      pathA: '业务请求',
      pathALine1: '场景 · 用户输入',
      pathALine2: '业务参数与问题',
      pathB: '模型网关 · +10 ms',
      pathBLine1: '鉴权 · 限流 · 重试 · 计费',
      pathBLine2: '供应商适配 · 注入场景与版本',
      pathC: '编排层',
      pathCLine1: '提示 · 检索 · 工具',
      pathCLine2: '输出格式与引用校验',
      pathD: '模型供应商',
      pathDLine1: '按路由配置固定快照',
      pathDLine2: '不跟随移动别名',
      ledger: '发布单元写入每个请求的日志：代码提交 · 提示版本 + 哈希 · 模型快照 · 关键参数 · 检索索引 · 评测集版本',
      s2: '02 四层的职责与版本数据',
      cards: [
        {
          title: '接入层',
          tone: 'mint',
          role: ['鉴权 / 限流 / 路由', '重试 / 计费 / 供应商适配'],
          record: ['写：快照、提示、索引版本', '→ 响应元数据与日志'],
          third: ['缺口：网关临时改提示', '不经评测层'],
          thirdKind: 'gap',
        },
        {
          title: '编排层',
          tone: 'muted',
          role: ['提示 / 检索 / 工具调用', '输出格式与引用校验'],
          record: ['消费接入层给出的版本', '记录校验结果与失败类型'],
          third: ['缺口：直接改模型', '接入层不记录版本'],
          thirdKind: 'gap',
        },
        {
          title: '评测层',
          tone: 'mint',
          role: ['评测集 / 判定标准', '回归 / 发布门槛'],
          record: ['离线运行，消费观测层', '回流的标注样本'],
          third: ['产出：通过率与分层指标', '守住发布门槛'],
          thirdKind: 'out',
        },
        {
          title: '观测层',
          tone: 'amber',
          role: ['日志 / 追踪 / 抽样', '告警 / 回滚开关'],
          record: ['按版本与场景聚合各层数据', '维护 request_id 调用链'],
          third: ['样本回流 → 评测层', '告警 / 回滚 → 发布决策'],
          thirdKind: 'out',
        },
      ],
      backflow: '标注样本回流到评测层',
      s3: '03 网关不可用时的失败策略',
      downTitle: '网关不可用',
      downLine1: '一跳 10 ms 计入超时预算',
      downLine2: '多副本 · 健康检查',
      branch1: '低风险只读问答 → 返回缓存或友好失败',
      branch2: '高风险操作 → 失败关闭并转人工',
    },
    {
      kicker: 'Gateway & layers',
      title: 'Where the gateway sits, and what each layer writes',
      label:
        'The model gateway on the request path with its 10 ms hop; the four layers of integration, orchestration, evaluation and observability with their duties, version records, two common bypass gaps, and risk-based failure policy when the gateway is down',
      caption:
        'The gateway centralizes authentication, rate limiting, retries, billing and version injection at request entry, and its 10 ms hop must count in the timeout budget. The four layers divide responsibilities and data ownership: integration writes snapshot, prompt and index versions into response metadata and logs; orchestration consumes those versions and records validation results; observability aggregates every layer by version and scenario; evaluation runs offline on labeled samples backfilled from observability and holds the launch gate. Two bypasses leave gaps: editing a prompt in the gateway without the evaluation layer, or changing the model in orchestration without recording the version. When the gateway is down, low-risk read-only Q&A may return a cached or friendly failure, while high-risk operations fail closed and hand off to a human.',
      s1: '01 GATEWAY POSITION ON THE REQUEST PATH',
      pathA: 'Request',
      pathALine1: 'Scenario, user input',
      pathALine2: 'Business arguments',
      pathB: 'Model gateway · +10 ms',
      pathBLine1: 'Auth · rate limit · retry · billing',
      pathBLine2: 'Adapter · injects scenario & version',
      pathC: 'Orchestration',
      pathCLine1: 'Prompt · retrieval · tools',
      pathCLine2: 'Format & citation validation',
      pathD: 'Model provider',
      pathDLine1: 'Snapshot pinned by routing',
      pathDLine2: 'never a moving alias',
      ledger:
        'Release unit logged per request: commit · prompt version + hash · snapshot · key params · retrieval index · eval set',
      s2: '02 DUTIES AND VERSION DATA OF THE FOUR LAYERS',
      cards: [
        {
          title: 'Integration layer',
          tone: 'mint',
          role: ['Auth / rate limit / routing', 'retry / billing / adapter'],
          record: ['Writes snapshot, prompt, index', '→ response metadata + logs'],
          third: ['Gap: a prompt edit in the', 'gateway skips evaluation'],
          thirdKind: 'gap',
        },
        {
          title: 'Orchestration layer',
          tone: 'muted',
          role: ['Prompt / retrieval / tools', 'output format & citations'],
          record: ['Consumes integration versions', 'logs validation outcomes'],
          third: ['Gap: change the model here,', 'integration logs no version'],
          thirdKind: 'gap',
        },
        {
          title: 'Evaluation layer',
          tone: 'mint',
          role: ['Eval sets / criteria', 'regression / launch gate'],
          record: ['Runs offline on labeled', 'samples backfilled from logs'],
          third: ['Outputs pass rate and strata', 'holds the launch gate'],
          thirdKind: 'out',
        },
        {
          title: 'Observability layer',
          tone: 'amber',
          role: ['Logs / traces / sampling', 'alerting / rollback switch'],
          record: ['Aggregates by version and', 'scenario on request_id'],
          third: ['Samples → evaluation layer', 'alerts / rollback → release'],
          thirdKind: 'out',
        },
      ],
      backflow: 'labeled samples back to evaluation',
      s3: '03 FAILURE POLICY WHEN THE GATEWAY IS DOWN',
      downTitle: 'Gateway down',
      downLine1: '10 ms hop in timeout budget',
      downLine2: 'replicas · health checks',
      branch1: 'Low-risk read-only Q&A → cached or friendly failure',
      branch2: 'High-risk operations → fail closed, hand off to a human',
    },
  )

  const cards = [
    { x: 20, tone: 'mint' as FigureTone },
    { x: 239, tone: 'muted' as FigureTone },
    { x: 458, tone: 'mint' as FigureTone },
    { x: 677, tone: 'amber' as FigureTone },
  ]

  const topBoxes = [
    { x: 20, w: 146, title: L.pathA, l1: L.pathALine1, l2: L.pathALine2, tone: 'muted' as FigureTone },
    { x: 184, w: 252, title: L.pathB, l1: L.pathBLine1, l2: L.pathBLine2, tone: 'mint' as FigureTone },
    { x: 454, w: 196, title: L.pathC, l1: L.pathCLine1, l2: L.pathCLine2, tone: 'muted' as FigureTone },
    { x: 668, w: 212, title: L.pathD, l1: L.pathDLine1, l2: L.pathDLine2, tone: 'muted' as FigureTone },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={472}>
      <ArrowDefs id="llmops-gateway" />
      <text x={20} y={22} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s1}
      </text>
      {topBoxes.map((box, index) => (
        <g key={box.title}>
          <rect x={box.x} y={34} width={box.w} height={70} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
          <rect x={box.x} y={34} width={3} height={70} fill={FIGURE_COLOR[box.tone]} />
          <text x={box.x + 14} y={56} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
            {box.title}
          </text>
          <text x={box.x + 14} y={74} fontSize={9.5} fill="var(--ni-ink)">
            {box.l1}
          </text>
          <text x={box.x + 14} y={90} fontSize={9.5} fill="var(--ni-muted)">
            {box.l2}
          </text>
          {index < topBoxes.length - 1 ? (
            <SvgArrow
              id="llmops-gateway"
              d={`M ${box.x + box.w + 2} 69 L ${topBoxes[index + 1].x - 4} 69`}
              tone="mint"
            />
          ) : null}
        </g>
      ))}

      <rect x={20} y={114} width={860} height={24} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={32} y={130} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.ledger}
      </text>

      <text x={20} y={156} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s2}
      </text>
      {L.cards.map((card, index) => {
        const { x, tone } = cards[index]
        const thirdColor = card.thirdKind === 'gap' ? 'var(--ni-red)' : 'var(--ni-mint)'
        return (
          <g key={card.title}>
            <rect x={x} y={166} width={203} height={144} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={166} width={3} height={144} fill={FIGURE_COLOR[tone]} />
            <text x={x + 14} y={188} fontSize={12.4} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={x + 14} y={208} fontSize={9.4} fill="var(--ni-ink)">
              {card.role[0]}
            </text>
            <text x={x + 14} y={222} fontSize={9.4} fill="var(--ni-ink)">
              {card.role[1]}
            </text>
            <line x1={x + 14} y1={232} x2={x + 189} y2={232} stroke="var(--ni-line-2)" />
            <text x={x + 14} y={246} fontSize={9.4} fill="var(--ni-muted)">
              {card.record[0]}
            </text>
            <text x={x + 14} y={260} fontSize={9.4} fill="var(--ni-muted)">
              {card.record[1]}
            </text>
            <text x={x + 14} y={282} fontSize={9.4} fill={thirdColor}>
              {card.third[0]}
            </text>
            <text x={x + 14} y={296} fontSize={9.4} fill={thirdColor}>
              {card.third[1]}
            </text>
          </g>
        )
      })}

      <SvgArrow id="llmops-gateway" d="M 778 310 L 778 330 L 560 330 L 560 314" tone="mint" dashed opacity={0.65} />
      <text x={669} y={344} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.backflow}
      </text>

      <text x={20} y={364} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.s3}
      </text>
      <rect x={20} y={374} width={180} height={76} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={34} y={396} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
        {L.downTitle}
      </text>
      <text x={34} y={416} fontSize={9.4} fill="var(--ni-ink)">
        {L.downLine1}
      </text>
      <text x={34} y={434} fontSize={9.4} fill="var(--ni-muted)">
        {L.downLine2}
      </text>
      <rect x={272} y={374} width={608} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-mint)" />
      <text x={288} y={395} fontSize={10} fill="var(--ni-ink)">
        {L.branch1}
      </text>
      <rect x={272} y={416} width={608} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-amber)" />
      <text x={288} y={437} fontSize={10} fill="var(--ni-ink)">
        {L.branch2}
      </text>
      <SvgArrow id="llmops-gateway" d="M 202 411 L 268 391" tone="mint" />
      <SvgArrow id="llmops-gateway" d="M 202 413 L 268 433" tone="amber" />
    </FigureFrame>
  )
}

export function LlmopsUnitCostFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '单位经济性',
      title: '每次成功解决的成本，转人工率比模型单价重得多',
      label:
        '四个方案的单次解决成本堆叠条形图：基线 0.625 元、转人工率降至 20% 后 0.425 元、模型单价减半后 0.6225 元、两项同时发生后 0.4225 元，人工接管占据绝大部分成本',
      caption:
        '四根横条按同一比例画出单次解决成本 C_solve = C_model + h × C_human + C_review 的三部分构成（C_human = 2 元/次，C_review = 0.02 元/次，均为文中假设参数）。基线的 0.625 元里人工接管占 0.600 元，模型调用只占 0.005 元；把转人工率从 30% 降到 20% 省下 0.200 元（−32.0%），模型单价减半只省 0.0025 元（−0.4%），两项同时发生为 0.4225 元（−32.4%）。',
      legendModel: '模型调用 C_model',
      legendHandoff: '人工接管 h × C_human',
      legendReview: '抽样复核 C_review',
      rows: [
        { name: '基线（h = 30%）', parts: '0.005 + 0.600 + 0.020', total: '0.625 元', delta: '基线' },
        { name: '转人工率降至 20%', parts: '0.005 + 0.400 + 0.020', total: '0.425 元', delta: '−32.0%' },
        { name: '模型单价减半', parts: '0.0025 + 0.600 + 0.020', total: '0.6225 元', delta: '−0.4%' },
        { name: '两项同时发生', parts: '0.0025 + 0.400 + 0.020', total: '0.4225 元', delta: '−32.4%' },
      ],
      formula:
        'C_solve = C_model + h × C_human + C_review   ·   C_model 0.005 元（含重试与缓存摊销） · C_human 2 元/次 · C_review 0.02 元/次',
      takeaway: '转人工率从 30% 降到 20% 省 0.200 元（−32.0%）；模型单价减半只省 0.0025 元（−0.4%）',
    },
    {
      kicker: 'Unit economics',
      title: 'Cost per solved task: handoff rate outweighs model price',
      label:
        'Stacked bars of cost per solved task for four scenarios: baseline 0.625 CNY, handoff cut to 20% at 0.425 CNY, model price halved at 0.6225 CNY, and both changes at 0.4225 CNY, with human handoff taking most of the cost',
      caption:
        'Four bars share one scale and show the three parts of C_solve = C_model + h × C_human + C_review (C_human = 2 CNY per handoff, C_review = 0.02 CNY, both illustrative inputs from the article). In the 0.625 CNY baseline, human handoff costs 0.600 CNY while the model call costs 0.005 CNY; cutting the handoff rate from 30% to 20% saves 0.200 CNY (−32.0%), halving the model price saves only 0.0025 CNY (−0.4%), and both changes together reach 0.4225 CNY (−32.4%).',
      legendModel: 'Model call C_model',
      legendHandoff: 'Human handoff h × C_human',
      legendReview: 'Sampling review C_review',
      rows: [
        { name: 'Baseline (h = 30%)', parts: '0.005 + 0.600 + 0.020', total: '0.625 CNY', delta: 'base' },
        { name: 'Handoff cut to 20%', parts: '0.005 + 0.400 + 0.020', total: '0.425 CNY', delta: '−32.0%' },
        { name: 'Model price halved', parts: '0.0025 + 0.600 + 0.020', total: '0.6225 CNY', delta: '−0.4%' },
        { name: 'Both changes together', parts: '0.0025 + 0.400 + 0.020', total: '0.4225 CNY', delta: '−32.4%' },
      ],
      formula:
        'C_solve = C_model + h × C_human + C_review   ·   C_human = 2 CNY per handoff · C_review = 0.02 CNY (illustrative)',
      takeaway:
        'Cutting handoff from 30% to 20% saves 0.200 CNY (−32.0%); halving the model price saves only 0.0025 CNY (−0.4%)',
    },
  )

  const unit = 800
  const x0 = 236
  const barYs = [62, 130, 198, 266]
  const stacks = [
    [0.005, 0.6, 0.02],
    [0.005, 0.4, 0.02],
    [0.0025, 0.6, 0.02],
    [0.0025, 0.4, 0.02],
  ]
  const segmentTones: FigureTone[] = ['mint', 'amber', 'muted']

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={382}>
      {[L.legendModel, L.legendHandoff, L.legendReview].map((label, index) => {
        const lx = [20, 190, 380][index]
        return (
          <g key={label}>
            <rect
              x={lx}
              y={16}
              width={12}
              height={12}
              fill={FIGURE_COLOR[segmentTones[index]]}
              fillOpacity={0.28}
              stroke={FIGURE_COLOR[segmentTones[index]]}
              strokeOpacity={0.6}
            />
            <text x={lx + 18} y={26} fontSize={9.6} fill="var(--ni-ink)">
              {label}
            </text>
          </g>
        )
      })}

      {L.rows.map((row, rowIndex) => {
        const y = barYs[rowIndex]
        let cursor = x0
        return (
          <g key={row.name}>
            <text x={20} y={y + 11} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
              {row.name}
            </text>
            <text x={20} y={y + 27} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {row.parts}
            </text>
            {stacks[rowIndex].map((value, index) => {
              const w = value * unit
              const segX = cursor
              cursor += w
              return (
                <rect
                  key={segmentTones[index]}
                  x={segX}
                  y={y}
                  width={Math.max(w, 1.5)}
                  height={26}
                  fill={FIGURE_COLOR[segmentTones[index]]}
                  fillOpacity={0.28}
                  stroke={FIGURE_COLOR[segmentTones[index]]}
                  strokeOpacity={0.6}
                  strokeWidth={0.8}
                />
              )
            })}
            <text x={748} y={y + 18} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
              {row.total}
            </text>
            <text
              x={880}
              y={y + 18}
              textAnchor="end"
              fontSize={10}
              fill={rowIndex === 0 ? 'var(--ni-muted)' : 'var(--ni-mint)'}
            >
              {row.delta}
            </text>
          </g>
        )
      })}

      <rect x={20} y={310} width={860} height={50} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={310} width={3} height={50} fill="var(--ni-mint)" />
      <text x={34} y={330} fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        {L.formula}
      </text>
      <text x={34} y={348} fontSize={9.6} fill="var(--ni-muted)">
        {L.takeaway}
      </text>
    </FigureFrame>
  )
}
