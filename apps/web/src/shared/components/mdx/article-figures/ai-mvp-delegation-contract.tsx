import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for ai-mvp-delegation-contract.
 *
 * 1. MvpContractMinimalContractFigure — six contract parts as mutually constraining surfaces, the two often omitted, and the three synchronized copies (FIG. 1.1).
 * 2. MvpContractBlastRadiusFigure — delegation level × blast radius plane with six scenarios, four zones and two anchoring notes (FIG. 3.1).
 * 3. MvpContractTakeoverPathFigure — six-stage takeover path with relayed artifacts, the two easiest omissions and the drill gate (FIG. 6.1).
 */

export function MvpContractMinimalContractFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '最小契约',
      title: '一个任务的最小契约：六部分相互约束，并同时出现在三处',
      label:
        '可委托任务的六部分契约：任务、上下文、权限、完成标准、验证、接管，每部分列出核心内容；完成标准与接管标注为最易省略，并写出缺失后果。下方说明六部分相互约束、不按时间排成瀑布，以及同一份契约要同时出现在给模型的指令与上下文、给系统的权限配置与工具定义、给人的界面文案与操作手册三处，并给出界面写人工确认发送而工具保留直接发送接口的反例',
      caption:
        '六部分同时成立，任务才能被交出去；它们相互约束，并不按时间顺序排成瀑布：权限收窄改变可输出的形态，输出形态决定验证成本，验证延迟限制可授予的委托层级，接管能力决定任务在异常情况下能否继续存在。完成标准与接管安排最容易被省略，缺失后果往往等到真实流量进入才显现。同一份契约还要同时出现在给模型、给系统、给人三处，任一处不一致都会让契约在执行层面失效。',
      parts: [
        {
          tag: '01 · 任务',
          title: '任务',
          badge: '',
          lines: ['目标、输入、输出', '明确不做的事项', '防止范围在迭代中扩张'],
        },
        {
          tag: '02 · 上下文',
          title: '上下文',
          badge: '',
          lines: ['能读取哪些数据、数据多新', '谁授权的', '决定模型看到什么与权限面大小'],
        },
        {
          tag: '03 · 权限',
          title: '权限',
          badge: '',
          lines: ['只读 / 可逆写 / 不可逆写 / 资金操作', '限定工具、额度与有效期', '权限收窄会改变可输出形态'],
        },
        {
          tag: '04 · 完成标准',
          title: '完成标准',
          badge: '最易省略 ①',
          lines: ['什么状态算做完', '字段正确、引用准确、格式达标', '缺失：无止境的打磨与返工争议'],
        },
        {
          tag: '05 · 验证',
          title: '验证',
          badge: '',
          lines: ['由谁判定、依据什么证据', '多长时间内完成', '验证延迟限制可授予的委托层级'],
        },
        {
          tag: '06 · 接管',
          title: '接管',
          badge: '最易省略 ②',
          lines: ['谁接、多久接、怎样继续', '缺失：失败直接变成用户投诉', '接管能力决定异常时任务能否存在'],
        },
      ],
      constraintNote: [
        '六部分相互约束，不按时间顺序排成瀑布：权限收窄改变可输出形态，输出形态决定验证成本，验证延迟限制委托层级，接管能力决定任务在异常情况下能否继续存在。',
      ],
      placesTitle: '同一份契约必须同时出现在三处；任一处不一致，契约在执行层面失效。',
      places: [
        { title: '给模型', detail: '指令与上下文' },
        { title: '给系统', detail: '权限配置与工具定义' },
        { title: '给人', detail: '界面文案与操作手册' },
      ],
      counter: [
        '反例：界面写“人工确认后发送”，工具配置却保留直接发送接口；手册承诺转人工而系统没有队列，责任都会在执行中悬空。',
      ],
    },
    {
      kicker: 'Minimal contract',
      title: 'The minimal contract for a task: six parts in three places at once',
      label:
        'The six-part contract for a delegable task: task, context, permissions, completion criteria, verification, takeover, each with its core content; completion criteria and takeover are marked as most often omitted with their consequences. Below, the parts are shown as mutually constraining rather than a waterfall, and the same contract must appear in three places: instructions and context for the model, permission configuration and tool definitions for the system, and UI copy and operating manual for people, with the counterexample of a UI that promises confirmation while the tool keeps a direct-send API',
      caption:
        'Only when all six parts hold can a task be handed over; they constrain one another rather than forming a waterfall in time order: narrower permissions change the forms of output available, the output form determines verification cost, verification latency limits the delegable level, and takeover capability decides whether the task survives exceptions. Completion criteria and takeover arrangement are most often omitted, and their absence surfaces only once real traffic arrives. The same contract must also appear in three places at once for the model, the system, and people; any mismatch voids it at the execution level.',
      parts: [
        {
          tag: '01 · TASK',
          title: 'Task',
          badge: '',
          lines: ['Goal, inputs, outputs', 'What is explicitly out of scope', 'Keeps scope from expanding'],
        },
        {
          tag: '02 · CONTEXT',
          title: 'Context',
          badge: '',
          lines: ['What data to read, how fresh', 'Who authorized it', 'Sets visibility and permission surface'],
        },
        {
          tag: '03 · PERMISSIONS',
          title: 'Permissions',
          badge: '',
          lines: [
            'Read-only, reversible, irreversible, funds',
            'Tools, quotas, validity limits',
            'Narrower permissions reshape output',
          ],
        },
        {
          tag: '04 · COMPLETION',
          title: 'Completion criteria',
          badge: 'OFTEN MISSED ①',
          lines: [
            'What state counts as done',
            'Fields right, citations accurate',
            'Missing: endless polishing & rework',
          ],
        },
        {
          tag: '05 · VERIFICATION',
          title: 'Verification',
          badge: '',
          lines: ['Who judges, on what evidence', 'Within how much time', 'Latency caps the delegable level'],
        },
        {
          tag: '06 · TAKEOVER',
          title: 'Takeover',
          badge: 'OFTEN MISSED ②',
          lines: [
            'Who takes over, how soon, how to continue',
            'Missing: failure becomes a complaint',
            'Keeps tasks alive on exceptions',
          ],
        },
      ],
      constraintNote: [
        'Mutually constraining, not a waterfall in time order: narrower permissions reshape output, output form sets',
        'verification cost, latency caps the delegable level, and takeover keeps the task alive under exceptions.',
      ],
      placesTitle: 'One contract must appear in all three places at once; any mismatch voids it at execution.',
      places: [
        { title: 'For the model', detail: 'instructions + context' },
        { title: 'For the system', detail: 'permissions + tool defs' },
        { title: 'For people', detail: 'UI copy + manual' },
      ],
      counter: [
        'Counterexample: the UI says “sent after human confirmation” while tool config keeps a direct-send API; the manual',
        'promises a handoff while the system has no queue. Either way, responsibility hangs in the air.',
      ],
    },
  )

  const cardX = [28, 314, 600]
  const cardY = [28, 166]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={514}>
      {L.parts.map((part, index) => {
        const col = index % 3
        const row = Math.floor(index / 3)
        const x = cardX[col]
        const y = cardY[row]
        const w = 272
        const h = 122
        const omitted = Boolean(part.badge)
        return (
          <g key={part.title}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill={omitted ? 'var(--ni-amber)' : 'var(--ni-panel-2)'}
              fillOpacity={omitted ? 0.12 : undefined}
              stroke={omitted ? 'var(--ni-amber)' : 'var(--ni-line)'}
              strokeOpacity={omitted ? 0.6 : undefined}
            />
            <text
              x={x + 16}
              y={y + 20}
              fontSize={9.3}
              fill={omitted ? 'var(--ni-amber)' : 'var(--ni-mint)'}
              className="art-fig-mono"
            >
              {part.tag}
            </text>
            {part.badge ? (
              <text
                x={x + w - 16}
                y={y + 20}
                textAnchor="end"
                fontSize={9.2}
                fill="var(--ni-amber)"
                className="art-fig-mono"
              >
                {part.badge}
              </text>
            ) : null}
            <text x={x + 16} y={y + 44} fontSize={12.8} fontWeight={600} fill="var(--ni-ink)">
              {part.title}
            </text>
            {part.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={x + 16}
                y={y + 68 + lineIndex * 18}
                fontSize={10}
                fill={omitted && lineIndex === 2 ? 'var(--ni-amber)' : 'var(--ni-ink)'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <line x1={28} y1={302} x2={872} y2={302} stroke="var(--ni-line-2)" />
      {L.constraintNote.map((line, index) => (
        <text key={line} x={28} y={318 + index * 17} fontSize={9.7} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <text x={28} y={358} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
        {L.placesTitle}
      </text>

      {L.places.map((place, index) => (
        <SvgBox
          key={place.title}
          x={cardX[index]}
          y={370}
          w={272}
          h={52}
          lines={[
            { text: place.title, size: 10.8, fill: 'var(--ni-ink)' },
            { text: place.detail, size: 9.6, fill: 'var(--ni-muted)' },
          ]}
        />
      ))}

      <rect
        x={28}
        y={436}
        width={844}
        height={56}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      {L.counter.map((line, index) => (
        <text key={line} x={44} y={458 + index * 18} fontSize={9.7} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function MvpContractBlastRadiusFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '层级与爆炸半径',
      title: '层级与爆炸半径：坐标给出建议的委托上限',
      label:
        '委托层级为横轴（建议、草稿、审批执行、自治），爆炸半径为纵轴的坐标图：医疗建议位于建议层高半径，退款执行与代码合并位于审批执行层的中高半径，客服草稿、代码补全、文案草稿位于草稿层的低半径；右侧列出四个区域的处置：小半径低层级练手、小半径高层级扩大流量、大半径低层级先补验证与复核、大半径高层级属于高风险区需强验证强权限可执行回滚；另标出选层原则与代码补全、代码合并的常见误判',
      caption:
        '坐标表达的是建议的委托上限，与当前模型能力无关；模型评分更高只改变该位置上的成功率，不会自动把位置向右上方推移。四个区域对应四类动作：半径小且层级低适合练手与积累数据，半径小但层级高可以扩大流量，半径大而层级低需要先补验证与人工复核，半径大且层级高的高风险区需要强验证、强权限与可执行回滚同时到位，否则不宜进入生产。',
      headers: ['建议', '草稿', '审批执行', '自治'],
      yTitle: ['爆炸半径', '由小到大 ↑'],
      xTitle: '委托层级（由低到高）',
      chips: [
        { name: '医疗建议', note: '后果不可逆、需资质', col: 0, y: 82, tone: 'red' as const },
        { name: '退款执行', note: '涉及资金与对账', col: 2, y: 136, tone: 'red' as const },
        { name: '代码合并', note: '影响生产环境', col: 2, y: 202, tone: 'amber' as const },
        { name: '客服草稿', note: '需人工发送', col: 1, y: 252, tone: 'muted' as const },
        { name: '代码补全', note: '错误改动范围小', col: 1, y: 320, tone: 'mint' as const },
        { name: '文案草稿', note: '代价低、易修改', col: 1, y: 388, tone: 'mint' as const },
      ],
      choiceTag: '选层原则',
      choiceLines: ['在能获得主要收益的', '前提下，选取最低层级'],
      autoLines: ['仅在结果可机器校验', '且错误可回滚时纳入', '（日志归类、格式转换）'],
      misTag: '常见误判',
      misLines: ['代码补全与代码合并', '底层模型能力相同', '爆炸半径相差明显', '委托层级应分开设置'],
      zones: [
        { head: '小半径 · 低层级', lines: ['适合练手与积累数据'], tone: 'mint' as const, y: 62, h: 88 },
        { head: '小半径 · 高层级', lines: ['可以扩大流量'], tone: 'mint' as const, y: 154, h: 88 },
        { head: '大半径 · 低层级', lines: ['先补验证与人工复核'], tone: 'amber' as const, y: 246, h: 88 },
        {
          head: '大半径 · 高层级',
          lines: ['高风险区：需同时具备', '强验证 · 强权限', '可执行回滚', '否则不宜进入生产'],
          tone: 'red' as const,
          y: 338,
          h: 112,
        },
      ],
    },
    {
      kicker: 'Level vs. blast radius',
      title: 'Level and blast radius: coordinates show the recommended delegation ceiling',
      label:
        'A plane with delegation level on the horizontal axis (advise, draft, approve and execute, autonomous) and blast radius on the vertical axis: medical advice sits at advise level with high radius; refund execution and code merge sit at approve-and-execute with medium-high radius; support drafts, code completion and copy drafts sit at draft level with low radius. The right column lists how to handle each zone: small radius and low level for practice, small radius and high level to expand traffic, high radius and low level to add verification and human review first, and high radius with high level as a high-risk zone needing strong verification, strong permissions and executable rollback; two notes cover the lowest-sufficient-level rule and the code completion versus code merge misjudgment',
      caption:
        'Coordinates express the recommended delegation ceiling, not current model capability; a higher model score only changes the success rate at a position and does not move the position toward the upper right. The four zones call for four responses: small radius at a low level suits practice and data accumulation, small radius at a high level can expand traffic, high radius at a low level needs verification and human review first, and the high-risk zone of high radius at a high level requires strong verification, strong permissions and executable rollback together, or should stay out of production.',
      headers: ['Advise', 'Draft', 'Approve + execute', 'Autonomous'],
      yTitle: ['Blast radius', 'small → large ↑'],
      xTitle: 'Delegation level (low to high)',
      chips: [
        { name: 'Medical advice', note: 'Irreversible, licence', col: 0, y: 82, tone: 'red' as const },
        { name: 'Refund execution', note: 'Funds + reconciliation', col: 2, y: 136, tone: 'red' as const },
        { name: 'Code merge', note: 'Affects production', col: 2, y: 202, tone: 'amber' as const },
        { name: 'Support drafts', note: 'Needs human sending', col: 1, y: 252, tone: 'muted' as const },
        { name: 'Code completion', note: 'Small error scope', col: 1, y: 320, tone: 'mint' as const },
        { name: 'Copy drafts', note: 'Low cost, easy edit', col: 1, y: 388, tone: 'mint' as const },
      ],
      choiceTag: 'HOW TO CHOOSE',
      choiceLines: ['Pick the lowest level', 'that keeps the gain'],
      autoLines: ['Machine-checkable only', 'and errors roll back', '(log sorting, format)'],
      misTag: 'COMMON MISJUDGMENT',
      misLines: ['Code completion vs', 'merge: same model,', 'blast radius differs;', 'set levels separately.'],
      zones: [
        { head: 'Small radius, low level', lines: ['Practice and early data'], tone: 'mint' as const, y: 62, h: 88 },
        { head: 'Small radius, high level', lines: ['Expand traffic'], tone: 'mint' as const, y: 154, h: 88 },
        { head: 'High radius, low level', lines: ['Add checks, then review'], tone: 'amber' as const, y: 246, h: 88 },
        {
          head: 'High radius, high level',
          lines: ['High-risk. All three:', 'strong checks, strong', 'permissions, rollback', 'or avoid production'],
          tone: 'red' as const,
          y: 338,
          h: 112,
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
  const centers = [183, 334, 486, 637]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={512}>
      <ArrowDefs id="mvp-blast" />

      {L.headers.map((header, index) => (
        <g key={header}>
          <rect
            x={centers[index] - 70}
            y={20}
            width={140}
            height={32}
            fill="var(--ni-panel-2)"
            stroke="var(--ni-line)"
          />
          <text x={centers[index]} y={41} textAnchor="middle" fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
            {header}
          </text>
        </g>
      ))}

      <rect x={108} y={62} width={604} height={388} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />

      {L.chips.map((chip) => {
        const x = centers[chip.col] - 73
        const tinted = chip.tone === 'red'
        return (
          <g key={chip.name}>
            <rect
              x={x}
              y={chip.y}
              width={146}
              height={46}
              fill={tinted ? 'var(--ni-red)' : 'var(--ni-bg)'}
              fillOpacity={tinted ? 0.12 : undefined}
              stroke={color[chip.tone]}
              strokeOpacity={0.6}
            />
            <text x={x + 13} y={chip.y + 19} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
              {chip.name}
            </text>
            <text x={x + 13} y={chip.y + 35} fontSize={9.4} fill="var(--ni-muted)">
              {chip.note}
            </text>
          </g>
        )
      })}

      <rect x={110} y={160} width={146} height={92} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <text x={124} y={182} fontSize={9.2} fill="var(--ni-mint)" className="art-fig-mono">
        {L.choiceTag}
      </text>
      {L.choiceLines.map((line, index) => (
        <text key={line} x={124} y={206 + index * 20} fontSize={9.6} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect x={564} y={76} width={144} height={128} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
      <text x={576} y={96} fontSize={9.1} fill="var(--ni-amber)" className="art-fig-mono">
        {L.misTag}
      </text>
      {L.misLines.map((line, index) => (
        <text key={line} x={576} y={119 + index * 19} fontSize={9.4} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect x={564} y={246} width={144} height={90} fill="none" stroke="var(--ni-line-2)" strokeDasharray="4 4" />
      {L.autoLines.map((line, index) => (
        <text key={line} x={576} y={270 + index * 20} fontSize={9.2} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <SvgArrow id="mvp-blast" d="M 98 450 L 98 66" tone="muted" opacity={0.6} />
      <text x={16} y={84} fontSize={9.7} fill="var(--ni-muted)">
        {L.yTitle[0]}
      </text>
      <text x={16} y={102} fontSize={9.3} fill="var(--ni-muted)">
        {L.yTitle[1]}
      </text>
      <SvgArrow id="mvp-blast" d="M 108 468 L 720 468" tone="muted" opacity={0.6} />
      <text x={410} y={490} textAnchor="middle" fontSize={9.8} fill="var(--ni-muted)">
        {L.xTitle}
      </text>

      {L.zones.map((zone) => {
        const critical = zone.tone === 'red'
        return (
          <g key={zone.head}>
            <rect
              x={726}
              y={zone.y}
              width={158}
              height={zone.h}
              fill={critical ? 'var(--ni-red)' : 'var(--ni-bg)'}
              fillOpacity={critical ? 0.12 : undefined}
              stroke={color[zone.tone]}
              strokeOpacity={critical ? 0.5 : 0.4}
            />
            <text x={740} y={zone.y + 22} fontSize={9.1} fill={color[zone.tone]} className="art-fig-mono">
              {zone.head}
            </text>
            {zone.lines.map((line, index) => (
              <text key={line} x={740} y={zone.y + 45 + index * 18} fontSize={9.4} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function MvpContractTakeoverPathFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '接管路径',
      title: '接管的六个环节：状态与责任随交接包一起交到人工手中',
      label:
        '人工接管的六个环节与各环节核心动作：触发、冻结、交接上下文、人工处理、回写结果、复盘；下方展示每个环节要交给下一环的材料：冻结信号、停止后的状态与排队任务、订单摘要草稿政策条款与疑点、人工结果与原因、失败样本与改进项；并单独说明冻结与回写两处最容易被省略的后果，以及由未参与建设者独立完成一次接管的演练验收',
      caption:
        '接管需要把状态、上下文与责任一起交到人工手中；冻结与回写最容易被省略，却直接决定接管是否留下半完成状态。冻结要覆盖工具调用与消息发送，并取消排队中的异步任务或标记为等待人工确认；回写让结果与原因回到系统，为失败样本和复盘留下出处。路径是否成立靠演练验证：找一名未参与建设的人，在无法联系原团队的情况下独立走完一次接管，卡住的步骤就是线上容易出问题的步骤。',
      intro: '接管路径：六个环节按顺序执行，状态、上下文与责任随交接包一起交给下一环',
      stages: [
        { num: '01', name: '触发', lines: ['信号超过阈值', '或用户主动请求', '由预设信号触发'], tone: 'mint' as const },
        {
          num: '02',
          name: '冻结',
          lines: ['停止后续工具调用', '停止消息发送', '取消排队或标记待确认'],
          tone: 'amber' as const,
        },
        {
          num: '03',
          name: '交接上下文',
          lines: ['订单摘要、草稿', '政策条款、疑点', '别只给一句“请处理”'],
          tone: 'mint' as const,
        },
        {
          num: '04',
          name: '人工处理',
          lines: ['人工判断与执行', '未参与建设者也能接', '无需联系原团队'],
          tone: 'muted' as const,
        },
        {
          num: '05',
          name: '回写结果',
          lines: ['结果与原因', '回到系统留痕', '避免半完成状态'],
          tone: 'amber' as const,
        },
        { num: '06', name: '复盘', lines: ['归入失败样本', '与改进项', '修订手册与演练'], tone: 'mint' as const },
      ],
      relayTitle: '每过一个环节，要交给下一环的状态与材料',
      relays: [
        ['冻结信号', '连同未执行的队列'],
        ['停止后的状态', '与排队中的任务'],
        ['订单摘要、草稿', '政策条款、疑点'],
        ['人工结果', '与处理原因'],
        ['失败样本', '与改进项'],
      ],
      warn1Tag: '① 冻结最容易被忽略',
      warn1: [
        '模型可能已经准备发送邮件，或已经完成一半工具调用；只停止文本生成还不够。',
        '冻结要覆盖工具调用与消息发送，并取消排队中的异步任务，或标记为等待人工确认。',
      ],
      warn2Tag: '② 回写不该被省掉',
      warn2: '结果与原因回到系统，失败样本才有出处；缺少回写，接管会留下半完成状态，复盘也无从核对。',
      drillTag: '演练验收',
      drill: '找一名未参与建设的人在无法联系原团队的情况下独立走完一次接管；卡住的步骤就是线上容易出问题的步骤。',
    },
    {
      kicker: 'Takeover path',
      title: 'Six stages of takeover: state and responsibility reach the human together',
      label:
        'The six stages of human takeover and their core actions: trigger, freeze, hand over context, human processing, write back, retrospective; below each stage, the material passed to the next: freeze signal, frozen state and queued tasks, order draft with cited policy and doubts, human result and reason, failure sample and fix item. Two strips explain why freeze and write-back are the easiest to omit, and a final strip sets the drill gate with someone who did not build the system',
      caption:
        'Takeover hands state, context and responsibility to a human together; freezing and write-back are the easiest to omit and directly determine whether a takeover leaves a half-finished state. Freezing covers tool calls and message sending, cancels queued async tasks or parks them for human confirmation; write-back returns the result and reason to the system so failure samples and retrospectives have a source. Whether the path holds up needs a drill: have someone who did not build the system complete one takeover without contacting the original team; wherever they get stuck is where production will break.',
      intro:
        'Takeover path: six stages in order, with state, context and responsibility handed along to the next stage',
      stages: [
        {
          num: '01',
          name: 'Trigger',
          lines: ['Signal > threshold', 'or user request', 'by a preset signal'],
          tone: 'mint' as const,
        },
        {
          num: '02',
          name: 'Freeze',
          lines: ['Stop tool calls now', 'stop message sends', 'cancel queued steps'],
          tone: 'amber' as const,
        },
        {
          num: '03',
          name: 'Handover',
          lines: ['Order, draft, rules', 'cited rules, doubts', 'a bare “handle it”'],
          tone: 'mint' as const,
        },
        {
          num: '04',
          name: 'Human process',
          lines: ['Human judges, acts', 'newcomer can finish', 'without old team'],
          tone: 'muted' as const,
        },
        {
          num: '05',
          name: 'Write back',
          lines: ['Result and reason', 'back to the system', 'no half-done state'],
          tone: 'amber' as const,
        },
        {
          num: '06',
          name: 'Retrospective',
          lines: ['Failure samples,', 'improvement items', 'revise manual/drill'],
          tone: 'mint' as const,
        },
      ],
      relayTitle: 'What each stage hands to the next',
      relays: [
        ['Freeze signal', 'queued steps too'],
        ['Frozen state', 'and queued tasks'],
        ['Order, draft,', 'policy, doubts'],
        ['Result', 'and reason'],
        ['Failure sample', 'and fix item'],
      ],
      warn1Tag: '① FREEZE IS EASILY SKIPPED',
      warn1: [
        'The model may be about to send an email or midway through tool calls; stopping text generation is not',
        'enough. Freeze tool calls and sending, and cancel or park queued async steps until a human confirms.',
      ],
      warn2Tag: '② DON’T SKIP WRITE-BACK',
      warn2: [
        'The result and reason return to the system so failure samples have a source; without write-back, a takeover',
        'leaves a half-finished state and retrospective has nothing to check.',
      ],
      drillTag: 'DRILL GATE',
      drill: [
        'Have someone who did not build the system complete one takeover without contacting the original team;',
        'wherever they get stuck is where production will break.',
      ],
    },
  )

  const color = { mint: 'var(--ni-mint)', amber: 'var(--ni-amber)', muted: 'var(--ni-muted)' } as const
  const cardX = [24, 168, 312, 456, 600, 744]
  const relayX = [93, 237, 381, 525, 669]

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={508}>
      <ArrowDefs id="mvp-takeover" />
      <text x={24} y={26} fontSize={9.6} fill="var(--ni-muted)">
        {L.intro}
      </text>

      {L.stages.map((stage, index) => {
        const x = cardX[index]
        const highlighted = stage.tone === 'amber'
        return (
          <g key={stage.num}>
            <rect
              x={x}
              y={40}
              width={130}
              height={124}
              fill={highlighted ? 'var(--ni-amber)' : 'var(--ni-panel-2)'}
              fillOpacity={highlighted ? 0.12 : undefined}
              stroke={highlighted ? 'var(--ni-amber)' : 'var(--ni-line)'}
              strokeOpacity={highlighted ? 0.6 : undefined}
            />
            <text x={x + 14} y={60} fontSize={9.2} fill={color[stage.tone]} className="art-fig-mono">
              {stage.num}
            </text>
            <text x={x + 14} y={82} fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {stage.name}
            </text>
            {stage.lines.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={104 + lineIndex * 17} fontSize={9.2} fill="var(--ni-ink)">
                {line}
              </text>
            ))}
            {index < 5 ? (
              <SvgArrow
                id="mvp-takeover"
                d={`M ${x + 131} 102 L ${x + 143} 102`}
                tone={stage.tone === 'muted' ? 'muted' : stage.tone}
                width={1.3}
              />
            ) : null}
          </g>
        )
      })}

      <text x={24} y={188} fontSize={9.7} fill="var(--ni-muted)">
        {L.relayTitle}
      </text>
      <line x1={161} y1={223} x2={737} y2={223} stroke="var(--ni-line)" />
      {L.relays.map((relay, index) => {
        const x = relayX[index]
        return (
          <g key={relay[0]}>
            <rect x={x} y={198} width={136} height={50} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            <text x={x + 14} y={219} fontSize={9.5} fill="var(--ni-ink)">
              {relay[0]}
            </text>
            <text x={x + 14} y={236} fontSize={9.2} fill="var(--ni-muted)">
              {relay[1]}
            </text>
          </g>
        )
      })}

      <rect
        x={24}
        y={264}
        width={850}
        height={68}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={40} y={303} fontSize={9.4} fill="var(--ni-amber)" className="art-fig-mono">
        {L.warn1Tag}
      </text>
      {L.warn1.map((line, index) => (
        <text key={line} x={214} y={291 + index * 20} fontSize={9.6} fill="var(--ni-ink)">
          {line}
        </text>
      ))}

      <rect
        x={24}
        y={342}
        width={850}
        height={68}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={40} y={381} fontSize={9.4} fill="var(--ni-amber)" className="art-fig-mono">
        {L.warn2Tag}
      </text>
      {Array.isArray(L.warn2) ? (
        L.warn2.map((line, index) => (
          <text key={line} x={214} y={369 + index * 20} fontSize={9.4} fill="var(--ni-ink)">
            {line}
          </text>
        ))
      ) : (
        <text x={214} y={381} fontSize={9.8} fill="var(--ni-ink)">
          {L.warn2}
        </text>
      )}

      <rect
        x={24}
        y={424}
        width={850}
        height={62}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={40} y={458} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.drillTag}
      </text>
      {Array.isArray(L.drill) ? (
        L.drill.map((line, index) => (
          <text key={line} x={214} y={447 + index * 18} fontSize={9.4} fill="var(--ni-ink)">
            {line}
          </text>
        ))
      ) : (
        <text x={214} y={459} fontSize={9.8} fill="var(--ni-ink)">
          {L.drill}
        </text>
      )}
    </FigureFrame>
  )
}
