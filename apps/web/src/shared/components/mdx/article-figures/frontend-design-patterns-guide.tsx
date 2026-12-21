import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for frontend-design-patterns-guide.
 *
 * 1. FePatternsOverAbstractionRippleFigure — the 40-line product card split into
 *    five files and four interfaces: four files change in sequence, plus the two
 *    checks and the costs paid versus benefits not yet seen.
 * 2. FePatternsFormStateMachineFigure — idle/submitting/done/error transitions,
 *    rejected events, and four boolean flags collapsing from 16 combinations to
 *    4 legal states.
 * 3. FePatternsMigrationPaybackFigure — incremental migration steps and the
 *    cumulative net-benefit lines for 80% vs 30% monthly savings (6.6 vs 17.5
 *    months payback) from the 10.5-hour migration investment.
 */

export function FePatternsOverAbstractionRippleFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '过度抽象的反例',
      title: '一个 40 行的商品卡片，改一个字段要穿 4 个文件',
      label:
        '反例示意：约 40 行的商品卡片被拆成适配器、状态、视图、容器、样式五个文件，定义四个接口而只有一个 variant；修改一个展示字段依次经过适配器输出、状态映射、视图 props、容器透传四个文件，并列出两项检查与已付成本、未见收益的对比。',
      caption:
        '改一个展示字段要依次修改适配器输出、状态映射、视图 props 和容器透传四个文件，排查一次渲染问题要穿过五层调用栈，新人第一天找不到实际渲染入口。判断是否过度看两处：下次同类改动是否集中在一个文件、几十行以内，以及删掉这层包装后哪些调用方需要改。三次原则的做法是同类变化出现三次前允许重复，第三次并排比较三个实现，再决定抽成函数、映射表、组件还是状态机。',
      topLeft: '反例：约 40 行商品卡片 · 5 个文件 · 4 个接口 · 1 个 variant',
      topRight: '改 1 个展示字段：4 个文件、5 层调用栈',
      cards: [
        {
          title: '① 适配器',
          lines: ['输出字段转换', '需修改'],
          changed: true,
        },
        {
          title: '② 状态',
          lines: ['映射字段', '需修改'],
          changed: true,
        },
        {
          title: '③ 视图',
          lines: ['props 透传', '需修改'],
          changed: true,
        },
        {
          title: '④ 容器',
          lines: ['透传 props', '需修改'],
          changed: true,
        },
        {
          title: '⑤ 样式',
          lines: ['未改动', '仍在调用栈'],
          changed: false,
        },
      ],
      check1Title: '检查一：下次同类改动的文件数与行数',
      check1Lines: [
        '集中在一个文件、几十行以内 → 抽象有效',
        '每次跨四个以上文件且含只做透传的层',
        '→ 抽象正在放大变化',
      ],
      check2Title: '检查二：删掉这层包装，哪些调用方要改？',
      check2Lines: [
        '答案为 0，或只涉及同一文件内部 → 包装层可能没有独立职责',
        '三次原则：第三次出现时并排比较三个实现，',
        '再决定抽成函数、映射表、组件还是状态机。',
      ],
      costTitle: '已支付的成本',
      costRows: [
        { label: '5 个文件', desc: '容器 · 视图 · 状态 · 样式 · 适配器' },
        { label: '4 个接口', desc: '当前只有 1 个 variant' },
        { label: '5 层调用栈', desc: '改 1 个展示字段要动 4 个文件' },
      ],
      gainTitle: '尚未出现的收益',
      gainRows: [
        { label: '隔离变化 0 次', desc: '沟通收益 0 次，只有 1 个 variant' },
        { label: '新人第一天找不到渲染入口', desc: '一次渲染问题要穿过五层调用栈' },
        { label: '重复代码至少能被搜索到', desc: '错误的抽象带来跨层依赖与隐式约定' },
      ],
    },
    {
      kicker: 'Over-abstraction',
      title: 'A 40-line product card where one field touches four files',
      label:
        'Counterexample: a roughly 40-line product card split into adapter, state, view, container and styles files, with four interfaces and only one variant; changing one display field walks through adapter output, state mapping, view props and container pass-through, alongside two checks and a comparison of costs paid and benefits not yet seen.',
      caption:
        'Changing one display field edits adapter output, state mapping, view props and container pass-through in turn; one render bug crosses five layers of call stack, and a newcomer cannot find the real render entry on day one. Two checks expose the problem: whether the next similar change stays in one file and a few dozen lines, and which callers would change if the wrapper were deleted. The rule of three allows duplication before the third occurrence, then puts the three implementations side by side before choosing a function, mapping table, component or state machine.',
      topLeft: 'Counterexample: ~40-line product card · 5 files · 4 interfaces · 1 variant',
      topRight: 'One display field touches 4 files and a 5-layer stack',
      cards: [
        { title: '① Adapter', lines: ['Adapter output', 'changed'], changed: true },
        { title: '② State', lines: ['state mapping', 'changed'], changed: true },
        { title: '③ View', lines: ['view props', 'changed'], changed: true },
        { title: '④ Container', lines: ['pass props through', 'changed'], changed: true },
        { title: '⑤ Styles', lines: ['not changed', 'still in stack'], changed: false },
      ],
      check1Title: 'Check 1: files and lines touched by the next similar change',
      check1Lines: [
        'One file, a few dozen lines → the abstraction works',
        'Every time it crosses 4+ files, including pass-through',
        'layers → the abstraction is amplifying change',
      ],
      check2Title: 'Check 2: delete this wrapper; which callers change?',
      check2Lines: [
        'Answer is zero or inside one file → the wrapper may have no own job',
        'Rule of three: duplicate until the third time; then compare three',
        'implementations side by side and pick a structure.',
      ],
      costTitle: 'Costs already paid',
      costRows: [
        { label: '5 files', desc: 'container · view · state · styles · adapter' },
        { label: '4 interfaces', desc: 'only 1 variant today' },
        { label: '5-layer call stack', desc: '1 display field → 4 files to edit' },
      ],
      gainTitle: 'Benefits not yet seen',
      gainRows: [
        { label: '0 changes isolated', desc: '0 communication gains, only 1 variant' },
        {
          label: 'Newcomer cannot find the render entry on day one',
          desc: 'One render bug crosses five layers in the call stack',
        },
        {
          label: 'Duplicated code can at least be searched',
          desc: 'A wrong abstraction brings cross-layer dependencies',
        },
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={404}>
      <ArrowDefs id="fepatterns-over-abstraction" />
      <text x={20} y={26} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={26} fontSize={9.6} fill="var(--ni-amber)" textAnchor="end">
        {L.topRight}
      </text>

      {L.cards.map((card, index) => {
        const x = 20 + index * 176
        const color = card.changed ? 'var(--ni-amber)' : 'var(--ni-muted)'
        return (
          <g key={card.title}>
            <rect x={x} y={46} width={156} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={46} width={3} height={88} fill={color} />
            <text x={x + 16} y={70} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={x + 16} y={91} fontSize={9.6} fill="var(--ni-ink)">
              {card.lines[0]}
            </text>
            <text x={x + 16} y={107} fontSize={9.6} fill={card.changed ? 'var(--ni-amber)' : 'var(--ni-muted)'}>
              {card.lines[1]}
            </text>
            {index < 4 ? (
              <SvgArrow
                id="fepatterns-over-abstraction"
                d={`M ${x + 158} 90 L ${x + 174} 90`}
                tone={index < 3 ? 'amber' : 'muted'}
                width={1.2}
                dashed={index === 3}
              />
            ) : null}
          </g>
        )
      })}

      <rect x={20} y={148} width={420} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={34} y={169} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.check1Title}
      </text>
      {L.check1Lines.map((line, index) => (
        <text
          key={line}
          x={34}
          y={189 + index * 15}
          fontSize={9.5}
          fill={index === 0 ? 'var(--ni-mint)' : index === 2 ? 'var(--ni-amber)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={452} y={148} width={432} height={86} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={466} y={169} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.check2Title}
      </text>
      {L.check2Lines.map((line, index) => (
        <text
          key={line}
          x={466}
          y={189 + index * 15}
          fontSize={9.5}
          fill={index === 0 ? 'var(--ni-mint)' : 'var(--ni-muted)'}
        >
          {line}
        </text>
      ))}

      <rect x={20} y={250} width={420} height={136} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={20} y={250} width={3} height={136} fill="var(--ni-amber)" />
      <text x={36} y={272} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.costTitle}
      </text>
      {L.costRows.map((row, index) => (
        <g key={row.label}>
          <text x={36} y={296 + index * 30} fontSize={10.6} fontWeight={500} fill="var(--ni-amber)">
            {row.label}
          </text>
          <text x={36} y={310 + index * 30} fontSize={9.5} fill="var(--ni-muted)">
            {row.desc}
          </text>
        </g>
      ))}

      <rect x={452} y={250} width={432} height={136} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={452} y={250} width={3} height={136} fill="var(--ni-muted)" />
      <text x={468} y={272} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
        {L.gainTitle}
      </text>
      {L.gainRows.map((row, index) => (
        <g key={row.label}>
          <text x={468} y={296 + index * 30} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
            {row.label}
          </text>
          <text x={468} y={310 + index * 30} fontSize={9.5} fill="var(--ni-muted)">
            {row.desc}
          </text>
        </g>
      ))}
    </FigureFrame>
  )
}

export function FePatternsFormStateMachineFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '状态机与布尔标志',
      title: '表单提交的四条合法迁移，以及 4 个布尔标志的 16 种取值',
      label:
        '表单提交状态机：idle 经 submit 进入 submitting，submitting 经 success 进入 done、经 failure 进入 error，error 经 retry 回到 submitting；submitting 再次 submit、done 收到任意事件以及 idle 收到 success、failure、retry 都会被迁移表拒绝。右侧对比 4 个布尔标志的 16 种取值与 4 个合法枚举状态。',
      caption:
        '状态与迁移表把合法路径写死：idle 只接受 submit，submitting 只接受 success 或 failure，error 只接受 retry，done 不再接受任何事件，其余组合在 transition 中直接抛错。四个布尔标志 loading、success、error、empty 能组合出 2^4 = 16 种取值，大部分在业务上非法；换成一组枚举或联合类型状态后合法状态从 16 降到 4，非法组合在类型层面不存在，迁移表再约束事件顺序与副作用触发点。',
      topLeft: '表单提交：四个状态、四条合法迁移',
      topRight: '其余事件在迁移表中一律抛错',
      pending: '空闲',
      rejectedTitle: '拒绝的迁移（transition 抛出 invalid transition）',
      rejected1: 'submitting × submit：提交中不能再次提交',
      rejected2: 'done × 任意事件：已完成不能回到编辑；idle × success / failure / retry 同样非法',
      flagsTitle: '4 个布尔标志 → 16 种取值',
      flagNote: '2^4 = 16 种取值，大部分在业务上非法',
      collapseTitle: '枚举合法状态：16 → 4',
      chipIdle: 'idle',
      chipSubmitting: 'submitting',
      chipDone: 'done',
      chipError: 'error',
      typeNote: '非法组合在类型层面不存在',
      machineNote: '状态机再约束事件迁移',
      note: '迁移表用 Record<State, Partial<Record<Event, State>>> 描述；非法事件抛错，副作用在迁移后触发。',
    },
    {
      kicker: 'State machine vs flags',
      title: 'Four legal form transitions, and 16 combinations of four boolean flags',
      label:
        'Form submit state machine: idle goes to submitting on submit, submitting goes to done on success or error on failure, and error returns to submitting on retry; submitting on submit, done on any event, and idle on success, failure or retry are rejected by the transition table. The right panel contrasts 16 combinations of four boolean flags with four legal union states.',
      caption:
        'States and a transition table pin down the legal paths: idle accepts only submit, submitting accepts only success or failure, error accepts only retry, done accepts nothing, and every other combination throws in transition. The four boolean flags loading, success, error and empty form 2^4 = 16 combinations, most of them illegal in business terms; replacing them with an enum or union state cuts legal states from 16 to 4, removes illegal combinations at the type level, and lets the transition table constrain event order and side-effect trigger points.',
      topLeft: 'Form submit: four states, four legal transitions',
      topRight: 'every other event throws in the transition table',
      pending: 'pending',
      rejectedTitle: 'Rejected transitions (transition throws invalid transition)',
      rejected1: 'submitting × submit: no double submit while submitting',
      rejected2: 'done × any event: no way back to editing; idle × success / failure / retry also throw',
      flagsTitle: '4 boolean flags → 16 combinations',
      flagNote: '2^4 = 16 combos, most illegal',
      collapseTitle: 'Legal states: 16 → 4',
      chipIdle: 'idle',
      chipSubmitting: 'submitting',
      chipDone: 'done',
      chipError: 'error',
      typeNote: 'Illegal combinations cannot be typed',
      machineNote: 'the state machine then constrains events',
      note: 'Table: idle { submit }, submitting { success, failure }, error { retry }, done {}; invalid events throw; side effects fire after the transition.',
    },
  )

  const flags = ['loading', 'success', 'error', 'empty']
  const chips = [L.chipIdle, L.chipSubmitting, L.chipDone, L.chipError]

  return (
    <FigureFrame fig="FIG. 4.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={398}>
      <ArrowDefs id="fepatterns-state-machine" />
      <text x={20} y={26} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={26} fontSize={9.6} fill="var(--ni-muted)" textAnchor="end">
        {L.topRight}
      </text>

      <SvgBox x={32} y={76} w={128} h={44} lines={[{ text: 'idle', size: 11.2, mono: true }]} />
      <rect
        x={208}
        y={76}
        width={128}
        height={44}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.45}
      />
      <text x={272} y={103} textAnchor="middle" fontSize={11.2} fill="var(--ni-ink)" className="art-fig-mono">
        submitting
      </text>
      <SvgBox x={384} y={76} w={128} h={44} lines={[{ text: 'done', size: 11.2, mono: true }]} />
      <rect
        x={208}
        y={216}
        width={128}
        height={44}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.45}
      />
      <text x={272} y={243} textAnchor="middle" fontSize={11.2} fill="var(--ni-ink)" className="art-fig-mono">
        error
      </text>

      <SvgArrow id="fepatterns-state-machine" d="M 162 98 L 206 98" tone="mint" width={1.3} />
      <text x={184} y={88} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        submit
      </text>
      <SvgArrow id="fepatterns-state-machine" d="M 338 98 L 382 98" tone="mint" width={1.3} />
      <text x={360} y={88} textAnchor="middle" fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        success
      </text>
      <SvgArrow id="fepatterns-state-machine" d="M 272 122 L 272 214" tone="amber" width={1.3} />
      <text x={280} y={170} fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        failure
      </text>
      <SvgArrow id="fepatterns-state-machine" d="M 232 214 L 232 122" tone="mint" width={1.3} />
      <text x={224} y={170} textAnchor="end" fontSize={9.4} fill="var(--ni-ink)" className="art-fig-mono">
        retry
      </text>

      <rect
        x={20}
        y={280}
        width={584}
        height={70}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.45}
      />
      <text x={34} y={300} fontSize={9.8} fontWeight={500} fill="var(--ni-red)">
        {L.rejectedTitle}
      </text>
      <text x={34} y={319} fontSize={9.4} fill="var(--ni-ink)">
        {L.rejected1}
      </text>
      <text x={34} y={336} fontSize={9.4} fill="var(--ni-muted)">
        {L.rejected2}
      </text>

      <rect x={620} y={44} width={264} height={306} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={634} y={66} fontSize={9.8} fontWeight={500} fill="var(--ni-ink)">
        {L.flagsTitle}
      </text>
      {flags.map((flag, index) => {
        const baseY = 92 + index * 24
        return (
          <g key={flag}>
            <text x={634} y={baseY} fontSize={9.6} fill="var(--ni-ink)" className="art-fig-mono">
              {flag}
            </text>
            <rect x={756} y={baseY - 11} width={64} height={14} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <circle cx={index % 2 === 0 ? 776 : 800} cy={baseY - 4} r={4.5} fill="var(--ni-muted)" />
          </g>
        )
      })}
      <text x={634} y={188} fontSize={9.5} fill="var(--ni-muted)">
        {L.flagNote}
      </text>
      <line x1={634} y1={200} x2={870} y2={200} stroke="var(--ni-line-2)" />
      <text x={634} y={218} fontSize={9.8} fontWeight={500} fill="var(--ni-mint)">
        {L.collapseTitle}
      </text>
      {chips.map((chip, index) => {
        const x = 634 + (index % 2) * 120
        const y = 230 + Math.floor(index / 2) * 34
        return (
          <g key={chip}>
            <rect
              x={x}
              y={y}
              width={112}
              height={26}
              fill="var(--ni-mint)"
              fillOpacity={0.12}
              stroke="var(--ni-mint)"
              strokeOpacity={0.45}
            />
            <text
              x={x + 56}
              y={y + 17}
              textAnchor="middle"
              fontSize={9.6}
              fill="var(--ni-ink)"
              className="art-fig-mono"
            >
              {chip}
            </text>
          </g>
        )
      })}
      <text x={634} y={314} fontSize={9.5} fill="var(--ni-muted)">
        {L.typeNote}
      </text>
      <text x={634} y={332} fontSize={9.5} fill="var(--ni-muted)">
        {L.machineNote}
      </text>

      <text x={20} y={374} fontSize={9.5} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}

export function FePatternsMigrationPaybackFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '迁移路径',
      title: '10.5 小时迁移投入，6.6 个月与 17.5 个月的回收期',
      label:
        '渐进迁移四步：新功能先用新结构，按模块替换并保留可回滚版本，适配层标废弃日期与负责人，一个发布周期后删除旧路径。下方折线图按月数展示累计净收益：一次性投入 10.5 小时，每月节省 80% 即 1.6 小时时约 6.6 个月回本，每月节省 30% 即 0.6 小时时需要 17.5 个月。',
      caption:
        '迁移投入按 K × c + m × v 估算：12 个调用点、每处 0.5 小时，分 3 批验证、每批 1.5 小时，合计 10.5 小时。旧实现每月手工同步 2 小时，新结构节省 80% 时每月省 1.6 小时，静态回收期约 10.5 ÷ 1.6 ≈ 6.6 个月；节省比例降到 30% 时每月只省 0.6 小时，回收期拉长到 17.5 个月。参数需要按项目替换，模型用于判断是否值得排期，不作为承诺数字。',
      topLeft: '渐进迁移：先在新功能使用，再按模块替换，最后删除旧路径',
      topRight: '适配层要标废弃日期与负责人',
      steps: [
        { title: '01 新功能先用新结构', note: '观察改动范围、审查意见与缺陷' },
        { title: '02 按模块替换旧实现', note: '一次替换一个模块，每步可回滚' },
        { title: '03 适配层标废弃日期', note: '保留旧接口，调用方分批迁移' },
        { title: '04 一个发布周期后删除', note: '先标记废弃并记录调用方' },
      ],
      axisTitle: '累计净收益（小时）',
      monthUnit: '18 月',
      investNote: '起点 −10.5h = 12 × 0.5 + 3 × 1.5',
      caseA1: '80% 节省：每月省 1.6h',
      caseA2: '回收 ≈ 6.6 个月',
      caseB1: '30% 节省：0.6h/月',
      caseB2: '回收 ≈ 17.5 个月',
      note: '每月节省 = 2h × 比例：80% → 1.6h/月，回收 10.5 ÷ 1.6 ≈ 6.6 个月；30% → 0.6h/月，回收 10.5 ÷ 0.6 = 17.5 个月。',
    },
    {
      kicker: 'Migration path',
      title: 'A 10.5-hour migration pays back in 6.6 or 17.5 months',
      label:
        'Four incremental migration steps: use the new structure in new features, replace module by module with a rollback per step, mark the adapter with a deprecation date and owner, then delete the old path after one release cycle. Below, cumulative net benefit by month: a one-time 10.5-hour investment breaks even at about 6.6 months when 80% of 2 hours is saved each month (1.6h), and at 17.5 months when only 30% is saved (0.6h).',
      caption:
        'Migration cost is estimated as K × c + m × v: 12 call sites at 0.5 hours each, plus 3 validation batches at 1.5 hours each, for 10.5 hours. The old implementation spends 2 hours a month on manual synchronization; at 80% savings the new structure saves 1.6 hours a month, so static payback is about 10.5 ÷ 1.6 ≈ 6.6 months; at 30% savings it saves only 0.6 hours a month and payback stretches to 17.5 months. Replace the parameters with project values; the model decides whether migration is worth scheduling, not a commitment figure.',
      topLeft: 'Incremental migration: new features first, then modules, then delete the old path',
      topRight: 'Mark adapters with a deprecation date and owner',
      steps: [
        { title: '01 New features first', note: 'watch scope, reviews, defects' },
        { title: '02 Replace per module', note: 'one module per step, rollback' },
        { title: '03 Mark deprecation date', note: 'keep API, migrate in batches' },
        { title: '04 Delete after one release', note: 'flag, list callers, then delete' },
      ],
      axisTitle: 'Cumulative net benefit (h)',
      monthUnit: '18 mo',
      investNote: 'start −10.5h = 12 × 0.5 + 3 × 1.5',
      caseA1: '80% saved: 1.6h / month',
      caseA2: 'payback ≈ 6.6 months',
      caseB1: '30% saved: 0.6h / month',
      caseB2: 'payback ≈ 17.5 months',
      note: 'Monthly saving = 2h × ratio: 80% → 1.6h/month, payback 10.5 ÷ 1.6 ≈ 6.6 months; 30% → 0.6h/month, payback 10.5 ÷ 0.6 = 17.5 months.',
    },
  )

  const months = [0, 3, 6, 9, 12, 15, 18]
  const monthX = (m: number) => 84 + m * ((800 - 84) / 18)

  return (
    <FigureFrame fig="FIG. 6.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={444}>
      <ArrowDefs id="fepatterns-migration-payback" />
      <text x={20} y={26} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topLeft}
      </text>
      <text x={884} y={26} fontSize={9.6} fill="var(--ni-muted)" textAnchor="end">
        {L.topRight}
      </text>

      {L.steps.map((step, index) => {
        const x = 20 + index * 219
        return (
          <g key={step.title}>
            <rect x={x} y={38} width={207} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 14} y={60} fontSize={10.4} fontWeight={500} fill="var(--ni-ink)">
              {step.title}
            </text>
            <text x={x + 14} y={78} fontSize={9.4} fill="var(--ni-muted)">
              {step.note}
            </text>
          </g>
        )
      })}

      <text x={20} y={118} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.axisTitle}
      </text>

      {[
        { y: 140, label: '+20h' },
        { y: 210, label: '+10h' },
        { y: 280, label: '0h' },
        { y: 350, label: '−10h' },
      ].map((tick) => (
        <g key={tick.label}>
          <line
            x1={84}
            y1={tick.y}
            x2={800}
            y2={tick.y}
            stroke="var(--ni-line-2)"
            strokeDasharray={tick.y === 280 ? undefined : '2 4'}
            strokeOpacity={tick.y === 280 ? 0.65 : 0.5}
          />
          <text x={76} y={tick.y + 3.4} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {tick.label}
          </text>
        </g>
      ))}
      <line x1={84} y1={130} x2={84} y2={384} stroke="var(--ni-line)" />
      <line x1={84} y1={384} x2={800} y2={384} stroke="var(--ni-line)" />
      {months.map((month) => (
        <g key={month}>
          <line x1={monthX(month)} y1={384} x2={monthX(month)} y2={390} stroke="var(--ni-line)" />
          <text
            x={monthX(month)}
            y={402}
            textAnchor="middle"
            fontSize={9.4}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {month === 18 ? L.monthUnit : String(month)}
          </text>
        </g>
      ))}

      <line x1={345} y1={280} x2={345} y2={384} stroke="var(--ni-mint)" strokeDasharray="3 4" strokeOpacity={0.6} />
      <line
        x1={780.1}
        y1={280}
        x2={780.1}
        y2={384}
        stroke="var(--ni-amber)"
        strokeDasharray="3 4"
        strokeOpacity={0.6}
      />

      <polyline points="84,353.5 345,280 800,151.9" fill="none" stroke="var(--ni-mint)" strokeWidth={2} />
      <polyline points="84,353.5 780.1,280 800,277.9" fill="none" stroke="var(--ni-amber)" strokeWidth={2} />
      <circle cx={345} cy={280} r={3.6} fill="var(--ni-mint)" />
      <circle cx={780.1} cy={280} r={3.6} fill="var(--ni-amber)" />
      <circle cx={84} cy={353.5} r={3.2} fill="var(--ni-muted)" />

      <text x={110} y={252} fontSize={9.4} fill="var(--ni-mint)">
        {L.caseA1}
      </text>
      <text x={110} y={268} fontSize={9.4} fill="var(--ni-mint)">
        {L.caseA2}
      </text>
      <text x={600} y={322} fontSize={9.4} fill="var(--ni-amber)">
        {L.caseB1}
      </text>
      <text x={600} y={338} fontSize={9.4} fill="var(--ni-amber)">
        {L.caseB2}
      </text>
      <text x={92} y={370} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.investNote}
      </text>

      <text x={20} y={422} fontSize={9.6} fill="var(--ni-muted)">
        {L.note}
      </text>
    </FigureFrame>
  )
}
