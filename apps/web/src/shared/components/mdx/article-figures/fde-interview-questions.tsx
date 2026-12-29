import { ArrowDefs, FigureFrame, SvgArrow, SvgBox, tr, type FigureLang } from './frame'

/**
 * Article figures for fde-interview-questions.
 *
 * 1. FdeInterviewQuestionMapFigure — five capability question groups beside the five-step answer framework (FIG. 1.1).
 * 2. FdeInterviewCaseFlowFigure — four simulated cases across the five-move case canvas, with each case's key trap (FIG. 7.1).
 */

interface QuestionGroup {
  name: string
  range: string
  tests: string
  count: number
}

interface AnswerStep {
  n: string
  label: string
  hint: string
}

interface CaseRow {
  code: string
  name: string[]
  cells: string[][]
  trap: string
}

export function FdeInterviewQuestionMapFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '题目地图',
      title: '五组能力题与五步答题框架',
      label:
        '题目地图：左侧五组能力题，分别是需求界定与方案设计 5 题（Q1–Q5）、RAG、Agent 与评测 6 题（Q6–Q11）、系统集成、权限与数据 5 题（Q12–Q16）、私有化部署与现场排障 5 题（Q17–Q21）、采用、交接与资产回流 4 题（Q22–Q25）；右侧是五步答题框架：澄清约束、结构化作答、取舍、证据与指标、验证或改变答案的条件',
      caption:
        '左侧每张卡片是一组能力题，标出题量、题号范围与考点，五组共 25 道；右侧五步是回答任何一道题都可以套用的顺序。题号与章节对应：第 2 章 Q1–Q5，第 3 章 Q6–Q11，第 4 章 Q12–Q16，第 5 章 Q17–Q21，第 6 章 Q22–Q25。',
      groupsLabel: '五组能力题：25 道题与考点',
      panelTitle: '五步答题框架',
      panelSub: '每道题都按这五步展开',
      countUnit: '题',
      groups: [
        {
          name: '需求界定与方案设计',
          range: 'Q1–Q5',
          tests: '从模糊诉求到可验证范围：基线、场景选择与范围蔓延',
          count: 5,
        },
        {
          name: 'RAG、Agent 与评测',
          range: 'Q6–Q11',
          tests: '召回、引用、工具调用、多步可靠性、评测集与回归',
          count: 6,
        },
        {
          name: '系统集成、权限与数据',
          range: 'Q12–Q16',
          tests: '无 API 的旧系统、SSO 与行级权限、写回幂等、审计与内网',
          count: 5,
        },
        {
          name: '私有化部署与现场排障',
          range: 'Q17–Q21',
          tests: '隔离网络、离线依赖、容器权限、显存估算、并发故障与回滚',
          count: 5,
        },
        {
          name: '采用、交接与资产回流',
          range: 'Q22–Q25',
          tests: '沉默用户、分层培训、定制与复用、不合理的工期',
          count: 4,
        },
      ] as QuestionGroup[],
      steps: [
        { n: '01', label: '澄清约束', hint: '用户、场景、数据、时间与权限' },
        { n: '02', label: '结构化作答', hint: '先给结论，再分点展开' },
        { n: '03', label: '取舍', hint: '至少两个选项与各自代价' },
        { n: '04', label: '证据与指标', hint: '基线、评测集、数字与来源' },
        { n: '05', label: '验证或改变答案的条件', hint: '什么结果出现时你会改口' },
      ] as AnswerStep[],
    },
    {
      kicker: 'Question map',
      title: 'Five capability groups beside the five-step answer framework',
      label:
        'Question map: five capability groups on the left — requirements framing and solution design, 5 questions (Q1–Q5); RAG, agents, and evaluation, 6 questions (Q6–Q11); integration, permissions, and data, 5 questions (Q12–Q16); private deployment and field troubleshooting, 5 questions (Q17–Q21); adoption, handover, and asset reuse, 4 questions (Q22–Q25); the panel on the right lists the five-step answer framework: clarify constraints, structure the answer, trade-offs, evidence and metrics, and the condition that changes the answer',
      caption:
        'Each card on the left is one capability group with its question count, question range, and what it tests, 25 questions in total; the five steps on the right are the order to use for any question. Question numbers map to chapters: chapter 2 Q1–Q5, chapter 3 Q6–Q11, chapter 4 Q12–Q16, chapter 5 Q17–Q21, chapter 6 Q22–Q25.',
      groupsLabel: 'Five capability groups: 25 questions and what they test',
      panelTitle: 'Five-step answer framework',
      panelSub: 'Run every answer through these five steps',
      countUnit: 'Qs',
      groups: [
        {
          name: 'Requirements framing & design',
          range: 'Q1–Q5',
          tests: 'From vague ask to verifiable scope: baseline, use case, creep',
          count: 5,
        },
        {
          name: 'RAG, agents, and evaluation',
          range: 'Q6–Q11',
          tests: 'Recall, citations, tool calls, reliability, evals, regression',
          count: 6,
        },
        {
          name: 'Integration, permissions, data',
          range: 'Q12–Q16',
          tests: 'No-API legacy systems, SSO, row access, audit, intranet',
          count: 5,
        },
        {
          name: 'Private deployment & troubleshooting',
          range: 'Q17–Q21',
          tests: 'Isolated nets, offline deps, container perms, VRAM, rollback',
          count: 5,
        },
        {
          name: 'Adoption, handover, and reuse',
          range: 'Q22–Q25',
          tests: 'Silent users, tiered training, reuse, unrealistic timelines',
          count: 4,
        },
      ] as QuestionGroup[],
      steps: [
        { n: '01', label: 'Clarify constraints', hint: 'User, workflow, data, time, access' },
        { n: '02', label: 'Structure the answer', hint: 'Conclusion first, then the points' },
        { n: '03', label: 'Trade-offs', hint: 'Two options and what each costs' },
        { n: '04', label: 'Evidence and metrics', hint: 'Baseline, eval set, numbers, sources' },
        { n: '05', label: 'Condition that changes it', hint: 'What result would make you revise' },
      ] as AnswerStep[],
    },
  )

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={458}>
      <ArrowDefs id="fde-iv-question-map" />
      <text x={24} y={26} fontSize={10.5} fill="var(--ni-muted)">
        {L.groupsLabel}
      </text>
      <text x={876} y={26} fontSize={10.5} textAnchor="end" fill="var(--ni-muted)">
        {L.panelSub}
      </text>

      {L.groups.map((group, i) => {
        const y = 42 + i * 80
        return (
          <g key={group.range}>
            <rect x={24} y={y} width={496} height={72} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={24} y={y} width={3} height={72} fill="var(--ni-mint)" />
            <text x={40} y={y + 22} fontSize={13} fill="var(--ni-ink)">
              {group.name}
            </text>
            <text x={40} y={y + 41} fontSize={10.5} fill="var(--ni-muted)">
              {group.tests}
            </text>
            <text x={40} y={y + 59} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
              {group.range}
            </text>
            <text x={504} y={y + 36} fontSize={22} textAnchor="end" fill="var(--ni-mint)" className="art-fig-mono">
              {group.count}
            </text>
            <text x={504} y={y + 54} fontSize={10} textAnchor="end" fill="var(--ni-muted)">
              {L.countUnit}
            </text>
          </g>
        )
      })}

      <rect
        x={540}
        y={42}
        width={336}
        height={392}
        fill="var(--ni-panel)"
        stroke="var(--ni-line)"
        strokeOpacity={0.6}
      />
      <text x={556} y={66} fontSize={12.5} fill="var(--ni-ink)">
        {L.panelTitle}
      </text>

      {L.steps.map((step, i) => {
        const y = 98 + i * 66
        return (
          <g key={step.n}>
            <rect x={556} y={y} width={304} height={50} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={568} y={y + 19} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {step.n}
            </text>
            <text x={590} y={y + 21} fontSize={12} fill="var(--ni-ink)">
              {step.label}
            </text>
            <text x={590} y={y + 39} fontSize={10} fill="var(--ni-muted)">
              {step.hint}
            </text>
            {i < L.steps.length - 1 ? (
              <SvgArrow id="fde-iv-question-map" d={`M 708 ${y + 50} L 708 ${y + 64}`} tone="mint" />
            ) : null}
          </g>
        )
      })}
    </FigureFrame>
  )
}

export function FdeInterviewCaseFlowFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '五步案例画布',
      title: '四个模拟案例 × 五步画布：每行标出一个最大陷阱',
      label:
        '五步案例画布矩阵：四行模拟案例（制造质量追溯 RAG、连锁餐饮经营诊断 Agent、政企纪检数据分析、私有化部署事故）乘以五列（目标与约束、数据与系统、方案与权限、评测与验收、风险与兜底），每行末尾标出最大陷阱：制造案例是把检索到的相似文档当成质量结论；餐饮案例是把相关性当归因还开放写操作；政企案例是让模型判定是否违纪；部署案例是在生产机上现场改依赖而没有先回滚',
      caption:
        '每个案例占一行，五列依次是目标与约束、数据与系统、方案与权限、评测与验收、风险与兜底；行末标出该案例最大的陷阱。四个案例均为模拟案例，用来演示回答顺序，不代表真实客户或项目。',
      topLeft: '五步案例画布 × 四个模拟案例',
      topRight: '模拟案例',
      caseCol: '案例',
      trapLabel: '最大陷阱',
      headers: [['目标与约束'], ['数据与系统'], ['方案与权限'], ['评测与验收'], ['风险与兜底']] as string[][],
      cases: [
        {
          code: 'C1',
          name: ['制造质量追溯', 'RAG'],
          cells: [
            ['批次到工单可追溯', '查证时间压到分钟级'],
            ['MES / QMS / ERP', 'PDF 检验规范与图纸'],
            ['混合检索 + 引用', '按工厂与产线隔离'],
            ['50 条真实问法', '答案命中率 ≥ 90%'],
            ['召回为空时拒答', '附原文链接核对'],
          ],
          trap: '把检索到相似文档当成质量结论，缺少引用与拒答',
        },
        {
          code: 'C2',
          name: ['连锁餐饮', '经营诊断 Agent'],
          cells: [
            ['门店日报自动归因', '给出可执行的改进行动'],
            ['POS、库存、排班', '外卖平台与天气'],
            ['只读查询工具 + 规则', '店长仅看本店数据'],
            ['30 个历史异常复盘', '归因正确率 ≥ 80%'],
            ['错误归因需可解释', '高风险动作转人工'],
          ],
          trap: '把相关性当归因，还开放写操作',
        },
        {
          code: 'C3',
          name: ['政企纪检', '数据分析'],
          cells: [
            ['线索筛查提效', '全程留痕、可复核'],
            ['多源业务库与台账', '内网隔离环境'],
            ['只读 + 行级权限', '脱敏后才进模型'],
            ['抽样复核 100 条线索', '误报率与漏报率双测'],
            ['结论必须人工复核', '操作全量审计日志'],
          ],
          trap: '让模型判定是否违纪，越过人工复核',
        },
        {
          code: 'C4',
          name: ['私有化部署', '事故'],
          cells: [
            ['内网 GPU 主机上线', '4 小时内恢复服务'],
            ['离线镜像与依赖', '无外网、代理受限'],
            ['降载与量化保底', 'SELinux 与端口放行'],
            ['回滚演练通过', '并发压测与显存余量'],
            ['先回滚再定位', '保留现场日志与快照'],
          ],
          trap: '在生产机上现场改依赖，没有先回滚',
        },
      ] as CaseRow[],
    },
    {
      kicker: 'Five-move case canvas',
      title: 'Four simulated cases across five moves, one key trap per row',
      label:
        'Five-move case canvas matrix: four simulated cases (manufacturing quality-traceability RAG, restaurant-chain operations diagnosis agent, public-sector inspection data analysis, private deployment incident) across five columns (goals and constraints, data and systems, solution and permissions, evaluation and acceptance, risk and fallback), with each row key trap marked at the end: treating a retrieved document as a quality verdict; reading correlation as cause plus write access; letting the model decide misconduct; patching dependencies on the live host instead of rolling back',
      caption:
        'Each case occupies one row across five columns: goals and constraints, data and systems, solution and permissions, evaluation and acceptance, and risk and fallback; the row ends with that case most important trap. All four cases are simulated cases that demonstrate the answer order and do not represent real customers or projects.',
      topLeft: 'Five-move canvas × four simulated cases',
      topRight: 'Simulated cases',
      caseCol: 'Case',
      trapLabel: 'KEY TRAP',
      headers: [
        ['Goal &', 'constraints'],
        ['Data &', 'systems'],
        ['Solution &', 'access'],
        ['Evaluation &', 'acceptance'],
        ['Risk &', 'fallback'],
      ] as string[][],
      cases: [
        {
          code: 'C1',
          name: ['Manufacturing', 'traceability RAG'],
          cells: [
            ['Trace lot to order', 'cut lookup to minutes'],
            ['MES, QMS, ERP', 'PDF specs, drawings'],
            ['Hybrid search + cites', 'Isolate plant / line'],
            ['50 real questions', 'hit rate ≥ 90%'],
            ['Abstain if no recall', 'Link to source text'],
          ],
          trap: 'Treating a retrieved document as a quality verdict, with no citations or abstention',
        },
        {
          code: 'C2',
          name: ['Restaurant-chain', 'diagnosis Agent'],
          cells: [
            ['Daily store triage', 'fixes, not charts'],
            ['POS, stock, rosters', 'delivery, weather'],
            ['Read-only tools + rules', 'Managers: own store'],
            ['Replay 30 anomalies', 'attribution ≥ 80%'],
            ['Every cause traceable', 'High-risk → human'],
          ],
          trap: 'Reading correlation as cause and granting write access',
        },
        {
          code: 'C3',
          name: ['Public-sector', 'inspection data'],
          cells: [
            ['Faster lead screening', 'audit trail, review'],
            ['Multi-source records', 'air-gapped intranet'],
            ['Read-only, row-level', 'Mask before the model'],
            ['Review 100 leads', 'false pos and neg'],
            ['Human review required', 'Audit log every read'],
          ],
          trap: 'Letting the model decide misconduct instead of a human reviewer',
        },
        {
          code: 'C4',
          name: ['Private deployment', 'incident'],
          cells: [
            ['Intranet GPU go-live', 'restore within 4 hours'],
            ['Offline images, deps', 'no internet, proxy'],
            ['Lower load, quantize', 'SELinux, open ports'],
            ['Rollback drill passes', 'load test + VRAM head'],
            ['Roll back first, debug', 'keep logs, snapshots'],
          ],
          trap: 'Patching dependencies on the live host instead of rolling back first',
        },
      ] as CaseRow[],
    },
  )

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={582}>
      <ArrowDefs id="fde-iv-case-flow" />
      <text x={24} y={26} fontSize={10.5} fill="var(--ni-muted)">
        {L.topLeft}
      </text>
      <text x={876} y={26} fontSize={10.5} textAnchor="end" fill="var(--ni-amber)" className="art-fig-mono">
        {L.topRight}
      </text>

      <SvgBox x={24} y={40} w={132} h={40} fill="var(--ni-panel)" lines={[{ text: L.caseCol, size: 11 }]} />
      {L.headers.map((header, i) => (
        <SvgBox
          key={header.join(' ')}
          x={160 + i * 144}
          y={40}
          w={140}
          h={40}
          fill="var(--ni-panel)"
          lines={header.map((text) => ({ text, size: header.length > 1 ? 10.5 : 11.5 }))}
        />
      ))}

      {L.cases.map((row, rowIndex) => {
        const top = 86 + rowIndex * 120
        return (
          <g key={row.code}>
            <rect x={24} y={top} width={132} height={78} fill="var(--ni-panel)" stroke="var(--ni-line)" />
            <text x={36} y={top + 17} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
              {row.code}
            </text>
            <text x={90} y={top + 42} fontSize={10.5} textAnchor="middle" fill="var(--ni-ink)">
              {row.name[0]}
            </text>
            <text x={90} y={top + 58} fontSize={10.5} textAnchor="middle" fill="var(--ni-ink)">
              {row.name[1]}
            </text>

            {row.cells.map((cell, i) => (
              <g key={`${row.code}-${i}`}>
                <rect x={160 + i * 144} y={top} width={140} height={78} fill="var(--ni-bg)" stroke="var(--ni-line)" />
                <text x={230 + i * 144} y={top + 32} fontSize={10} textAnchor="middle" fill="var(--ni-ink)">
                  {cell[0]}
                </text>
                <text x={230 + i * 144} y={top + 50} fontSize={10} textAnchor="middle" fill="var(--ni-muted)">
                  {cell[1]}
                </text>
              </g>
            ))}

            <rect x={24} y={top + 82} width={852} height={24} fill="var(--ni-red-dim)" stroke="var(--ni-red)" />
            <rect x={24} y={top + 82} width={3} height={24} fill="var(--ni-red)" />
            <text x={36} y={top + 98} fontSize={9.5} fill="var(--ni-red)" className="art-fig-mono">
              {L.trapLabel}
            </text>
            <text x={104} y={top + 98} fontSize={10} fill="var(--ni-ink)">
              {row.trap}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}
