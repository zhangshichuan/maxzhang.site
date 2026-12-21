import { FigureFrame, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-customer-service-and-marketing.
 *
 * 1. CsMarketingIntentRoutingFigure — three intent fields multiplied, confidence calibration, and four action routes.
 * 2. CsMarketingTaskTierFigure — query, transaction, complaint and suggestion with permissions, rules and automation room.
 * 3. CsMarketingHandoffFigure — four takeover triggers, the eight-field handoff package, and waiting and return flow.
 */

export function CsMarketingIntentRoutingFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '意图与置信度',
      title: '三层字段凑齐，再按置信度与后果分诊',
      label:
        '客服意图分诊图：任务类型 0.95、作用对象 0.90、约束条件 0.90 相乘约 77%，置信度校准算例中平均分 0.95 对应实际正确率 0.88，以及直接执行、确认后执行、追问一个关键字段、转人工四条动作路由',
      caption:
        '任务类型 0.95、作用对象 0.90 与约束条件 0.90 相乘只有约 77%，写入类任务在字段补齐前不应执行；高置信区间抽样 200 条只有 176 条正确，实际准确率 88%，模型平均分 0.95 高估了约 7 个百分点，需要增加确认、调整阈值或补样本。分诊阈值按任务层分别校准，四条路由不是固定分数区间。',
      leftTitle: '01 / 意图不是一个标签',
      layers: [
        { title: '任务类型 · 走哪条流程', note: '退款、改址、查物流', value: '0.95' },
        { title: '作用对象 · 读写哪条记录', note: '哪一单、哪张发票', value: '0.90' },
        { title: '约束条件 · 决定关键字段', note: '退多少、什么原因、退到哪', value: '0.90' },
      ],
      product1: '0.95 × 0.90 × 0.90 = 0.7695 ≈ 77%',
      product2: '其余约 23% 至少一处字段错误 → 写入类先追问再执行',
      calibTitle: '校准：分数不等于准确率',
      calibLabel1: '模型平均分 0.95',
      calibLabel2: '实际正确率 0.88（176 ÷ 200）',
      calibOver: '高估约 7 个百分点：0.95 对比 0.88',
      calibFix: '处置：增加确认、调整阈值，或补该区间样本',
      calibTier: '分档阈值按任务层分别校准，不是固定分数区间',
      rightTitle: '02 / 置信度 × 错误后果 → 动作',
      rows: [
        {
          title: '直接执行',
          tag: '高置信 · 低后果',
          lines: ['查物流等只读任务', '执行并保留调用日志', '按周期复核该档准确率与误答样本'],
          tone: 'mint' as const,
        },
        {
          title: '确认后执行',
          tag: '高置信 · 高后果',
          lines: ['退款、改址等写任务', '展示对象与金额，确认后执行', '单独统计该档误操作率'],
          tone: 'amber' as const,
        },
        {
          title: '追问一个关键字段',
          tag: '中置信',
          lines: ['信息缺失或表达含糊时', '只问会改变结果的关键字段', '记录追问原因；连续两轮补不齐 → 转人工'],
          tone: 'muted' as const,
        },
        {
          title: '转人工并附初步判断',
          tag: '低置信 · 高后果',
          lines: ['退款、投诉、越权边缘', '交接时带上初步判断与已知字段', '抽查转出准确率与漏转样本'],
          tone: 'red' as const,
        },
      ],
    },
    {
      kicker: 'Intent & confidence',
      title: 'Complete three intent fields, then route by confidence and consequence',
      label:
        'Customer-service intent routing: task type 0.95, object 0.90 and constraints 0.90 multiply to about 77%; a calibration sample shows a 0.95 mean score against 0.88 actual accuracy; and four action routes: execute directly, confirm then execute, ask one key question, hand off to a human',
      caption:
        'Task type 0.95, object 0.90 and constraints 0.90 multiply to about 77%, so write tasks should not execute until missing fields are filled. In the high-confidence tier, 176 of 200 sampled cases were correct: 88% actual accuracy against a 0.95 mean score, an overstatement of about 7 points that calls for more confirmation, a new threshold or more samples. Thresholds are calibrated per task layer; the four routes are not fixed score bands.',
      leftTitle: '01 / INTENT IS NOT A SINGLE LABEL',
      layers: [
        { title: 'Task type · which workflow', note: 'refund · address change · tracking', value: '0.95' },
        { title: 'Object · which record', note: 'which order, which invoice', value: '0.90' },
        { title: 'Constraints · key fields', note: 'how much, why, where', value: '0.90' },
      ],
      product1: '0.95 × 0.90 × 0.90 = 0.7695 ≈ 77%',
      product2: '≈23% have a wrong field → ask before any write',
      calibTitle: 'Calibration: score ≠ accuracy',
      calibLabel1: 'Model mean score 0.95',
      calibLabel2: 'Actual accuracy 0.88 (176 ÷ 200)',
      calibOver: 'Overstated by about 7 points: 0.95 vs 0.88',
      calibFix: 'Fix: add confirmation, adjust threshold, add samples',
      calibTier: 'Tier thresholds are calibrated per task layer',
      rightTitle: '02 / CONFIDENCE × ERROR CONSEQUENCE → ACTION',
      rows: [
        {
          title: 'Execute directly',
          tag: 'high conf · low impact',
          lines: [
            'Read-only tasks such as tracking',
            'Execute and keep the call log',
            'Review accuracy and misses periodically',
          ],
          tone: 'mint' as const,
        },
        {
          title: 'Confirm, then execute',
          tag: 'high conf · high impact',
          lines: [
            'Write tasks: refunds, address changes',
            'Show the object and amount, then confirm',
            'Track the mis-operation rate for this tier',
          ],
          tone: 'amber' as const,
        },
        {
          title: 'Ask one key question',
          tag: 'medium confidence',
          lines: [
            'When fields are missing or vague',
            'Ask only what changes the outcome',
            'Log why; two rounds short → hand off',
          ],
          tone: 'muted' as const,
        },
        {
          title: 'Hand off to a human',
          tag: 'low conf · high impact',
          lines: [
            'Refunds, complaints, permission edges',
            'Pass a preliminary judgment with the case',
            'Sample transfers and missed handoffs',
          ],
          tone: 'red' as const,
        },
      ],
    },
  )

  const color = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    muted: 'var(--ni-muted)',
    red: 'var(--ni-red)',
  } as const

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={458}>
      <text x={20} y={32} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftTitle}
      </text>
      {L.layers.map((layer, index) => {
        const y = 44 + index * 52
        return (
          <g key={layer.title}>
            <rect x={20} y={y} width={330} height={46} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={32} y={y + 18} fontSize={10.7} fontWeight={500} fill="var(--ni-ink)">
              {layer.title}
            </text>
            <text x={32} y={y + 34} fontSize={9.2} fill="var(--ni-muted)">
              {layer.note}
            </text>
            <text x={338} y={y + 29} textAnchor="end" fontSize={12} fill="var(--ni-ink)" className="art-fig-mono">
              {layer.value}
            </text>
          </g>
        )
      })}
      <rect x={20} y={204} width={330} height={58} fill="var(--ni-amber-dim)" stroke="var(--ni-amber)" />
      <text x={32} y={226} fontSize={9.7} fill="var(--ni-ink)" className="art-fig-mono">
        {L.product1}
      </text>
      <text x={32} y={245} fontSize={9.5} fill="var(--ni-ink)">
        {L.product2}
      </text>

      <rect x={20} y={274} width={330} height={168} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={32} y={294} fontSize={10.7} fontWeight={500} fill="var(--ni-ink)">
        {L.calibTitle}
      </text>
      <text x={32} y={316} fontSize={9.4} fill="var(--ni-ink)">
        {L.calibLabel1}
      </text>
      <rect
        x={32}
        y={322}
        width={266}
        height={8}
        fill="var(--ni-amber)"
        fillOpacity={0.42}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <text x={32} y={345} fontSize={9.4} fill="var(--ni-ink)">
        {L.calibLabel2}
      </text>
      <rect
        x={32}
        y={351}
        width={246}
        height={8}
        fill="var(--ni-mint)"
        fillOpacity={0.42}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={32} y={381} fontSize={9.5} fill="var(--ni-amber)">
        {L.calibOver}
      </text>
      <text x={32} y={401} fontSize={9.4} fill="var(--ni-ink)">
        {L.calibFix}
      </text>
      <text x={32} y={421} fontSize={9.3} fill="var(--ni-muted)">
        {L.calibTier}
      </text>

      <text x={366} y={32} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.rightTitle}
      </text>
      {L.rows.map((row, index) => {
        const y = 44 + index * 102
        return (
          <g key={row.title}>
            <rect x={366} y={y} width={514} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={366} y={y} width={3} height={92} fill={color[row.tone]} />
            <text x={384} y={y + 22} fontSize={12.1} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={864} y={y + 22} textAnchor="end" fontSize={9.3} fill={color[row.tone]} className="art-fig-mono">
              {row.tag}
            </text>
            <text x={384} y={y + 43} fontSize={9.7} fill="var(--ni-ink)">
              {row.lines[0]}
            </text>
            <text x={384} y={y + 60} fontSize={9.7} fill="var(--ni-ink)">
              {row.lines[1]}
            </text>
            <text x={384} y={y + 77} fontSize={9.5} fill="var(--ni-muted)">
              {row.lines[2]}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function CsMarketingTaskTierFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '任务分层',
      title: '四类客服任务：权限范围、控制规则与自动化空间',
      label:
        '客服四类任务的控制面板：查询（只读，身份与字段收窄）、办理（写入四条件、幂等与重复损失算例）、投诉（默认转人工、升级信号与回应顺序）、建议（解决后克制推荐），并标出各类的自动化空间',
      caption:
        '四行按错误后果与用户承受度排列，与技术难度没有严格对应。查询能容纳较高自动化，但只读也要按本人身份与任务字段收窄；办理要同时满足字段校验、权限、用户确认与回读四项条件，重试放大写入，需要幂等键；投诉默认转人工，AI 负责识别诉求、承接情绪与收集事实；建议放在问题解决之后，单次会话最多一个。',
      headers: ['任务 · 自动化空间', '风险与权限', '控制规则与验收'],

      rows: [
        {
          title: '查询',
          sub: '只读 · 低风险',
          meter: '高',
          level: 4,
          tone: 'mint' as const,
          scope: ['本人身份 + 当前任务所需字段', '地址到小区或街道，支付后四位', '订单号不等于身份：敏感查询加验证'],
          rules: [
            '可容纳较高自动化；接口权限与字段最小化',
            '读错是隐私问题，难以完全撤回',
            '拒绝越界请求并说明原因，记录访问日志',
          ],
        },
        {
          title: '办理',
          sub: '写入 · 要确认',
          meter: '条件式',
          level: 2,
          tone: 'amber' as const,
          scope: [
            '改地址、改套餐、开票、补发、取消订单',
            '自动写入四条件：字段校验通过、有权限、',
            '用户确认后果、写入后能回读',
          ],
          rules: [
            '每接一个工具，多一个权限面、校验点与失败点',
            '重试放大写入：幂等键让重复请求返回同一结果',
            '算例：10 万次 × 0.5% 重复 × 200 元 = 10 万元/月',
          ],
        },
        {
          title: '投诉',
          sub: '高情绪 · 默认转人工',
          meter: '低',
          level: 1,
          tone: 'red' as const,
          scope: [
            '先接住：确认有人接手、说明下一步与时限',
            'AI 做识别诉求、承接情绪、收集事实',
            '不直接承诺赔偿，不与用户争辩责任',
          ],
          rules: [
            '升级信号：反复进线、要求主管、提监管或媒体',
            '要求书面记录、长时间未解决，语气平静也算',
            '涉及第三方、法律表述或人身安全 → 立即升级',
          ],
        },
        {
          title: '建议',
          sub: '解决后 · 克制推荐',
          meter: '解决后',
          level: 1,
          tone: 'muted' as const,
          scope: [
            '问题解决之后，基于已表达需求给一个建议',
            '提供明确拒绝入口；拒绝后不再重复',
            '投诉、催单、售后争议进行中不做推荐',
          ],
          rules: [
            '不与一线解决率或销售线索绑定',
            '单次会话最多一个建议；刚改完地址不追加保险会员',
            '流程约束优先于推荐内容：时机比内容更影响体验',
          ],
        },
      ],
    },
    {
      kicker: 'Task tiers',
      title: 'Four customer-service task types: permission scope, rules and automation room',
      label:
        'Control board for four customer-service task types: query (read-only, narrowed by identity and fields), transaction (four conditions for auto-writes, idempotency and a duplicate-loss example), complaint (default human takeover, escalation signals and response order) and suggestion (restrained recommendation after resolution), each with a qualitative automation meter',
      caption:
        'The four rows are ordered by consequences of error and user tolerance, not strictly by technical difficulty. Queries allow more automation but are still narrowed to the user’s own identity and task fields; transactions need field validation, permission, user confirmation and read-back together, and retries amplify writes, so an idempotency key is required; complaints default to human takeover while AI identifies, absorbs and collects facts; suggestions come after resolution, at most one per session.',
      headers: ['TASK · AUTOMATION ROOM', 'RISK AND PERMISSION', 'CONTROL RULES AND ACCEPTANCE'],

      rows: [
        {
          title: 'Query',
          sub: 'Read-only · low risk',
          meter: 'High',
          level: 4,
          tone: 'mint' as const,
          scope: [
            'Own identity + fields needed for this task',
            'Address to street; payment last 4 digits',
            'Order ID ≠ identity: verify sensitive reads',
          ],
          rules: [
            'Higher automation is fine; minimize API scope and fields',
            'A wrong read leaks privacy and cannot be fully undone',
            'Refuse out-of-scope reads with a reason; log access',
          ],
        },
        {
          title: 'Transaction',
          sub: 'Write · confirm',
          meter: 'Conditional',
          level: 2,
          tone: 'amber' as const,
          scope: [
            'Change address, plan, invoice, reship, cancel',
            'Auto-write needs: valid fields, permission,',
            'user confirms outcome, read-back succeeds',
          ],
          rules: [
            'Each tool adds a permission surface, validation point, failure',
            'Retries amplify writes: an idempotency key returns one result',
            'Example: 100k × 0.5% duplicate × ¥200 = ¥100k/month',
          ],
        },
        {
          title: 'Complaint',
          sub: 'High emotion · takeover',
          meter: 'Low',
          level: 1,
          tone: 'red' as const,
          scope: [
            'Absorb first: owner, next step, timing',
            'AI identifies, absorbs, collects facts',
            'Never promise compensation or argue fault',
          ],
          rules: [
            'Escalation: repeat calls, asking for a manager, regulator',
            'or media, written record, unresolved for long',
            'Third party, legal wording or safety → escalate now',
          ],
        },
        {
          title: 'Suggestion',
          sub: 'After · restrained',
          meter: 'After',
          level: 1,
          tone: 'muted' as const,
          scope: [
            'After a fix, one suggestion tied to a real need',
            'Clear opt-out; never repeat after refusal',
            'No suggestions during complaints or disputes',
          ],
          rules: [
            'Never tie it to resolution rate or sales leads',
            'One suggestion per session; no upsell after a fix',
            'Timing beats content: enforce it in the process',
          ],
        },
      ],
    },
  )

  const color = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    red: 'var(--ni-red)',
    muted: 'var(--ni-muted)',
  } as const

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={440}>
      <text x={34} y={30} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[0]}
      </text>
      <text x={218} y={30} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[1]}
      </text>
      <text x={508} y={30} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.headers[2]}
      </text>

      {L.rows.map((row, index) => {
        const y = 40 + index * 98
        return (
          <g key={row.title}>
            <rect x={20} y={y} width={860} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={88} fill={color[row.tone]} />
            <text x={34} y={y + 24} fontSize={12.3} fontWeight={500} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={34} y={y + 42} fontSize={9.3} fill="var(--ni-muted)">
              {row.sub}
            </text>
            {[0, 1, 2, 3].map((segment) => (
              <rect
                key={segment}
                x={34 + segment * 17}
                y={y + 50}
                width={14}
                height={6}
                fill={segment < row.level ? color[row.tone] : 'var(--ni-line-2)'}
                fillOpacity={segment < row.level ? 0.6 : 0.4}
              />
            ))}
            <text x={106} y={y + 57} fontSize={9.1} fill={row.level >= 2 ? color[row.tone] : 'var(--ni-muted)'}>
              {row.meter}
            </text>
            {row.scope.map((line, lineIndex) => (
              <text key={line} x={218} y={y + 24 + lineIndex * 20} fontSize={9.6} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            {row.rules.map((line, lineIndex) => (
              <text
                key={line}
                x={508}
                y={y + 24 + lineIndex * 20}
                fontSize={9.6}
                fill={lineIndex === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function CsMarketingHandoffFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '人工接管',
      title: '接管：四类触发、八字段交接包与等待回流',
      label:
        '人工接管设计图：四类触发条件（用户要求、连续两次未解决、高代价拒绝确认、情绪升级）及等待预期，八类固定交接包字段，以及等待放弃算例与带人工结果的回流规则',
      caption:
        '用户明确要求转人工优先级最高，连续两次未解决、高代价拒绝确认与情绪升级各有动作和等待预期；交接包用八类固定字段，让坐席在三十秒内知道这是谁、要办什么、卡在哪；等待要可见，按假设参数，每天 100 次接管、15% 放弃、其中 20% 换渠道，一年约 1,095 次重复接触。回流要带人工结果，高情绪、高代价、涉及承诺的会话留在人工侧。',
      leftTitle: '01 / 四类触发与等待预期',
      triggers: [
        {
          title: '用户明确要求',
          tag: '最高优先级',
          signal: '信号：明确表达转人工',
          action: '动作：立即转，带交接包；等待按渠道承诺',
          tone: 'mint' as const,
        },
        {
          title: '连续两次未解决',
          tag: '优先队列',
          signal: '信号：两次尝试仍未解决',
          action: '动作：再次尝试前转，附摘要；可先给一次更简单的自助选项',
          tone: 'amber' as const,
        },
        {
          title: '高代价拒绝确认',
          tag: '10 分钟内',
          signal: '信号：退款、改址未获确认',
          action: '动作：转人工复核（等待预期示例）',
          tone: 'amber' as const,
        },
        {
          title: '情绪升级',
          tag: '5 分钟内',
          signal: '信号：重复、威胁、提第三方',
          action: '动作：优先转，主管可见，不要求重新排队',
          tone: 'red' as const,
        },
      ],
      leftNote1: '触发之后不再由机器人反复挽留；表中的 5 分钟与 10 分钟是服务目标示例，',
      leftNote2: '实际值按渠道与人员配置设定；用户明确要求转人工优先级最高。',
      pkgTitle: '02 / 交接包：八类固定字段',
      pkgGoal: '目标：坐席 30 秒内知道“这是谁、要办什么、卡在哪”',
      fields: [
        '用户标识与验证状态',
        '任务类型与作用对象',
        '已经查到的信息',
        '已经尝试的动作',
        '当前阻塞点',
        '系统已经做过的承诺',
        '用户情绪与升级信号',
        '建议的下一步',
      ],
      waitTitle: '03 / 等待与回流',
      waitLines: [
        '等待要可见：预计时间、排队位置与替代方式',
        '放弃算例（假设）：每天 100 次接管，15% 在等待中放弃',
        '其中 20% 换渠道 → 3 次/天；一年 1,095 次 × 6 元 ≈ 6,570 元',
        '回流须带人工结果；高情绪、高代价、',
        '涉及承诺的会话留在人工侧。',
      ],
      strip1: '聊天记录是原始材料，交接包是整理后的判断依据；固定字段便于扫读与质检统计。',
      strip2: '交接包缺关键字段时，系统标记缺口并由转出方补齐；坐席可一键查看原始会话核对上下文。',
    },
    {
      kicker: 'Human takeover',
      title: 'Takeover: four triggers, an eight-field handoff package, and waiting and return flow',
      label:
        'Human takeover design: four trigger conditions (explicit request, two unresolved tries, declined high-cost confirmation, emotional escalation) with wait expectations, eight fixed handoff package fields, and a give-up example plus return-flow rules that carry the human result',
      caption:
        'An explicit human request ranks highest, while two unresolved tries, a declined high-cost confirmation and emotional escalation each have an action and a wait expectation. Eight fixed fields let an agent know within thirty seconds who this is, what they need and where it is stuck. Waiting must be visible; under the assumed numbers, 100 handoffs a day with 15% giving up and 20% of them switching channel yields about 1,095 repeat contacts a year. Return flow must carry the human result, and high-emotion, high-cost or promise-bound cases stay with humans.',
      leftTitle: '01 / FOUR TRIGGERS AND WAIT EXPECTATIONS',
      triggers: [
        {
          title: 'Explicit request',
          tag: 'top priority',
          signal: 'Signal: user clearly asks for a human',
          action: 'Action: transfer now with the handoff package; wait per channel',
          tone: 'mint' as const,
        },
        {
          title: 'Two unresolved tries',
          tag: 'priority queue',
          signal: 'Signal: two failures to resolve',
          action: 'Action: transfer before retry with a summary; offer self-serve first',
          tone: 'amber' as const,
        },
        {
          title: 'Declined high-cost confirm',
          tag: 'within 10 min',
          signal: 'Signal: refund or address change not confirmed',
          action: 'Action: human review (wait example: 10 minutes)',
          tone: 'amber' as const,
        },
        {
          title: 'Emotional escalation',
          tag: 'within 5 min',
          signal: 'Signal: repetition, threats, third parties',
          action: 'Action: priority transfer, manager visible, no re-queue',
          tone: 'red' as const,
        },
      ],
      leftNote1: 'No robot stalling after a trigger; 5 and 10 minutes are service-target examples,',
      leftNote2: 'set by channel and staffing; an explicit human request ranks highest.',
      pkgTitle: '02 / HANDOFF PACKAGE: EIGHT FIXED FIELDS',
      pkgGoal: 'Goal: an agent knows who, what and where it is stuck in 30 s',
      fields: [
        'User ID and verification',
        'Task type and object',
        'Information already found',
        'Actions already tried',
        'Current blocker',
        'Promises already made',
        'Emotion & escalation flags',
        'Suggested next step',
      ],
      waitTitle: '03 / WAITING AND RETURN FLOW',
      waitLines: [
        'Waiting must be visible: ETA, queue position, alternatives',
        'Give-up example (assumed): 100 handoffs/day × 15% give up',
        '20% switch channel → 3 repeat contacts/day; 1,095/yr × ¥6 ≈ ¥6,570',
        'Return flow must carry the human result;',
        'high-emotion, high-cost or promise-bound cases stay with humans',
      ],
      strip1:
        'Chat transcript is raw material; the handoff package is the organized basis; fixed fields speed up reading and QA.',
      strip2: 'Missing fields are flagged for the sender to complete; agents can open the raw transcript in one click.',
    },
  )

  const color = {
    mint: 'var(--ni-mint)',
    amber: 'var(--ni-amber)',
    red: 'var(--ni-red)',
  } as const

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={480}>
      <text x={20} y={30} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.leftTitle}
      </text>
      {L.triggers.map((trigger, index) => {
        const y = 42 + index * 80
        return (
          <g key={trigger.title}>
            <rect x={20} y={y} width={410} height={72} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={20} y={y} width={3} height={72} fill={color[trigger.tone]} />
            <text x={34} y={y + 23} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {trigger.title}
            </text>
            <text
              x={418}
              y={y + 23}
              textAnchor="end"
              fontSize={9.3}
              fill={color[trigger.tone]}
              className="art-fig-mono"
            >
              {trigger.tag}
            </text>
            <text x={34} y={y + 41} fontSize={9.3} fill="var(--ni-muted)">
              {trigger.signal}
            </text>
            <text x={34} y={y + 58} fontSize={9.5} fill="var(--ni-ink)">
              {trigger.action}
            </text>
          </g>
        )
      })}
      <text x={20} y={376} fontSize={9.5} fill="var(--ni-muted)">
        {L.leftNote1}
      </text>
      <text x={20} y={392} fontSize={9.5} fill="var(--ni-muted)">
        {L.leftNote2}
      </text>

      <text x={446} y={30} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.pkgTitle}
      </text>
      <text x={446} y={48} fontSize={9.5} fill="var(--ni-muted)">
        {L.pkgGoal}
      </text>
      {L.fields.map((field, index) => {
        const col = index % 2
        const rowIndex = Math.floor(index / 2)
        const x = col === 0 ? 446 : 670
        const y = 58 + rowIndex * 40
        return (
          <g key={field}>
            <rect x={x} y={y} width={210} height={32} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 10} y={y + 21} fontSize={9.1} fill="var(--ni-mint)" className="art-fig-mono">
              {String(index + 1).padStart(2, '0')}
            </text>
            <text x={x + 30} y={y + 21} fontSize={9.9} fill="var(--ni-ink)">
              {field}
            </text>
          </g>
        )
      })}

      <text x={446} y={228} fontSize={9.8} fill="var(--ni-mint)" className="art-fig-mono">
        {L.waitTitle}
      </text>
      <rect x={446} y={240} width={434} height={124} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      {L.waitLines.map((line, index) => (
        <text
          key={line}
          x={460}
          y={264 + index * 19.5}
          fontSize={index === 0 ? 9.7 : 9.4}
          fill={index === 0 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={20} y={408} width={860} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={408} width={3} height={56} fill="var(--ni-amber)" />
      <text x={32} y={429} fontSize={9.6} fill="var(--ni-ink)">
        {L.strip1}
      </text>
      <text x={32} y={448} fontSize={9.5} fill="var(--ni-ink)">
        {L.strip2}
      </text>
    </FigureFrame>
  )
}
