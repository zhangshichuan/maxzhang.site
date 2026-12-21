import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

const TONE: Record<string, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
  muted: 'var(--ni-muted)',
}

/**
 * Article figures for ai-survey-and-competitor-research.
 *
 * 1. SurveyCompPreregRuleFigure — preregistered thresholds frozen before data; 51% lands by rule.
 * 2. SurveyCompPositioningFigure — task depth vs. compliance map and the SMB white-space check.
 * 3. SurveyCompConflictOrderFigure — four conflict-triage gates ordered by handling cost.
 */

export function SurveyCompPreregRuleFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '预注册与判据',
      title: '先写死判据，再看数据落在哪一档',
      label:
        '阈值尺从 0 到 100% 的支持率分为三段：低于 50% 不做，50% 到 65% 做小流量，高于 65% 放量；假设结果 51% 落在小流量。上方两张卡片分别列出收数据前冻结的内容与收数据后的执行原则，下方列出两种预注册失守信号与预注册的作用',
      caption:
        '收数据前用一份带日期的短备忘录冻结主指标、分组、剔除规则与三档阈值；示例阈值把支持率划成不做、小流量、放量三段，假设结果 51% 按规则落入小流量。主指标失败后拿次要指标救场，或看到某个分组显著才把它写成主要发现，都属于预注册失守。',
      beforeTitle: '① 收数据前 · 带日期的短备忘录',
      beforeLines: ['主指标 1 个 · 分组方式 · 剔除样本', '支持与否定判据 · 团队共同确认'],
      afterTitle: '② 收数据后 · 只读数据，不改判据',
      afterLines: ['主指标失败，不拿次要指标救场', '51% 落在中段，仍按规则做小流量'],
      rulerTitle: '阈值尺：支持率 0–100%',
      zones: [
        { name: '不做', range: '< 50%', tone: 'red' },
        { name: '小流量', range: '50% – 65%', tone: 'amber' },
        { name: '放量', range: '> 65%', tone: 'mint' },
      ],
      markerTop: '假设数据回来：51%',
      markerBottom: '按预案落入小流量',
      breaksTitle: '两种预注册失守信号',
      breaks: ['× 主指标失败后，换次要指标来救场', '× 看到某分组差异显著，才写成主要发现'],
      whyTitle: '为什么先写',
      whyLines: ['看到数据后，人会为既有立场寻找解释', '预注册把解释权提前固定，判据要能被第三方执行'],
    },
    {
      kicker: 'Preregistration',
      title: 'Freeze the thresholds before the data lands',
      label:
        'A support-rate threshold ruler from 0 to 100% with three bands: below 50% do not build, 50% to 65% run a small canary, above 65% scale up; a hypothetical 51% result lands in the canary band. The two cards above list what is frozen before data and how data is read afterward; the cards below list two signals of broken preregistration and why writing it first matters',
      caption:
        'A short dated memo freezes the primary metric, groups, exclusion rules and three thresholds before data collection. In the example, 51% support falls in the small-canary band by rule. Swapping in a secondary metric after the primary fails, or elevating a subgroup only once it looks significant, both mean preregistration has broken down.',
      beforeTitle: '① Before data · short dated memo',
      beforeLines: ['One primary metric · groups · exclusions', 'Support and rejection criteria · team sign-off'],
      afterTitle: '② After data · read it, never edit criteria',
      afterLines: ['Primary metric fails: no secondary rescue', '51% lands mid-band: run the small canary'],
      rulerTitle: 'Threshold ruler: support rate 0–100%',
      zones: [
        { name: 'Do not build', range: '< 50%', tone: 'red' },
        { name: 'Small canary', range: '50% – 65%', tone: 'amber' },
        { name: 'Full rollout', range: '> 65%', tone: 'mint' },
      ],
      markerTop: 'Hypothetical result: 51%',
      markerBottom: 'falls in the 50%–65% band by rule',
      breaksTitle: 'Two signals preregistration broke down',
      breaks: [
        '× Secondary metric brought in after the primary fails',
        '× A subgroup becomes the main finding once it looks significant',
      ],
      whyTitle: 'Why write it first',
      whyLines: [
        'People rationalize toward prior views after seeing data',
        'Preregistration fixes interpretation; others can execute it',
      ],
    },
  )

  const zones = [
    { x: 64, w: 386, fillOpacity: 0.12, strokeOpacity: 0.5 },
    { x: 450, w: 116, fillOpacity: 0.2, strokeOpacity: 0.6 },
    { x: 566, w: 270, fillOpacity: 0.16, strokeOpacity: 0.5 },
  ]

  return (
    <FigureFrame fig="FIG. 2.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={368}>
      <ArrowDefs id="survey-prereg" />

      <rect x={24} y={22} width={412} height={86} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={44} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.beforeTitle}
      </text>
      <text x={40} y={64} fontSize={10.5} fill="var(--ni-ink)">
        {L.beforeLines[0]}
      </text>
      <text x={40} y={82} fontSize={10.5} fill="var(--ni-muted)">
        {L.beforeLines[1]}
      </text>
      <SvgArrow id="survey-prereg" d="M 440 65 L 461 65" tone="muted" />

      <rect x={468} y={22} width={408} height={86} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={484} y={44} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.afterTitle}
      </text>
      <text x={484} y={64} fontSize={10.5} fill="var(--ni-ink)">
        {L.afterLines[0]}
      </text>
      <text x={484} y={82} fontSize={10.5} fill="var(--ni-muted)">
        {L.afterLines[1]}
      </text>

      <text x={64} y={134} fontSize={10.5} fill="var(--ni-muted)">
        {L.rulerTitle}
      </text>
      {L.zones.map((zone, index) => {
        const z = zones[index]
        const cx = z.x + z.w / 2
        return (
          <g key={zone.name}>
            <rect
              x={z.x}
              y={152}
              width={z.w}
              height={56}
              fill={TONE[zone.tone]}
              fillOpacity={z.fillOpacity}
              stroke={TONE[zone.tone]}
              strokeOpacity={z.strokeOpacity}
            />
            <text x={cx} y={175} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
              {zone.name}
            </text>
            <text x={cx} y={193} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {zone.range}
            </text>
          </g>
        )
      })}
      <line x1={64} y1={208} x2={64} y2={214} stroke="var(--ni-line)" />
      <line x1={450} y1={208} x2={450} y2={214} stroke="var(--ni-line)" />
      <line x1={566} y1={208} x2={566} y2={214} stroke="var(--ni-line)" />
      <line x1={836} y1={208} x2={836} y2={214} stroke="var(--ni-line)" />
      <text x={64} y={227} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        0%
      </text>
      <text x={450} y={227} textAnchor="middle" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        50%
      </text>
      <text x={566} y={227} textAnchor="middle" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        65%
      </text>
      <text x={836} y={227} textAnchor="end" fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        100%
      </text>

      <line x1={458} y1={146} x2={458} y2={212} stroke="var(--ni-ink)" strokeWidth={1.5} />
      <circle cx={458} cy={146} r={4} fill="var(--ni-ink)" />
      <text x={470} y={124} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.markerTop}
      </text>
      <text x={470} y={140} fontSize={10} fill="var(--ni-ink)">
        {L.markerBottom}
      </text>

      <rect x={24} y={254} width={426} height={94} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={277} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.breaksTitle}
      </text>
      <text x={40} y={302} fontSize={10.5} fill="var(--ni-ink)">
        {L.breaks[0]}
      </text>
      <text x={40} y={323} fontSize={10.5} fill="var(--ni-ink)">
        {L.breaks[1]}
      </text>

      <rect x={474} y={254} width={402} height={94} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={490} y={277} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.whyTitle}
      </text>
      <text x={490} y={302} fontSize={10.3} fill="var(--ni-ink)">
        {L.whyLines[0]}
      </text>
      <text x={490} y={323} fontSize={10.3} fill="var(--ni-muted)">
        {L.whyLines[1]}
      </text>
    </FigureFrame>
  )
}

export function SurveyCompPositioningFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '定位与空白',
      title: '任务深度与合规要求的定位图：空白区先别当成机会',
      label:
        '以任务深度为横轴、数据与合规要求为纵轴的定位图，标出通用助手、平台内置、垂直工作流、企业私有化四个相对位置，以及右下方“中小企业、低合规、深度工作流”的空白区；右侧列出定位三问、空白区的两种解释与判断问题、取舍方向',
      caption:
        '四个点来自工作流走查得到的相对位置，不对应精确评分：越靠右上，交付越重、销售周期越长；越靠左下，获客越快、越容易被替代。右下角的空白区可能来自未被满足的需求，也可能来自中小企业不愿为深度付费、不愿做流程改造，需要先核对是否有人愿意付费、是否已有人用笨办法解决。',
      yTitle: '纵轴：数据与合规要求（低 → 高）',
      xTitle: '横轴：任务深度（单点工具 → 端到端工作流）',
      yLow: '低',
      yHigh: '高',
      xLow: '单点工具',
      xHigh: '端到端工作流',
      points: [
        { name: '通用助手', note: '轻交付，替代容易', tone: 'muted' },
        { name: '平台内置', note: '入口强，定制弱', tone: 'amber' },
        { name: '垂直工作流', note: '深度够，销售重', tone: 'mint' },
        { name: '企业私有化', note: '合规强，交付最重', tone: 'ink' },
      ],
      blankTitle: '空白区？',
      blankLines: ['中小企业 · 低合规', '深度工作流'],
      qTitle: '定位三问',
      qLines: ['为谁 · 在什么任务上', '比替代方案好多少'],
      blankCardTitle: '空白区的两种解释',
      blankReasons: ['① 需求未被满足', '② 不愿为深度付费、不愿改流程'],
      blankChecks: ['检查：有人愿意付费吗？', '是否已有人用笨办法解决？'],
      readTitle: '取舍方向',
      readLines: [
        '越靠右上：交付更重、销售周期更长',
        '越靠左下：获客更快、被替代风险更高',
        '四个点仅表示相对位置，不是评分',
      ],
    },
    {
      kicker: 'Positioning & white space',
      title: 'Task depth vs. compliance: do not treat white space as opportunity',
      label:
        'A positioning map with task depth on the horizontal axis and data and compliance requirements on the vertical axis, marking four relative positions—general assistant, platform built-in, vertical workflow and enterprise private deployment—plus the lower-right white space of SMBs, low compliance, deep workflow; the right column lists three positioning questions, two readings of white space and the trade-off direction',
      caption:
        'The four points are relative positions from workflow walkthroughs, not precise scores: toward the upper right, delivery is heavier and sales cycles are longer; toward the lower left, acquisition is faster and replacement risk is higher. The white space at the lower right may reflect unmet demand, or SMBs unwilling to pay for depth or reengineer processes, so check whether anyone there will pay and whether someone already solves it with a clumsy workaround.',
      yTitle: 'Y: data & compliance requirements (low → high)',
      xTitle: 'X: task depth (point tool → end-to-end workflow)',
      yLow: 'Low',
      yHigh: 'High',
      xLow: 'Point tool',
      xHigh: 'End-to-end workflow',
      points: [
        { name: 'General assistant', note: 'easy to replace', tone: 'muted' },
        { name: 'Platform built-in', note: 'strong entry, low custom', tone: 'amber' },
        { name: 'Vertical workflow', note: 'deep, sales-heavy', tone: 'mint' },
        { name: 'Enterprise private', note: 'compliance-heavy', tone: 'ink' },
      ],
      blankTitle: 'White space?',
      blankLines: ['SMBs · low compliance', 'deep workflow'],
      qTitle: 'Three positioning questions',
      qLines: ['For whom · on what task', 'How much better than alternatives?'],
      blankCardTitle: 'Two readings of white space',
      blankReasons: ['① unmet demand (opportunity)', '② no pay for depth or process change'],
      blankChecks: ['Check: will anyone pay here?', 'Already solved by a workaround?'],
      readTitle: 'Trade-off direction',
      readLines: [
        'Upper right: heavier delivery',
        'Lower left: faster, easier to replace',
        'Relative positions, not scores',
      ],
    },
  )

  const dots = [
    { x: 178, y: 272, chip: { x: 188, y: 216, w: 140, h: 48 } },
    { x: 250, y: 132, chip: { x: 94, y: 64, w: 166, h: 48 } },
    { x: 469, y: 189, chip: { x: 452, y: 128, w: 150, h: 48 } },
    { x: 406, y: 88, chip: { x: 418, y: 50, w: 144, h: 48 } },
  ]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={420}>
      <text x={84} y={30} fontSize={10.5} fill="var(--ni-muted)">
        {L.yTitle}
      </text>
      <rect x={84} y={44} width={520} height={316} fill="none" stroke="var(--ni-line)" />
      {[214, 344, 474].map((x) => (
        <line key={x} x1={x} y1={44} x2={x} y2={360} stroke="var(--ni-line-2)" strokeDasharray="2 6" />
      ))}
      {[123, 202, 281].map((y) => (
        <line key={y} x1={84} y1={y} x2={604} y2={y} stroke="var(--ni-line-2)" strokeDasharray="2 6" />
      ))}
      <text x={74} y={52} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.yHigh}
      </text>
      <text x={74} y={364} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.yLow}
      </text>
      <text x={84} y={382} fontSize={10} fill="var(--ni-muted)">
        {L.xLow}
      </text>
      <text x={604} y={382} textAnchor="end" fontSize={10} fill="var(--ni-muted)">
        {L.xHigh}
      </text>
      <text x={344} y={402} textAnchor="middle" fontSize={10.5} fill="var(--ni-muted)">
        {L.xTitle}
      </text>

      <rect
        x={408}
        y={265}
        width={154}
        height={70}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
        strokeDasharray="5 4"
      />
      <text x={485} y={289} textAnchor="middle" fontSize={11.8} fontWeight={500} fill="var(--ni-amber)">
        {L.blankTitle}
      </text>
      <text x={485} y={305} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.blankLines[0]}
      </text>
      <text x={485} y={321} textAnchor="middle" fontSize={9.8} fill="var(--ni-ink)">
        {L.blankLines[1]}
      </text>

      <line x1={250} y1={112} x2={250} y2={126} stroke="var(--ni-line)" />

      {L.points.map((point, index) => {
        const d = dots[index]
        return (
          <g key={point.name}>
            <circle cx={d.x} cy={d.y} r={4} fill={TONE[point.tone]} />
            <rect
              x={d.chip.x}
              y={d.chip.y}
              width={d.chip.w}
              height={d.chip.h}
              fill="var(--ni-panel-2)"
              stroke="var(--ni-line-2)"
            />
            <text x={d.chip.x + 14} y={d.chip.y + 19} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {point.name}
            </text>
            <text x={d.chip.x + 14} y={d.chip.y + 35} fontSize={9.8} fill="var(--ni-muted)">
              {point.note}
            </text>
          </g>
        )
      })}

      <rect x={624} y={44} width={260} height={74} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={640} y={64} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.qTitle}
      </text>
      <text x={640} y={85} fontSize={10.3} fill="var(--ni-ink)">
        {L.qLines[0]}
      </text>
      <text x={640} y={102} fontSize={10.3} fill="var(--ni-ink)">
        {L.qLines[1]}
      </text>

      <rect x={624} y={130} width={260} height={128} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={640} y={152} fontSize={10} fill="var(--ni-amber)" className="art-fig-mono">
        {L.blankCardTitle}
      </text>
      <text x={640} y={174} fontSize={10.3} fill="var(--ni-ink)">
        {L.blankReasons[0]}
      </text>
      <text x={640} y={191} fontSize={10.3} fill="var(--ni-ink)">
        {L.blankReasons[1]}
      </text>
      <line x1={640} y1={203} x2={868} y2={203} stroke="var(--ni-line-2)" />
      <text x={640} y={223} fontSize={10.3} fill="var(--ni-ink)">
        {L.blankChecks[0]}
      </text>
      <text x={640} y={240} fontSize={10.3} fill="var(--ni-ink)">
        {L.blankChecks[1]}
      </text>

      <rect x={624} y={270} width={260} height={96} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={640} y={292} fontSize={10} fill="var(--ni-mint)" className="art-fig-mono">
        {L.readTitle}
      </text>
      <text x={640} y={314} fontSize={10.2} fill="var(--ni-ink)">
        {L.readLines[0]}
      </text>
      <text x={640} y={331} fontSize={10.2} fill="var(--ni-ink)">
        {L.readLines[1]}
      </text>
      <text x={640} y={348} fontSize={10.2} fill="var(--ni-muted)">
        {L.readLines[2]}
      </text>
    </FigureFrame>
  )
}

export function SurveyCompConflictOrderFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '冲突排查顺序',
      title: '证据冲突时，按处理成本从低到高过四道门槛',
      label:
        '证据冲突排查的四道门槛：口径、样本、测量、行为是否反驳；每道门槛对应一个动作和结果，底部给出价格敏感冲突的例子与三轮无法解释时的退路',
      caption:
        '先排除口径、样本和测量上的技术性误差，最后才判断行为是否反驳态度；顺序颠倒会把可以修正的定义问题误读成“用户心口不一”。底部的价格敏感例子停在口径与样本层；三轮之后仍无法解释，就设计能区分两种解释的实验，实验成本高于决策价值时选保守方案并写明复议时间。',
      orderNote: '按处理成本递增排查，越往后越接近修改结论',
      costLow: '低',
      costHigh: '高',
      gates: [
        {
          no: '01',
          name: '口径',
          check: '人群、定义、时间窗是否一致',
          action: '统一定义后重算',
          note: '多数冲突在这里消失',
          tone: 'mint',
        },
        {
          no: '02',
          name: '样本',
          check: '谁没回答、谁被漏掉',
          action: '补样本或缩小组',
          note: '不能外推就改结论范围',
          tone: 'mint',
        },
        {
          no: '03',
          name: '测量',
          check: '题目、量表、顺序是否污染',
          action: '换问法或做预测试',
          note: '先排除默许偏差',
          tone: 'mint',
        },
        {
          no: '04',
          name: '行为',
          check: '真实成本与选择是否反驳态度',
          action: '以行为为准，改假设',
          note: '态度用来解释差异',
          tone: 'amber',
        },
      ],
      afterThree: '前三道都排除后，才进入第 04 步',
      exampleTitle: '例：问卷说价格敏感，涨价后留存没变',
      exampleLines: ['查口径：问卷问“理想价格”，行为来自已付费用户', '两个结论描述不同人群，冲突停在口径与样本层'],
      fallbackTitle: '三轮仍无法解释',
      fallbackLines: ['设计能区分两种解释的实验', '实验成本高于决策价值 → 保守方案', '写明复议时间'],
    },
    {
      kicker: 'Conflict triage',
      title: 'Four gates for evidence conflicts, ordered by handling cost',
      label:
        'Four gates for investigating conflicting evidence—definitions, sample, measurement and whether behavior refutes attitude—each with an action and outcome; the bottom shows a price-sensitivity example and the fallback when three rounds leave the conflict unexplained',
      caption:
        'Rule out technical error in definitions, sample and measurement first, and only then judge whether behavior refutes attitude; reversing the order misreads a fixable definition problem as users saying one thing and meaning another. The price-sensitivity example below stops at the definition and sample gates; after three rounds, design an experiment that separates the two explanations, or choose the conservative option and write down a review date when the experiment costs more than the decision is worth.',
      orderNote: 'Check from lowest to highest handling cost; later gates sit closer to revising the conclusion',
      costLow: 'low',
      costHigh: 'high',
      gates: [
        {
          no: '01',
          name: 'Definitions',
          check: 'Population, definition, time window',
          action: 'Unify definitions and recalculate',
          note: 'Most conflicts disappear here',
          tone: 'mint',
        },
        {
          no: '02',
          name: 'Sample',
          check: 'Who did not answer, who was missed',
          action: 'Add sample or narrow the group',
          note: 'If it cannot extrapolate, narrow the claim',
          tone: 'mint',
        },
        {
          no: '03',
          name: 'Measurement',
          check: 'Items, scale, order contaminated?',
          action: 'Reword or run a pretest',
          note: 'Rule out acquiescence bias first',
          tone: 'mint',
        },
        {
          no: '04',
          name: 'Behavior',
          check: 'Do real cost and choice refute attitude?',
          action: 'Go with behavior, revise the hypothesis',
          note: 'Attitude explains the gap',
          tone: 'amber',
        },
      ],
      afterThree: 'Only after the first three are cleared do you reach gate 04',
      exampleTitle: 'Example: survey says price-sensitive; retention holds after a price rise',
      exampleLines: [
        'Definitions: survey asked “ideal price”; behavior comes from paying users',
        'Two populations: the conflict stops at the definition and sample gates',
      ],
      fallbackTitle: 'Still unexplained after three rounds',
      fallbackLines: [
        'Experiment separating both explanations',
        'Too costly → conservative plan',
        'And write down a review date',
      ],
    },
  )

  const rowY = [46, 132, 218, 332]

  return (
    <FigureFrame fig="FIG. 8.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={530}>
      <ArrowDefs id="survey-conflict" />
      <text x={64} y={30} fontSize={10.5} fill="var(--ni-muted)">
        {L.orderNote}
      </text>
      <text x={34} y={46} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.costLow}
      </text>
      <SvgArrow id="survey-conflict" d="M 34 56 L 34 404" tone="muted" opacity={0.6} />
      <text x={34} y={416} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.costHigh}
      </text>

      {L.gates.map((gate, index) => {
        const y = rowY[index]
        return (
          <g key={gate.no}>
            <rect x={64} y={y} width={444} height={72} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={78} y={y + 27} fontSize={10} fill={TONE[gate.tone]} className="art-fig-mono">
              {gate.no}
            </text>
            <text x={106} y={y + 27} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
              {gate.name}
            </text>
            <text x={78} y={y + 52} fontSize={10.5} fill="var(--ni-muted)">
              {gate.check}
            </text>
            <SvgArrow id="survey-conflict" d={'M 512 ' + (y + 36) + ' L 538 ' + (y + 36)} tone="muted" />
            <rect x={544} y={y} width={340} height={72} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={544} y={y} width={3} height={72} fill={TONE[gate.tone]} />
            <text x={560} y={y + 28} fontSize={11.3} fontWeight={500} fill="var(--ni-ink)">
              {gate.action}
            </text>
            <text x={560} y={y + 52} fontSize={10} fill="var(--ni-muted)">
              {gate.note}
            </text>
          </g>
        )
      })}

      <text x={64} y={310} fontSize={10} fill="var(--ni-muted)">
        {L.afterThree}
      </text>
      <line x1={64} y1={320} x2={884} y2={320} stroke="var(--ni-line-2)" strokeDasharray="4 5" />

      <rect x={24} y={424} width={576} height={88} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={40} y={446} fontSize={10.2} fill="var(--ni-amber)">
        {L.exampleTitle}
      </text>
      <text x={40} y={468} fontSize={10.3} fill="var(--ni-ink)">
        {L.exampleLines[0]}
      </text>
      <text x={40} y={487} fontSize={10.3} fill="var(--ni-muted)">
        {L.exampleLines[1]}
      </text>

      <rect x={616} y={424} width={268} height={88} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={632} y={446} fontSize={10.2} fill="var(--ni-amber)">
        {L.fallbackTitle}
      </text>
      <text x={632} y={466} fontSize={10.2} fill="var(--ni-ink)">
        {L.fallbackLines[0]}
      </text>
      <text x={632} y={481} fontSize={10.2} fill="var(--ni-ink)">
        {L.fallbackLines[1]}
      </text>
      <text x={632} y={496} fontSize={10.2} fill="var(--ni-muted)">
        {L.fallbackLines[2]}
      </text>
    </FigureFrame>
  )
}
