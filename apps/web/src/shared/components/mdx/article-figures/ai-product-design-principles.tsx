import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-product-design-principles.
 *
 * 1. ProductDesignFailureStaircaseFigure — the four layers of failure as an escalation staircase plus the stacked-failure example.
 * 2. ProductDesignRecoveryWaitFigure — the user path after a failure and the waiting-time ladder with its thresholds.
 * 3. ProductDesignTakeoverDecisionFigure — cost × confidence decision plane with the 100-request cost comparison.
 */

export function ProductDesignFailureStaircaseFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '失败分层',
      title: '失败的四层：从不会做到越权，代价与控制点一起上移',
      label:
        '不会做、做错、做一半、越权四层失败排成上升台阶，分别列出根因、典型症状、用户代价与主要防线；右下角给出过期凭证调用退款接口的叠加失败例子，说明按最外层兜底',
      caption:
        '从“不会做”到“越权”，每升一层，失败代价与控制点一起上移：不会做靠范围声明与替代路径，做错靠来源、核对入口与确认，做一半靠检查点、续跑与状态展示，越权靠权限范围、凭证、审批与审计。四层并不互斥，过期凭证调用退款接口会同时落在做一半与越权，具体设计按最外层兜底。',
      withoutLabel: '叠加失败',
      stacked: [
        'Agent 拿过期凭证调用退款接口：',
        '停在任务中途没有完成对账，',
        '又执行了超出当前授权的动作。',
        '做一半 + 越权同时发生，',
        '具体设计按最外层兜底。',
      ],
      note: '从「不会做」到「越权」：代价依次升高，控制点从范围声明移向检查点、权限与审计。',
      cards: [
        {
          name: '不会做',
          tag: '范围 / 能力边界',
          tone: 'mint' as const,
          lines: ['症状：答非所问、声称做不到', '任务超出支持范围', '代价：换问法或换工具', '防线：声明范围与替代路径'],
        },
        {
          name: '做错',
          tag: '输出问题',
          tone: 'ink' as const,
          lines: ['症状：流畅但编造事实、数字或引用', '代价：错误进入下游文档与对外回复', '防线：来源、核对入口与确认'],
        },
        {
          name: '做一半',
          tag: '状态问题',
          tone: 'amber' as const,
          lines: [
            '症状：超时、工具失败、上下文截断',
            '界面卡住、状态不明',
            '代价：不知道哪些步骤已生效',
            '防线：检查点、断点续跑与状态展示',
          ],
        },
        {
          name: '越权',
          tag: '权限问题',
          tone: 'red' as const,
          lines: [
            '症状：误发、误删、修改不该改的数据',
            '执行了未授权的动作',
            '代价：无法撤回的外部后果',
            '防线：权限范围、凭证、审批与审计',
          ],
        },
      ],
    },
    {
      kicker: 'Failure layers',
      title: 'Four layers of failure: from cannot do it to exceeds authority',
      label:
        'Cannot do it, does it wrong, does it halfway and exceeds authority arranged as a rising staircase, each listing root cause, typical symptoms, user cost and main line of defense; the lower right gives the expired-credential refund example as a stacked failure that falls back to the outermost layer',
      caption:
        'From “cannot do it” to “exceeds authority”, both the cost and the control point move up one step at a time: cannot do it relies on scope declarations and alternative paths, does it wrong on sources, verification entry points and confirmation, does it halfway on checkpoints, resumption and visible state, and exceeds authority on permission scope, credentials, approval and auditing. The layers are not mutually exclusive: an Agent calling a refund API with an expired credential lands in both does it halfway and exceeds authority, and design falls back by the outermost layer.',
      withoutLabel: 'Stacked failure',
      stacked: [
        'An Agent calls the refund API',
        'with an expired credential:',
        'it stops midway without',
        'reconciling and exceeds its',
        'authorization. Does it halfway',
        '+ exceeds authority; fall back',
        'to the outermost layer.',
      ],
      note: 'From “cannot do it” to “exceeds authority”: cost rises and the control point moves from scope declarations to checkpoints, permissions and auditing.',
      cards: [
        {
          name: 'Cannot do it',
          tag: 'scope / capability',
          tone: 'mint' as const,
          lines: [
            'Symptoms: off-topic, “cannot do”,',
            'or beyond supported scope',
            'Cost: rephrase or switch tools',
            'Defense: scope + alternate path',
          ],
        },
        {
          name: 'Does it wrong',
          tag: 'output problem',
          tone: 'ink' as const,
          lines: [
            'Symptoms: fluent but fabricated',
            'facts, numbers or citations',
            'Cost: errors enter documents or',
            'replies downstream',
            'Defense: sources, check, confirm',
          ],
        },
        {
          name: 'Does it halfway',
          tag: 'state problem',
          tone: 'amber' as const,
          lines: [
            'Symptoms: timeout, tool failure,',
            'context cut off; UI hangs',
            'Cost: which steps took effect?',
            'Defense: checkpoints, resume,',
            'and visible state',
          ],
        },
        {
          name: 'Exceeds authority',
          tag: 'permission problem',
          tone: 'red' as const,
          lines: [
            'Symptoms: wrong send/delete, or',
            'an unauthorized action',
            'Cost: effects you cannot undo',
            'Defense: permission scope,',
            'credentials, approval, audit',
          ],
        },
      ],
    },
  )

  const xs = [20, 240, 460, 680]
  const ys = [234, 168, 102, 36]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={452}>
      <ArrowDefs id="pd-fail" />

      {L.cards.map((card, index) => {
        const x = xs[index]
        const y = ys[index]
        const tone = FIGURE_COLOR[card.tone]
        return (
          <g key={card.name}>
            <rect x={x} y={y} width={200} height={144} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={y} width={200} height={3} fill={tone} />
            <text x={x + 14} y={y + 25} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {card.name}
            </text>
            <text x={x + 14} y={y + 41} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
              {card.tag}
            </text>
            <line x1={x + 14} y1={y + 49} x2={x + 186} y2={y + 49} stroke="var(--ni-line-2)" />
            {card.lines.map((line, lineIndex) => {
              const isDefense = line.startsWith('防线') || line.startsWith('Defense')
              return (
                <text
                  key={line}
                  x={x + 14}
                  y={y + 66 + lineIndex * 15}
                  fontSize={9.3}
                  fill={isDefense ? tone : lineIndex === 0 || lineIndex === 1 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
                >
                  {line}
                </text>
              )
            })}
          </g>
        )
      })}

      <SvgArrow id="pd-fail" d="M 222 250 L 238 250" tone="muted" width={1.15} />
      <SvgArrow id="pd-fail" d="M 442 184 L 458 184" tone="muted" width={1.15} />
      <SvgArrow id="pd-fail" d="M 662 118 L 678 118" tone="muted" width={1.15} />

      <rect x={680} y={238} width={200} height={168} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={694} y={260} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.withoutLabel}
      </text>
      {L.stacked.map((line, index) => (
        <text key={line} x={694} y={280 + index * 16} fontSize={9.3} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <text x={20} y={428} fontSize={9.5} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}

export function ProductDesignRecoveryWaitFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '错误态与超时',
      title: '失败后的用户路径，以及等待时长对应的界面责任',
      label:
        '上半部分按时间顺序列出失败后的发现、理解、恢复、回到任务四个步骤，标出每一步的界面责任与缺失后果；下半部分按 1 秒、3 秒、10 秒、1 分钟分段列出等待时长对应的界面责任与用户需要知道的信息，并标出 3 秒停止入口与 30 秒空态目标',
      caption:
        '失败之后，用户要依次发现结果不对、理解错在哪里、恢复任务并回到原任务；任何一步缺少界面和入口，恢复就会中断。等待是产品的降级状态：1 秒以内直接出结果，1 到 3 秒给轻量加载，3 到 10 秒显示当前步骤并让超过 3 秒的生成可以停止，10 秒以上分阶段汇报并允许离开，超过 1 分钟转入后台执行，完成后用带结果摘要与下一步的通知把人接回来。',
      bandA: '01 失败后的用户路径',
      bandB: '02 等待时长阶梯与三个阈值',
      ifaceLabel: '界面责任',
      userLabel: '用户需要知道',
      markers: ['▸ 3 秒：生成必须可停止', '▸ 1 分钟：允许离开，后台执行并通知'],
      steps: [
        {
          no: '01',
          name: '发现',
          resp: '错误可见性',
          detail: ['流式内容标明尚未完成', '流式可停止、可重新生成'],
          fail: ['没发现 → 恢复入口再完整也用不上'],
        },
        {
          no: '02',
          name: '理解',
          resp: '错误分型与能力边界',
          detail: ['分型：用户可修复、系统可重试', '需要人工；每条含原因与下一步'],
          fail: ['不分型 → 用户只能逐个猜'],
        },
        {
          no: '03',
          name: '恢复',
          resp: '重试、撤销与转人工',
          detail: ['重试 / 编辑 / 撤销 / 转人工', '取消：停生成、停工具调用、停计费'],
          fail: ['缺入口 → 用户只能从头再来'],
        },
        {
          no: '04',
          name: '回到任务',
          resp: '状态保存与返回入口',
          detail: ['回来看到：完成了吗、结果在哪、', '期间发生了什么'],
          fail: ['看不到 → 以为丢失并重新发起'],
        },
      ],
      zones: [
        { dur: '1 秒以内', iface: '不提示，直接出结果', need: '无需提示', extra: '' },
        { dur: '1–3 秒', iface: '轻量加载状态', need: '系统已经收到', extra: '' },
        { dur: '3–10 秒', iface: '显示当前步骤', need: '现在在做什么', extra: '3 秒以上必须可停止' },
        {
          dur: '10 秒以上',
          iface: '分阶段汇报，允许离开',
          need: '还要多久、能否离开',
          extra: '空态首个结果目标 30 秒',
        },
        {
          dur: '1 分钟以上',
          iface: '后台执行，完成后通知',
          need: '回来在哪里看结果',
          extra: '通知带结果摘要与继续入口',
        },
      ],
    },
    {
      kicker: 'Error states & timeouts',
      title: 'The user path after a failure, and what each wait duration asks of the interface',
      label:
        'Top: the four steps after a failure—notice, understand, recover, return to the task—with each step’s interface responsibility and what breaks without it. Bottom: waiting durations in seconds and minutes with the interface responsibility and what the user needs to know, marking the 3-second stop control and the 30-second empty-state target',
      caption:
        'After a failure the user needs to notice the result is wrong, understand where it went wrong, recover the task and return to it; if any step lacks an interface and entry point, recovery breaks down. Waiting is a degraded state: under 1 second show the result directly, 1 to 3 seconds show a lightweight loader, 3 to 10 seconds show the current step and let any generation longer than 3 seconds be stopped, over 10 seconds report by stage and allow leaving, and over 1 minute run in the background and bring the user back with a notification carrying the result summary and next step.',
      bandA: '01 USER PATH AFTER A FAILURE',
      bandB: '02 WAITING LADDER AND THRESHOLDS',
      ifaceLabel: 'INTERFACE',
      userLabel: 'USER NEEDS TO KNOW',
      markers: ['▸ 3 s: any generation must be stoppable', '▸ 1 min: allow leaving, run in background'],
      steps: [
        {
          no: '01',
          name: 'Notice',
          resp: 'Error visibility',
          detail: ['Mark stream as unfinished', 'Stoppable, regenerable'],
          fail: ['Unseen → a full recovery entry', 'goes unused'],
        },
        {
          no: '02',
          name: 'Understand',
          resp: 'Error typing & boundaries',
          detail: ['User-fixable, retryable, human', 'Each: cause, impact, next step'],
          fail: ['Untyped → users guess each case'],
        },
        {
          no: '03',
          name: 'Recover',
          resp: 'Retry, undo, or hand off',
          detail: ['Retry / edit / undo / handoff', 'Cancel: text, tools, billing'],
          fail: ['No entry → start over again'],
        },
        {
          no: '04',
          name: 'Return to task',
          resp: 'State and a way back',
          detail: ['On return: done? where? what', 'happened? restore the last step'],
          fail: ['No state → duplicate restarts'],
        },
      ],
      zones: [
        { dur: 'Under 1 second', iface: 'No indicator; show result', need: 'Nothing needed', extra: '' },
        { dur: '1–3 seconds', iface: 'Lightweight loading state', need: 'The system has received it', extra: '' },
        {
          dur: '3–10 seconds',
          iface: 'Show the current step',
          need: 'What is happening now',
          extra: 'Over 3 s: a stop control',
        },
        {
          dur: 'Over 10 seconds',
          iface: 'Stages; allow leaving',
          need: 'How long, can I leave',
          extra: 'First result target: 30 s',
        },
        {
          dur: 'Over 1 minute',
          iface: 'Background + notify',
          need: 'Where is the result',
          extra: 'Notify: result + next step',
        },
      ],
    },
  )

  const stepXs = [20, 240, 460, 680]
  const zoneTones = ['muted', 'muted', 'mint', 'amber', 'amber'] as const

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={444}>
      <ArrowDefs id="pd-wait" />

      <text x={20} y={32} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.bandA}
      </text>

      {L.steps.map((step, index) => {
        const x = stepXs[index]
        return (
          <g key={step.no}>
            <rect x={x} y={44} width={200} height={134} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={44} width={200} height={3} fill="var(--ni-mint)" />
            <text x={x + 14} y={68} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
              {step.no}
            </text>
            <text x={x + 36} y={68} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {step.name}
            </text>
            <text x={x + 14} y={88} fontSize={9.5} fill="var(--ni-mint)">
              {step.resp}
            </text>
            {step.detail.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={106 + lineIndex * 16} fontSize={9.4} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            <line x1={x + 14} y1={132} x2={x + 186} y2={132} stroke="var(--ni-line-2)" />
            {step.fail.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 14}
                y={148 + lineIndex * 16}
                fontSize={9.4}
                fill={lineIndex === 0 ? 'var(--ni-amber)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <SvgArrow id="pd-wait" d="M 222 66 L 238 66" tone="muted" width={1.15} />
      <SvgArrow id="pd-wait" d="M 442 66 L 458 66" tone="muted" width={1.15} />
      <SvgArrow id="pd-wait" d="M 662 66 L 678 66" tone="muted" width={1.15} />

      <text x={20} y={214} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.bandB}
      </text>
      <text x={368} y={238} fontSize={9.3} fill="var(--ni-amber)">
        {L.markers[0]}
      </text>
      <text x={876} y={238} textAnchor="end" fontSize={9.3} fill="var(--ni-amber)">
        {L.markers[1]}
      </text>

      <line x1={20} y1={248} x2={880} y2={248} stroke="var(--ni-line-2)" />
      {[0, 1, 2, 3, 4, 5].map((tick) => (
        <line key={tick} x1={20 + tick * 172} y1={244} x2={20 + tick * 172} y2={252} stroke="var(--ni-line)" />
      ))}

      {L.zones.map((zone, index) => {
        const x = 20 + index * 172
        const tone = FIGURE_COLOR[zoneTones[index]]
        return (
          <g key={zone.dur}>
            <rect x={x} y={258} width={172} height={162} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={x} y={258} width={172} height={3} fill={tone} />
            <text x={x + 14} y={282} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
              {zone.dur}
            </text>
            <line x1={x + 14} y1={292} x2={x + 158} y2={292} stroke="var(--ni-line-2)" />
            <text x={x + 14} y={310} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
              {L.ifaceLabel}
            </text>
            <text x={x + 14} y={326} fontSize={9.4} fill="var(--ni-ink)">
              {zone.iface}
            </text>
            <line x1={x + 14} y1={340} x2={x + 158} y2={340} stroke="var(--ni-line-2)" />
            <text x={x + 14} y={358} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
              {L.userLabel}
            </text>
            <text x={x + 14} y={374} fontSize={9.4} fill="var(--ni-ink)">
              {zone.need}
            </text>
            {zone.extra ? (
              <text x={x + 14} y={398} fontSize={9.2} fill={tone === 'mint' ? 'var(--ni-mint)' : 'var(--ni-amber)'}>
                {zone.extra}
              </text>
            ) : null}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function ProductDesignTakeoverDecisionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '人工接管',
      title: '接管时机：代价 × 置信度，以及三种方案的成本',
      label:
        '左图以错误代价与模型置信度为两个轴，低代价高置信直接输出、高代价高置信确认后输出、低代价低置信重试或换路径、高代价低置信直接接管；右图按处理 100 次请求比较纯自动 92 元、混合 20% 转人工 195.2 元与全人工 800 元的成本',
      caption:
        '左图用代价与置信度两个轴，不合成一个综合分数：右下区域高代价、低置信最需要直接接管；左上低代价、高置信直接输出；右上与左下分别用确认与重试承接，重试区域同时给出“继续尝试”与“转人工”两个按钮。右图用 6.4 节算例比较 100 次请求的成本：纯自动 92 元（模型 20 + 失败 72），混合方案 195.2 元（人工 160 + 模型 16 + 失败 19.2），全人工 800 元。混合方案把失败损失压到 19.2 元，单次成本从 0.92 元升到 1.95 元，是否值得取决于任务代价。',
      yAxis: '模型置信度 低 → 高',
      xAxis: '错误代价 低 → 高',
      quads: [
        {
          title: '直接输出',
          cond: '低代价 · 高置信',
          lines: ['无需确认或接管'],
          tone: 'mint' as const,
        },
        {
          title: '确认后输出',
          cond: '高代价 · 高置信',
          lines: ['执行前由用户确认'],
          tone: 'amber' as const,
        },
        {
          title: '重试或换路径',
          cond: '低代价 · 低置信',
          lines: ['同时给出「继续尝试」与', '「转人工」两个按钮，写明', '预期时间与结果差异'],
          tone: 'amber' as const,
        },
        {
          title: '直接接管',
          cond: '高代价 · 低置信',
          lines: ['最需要直接接管，不再重试'],
          tone: 'red' as const,
        },
      ],
      plotNote: '两轴不合成一个综合分数；坐标只表示相对位置。',
      panelTitle: '处理 100 次请求的总成本',
      panelSub: '算例：模型 0.2 元/次 · 失败 6% · 返工 12 元',
      rows: [
        {
          name: '纯自动',
          value: '92 元 · 0.92 元/次',
          width: 35.9,
          tone: 'amber' as const,
          formula: '模型 20 + 失败 72 = 92',
        },
        {
          name: '混合 · 20% 转人工',
          value: '195.2 元 · 1.95 元/次',
          width: 76.1,
          tone: 'mint' as const,
          formula: '人工 160 + 模型 16 + 失败 19.2',
        },
        {
          name: '全人工',
          value: '800 元 · 8 元/次',
          width: 312,
          tone: 'muted' as const,
          formula: '含人工处理与错误更正',
        },
      ],
      notes: [
        '失败损失 72 → 19.2 元；单次成本从 0.92',
        '元升到 1.95 元，全人工为 8 元。',
        '高代价任务可能值得，低代价任务不划算。',
      ],
    },
    {
      kicker: 'Human takeover',
      title: 'Takeover timing: cost × confidence, and the cost of three options',
      label:
        'Left: error cost and model confidence as two axes—low cost and high confidence outputs directly, high cost and high confidence confirms first, low cost and low confidence retries or switches, high cost and low confidence takes over directly. Right: the cost of handling 100 requests—fully automated 92 CNY, hybrid with 20% handed to a human 195.2 CNY, and all-human 800 CNY',
      caption:
        'The left plot uses cost and confidence as two axes without one composite score: the lower-right, high-cost and low-confidence, needs direct takeover; the upper-left outputs directly; the upper-right and lower-left are handled by confirmation and retry, and the retry quadrant offers both “Keep trying” and “Hand off to a person”. The right panel uses the section 6.4 worked example for 100 requests: fully automated 92 CNY (model 20 + failures 72), hybrid 195.2 CNY (human 160 + model 16 + failures 19.2), and all-human 800 CNY; the hybrid cuts failure loss to 19.2 CNY while raising the per-request cost from 0.92 to 1.95 CNY, worth it only where the cost of failure is high.',
      yAxis: 'Model confidence low → high',
      xAxis: 'Error cost low → high',
      quads: [
        {
          title: 'Direct output',
          cond: 'Low cost · high confidence',
          lines: ['No confirmation or handoff'],
          tone: 'mint' as const,
        },
        {
          title: 'Output after confirmation',
          cond: 'High cost · high confidence',
          lines: ['User confirms before it runs'],
          tone: 'amber' as const,
        },
        {
          title: 'Retry or switch paths',
          cond: 'Low cost · low confidence',
          lines: ['Offer both “Keep trying” and', '“Hand off to a person”, with', 'times and outcomes stated'],
          tone: 'amber' as const,
        },
        {
          title: 'Direct takeover',
          cond: 'High cost · low confidence',
          lines: ['Needs direct takeover, no retry'],
          tone: 'red' as const,
        },
      ],
      plotNote: 'No composite score: positions are relative, not probabilities.',
      panelTitle: 'Total cost for 100 requests',
      panelSub: 'model 0.2 · failure 6% · rework 12 CNY',
      rows: [
        {
          name: 'Fully automated',
          value: '92 CNY · 0.92/request',
          width: 35.9,
          tone: 'amber' as const,
          formula: 'model 20 + failures 72 = 92',
        },
        {
          name: 'Hybrid · 20% to a human',
          value: '195.2 CNY · 1.95/request',
          width: 76.1,
          tone: 'mint' as const,
          formula: 'human 160 + model 16 + failures 19.2',
        },
        {
          name: 'All human',
          value: '800 CNY · 8/request',
          width: 312,
          tone: 'muted' as const,
          formula: 'human handling + error correction',
        },
      ],
      notes: [
        'Failure loss falls 72 → 19.2 CNY while cost per',
        'request rises from 0.92 → 1.95 CNY; all-human',
        'is 8 CNY each. Worth it for high-cost tasks,',
        'not for low-cost ones.',
      ],
    },
  )

  const quadPos = [
    { x: 88, y: 86, anchor: 'start' as const },
    { x: 500, y: 86, anchor: 'end' as const },
    { x: 88, y: 232, anchor: 'start' as const },
    { x: 500, y: 232, anchor: 'end' as const },
  ]
  const rowYs = [110, 180, 250]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <rect x={72} y={52} width={222} height={140} fill="var(--ni-mint)" fillOpacity={0.12} />
      <rect x={294} y={52} width={222} height={140} fill="var(--ni-amber)" fillOpacity={0.12} />
      <rect x={72} y={192} width={222} height={140} fill="var(--ni-panel-2)" />
      <rect x={294} y={192} width={222} height={140} fill="var(--ni-red)" fillOpacity={0.12} />

      <line x1={294} y1={52} x2={294} y2={332} stroke="var(--ni-line-2)" strokeDasharray="4 5" />
      <line x1={72} y1={192} x2={516} y2={192} stroke="var(--ni-line-2)" strokeDasharray="4 5" />
      <rect x={72} y={52} width={444} height={280} fill="none" stroke="var(--ni-line)" />

      <text x={72} y={40} fontSize={9.8} fill="var(--ni-muted)">
        {L.yAxis}
      </text>
      <text x={516} y={358} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.xAxis}
      </text>
      <text x={72} y={382} fontSize={9.4} fill="var(--ni-muted)">
        {L.plotNote}
      </text>

      {L.quads.map((quad, index) => {
        const pos = quadPos[index]
        const tone = FIGURE_COLOR[quad.tone]
        return (
          <g key={quad.title}>
            <text x={pos.x} y={pos.y} textAnchor={pos.anchor} fontSize={12.4} fontWeight={500} fill={tone}>
              {quad.title}
            </text>
            <text x={pos.x} y={pos.y + 18} textAnchor={pos.anchor} fontSize={9.4} fill="var(--ni-ink)">
              {quad.cond}
            </text>
            {quad.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={pos.x}
                y={pos.y + 36 + lineIndex * 16}
                textAnchor={pos.anchor}
                fontSize={9.3}
                fill="var(--ni-muted)"
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <rect x={540} y={38} width={340} height={354} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={554} y={60} fontSize={10} fontWeight={500} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>
      <text x={554} y={77} fontSize={9.2} fill="var(--ni-muted)">
        {L.panelSub}
      </text>

      {L.rows.map((row, index) => {
        const y = rowYs[index]
        const tone = row.tone === 'muted' ? 'var(--ni-muted)' : FIGURE_COLOR[row.tone]
        return (
          <g key={row.name}>
            <text x={554} y={y} fontSize={9.8} fill="var(--ni-ink)">
              {row.name}
            </text>
            <text x={866} y={y} textAnchor="end" fontSize={9.5} fill="var(--ni-ink)">
              {row.value}
            </text>
            <rect x={554} y={y + 8} width={312} height={14} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect
              x={554}
              y={y + 8}
              width={row.width}
              height={14}
              fill={tone}
              fillOpacity={row.tone === 'muted' ? 0.24 : 0.2}
              stroke={tone}
            />
            <text x={554} y={y + 38} fontSize={9.2} fill="var(--ni-muted)">
              {row.formula}
            </text>
          </g>
        )
      })}

      <line x1={554} y1={302} x2={866} y2={302} stroke="var(--ni-line-2)" />
      {L.notes.map((line, index) => (
        <text
          key={line}
          x={554}
          y={322 + index * 16}
          fontSize={9.4}
          fill={index >= 2 ? 'var(--ni-muted)' : 'var(--ni-ink)'}
        >
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}
