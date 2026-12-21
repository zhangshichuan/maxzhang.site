import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for agent-runtime-plan-execute-recovery.
 *
 * 1. AgentRuntimeTwoLayerLoopFigure — the outer plan loop and the step-level loop expanded inside Execute (FIG. 1.1).
 * 2. AgentRuntimeFailureTriageFigure — three error-semantics lanes after a failed step, with thresholds and event fields (FIG. 6.1).
 */

export function AgentRuntimeTwoLayerLoopFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '两层循环',
      title: '外层按计划推进，内层在一个步骤里循环调用工具',
      label:
        '外层计划循环与内层单步循环的组合：执行步骤内部展开为模型决策、工具调用、观察回写的循环，受当前步骤的工具白名单、调用上限与单步超时约束，结束后把结构化观察交回外层',
      caption:
        '外层沿「执行—观察—更新」推进，更新节点按验收条件判定结果、扣减预算并选择下一可执行步骤，需要改计划时回到规划并生成新版本。内层只在「执行」内部展开：模型读取上下文、发起工具调用、把观察追加回上下文，直到验收通过、调用达上限或单步超时，再把证据引用与错误分类交回外层，内层本身不修改计划。',
      outerTag: '外层 · 计划循环（任务级）',
      plan: '规划 v1',
      planNote: '拆分步骤与依赖',
      exec: '执行步骤',
      execNote: '内层循环 · 见下',
      observe: '观察',
      observeNote: '证据引用 + 错误分类',
      update: '更新',
      update1: '验收 · 扣预算',
      update2: '选下一个步骤',
      summarize: '汇总 → 终态',
      summarizeNote: '交付物 · 失败 · 取消',
      backToExec: '还有可执行步骤 → 回到执行',
      expand: '展开',
      outerNote: '更新之后：重规划（版本 + 1，冻结已完成）→ 规划；全部完成 → 汇总；预算耗尽或失败达上限 → 终态。',
      innerTag: '内层 · 单步循环（只在「执行」步骤内展开）',
      innerLimits: '约束：工具白名单 · 调用上限 · 单步超时 · 步骤预算',
      model: '模型决策',
      modelNote: '读上下文，生成调用',
      tool: '工具调用',
      toolNote: '白名单 · 超时 · 上限',
      append: '观察回写',
      appendNote: '追加到上下文，再一轮',
      innerResult: '结果 / 错误码',
      exit1: '退出内层：',
      exit2: '验收通过 · 达上限',
      exit3: '或单步超时',
      innerLoopNote: '未满足退出条件 → 再一轮',
      note1:
        '外层 → 内层：当前步骤 + 工具白名单 + 调用上限 + 单步超时 + 步骤预算；例如「确认接口行为」先读代码、再跑测试、再查日志。',
      note2: '内层 → 外层：结构化观察（证据引用 + 错误分类），或「未完成 / 需重规划」；内层从不修改计划。',
      note3: '再套一层规划会带来双重预算、双重状态与难复现的失败路径；两层足以覆盖多数任务。',
    },
    {
      kicker: 'Two-layer loop',
      title: 'The outer plan loop, with a step-level loop expanded inside Execute',
      label:
        'The outer plan loop combined with the inner single-step loop: Execute expands into model turns, tool calls and observation write-back, bounded by the step’s tool allowlist, call cap and timeout, and returns a structured observation to the outer layer',
      caption:
        'The outer layer advances through Execute → Observe → Update: Update judges the result against acceptance criteria, deducts budget and picks the next executable step; when the plan must change it returns to Plan with a new version. The inner loop expands only inside Execute: the model reads context, calls a tool and appends the observation, until the step is accepted, the call cap is reached or the step times out, then hands back structured observations with evidence and error class; the inner loop never edits the plan.',
      outerTag: 'OUTER · PLAN LOOP (TASK LEVEL)',
      plan: 'Plan v1',
      planNote: 'steps + dependencies',
      exec: 'Execute step',
      execNote: 'inner loop below',
      observe: 'Observe',
      observeNote: 'evidence + error class',
      update: 'Update',
      update1: 'accept · deduct',
      update2: 'pick next step',
      summarize: 'Summarize → terminal',
      summarizeNote: 'deliver · fail · cancel',
      backToExec: 'next step ready → back to Execute',
      expand: 'detail',
      outerNote:
        'After Update: replan (version + 1, done steps frozen) → Plan; all done → Summarize; budget or cap hit → terminal.',
      innerTag: 'INNER · SINGLE-STEP LOOP (EXPANDED INSIDE EXECUTE)',
      innerLimits: 'limits: tool allowlist · call cap · step timeout · step budget',
      model: 'Model turn',
      modelNote: 'read context, emit call',
      tool: 'Tool call',
      toolNote: 'allowlist, timeout, cap',
      append: 'Observation',
      appendNote: 'append, then next round',
      innerResult: 'result / error code',
      exit1: 'exit inner loop:',
      exit2: 'accepted · cap hit',
      exit3: 'or step timeout',
      innerLoopNote: 'no exit condition yet → another round',
      note1:
        'Outer → inner: current step + tool allowlist + call cap + step timeout + step budget; e.g. “confirm API behavior” reads code, runs tests, checks logs.',
      note2:
        'Inner → outer: structured observation (evidence + error class), or “incomplete / needs replanning”; inner never edits the plan.',
      note3:
        'A third layer would double budgets and state and make failures hard to reproduce; two layers cover most tasks.',
    },
  )

  const outer = [
    { x: 20, w: 148, lines: [L.plan, L.planNote] },
    { x: 192, w: 148, lines: [L.exec, L.execNote] },
    { x: 364, w: 148, lines: [L.observe, L.observeNote] },
    { x: 536, w: 148, lines: [L.update, L.update1, L.update2] },
    { x: 708, w: 176, lines: [L.summarize, L.summarizeNote] },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <ArrowDefs id="agent-runtime-loops" />

      <text x={20} y={30} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.outerTag}
      </text>

      {outer.map((box) => (
        <SvgBox
          key={box.lines[0]}
          x={box.x}
          y={42}
          w={box.w}
          h={56}
          fill="var(--ni-panel-2)"
          lines={box.lines.map((text, lineIndex) => ({
            text,
            size: lineIndex === 0 ? 11.5 : 9.4,
            fill: lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)',
          }))}
        />
      ))}

      {[168, 340, 512, 684].map((x) => (
        <SvgArrow key={x} id="agent-runtime-loops" d={`M ${x} 70 L ${x + 20} 70`} tone="muted" />
      ))}

      <SvgArrow id="agent-runtime-loops" d="M 610 98 L 610 122 L 266 122 L 266 102" tone="mint" />
      <text x={438} y={114} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        {L.backToExec}
      </text>

      <SvgArrow id="agent-runtime-loops" d="M 212 98 L 212 168" tone="mint" />
      <text x={204} y={128} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        {L.expand}
      </text>

      <text x={230} y={148} fontSize={9.6} fill="var(--ni-muted)">
        {L.outerNote}
      </text>

      <rect x={20} y={172} width={862} height={158} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={36} y={194} fontSize={10.5} fontWeight={500} fill="var(--ni-mint)">
        {L.innerTag}
      </text>
      <text x={868} y={194} textAnchor="end" fontSize={9.6} fill="var(--ni-muted)">
        {L.innerLimits}
      </text>

      <SvgBox
        x={36}
        y={210}
        w={168}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.model, size: 11.3 },
          { text: L.modelNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-loops" d="M 204 238 L 240 238" tone="muted" />
      <SvgBox
        x={244}
        y={210}
        w={168}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.tool, size: 11.3 },
          { text: L.toolNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-loops" d="M 412 238 L 544 238" tone="mint" />
      <text x={478} y={229} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.innerResult}
      </text>
      <SvgBox
        x={548}
        y={210}
        w={172}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.append, size: 11.3 },
          { text: L.appendNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />

      <text x={740} y={228} fontSize={9.6} fill="var(--ni-mint)">
        {L.exit1}
      </text>
      <text x={740} y={243} fontSize={9.4} fill="var(--ni-muted)">
        {L.exit2}
      </text>
      <text x={740} y={257} fontSize={9.4} fill="var(--ni-muted)">
        {L.exit3}
      </text>

      <SvgArrow id="agent-runtime-loops" d="M 634 266 L 634 308 L 120 308 L 120 270" tone="mint" />
      <text x={377} y={300} textAnchor="middle" fontSize={9.6} fill="var(--ni-muted)">
        {L.innerLoopNote}
      </text>

      <text x={20} y={350} fontSize={9.7} fill="var(--ni-muted)">
        {L.note1}
      </text>
      <text x={20} y={368} fontSize={9.7} fill="var(--ni-muted)">
        {L.note2}
      </text>
      <text x={20} y={392} fontSize={9.7} fill="var(--ni-muted)">
        {L.note3}
      </text>
    </FigureFrame>
  )
}

export function AgentRuntimeFailureTriageFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '失败处置',
      title: '一次步骤失败的三条处置通道',
      label:
        '步骤失败后按错误语义分成三条处置通道：可重试失败退避重试、不可重试失败评估替代路径、结果未知先确认是否已执行，以及每条路径写入的事件字段',
      caption:
        '按错误语义把步骤失败分成三类再处理：可重试失败在累计 3 次以内带抖动退避重试，达到上限转入重规划；不可重试失败直接看有无替代工具或路径，有则重规划剩余步骤并冻结已完成部分，无则评估交付影响后转人工或失败；结果未知先走幂等键或状态查询，确认已执行就按成功继续，无法确认就冻结副作用并交人工。每条路径都写入事件：重试记次数与退避时长，重规划记版本与触发原因，交人工记问题描述与等待令牌。',
      root: '步骤失败',
      subtitle: '先分类，再决定是否重试；顺序颠倒会让可恢复的失败提前升级。',
      c1: '可重试失败',
      c1n: '超时 / 限流 / 连接断开',
      retryTitle: '限额内重试',
      retry1: '指数退避 + 抖动，记录 attempts',
      retry2: '累计 < 3 次；未达上限则退避后再试',
      cap: '达到上限：累计 3 次',
      capNote: '停止重试，进入重规划',
      c2: '不可重试失败',
      c2n: '参数 / 权限 / 资源不存在',
      gate2: '有无替代工具或路径？',
      gate2Note: '不经过重试，先看替代路径',
      alt: '有替代路径',
      altNote: '重规划剩余步骤，冻结已完成',
      noAlt: '无替代路径',
      noAlt1: '评估交付影响',
      noAlt2: '转人工或失败',
      c3: '结果未知',
      c3n: '请求已发出但未确认',
      gate3: '幂等键 / 状态查询',
      gate3Note: '先确认是否已执行',
      confirmed: '确认已执行',
      confirmedNote: '按成功结果继续',
      unconfirmed: '无法确认',
      unconfirmed1: '冻结相关副作用',
      unconfirmed2: '交人工处理',
      eventsTitle: '每条路径都写入事件，才能分清系统自愈与人工干预：',
      eventsLine: '重试记 attempts 与退避时长 · 重规划记版本与触发原因 · 交人工记问题描述与等待令牌',
    },
    {
      kicker: 'Failure triage',
      title: 'Three triage lanes for one failed step',
      label:
        'Three triage lanes after a step failure, split by error semantics: retryable failures back off and retry, non-retryable failures check for an alternative path, unknown results confirm whether execution happened, plus the event written by every lane',
      caption:
        'A step failure is classified by error semantics before anything else: retryable failures back off with jitter up to 3 total attempts and then enter replanning; non-retryable failures skip retries and check for an alternative tool or path, replanning the remaining steps with completed ones frozen or, with no alternative, assessing delivery impact before a human handoff or failure; unknown results query by idempotency key or status, continuing as success when execution is confirmed and freezing side effects for a human when it cannot be. Every path writes an event: retries record attempts and backoff, replanning records the version and trigger, and handoffs record the question and wait token.',
      root: 'Step failed',
      subtitle: 'classify first; reversing this order escalates failures that could recover',
      c1: 'Retryable failure',
      c1n: 'timeout · 429 · reset',
      retryTitle: 'Retry within limit',
      retry1: 'exponential backoff + jitter, record attempts',
      retry2: 'under 3 total: back off and call again',
      cap: 'At cap: 3 attempts total',
      capNote: 'stop retrying, enter replanning',
      c2: 'Non-retryable failure',
      c2n: 'params · auth · not found',
      gate2: 'Alternative tool or path?',
      gate2Note: 'skip retries; check alternatives',
      alt: 'Alternative exists',
      altNote: 'replan rest, freeze done steps',
      noAlt: 'No alternative',
      noAlt1: 'assess delivery impact',
      noAlt2: 'hand off or fail',
      c3: 'Unknown result',
      c3n: 'sent, but unconfirmed',
      gate3: 'Idempotency key / status query',
      gate3Note: 'confirm whether it ran',
      confirmed: 'Confirmed executed',
      confirmedNote: 'continue as success',
      unconfirmed: 'Cannot confirm',
      unconfirmed1: 'freeze side effects',
      unconfirmed2: 'hand off to a human',
      eventsTitle: 'Every path writes an event, or self-healing and human help blur together:',
      eventsLine: 'retry: attempts + backoff · replan: version + trigger · human: question + wait token',
    },
  )

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={574}>
      <ArrowDefs id="agent-runtime-triage" />

      <SvgBox x={20} y={20} w={176} h={42} fill="var(--ni-panel-2)" lines={[{ text: L.root, size: 12 }]} />
      <text x={220} y={46} fontSize={9.8} fill="var(--ni-muted)">
        {L.subtitle}
      </text>

      <line x1={36} y1={62} x2={36} y2={396} stroke="var(--ni-line-2)" />
      {[130, 238, 396].map((y) => (
        <SvgArrow key={y} id="agent-runtime-triage" d={`M 36 ${y} L 56 ${y}`} tone="muted" />
      ))}

      <SvgBox
        x={60}
        y={98}
        w={180}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.c1, size: 11.8, fill: 'var(--ni-mint)' },
          { text: L.c1n, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-triage" d="M 240 130 L 272 130" tone="muted" />
      <SvgBox
        x={276}
        y={94}
        w={268}
        h={72}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.retryTitle, size: 11.3, fill: 'var(--ni-mint)' },
          { text: L.retry1, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.retry2, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-triage" d="M 544 130 L 568 130" tone="amber" />
      <SvgBox
        x={572}
        y={98}
        w={230}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.cap, size: 11, fill: 'var(--ni-amber)' },
          { text: L.capNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />

      <SvgBox
        x={60}
        y={206}
        w={180}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.c2, size: 11.8 },
          { text: L.c2n, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-triage" d="M 240 238 L 272 238" tone="muted" />
      <SvgBox
        x={276}
        y={206}
        w={228}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.gate2, size: 11.3 },
          { text: L.gate2Note, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-triage" d="M 504 222 L 604 222" tone="mint" />
      <SvgArrow id="agent-runtime-triage" d="M 504 254 L 556 254 L 556 292 L 604 292" tone="amber" />
      <SvgBox
        x={608}
        y={194}
        w={200}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.alt, size: 11, fill: 'var(--ni-mint)' },
          { text: L.altNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={608}
        y={260}
        w={200}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.noAlt, size: 11, fill: 'var(--ni-amber)' },
          { text: L.noAlt1, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.noAlt2, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />

      <SvgBox
        x={60}
        y={364}
        w={180}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.c3, size: 11.8, fill: 'var(--ni-amber)' },
          { text: L.c3n, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-triage" d="M 240 396 L 272 396" tone="muted" />
      <SvgBox
        x={276}
        y={364}
        w={228}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.gate3, size: 11.3 },
          { text: L.gate3Note, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgArrow id="agent-runtime-triage" d="M 504 378 L 604 378" tone="mint" />
      <SvgArrow id="agent-runtime-triage" d="M 504 414 L 556 414 L 556 452 L 604 452" tone="amber" />
      <SvgBox
        x={608}
        y={350}
        w={200}
        h={56}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.confirmed, size: 11, fill: 'var(--ni-mint)' },
          { text: L.confirmedNote, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />
      <SvgBox
        x={608}
        y={420}
        w={200}
        h={64}
        fill="var(--ni-panel-2)"
        lines={[
          { text: L.unconfirmed, size: 11, fill: 'var(--ni-amber)' },
          { text: L.unconfirmed1, size: 9.4, fill: 'var(--ni-muted)' },
          { text: L.unconfirmed2, size: 9.4, fill: 'var(--ni-muted)' },
        ]}
      />

      <rect x={20} y={498} width={862} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={519} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.eventsTitle}
      </text>
      <text x={34} y={538} fontSize={9.6} fill="var(--ni-muted)">
        {L.eventsLine}
      </text>
    </FigureFrame>
  )
}
