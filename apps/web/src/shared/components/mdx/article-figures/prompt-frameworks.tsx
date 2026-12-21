import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for prompt-frameworks.
 *
 * 1. PromptFwContractBoardFigure — six-element check board with question, missing symptom, and carrier.
 * 2. PromptFwRetryCostFigure — validation/retry branches plus the 12% vs 3% daily cost comparison.
 * 3. PromptFwLayerRoutingFigure — failure-type layer routing plus the first lever for four task types.
 */

export function PromptFwContractBoardFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '任务契约',
      title: '六要素检查板：每一项要回答什么、缺失时怎样暴露、归谁承担',
      label:
        '任务契约六要素检查板：角色与边界、目标与成功标准、可用输入、硬约束、输出格式、失败处理，分别列出要回答的问题、缺失症状与承担层，输出格式与失败处理标为最易漏项',
      caption:
        '六要素各自回答一个问题，也有各自的承担层：角色边界与失败出口可以从提示词延伸到系统级规则和产品流程，硬约束交给提示词与校验代码，输出格式交给 schema 或工具参数。输出格式与失败处理最容易漏掉，卡片用琥珀色标出；上线前逐项确认有归属，比把六段空话写进同一条消息更有用。',
      topNote: '六项不必等长，也不必写进同一条消息；关键是每一项都有明确归属。',
      cards: [
        {
          no: '01',
          title: '角色与边界',
          q: '要回答：谁在做、做到哪、何时停',
          s: '缺失：回答了不该它回答的问题',
          carrier: '归属：系统级 / 任务级提示词',
        },
        {
          no: '02',
          title: '目标与成功标准',
          q: '要回答：什么算完成',
          s: '缺失：输出很长但不对题',
          carrier: '归属：任务级提示词 + 评测样本',
        },
        {
          no: '03',
          title: '可用输入',
          q: '要回答：能引用哪些资料',
          s: '缺失：引用了不存在的资料',
          carrier: '归属：提示词 + 检索或工具',
        },
        {
          no: '04',
          title: '硬约束',
          q: '要回答：不能怎么做',
          s: '缺失：格式、长度反复不达标',
          carrier: '归属：提示词 + 校验代码',
        },
        {
          no: '05',
          title: '输出格式',
          q: '要回答：交付什么字段与结构',
          s: '缺失：解析失败、字段缺失',
          carrier: '归属：schema / 工具参数',
        },
        {
          no: '06',
          title: '失败处理',
          q: '要回答：信息不足、冲突、越权怎么办',
          s: '缺失：编造、硬答、越权',
          carrier: '归属：系统提示 + 产品流程',
        },
      ],
      footNote:
        '最易漏掉的两项：05 输出格式、06 失败处理。失败出口要写清触发条件、输出内容与承接方（追问 / 拒答 / 降级）。',
    },
    {
      kicker: 'Task contract',
      title: 'Six-element check board: what each answers, how it fails, who carries it',
      label:
        'Task contract check board covering role and boundaries, goal and success criteria, available inputs, hard constraints, output format, and failure handling, with each element’s question, missing symptom, and carrier; output format and failure handling are marked as the easiest to omit',
      caption:
        'Each of the six elements answers one question and has an owner: role boundaries and failure exits can extend from the prompt into system-level rules and product flow, hard constraints go to the prompt and validation code, and output format goes to a schema or tool parameters. Output format and failure handling are the easiest to omit and are marked in amber; before launch, confirm every item has an owner instead of writing six empty paragraphs in one message.',
      topNote: 'The six items need not be equal in length or live in one message; every item needs a clear owner.',
      cards: [
        {
          no: '01',
          title: 'Role and boundaries',
          q: 'Question: who acts, within what scope, when to stop',
          s: 'Missing: answers questions outside its remit',
          carrier: 'Carrier: system- / task-level prompt',
        },
        {
          no: '02',
          title: 'Goal and success criteria',
          q: 'Question: what counts as done',
          s: 'Missing: long output that misses the point',
          carrier: 'Carrier: task prompt + eval samples',
        },
        {
          no: '03',
          title: 'Available inputs',
          q: 'Question: which sources may be cited',
          s: 'Missing: cites material that does not exist',
          carrier: 'Carrier: prompt + retrieval or tools',
        },
        {
          no: '04',
          title: 'Hard constraints',
          q: 'Question: what must not be done',
          s: 'Missing: format and length keep missing',
          carrier: 'Carrier: prompt + validation code',
        },
        {
          no: '05',
          title: 'Output format',
          q: 'Question: which fields and structure to deliver',
          s: 'Missing: parse failures, missing fields',
          carrier: 'Carrier: schema / tool parameters',
        },
        {
          no: '06',
          title: 'Failure handling',
          q: 'Question: insufficient info, conflict, or overreach',
          s: 'Missing: fabrication, forced answers, overreach',
          carrier: 'Carrier: system prompt + product flow',
        },
      ],
      footNote:
        'Easiest to omit: 05 output format and 06 failure handling. Each exit names its trigger, output, and receiver (follow up / refuse / degrade).',
    },
  )

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={492}>
      <text x={20} y={28} fontSize={10.2} fill="var(--ni-muted)">
        {L.topNote}
      </text>

      {L.cards.map((card, index) => {
        const x = index % 2 === 0 ? 20 : 456
        const y = 46 + Math.floor(index / 2) * 140
        const highlight = index >= 4
        const accent = highlight ? 'var(--ni-amber)' : 'var(--ni-line)'
        const carrierColor = highlight ? 'var(--ni-amber)' : 'var(--ni-mint)'
        return (
          <g key={card.no}>
            <rect
              x={x}
              y={y}
              width={424}
              height={128}
              fill="var(--ni-panel-2)"
              stroke={highlight ? 'var(--ni-amber)' : 'var(--ni-line)'}
              strokeOpacity={highlight ? 0.6 : undefined}
            />
            <rect x={x} y={y} width={3} height={128} fill={accent} />
            <text x={x + 16} y={y + 25} fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
              {card.no}
            </text>
            <text x={x + 42} y={y + 26} fontSize={12.6} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <line x1={x + 16} y1={y + 38} x2={x + 408} y2={y + 38} stroke="var(--ni-line-2)" />
            <text x={x + 16} y={y + 61} fontSize={10.2} fill="var(--ni-ink)">
              {card.q}
            </text>
            <text x={x + 16} y={y + 82} fontSize={10.2} fill="var(--ni-muted)">
              {card.s}
            </text>
            <rect x={x + 16} y={y + 97} width={4} height={4} fill={carrierColor} />
            <text x={x + 26} y={y + 104} fontSize={9.6} fill={carrierColor}>
              {card.carrier}
            </text>
          </g>
        )
      })}

      <text x={20} y={474} fontSize={9.8} fill="var(--ni-muted)">
        {L.footNote}
      </text>
    </FigureFrame>
  )
}

export function PromptFwRetryCostFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '校验与重试',
      title: '一次调用的失败分支，以及 12% 与 3% 解析失败率的日成本',
      label:
        '单次调用从生成、解析、内容校验到交付下游的路径，解析或内容校验失败重试一次，再失败降级或转人工，权限与业务规则失败不重试；下方把 100,000 次日调用、单次 0.02 元、解析失败率 12% 与加 schema 校验后 3% 的额外日成本画成 240 元与 60 元的条形对比',
      caption:
        '解析或内容校验失败后最多重试一次，再失败就降级或转人工；权限与业务规则失败重试没有意义，直接走拒答、人工或降级。按每天 100,000 次、单次 0.02 元计算，12% 解析失败率下期望成本 0.0224 元/次，每天多花 240 元；schema 校验把失败率降到 3% 后期望成本 0.0206 元/次，额外成本降到 60 元。以上均为假设参数的算术示例。',
      stages: [
        { title: '生成', note: '模型输出' },
        { title: '解析', note: 'JSON · 字段 · 类型', tone: 'mint' as const },
        { title: '内容校验', note: '范围 · 引用 · 加总' },
        { title: '交付下游', note: '校验通过后' },
      ],
      noRetryTitle: '权限 / 业务规则失败',
      noRetryNote: '不重试，直接拒答或人工',
      branchNote: '解析或内容校验失败',
      retry: '重试一次（最多）',
      retryNote: '同单价再调用一次',
      degrade: '降级或转人工',
      degradeNote: '再失败走这里',
      costTitle: '每天额外成本（100,000 次调用 · 单次 0.02 元 · 假设参数）',
      costRows: [
        { label: '无重试（失败率 0%）', formula: '0.0200 元/次', value: '0 元', width: 0, tone: 'muted' as const },
        {
          label: '重试一次，解析失败 12%',
          formula: '0.02 + 12% × 0.02 = 0.0224 元/次',
          value: '240 元 / 日',
          width: 410,
          tone: 'amber' as const,
        },
        {
          label: '加 schema 校验，失败 3%',
          formula: '0.02 + 3% × 0.02 = 0.0206 元/次',
          value: '60 元 / 日',
          width: 102.5,
          tone: 'mint' as const,
        },
      ],
      costNote: '额外成本 = 失败率 × 单次成本 × 调用量：12% × 0.02 × 100,000 = 240 元；3% × 0.02 × 100,000 = 60 元。',
    },
    {
      kicker: 'Validation & retry',
      title: 'Failure branches of one call, and daily cost at 12% vs 3% parse failures',
      label:
        'Path of one call from generation and parsing through content validation to downstream delivery, with one retry for parse or content failures, then degradation or a human, while permission and business-rule failures skip retry; below, bars compare extra daily cost at 100,000 calls, 0.02 CNY per call, and parse failure rates of 12% versus 3% with schema validation, 240 CNY versus 60 CNY',
      caption:
        'A parse or content-validation failure is retried at most once, then degraded or escalated to a human; permission and business-rule failures gain nothing from retry and go straight to refusal, human handoff, or degradation. At 100,000 calls per day and 0.02 CNY per call, a 12% parse failure rate gives an expected 0.0224 CNY per call and 240 CNY extra per day; schema validation lowering failures to 3% gives 0.0206 CNY per call and cuts the extra cost to 60 CNY. All figures are arithmetic under assumed parameters.',
      stages: [
        { title: 'Generate', note: 'model output' },
        { title: 'Parse', note: 'JSON · fields · types', tone: 'mint' as const },
        { title: 'Content check', note: 'range · cite · totals' },
        { title: 'Deliver', note: 'after checks' },
      ],
      noRetryTitle: 'Permission / rule failure',
      noRetryNote: 'no retry: refuse or hand off',
      branchNote: 'parse / content fail',
      retry: 'Retry once (max)',
      retryNote: 'same unit price',
      degrade: 'Degrade or human',
      degradeNote: 'second failure lands here',
      costTitle: 'Extra daily cost (100,000 calls · 0.02 CNY each · assumed)',
      costRows: [
        {
          label: 'No retry (0% failure)',
          formula: '0.0200 CNY/call',
          value: '0 CNY',
          width: 0,
          tone: 'muted' as const,
        },
        {
          label: 'One retry, 12% parse failures',
          formula: '0.02 + 12% × 0.02 = 0.0224 CNY/call',
          value: '240 CNY/day',
          width: 410,
          tone: 'amber' as const,
        },
        {
          label: 'With schema check, 3% failures',
          formula: '0.02 + 3% × 0.02 = 0.0206 CNY/call',
          value: '60 CNY/day',
          width: 102.5,
          tone: 'mint' as const,
        },
      ],
      costNote:
        'Extra cost = failure rate × unit cost × volume: 12% × 0.02 × 100,000 = 240 CNY; 3% × 0.02 × 100,000 = 60 CNY.',
    },
  )

  const stageX = [20, 160, 324, 494]
  const stageW = [122, 146, 152, 140]
  const costColor = {
    muted: 'var(--ni-muted)',
    amber: 'var(--ni-amber)',
    mint: 'var(--ni-mint)',
  } as const

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={454}>
      <ArrowDefs id="pfw-retry" />

      {L.stages.map((stage, index) => {
        const tone = stage.tone ?? 'muted'
        const accent = costColor[tone]
        return (
          <g key={stage.title}>
            <SvgBox
              x={stageX[index]}
              y={40}
              w={stageW[index]}
              h={50}
              lines={[
                { text: stage.title, size: 11.6, fill: 'var(--ni-ink)' },
                { text: stage.note, size: 9.8, fill: 'var(--ni-muted)' },
              ]}
              fill="var(--ni-panel-2)"
              stroke={tone === 'mint' ? 'var(--ni-mint)' : 'var(--ni-line)'}
            />
            {tone === 'mint' ? <rect x={stageX[index]} y={40} width={3} height={50} fill={accent} /> : null}
          </g>
        )
      })}

      <SvgArrow id="pfw-retry" d="M 142 65 L 157 65" tone="mint" width={1.2} />
      <SvgArrow id="pfw-retry" d="M 306 65 L 321 65" tone="mint" width={1.2} />
      <SvgArrow id="pfw-retry" d="M 476 65 L 491 65" tone="mint" width={1.2} />

      <rect x={650} y={40} width={230} height={50} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={650} y={40} width={3} height={50} fill="var(--ni-amber)" />
      <text x={664} y={60} fontSize={10.3} fontWeight={500} fill="var(--ni-ink)">
        {L.noRetryTitle}
      </text>
      <text x={664} y={78} fontSize={9.8} fill="var(--ni-muted)">
        {L.noRetryNote}
      </text>

      <line x1={233} y1={90} x2={233} y2={118} stroke="var(--ni-amber)" strokeWidth={1.1} />
      <line x1={400} y1={90} x2={400} y2={118} stroke="var(--ni-amber)" strokeWidth={1.1} />
      <line x1={233} y1={118} x2={400} y2={118} stroke="var(--ni-amber)" strokeWidth={1.1} />
      <SvgArrow id="pfw-retry" d="M 300 118 L 300 128" tone="amber" width={1.1} />
      <text x={414} y={111} fontSize={9.8} fill="var(--ni-amber)">
        {L.branchNote}
      </text>

      <SvgBox
        x={220}
        y={130}
        w={180}
        h={52}
        lines={[
          { text: L.retry, size: 11.6, fill: 'var(--ni-ink)' },
          { text: L.retryNote, size: 9.8, fill: 'var(--ni-muted)' },
        ]}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-amber)"
      />
      <SvgArrow id="pfw-retry" d="M 400 156 L 434 156" tone="amber" width={1.2} />
      <SvgBox
        x={438}
        y={130}
        w={190}
        h={52}
        lines={[
          { text: L.degrade, size: 11.6, fill: 'var(--ni-ink)' },
          { text: L.degradeNote, size: 9.8, fill: 'var(--ni-muted)' },
        ]}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-line)"
      />

      <line x1={20} y1={208} x2={880} y2={208} stroke="var(--ni-line-2)" />

      <text x={20} y={232} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.costTitle}
      </text>

      {L.costRows.map((row, index) => {
        const y = 250 + index * 54
        const accent = costColor[row.tone]
        return (
          <g key={row.label}>
            <text x={20} y={y + 16} fontSize={10.5} fill="var(--ni-ink)">
              {row.label}
            </text>
            <text x={20} y={y + 34} fontSize={9.7} fill="var(--ni-muted)" className="art-fig-mono">
              {row.formula}
            </text>
            <rect x={250} y={y + 4} width={410} height={22} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            {row.width > 0 ? (
              <rect
                x={250}
                y={y + 4}
                width={row.width}
                height={22}
                fill={accent}
                fillOpacity={row.tone === 'amber' ? 0.24 : 0.28}
                stroke={accent}
                strokeOpacity={0.6}
              />
            ) : null}
            <text x={674} y={y + 19} fontSize={11} fill="var(--ni-ink)" className="art-fig-mono">
              {row.value}
            </text>
          </g>
        )
      })}

      <text x={20} y={434} fontSize={9.7} fill="var(--ni-muted)">
        {L.costNote}
      </text>
    </FigureFrame>
  )
}

export function PromptFwLayerRoutingFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '适用边界',
      title: '按失败类型换一层，再按任务决定先动哪一层',
      label:
        '四类失败症状分别导向应改的层：格式错误多改输出契约与校验，事实错误多补检索、引用与事实核查，步骤错误多拆任务与中间产物，各类错误同时出现先查模型档位、上下文长度与输入质量；下方四类任务各自标出最先该动的一层与辅助说明',
      caption:
        '提示词改了很多轮仍没有提升时，先按失败类型换一层：格式错误改契约与校验，事实错误补检索与核查，步骤错误拆任务并明确中间产物，多类错误并发先查模型档位、上下文与输入质量；延迟与成本问题也可能换模型更直接。四类任务里，分类路由靠提示词加 schema，结构化抽取靠契约与校验，客服回复靠检索补知识、提示词定边界，研究综述靠检索与多步流程。',
      routeTitle: '改了很多轮没提升？先按失败类型换一层',
      switchLabel: '换层',
      routes: [
        {
          sym: '格式错误多',
          to: ['改输出契约与校验'],
          note: ['schema · 字段 · 重试一次'],
        },
        {
          sym: '事实错误多',
          to: ['补检索、引用与事实核查'],
          note: ['把知识缺口交给检索'],
        },
        {
          sym: '步骤错误多',
          to: ['拆任务并明确中间产物'],
          note: ['每段有 schema 可验收'],
        },
        {
          sym: '各类错误同时出现',
          to: ['先查模型档位、上下文', '长度与输入质量'],
          note: ['延迟与成本也可换模型[6]'],
        },
      ],
      taskTitle: '四类任务：先动哪一层',
      firstLabel: '先动：',
      tasks: [
        {
          name: '分类路由',
          lever: '提示词 + schema',
          line1: '标签体系相对封闭，提示词加 schema 足够',
          line2: '外部知识与拆解依赖都低',
          tone: 'mint' as const,
        },
        {
          name: '结构化抽取',
          lever: '契约 + 校验',
          line1: '契约、schema 与校验配合，拆解需求中等',
          line2: '字段、类型与空值语义由 schema 约束',
          tone: 'mint' as const,
        },
        {
          name: '客服回复',
          lever: '检索',
          line1: '检索提供政策与订单信息，提示词定边界',
          line2: '措辞补不上知识缺口',
          tone: 'mint' as const,
        },
        {
          name: '研究综述',
          lever: '检索 + 多步流程',
          line1: '同时依赖检索与多步流程',
          line2: '修改措辞替代不了证据收集',
          tone: 'amber' as const,
        },
      ],
      footer: '措辞打转：把“专家”改成“资深专家”，失败率不变，评审精力被消耗。',
    },
    {
      kicker: 'Boundaries',
      title: 'Switch layers by failure type, then pick the first lever by task',
      label:
        'Four failure symptoms mapped to the layer to change: format errors to output contract and validation, factual errors to retrieval, citations and fact-checking, step errors to decomposition and intermediate artifacts, and mixed errors to model tier, context length and input quality; below, four task types each show their first lever and supporting note',
      caption:
        'When many prompt revisions bring no improvement, switch layers by failure type: format errors to contract and validation, factual errors to retrieval and checking, step errors to decomposition with explicit intermediate artifacts, and mixed errors to model tier, context and input quality; latency and cost may also be solved more directly by changing models. Among the four task types, classification and routing rely on a prompt plus schema, structured extraction on contract and validation, customer service replies on retrieval for knowledge with the prompt setting boundaries, and research synthesis on retrieval and a multi-step workflow.',
      routeTitle: 'Many prompt revisions, no gain? Switch layers by failure type',
      switchLabel: 'switch',
      routes: [
        {
          sym: 'Many format errors',
          to: ['Change output contract', '+ validation'],
          note: ['schema · fields · 1 retry'],
        },
        {
          sym: 'Many factual errors',
          to: ['Add retrieval, citations,', 'fact-checking'],
          note: ['give knowledge gaps to retrieval'],
        },
        {
          sym: 'Many step errors',
          to: ['Decompose the task,', 'name artifacts'],
          note: ['each step gets a checkable schema'],
        },
        {
          sym: 'All error types at once',
          to: ['Check model tier, context', 'length, input quality'],
          note: ['latency and cost may justify', 'a different model [6]'],
        },
      ],
      taskTitle: 'Four task types: which layer to move first',
      firstLabel: 'First: ',
      tasks: [
        {
          name: 'Classification & routing',
          lever: 'prompt + schema',
          line1: 'Closed label space: a prompt plus schema covers most needs',
          line2: 'Low external-knowledge and decomposition needs',
          tone: 'mint' as const,
        },
        {
          name: 'Structured extraction',
          lever: 'contract + validation',
          line1: 'Contract, schema and validation working together',
          line2: 'Moderate decomposition needs; fields, types and nulls in schema',
          tone: 'mint' as const,
        },
        {
          name: 'Customer service replies',
          lever: 'retrieval',
          line1: 'Retrieval supplies policy and order data; the prompt sets boundaries',
          line2: 'Wording does not close a knowledge gap',
          tone: 'mint' as const,
        },
        {
          name: 'Research synthesis',
          lever: 'retrieval + multi-step flow',
          line1: 'Depends on both retrieval and a multi-step workflow',
          line2: 'Rewording cannot replace evidence collection',
          tone: 'amber' as const,
        },
      ],
      footer:
        'Spinning on wording: changing “expert” to “senior expert” leaves the failure rate unchanged while burning review time.',
    },
  )

  const routeX = [20, 238, 456, 674]
  const toneColor = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
  } as const

  return (
    <FigureFrame fig="FIG. 10.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={502}>
      <ArrowDefs id="pfw-route" />

      <text x={20} y={28} fontSize={10.8} fontWeight={500} fill="var(--ni-mint)">
        {L.routeTitle}
      </text>

      {L.routes.map((route, index) => {
        const x = routeX[index]
        const y = 44
        const accent = index === 3 ? 'var(--ni-amber)' : 'var(--ni-mint)'
        const startY = route.to.length === 1 ? y + 109 : y + 101
        const noteStart = route.note.length === 1 ? y + 152 : y + 148
        return (
          <g key={route.sym}>
            <rect
              x={x}
              y={y}
              width={206}
              height={176}
              fill="var(--ni-panel-2)"
              stroke={index === 3 ? 'var(--ni-amber)' : 'var(--ni-line)'}
              strokeOpacity={index === 3 ? 0.6 : undefined}
            />
            <rect x={x} y={y} width={3} height={176} fill={accent} />
            <text x={x + 14} y={y + 30} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
              {route.sym}
            </text>
            <SvgArrow id="pfw-route" d={`M ${x + 103} ${y + 42} L ${x + 103} ${y + 64}`} tone="muted" width={1.1} />
            <text x={x + 113} y={y + 58} fontSize={9.2} fill="var(--ni-muted)">
              {L.switchLabel}
            </text>
            <rect
              x={x + 12}
              y={y + 76}
              width={182}
              height={58}
              fill={accent}
              fillOpacity={0.12}
              stroke={accent}
              strokeOpacity={0.45}
            />
            {route.to.map((line, lineIndex) => (
              <text key={line} x={x + 22} y={startY + lineIndex * 14} fontSize={11} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            {route.note.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={noteStart + lineIndex * 12} fontSize={9.4} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={20} y={250} fontSize={10.8} fontWeight={500} fill="var(--ni-mint)">
        {L.taskTitle}
      </text>

      {L.tasks.map((task, index) => {
        const x = index % 2 === 0 ? 20 : 456
        const y = index < 2 ? 264 : 368
        const accent = toneColor[task.tone]
        return (
          <g key={task.name}>
            <rect
              x={x}
              y={y}
              width={424}
              height={92}
              fill="var(--ni-panel-2)"
              stroke={task.tone === 'amber' ? 'var(--ni-amber)' : 'var(--ni-line)'}
              strokeOpacity={task.tone === 'amber' ? 0.6 : undefined}
            />
            <rect x={x} y={y} width={3} height={92} fill={accent} />
            <text x={x + 16} y={y + 26} fontSize={11.8} fontWeight={500} fill="var(--ni-ink)">
              {task.name}
            </text>
            <text x={x + 408} y={y + 26} textAnchor="end" fontSize={10.4} fontWeight={500} fill={accent}>
              {L.firstLabel}
              {task.lever}
            </text>
            <text x={x + 16} y={y + 51} fontSize={9.8} fill="var(--ni-ink)">
              {task.line1}
            </text>
            <text x={x + 16} y={y + 70} fontSize={9.8} fill="var(--ni-muted)">
              {task.line2}
            </text>
          </g>
        )
      })}

      <text x={20} y={484} fontSize={9.8} fill="var(--ni-muted)">
        {L.footer}
      </text>
    </FigureFrame>
  )
}
