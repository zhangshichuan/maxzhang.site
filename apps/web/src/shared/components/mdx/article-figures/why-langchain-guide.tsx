import { ArrowDefs, SvgArrow, FigureFrame, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for why-langchain-guide.
 *
 * 1. LangChainGuideVendorBreakEvenFigure — the three cumulative vendor-replacement cost lines (FIG. 1.1).
 * 2. LangChainGuideCallbackTraceFigure — a callback trace with run_id / parent_ids, parallel branches,
 *    a timed-out primary with a backup sibling, and the three call-tree shapes (FIG. 5.1).
 */

const TONE_FILL: Record<FigureTone, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  ink: 'var(--ni-ink)',
  red: 'var(--ni-red)',
}

export function LangChainGuideVendorBreakEvenFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '替换成本算例',
      title: '同一组假设下，三条累计工时线在第二次替换处交汇',
      label:
        '累计工时随供应商替换次数 n 变化的坐标图：直接调用 T直 = 9n 从 0 小时起步，薄适配层 T薄 = 6 + 6n 从 6 小时起步，框架 T架 = 12 + 3n 从 12 小时起步；三条线在 n = 2、18 小时处交汇，n = 3 时分别为 27、24、21 小时，n = 4 时分别为 36、30、24 小时',
      caption:
        '三条线共用同一组来自第 1.4 节的假设：6 个模型调用点、人力 400 元/小时。纵轴截距是首次接入投入（0、6、12 小时），斜率是每次替换的工时（9、6、3 小时）；n = 2 时三者都是 18 小时，从 n = 3 起斜率最小的框架方案累计工时最低，此时相对直接调用节省 (27 − 21) × 400 = 2,400 元，相对薄适配层节省 (24 − 21) × 400 = 1,200 元。',
      axisY: '累计工时（小时）',
      axisX: '替换次数 n',
      direct: '直接调用',
      thin: '薄适配层',
      framework: '框架方案',
      eqDirect: 'T直 = 9n',
      eqThin: 'T薄 = 6 + 6n',
      eqFramework: 'T架 = 12 + 3n',
      noteDirect: '首次 0 小时 · 单次替换 9 小时',
      noteThin: '首次 6 小时 · 单次替换 6 小时',
      noteFramework: '首次 12 小时 · 单次替换 3 小时',
      formulas: '三条累计工时公式',
      crossTitle: '三线交汇',
      crossValue: 'n = 2 · 18 小时',
      breakTitle: '盈亏平衡点与回本区间',
      break1: 'n = 2：三线交汇于 18 小时',
      break2: 'n = 3：21 h（框架）/ 24 h / 27 h（直接）',
      break3: '节省 2,400 元（对直接）；1,200 元（对薄适配）',
      break4: 'n = 4：36 / 30 / 24 小时',
      band1: '斜率是每次替换的成本，起点是首次接入投入；替换越频繁，斜率最小的方案累计工时越低。',
      band2: '假设：6 个调用点，人力 400 元/小时；三条线由第 1.4 节公式 9n、6 + 6n、12 + 3n 算出。',
      unitH: 'h',
      endDirect: '直接 36 h',
      endThin: '薄 30 h',
      endFramework: '框架 24 h',
      ptTitle: 'n = 3 的三个读数',
      ptLine1: '框架 21 h · 薄适配 24 h',
      ptLine2: '直接调用 27 h',
    },
    {
      kicker: 'Replacement cost',
      title: 'Under one set of assumptions, all three cumulative-cost lines meet at the second replacement',
      label:
        'Coordinate plot of cumulative hours against vendor replacement count n: direct calls T_direct = 9n start at 0 h, thin adapter T_thin = 6 + 6n starts at 6 h, framework T_framework = 12 + 3n starts at 12 h; the three lines meet at n = 2, 18 h, then read 27, 24, 21 h at n = 3 and 36, 30, 24 h at n = 4',
      caption:
        'All three lines use the assumptions from Section 1.4: 6 model call sites and 400 CNY per hour. The vertical intercept is the initial integration cost (0, 6, 12 hours) and the slope is the cost per replacement (9, 6, 3 hours); at n = 2 all three equal 18 hours, and from n = 3 onward the framework route with the lowest slope has the lowest cumulative hours, saving (27 − 21) × 400 = 2,400 CNY versus direct calls and (24 − 21) × 400 = 1,200 CNY versus the thin adapter.',
      axisY: 'Cumulative hours',
      axisX: 'Replacements n',
      direct: 'Direct calls',
      thin: 'Thin adapter',
      framework: 'Framework',
      eqDirect: 'T_direct = 9n',
      eqThin: 'T_thin = 6 + 6n',
      eqFramework: 'T_framework = 12 + 3n',
      noteDirect: 'first 0 h · 9 h per replacement',
      noteThin: 'first 6 h · 6 h per replacement',
      noteFramework: 'first 12 h · 3 h per replacement',
      formulas: 'THREE CUMULATIVE-COST FORMULAS',
      crossTitle: 'All three cross',
      crossValue: 'n = 2 · 18 h',
      breakTitle: 'Break-even and payback range',
      break1: 'n = 2: all three meet at 18 h',
      break2: 'n = 3: 21 h (framework) / 24 h / 27 h (direct)',
      break3: 'saves 2,400 vs direct; 1,200 vs thin adapter',
      break4: 'n = 4: 36 / 30 / 24 h',
      band1:
        'Slope = cost per replacement; intercept = initial integration. The more often you switch, the more the lowest slope wins.',
      band2: 'Assumptions: 6 call sites, 400 CNY/h; formulas from Section 1.4: 9n, 6 + 6n, 12 + 3n.',
      unitH: 'h',
      endDirect: 'Direct 36 h',
      endThin: 'Thin 30 h',
      endFramework: 'Framew. 24 h',
      ptTitle: 'Reading at n = 3',
      ptLine1: 'framework 21 h · thin 24 h',
      ptLine2: 'direct calls 27 h',
    },
  )

  // Plot mapping: n = 0..4 → x = 96..512; hours 0..40 → y = 322..46.
  const x = (n: number) => 96 + n * 104
  const y = (h: number) => 322 - h * 6.9

  const cards = [
    { title: L.direct, eq: L.eqDirect, note: L.noteDirect, tone: 'ink' as FigureTone },
    { title: L.thin, eq: L.eqThin, note: L.noteThin, tone: 'amber' as FigureTone },
    { title: L.framework, eq: L.eqFramework, note: L.noteFramework, tone: 'mint' as FigureTone },
  ]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={440}>
      {/* horizontal grid lines and y tick labels */}
      {[10, 20, 30, 40].map((h) => (
        <g key={'grid-' + h}>
          <line
            x1={96}
            y1={y(h)}
            x2={512}
            y2={y(h)}
            stroke="var(--ni-line-2)"
            strokeDasharray="2 4"
            strokeOpacity={0.6}
          />
          <text x={86} y={y(h) + 3.2} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
            {h}
          </text>
        </g>
      ))}
      {[1, 2, 3, 4].map((n) => (
        <line
          key={'vgrid-' + n}
          x1={x(n)}
          y1={42}
          x2={x(n)}
          y2={322}
          stroke="var(--ni-line-2)"
          strokeDasharray="2 4"
          strokeOpacity={0.5}
        />
      ))}
      <line x1={96} y1={42} x2={96} y2={322} stroke="var(--ni-muted)" strokeOpacity={0.65} />
      <line x1={84} y1={322} x2={544} y2={322} stroke="var(--ni-muted)" strokeOpacity={0.65} />

      <text x={16} y={30} fontSize={9.8} fill="var(--ni-muted)">
        {L.axisY}
      </text>
      <text x={544} y={360} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)">
        {L.axisX}
      </text>

      {[0, 1, 2, 3, 4].map((n) => (
        <text
          key={'xtick-' + n}
          x={x(n)}
          y={340}
          textAnchor="middle"
          fontSize={9.6}
          fill={n === 2 || n === 3 ? 'var(--ni-ink)' : 'var(--ni-muted)'}
          className="art-fig-mono"
        >
          {n}
        </text>
      ))}

      {/* three cumulative-cost lines */}
      <line x1={x(0)} y1={y(0)} x2={x(4)} y2={y(36)} stroke="var(--ni-ink)" strokeWidth={2} />
      <line x1={x(0)} y1={y(6)} x2={x(4)} y2={y(30)} stroke="var(--ni-amber)" strokeWidth={2} />
      <line x1={x(0)} y1={y(12)} x2={x(4)} y2={y(24)} stroke="var(--ni-mint)" strokeWidth={2} />

      {[
        { cx: x(4), cy: y(36), tone: 'ink' as FigureTone },
        { cx: x(4), cy: y(30), tone: 'amber' as FigureTone },
        { cx: x(4), cy: y(24), tone: 'mint' as FigureTone },
      ].map((dot) => (
        <circle key={dot.cy} cx={dot.cx} cy={dot.cy} r={3} fill={TONE_FILL[dot.tone]} />
      ))}
      <text x={520} y={y(36) + 3.8} fontSize={9.8} fill="var(--ni-ink)">
        {L.endDirect}
      </text>
      <text x={520} y={y(30) + 3.8} fontSize={9.8} fill="var(--ni-amber)">
        {L.endThin}
      </text>
      <text x={520} y={y(24) + 3.8} fontSize={9.8} fill="var(--ni-mint)">
        {L.endFramework}
      </text>

      {/* n = 3 markers and a callout in the empty upper-left of the plot */}
      <line
        x1={x(3)}
        y1={122}
        x2={x(3)}
        y2={322}
        stroke="var(--ni-line-2)"
        strokeDasharray="3 4"
        strokeOpacity={0.65}
      />
      <circle cx={x(3)} cy={y(27)} r={3} fill="var(--ni-ink)" />
      <circle cx={x(3)} cy={y(24)} r={3} fill="var(--ni-amber)" />
      <circle cx={x(3)} cy={y(21)} r={3} fill="var(--ni-mint)" />
      <rect x={116} y={52} width={182} height={58} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={116} y={52} width={3} height={58} fill="var(--ni-mint)" />
      <text x={130} y={69} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.ptTitle}
      </text>
      <text x={130} y={86} fontSize={9.6} fill="var(--ni-ink)">
        {L.ptLine1}
      </text>
      <text x={130} y={101} fontSize={9.6} fill="var(--ni-muted)">
        {L.ptLine2}
      </text>

      {/* break-even callout at n = 2, 18 h */}
      <circle cx={x(2)} cy={y(18)} r={5.5} fill="var(--ni-bg)" stroke="var(--ni-ink)" strokeWidth={1.4} />
      <circle cx={x(2)} cy={y(18)} r={2} fill="var(--ni-ink)" />
      <line x1={294} y1={178} x2={301} y2={194} stroke="var(--ni-muted)" strokeOpacity={0.65} />
      <rect x={142} y={144} width={152} height={38} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={142} y={144} width={3} height={38} fill="var(--ni-mint)" />
      <text x={157} y={160} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
        {L.crossTitle}
      </text>
      <text x={157} y={175} fontSize={9.6} fill="var(--ni-mint)" className="art-fig-mono">
        {L.crossValue}
      </text>

      {/* right column: formulas and break-even range */}
      <text x={588} y={30} fontSize={9.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.formulas}
      </text>
      {cards.map((card, index) => {
        const cy = 44 + index * 74
        return (
          <g key={card.eq}>
            <rect x={588} y={cy} width={296} height={66} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={588} y={cy} width={3} height={66} fill={TONE_FILL[card.tone]} />
            <text x={604} y={cy + 21} fontSize={11.6} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={604} y={cy + 39} fontSize={10.2} fill={TONE_FILL[card.tone]} className="art-fig-mono">
              {card.eq}
            </text>
            <text x={604} y={cy + 55} fontSize={9.4} fill="var(--ni-muted)">
              {card.note}
            </text>
          </g>
        )
      })}

      <rect
        x={588}
        y={268}
        width={296}
        height={102}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={604} y={288} fontSize={11.4} fontWeight={500} fill="var(--ni-ink)">
        {L.breakTitle}
      </text>
      <text x={604} y={307} fontSize={9.7} fill="var(--ni-ink)">
        {L.break1}
      </text>
      <text x={604} y={323} fontSize={9.5} fill="var(--ni-muted)">
        {L.break2}
      </text>
      <text x={604} y={339} fontSize={9.5} fill="var(--ni-muted)">
        {L.break3}
      </text>
      <text x={604} y={355} fontSize={9.5} fill="var(--ni-muted)">
        {L.break4}
      </text>

      <rect x={16} y={384} width={868} height={40} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={16} y={384} width={3} height={40} fill="var(--ni-mint)" />
      <text x={30} y={401} fontSize={9.7} fill="var(--ni-ink)">
        {L.band1}
      </text>
      <text x={30} y={417} fontSize={9.7} fill="var(--ni-muted)">
        {L.band2}
      </text>
    </FigureFrame>
  )
}

export function LangChainGuideCallbackTraceFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '回调与调用树',
      title: '同一次请求的调用树：并行、超时回退与逐节点用量',
      label:
        '带缩进的 trace 调用树与时间线：根节点 RunnableSequence（run_id r0，parent_ids 为空）耗时 3,600 ms；其下 ChatPromptTemplate r1 耗时 12 ms，RunnableParallel r2 耗时 140 ms 并有两个同级 Retriever 子节点 r3、r4，主模型 ChatOpenAI r5 耗时 2,180 ms 超时且只有 on_llm_error，备用模型 r6 耗时 1,260 ms 并在 on_llm_end 报告 1,120 输入与 210 输出 Token，StrOutputParser r7 耗时 20 ms；右侧对照并行、回退、Agent 循环三种调用树形状',
      caption:
        '时间线横轴为毫秒（示意 trace 的耗时与 Token 数是示例值，字段取自第 5.1、5.2 节）：每个节点带 run_id 与 parent_ids，并行分支是 r2 下的同级子节点，主模型超时后由兄弟节点备用模型接替，只有备用模型的 on_llm_end 给出真实用量。只记录入口与出口时，空检索、解析失败或工具报错都会被压成一句链执行失败；重试与回退调用同样产生费用，账本要按同一 run_id 留下每次尝试的标记。',
      leftHeader: 'run_id · 组件 · parent_ids',
      rows: [
        {
          depth: 0,
          run: 'r0',
          name: 'RunnableSequence',
          sub: 'parent_ids [] · IN question · OUT answer + citations',
          start: 0,
          end: 3600,
          dur: '3,600 ms',
          tone: 'mint' as FigureTone,
        },
        {
          depth: 1,
          run: 'r1',
          name: 'ChatPromptTemplate',
          sub: 'parent_ids [r0] · 提示版本 v7 → 2 条消息',
          start: 0,
          end: 12,
          dur: '12 ms',
          tone: 'muted' as FigureTone,
        },
        {
          depth: 1,
          run: 'r2',
          name: 'RunnableParallel',
          sub: 'parent_ids [r0] · 两个同级分支，各带 run_id',
          start: 12,
          end: 140,
          dur: '140 ms',
          tone: 'amber' as FigureTone,
        },
        {
          depth: 2,
          run: 'r3',
          name: 'Retriever · 文档库',
          sub: 'parent_ids [r0, r2] · 5 篇文档，含分数',
          start: 12,
          end: 132,
          dur: '132 ms',
          tone: 'amber' as FigureTone,
        },
        {
          depth: 2,
          run: 'r4',
          name: 'Retriever · 工单库',
          sub: 'parent_ids [r0, r2] · 3 篇文档，含分数',
          start: 12,
          end: 108,
          dur: '108 ms',
          tone: 'amber' as FigureTone,
        },
        {
          depth: 1,
          run: 'r5',
          name: 'ChatOpenAI · 主模型',
          sub: 'parent_ids [r0] · 超时：只有 on_llm_error，没有 on_llm_end',
          start: 140,
          end: 2320,
          dur: '2,180 ms',
          tone: 'red' as FigureTone,
        },
        {
          depth: 1,
          run: 'r6',
          name: 'ChatOpenAI · 备用',
          sub: 'parent_ids [r0] · on_llm_end：1,120 in / 210 out',
          start: 2320,
          end: 3580,
          dur: '1,260 ms',
          tone: 'mint' as FigureTone,
        },
        {
          depth: 1,
          run: 'r7',
          name: 'StrOutputParser',
          sub: 'parent_ids [r0] · 原始文本 → 解析结果',
          start: 3580,
          end: 3600,
          dur: '20 ms',
          tone: 'muted' as FigureTone,
        },
      ],
      shapesTitle: '调用树的三种形状',
      shape1Title: '① 并行：同级子节点',
      shape1L1: 'RunnableParallel 下各分支',
      shape1L2: '父级相同，各自有 run_id',
      shape2Title: '② 回退：失败与备用是兄弟',
      shape2Fail: '主 ×',
      shape2Ok: '备',
      shape2L1: 'with_fallbacks 切换后',
      shape2L2: '失败调用与备用调用都留账',
      shape3Title: '③ Agent 循环：模型 ↔ 工具',
      chipModel: '模型',
      chipTool: '工具',
      shape3L1: '循环拉长调用链，每一步',
      shape3L2: '单独记录输入、输出与耗时',
      band1: '只记入口与出口：空检索、解析失败、工具报错都会被压成一句“链执行失败”。',
      band2: '调用树的每个节点记录输入、输出与耗时；主模型超时只有 on_llm_error，备用模型在 on_llm_end 报告用量。',
      band3: '成本归集：重试与回退调用同样产生费用，账本按同一 run_id 标记 retry / fallback。',
    },
    {
      kicker: 'Callbacks and trace',
      title: 'One request as a call tree: parallel branches, a timeout fallback and per-node usage',
      label:
        'Indented trace call tree and timeline: root RunnableSequence (run_id r0, empty parent_ids) takes 3,600 ms; under it ChatPromptTemplate r1 takes 12 ms, RunnableParallel r2 takes 140 ms with two sibling Retriever children r3 and r4, primary ChatOpenAI r5 times out at 2,180 ms with on_llm_error only, backup r6 takes 1,260 ms and reports 1,120 input and 210 output tokens on on_llm_end, and StrOutputParser r7 takes 20 ms; a side column contrasts parallel branches, fallback siblings and an Agent loop',
      caption:
        'The timeline axis is in milliseconds (durations and token counts are illustrative sample values; the fields follow Sections 5.1 and 5.2): every node carries a run_id and parent_ids, the parallel branches are sibling children under r2, and after the primary model times out a sibling backup takes over, so only the backup’s on_llm_end reports actual usage. Recording only entry and exit compresses an empty retrieval, a parse error or a tool failure into one chain-execution error; retried and fallback calls are billed too, so the ledger marks every attempt under the same run_id.',
      leftHeader: 'run_id · component · parent_ids',
      rows: [
        {
          depth: 0,
          run: 'r0',
          name: 'RunnableSequence',
          sub: 'parent_ids [] · IN question · OUT answer + citations',
          start: 0,
          end: 3600,
          dur: '3,600 ms',
          tone: 'mint' as FigureTone,
        },
        {
          depth: 1,
          run: 'r1',
          name: 'ChatPromptTemplate',
          sub: 'parent_ids [r0] · prompt v7 → 2 messages',
          start: 0,
          end: 12,
          dur: '12 ms',
          tone: 'muted' as FigureTone,
        },
        {
          depth: 1,
          run: 'r2',
          name: 'RunnableParallel',
          sub: 'parent_ids [r0] · two sibling branches, each with a run_id',
          start: 12,
          end: 140,
          dur: '140 ms',
          tone: 'amber' as FigureTone,
        },
        {
          depth: 2,
          run: 'r3',
          name: 'Retriever · docs',
          sub: 'parent_ids [r0, r2] · 5 docs with scores',
          start: 12,
          end: 132,
          dur: '132 ms',
          tone: 'amber' as FigureTone,
        },
        {
          depth: 2,
          run: 'r4',
          name: 'Retriever · tickets',
          sub: 'parent_ids [r0, r2] · 3 docs with scores',
          start: 12,
          end: 108,
          dur: '108 ms',
          tone: 'amber' as FigureTone,
        },
        {
          depth: 1,
          run: 'r5',
          name: 'ChatOpenAI · primary',
          sub: 'parent_ids [r0] · timeout: on_llm_error only, no on_llm_end',
          start: 140,
          end: 2320,
          dur: '2,180 ms',
          tone: 'red' as FigureTone,
        },
        {
          depth: 1,
          run: 'r6',
          name: 'ChatOpenAI · backup',
          sub: 'parent_ids [r0] · on_llm_end: 1,120 in / 210 out',
          start: 2320,
          end: 3580,
          dur: '1,260 ms',
          tone: 'mint' as FigureTone,
        },
        {
          depth: 1,
          run: 'r7',
          name: 'StrOutputParser',
          sub: 'parent_ids [r0] · raw text → parsed output',
          start: 3580,
          end: 3600,
          dur: '20 ms',
          tone: 'muted' as FigureTone,
        },
      ],
      shapesTitle: 'THREE TREE SHAPES',
      shape1Title: '1 Parallel: sibling nodes',
      shape1L1: 'Branches under RunnableParallel',
      shape1L2: 'share a parent, hold distinct run_ids',
      shape2Title: '2 Fallback: siblings after failure',
      shape2Fail: 'primary ×',
      shape2Ok: 'backup',
      shape2L1: 'After with_fallbacks switches',
      shape2L2: 'both attempts stay on the ledger',
      shape3Title: '3 Agent loop: model ↔ tool',
      chipModel: 'model',
      chipTool: 'tool',
      shape3L1: 'the loop lengthens the chain;',
      shape3L2: 'record I/O and duration per step',
      band1:
        'Entry and exit only: an empty retrieval, a parse error or a tool failure all collapse into “chain execution failed”.',
      band2:
        'Record input, output and duration at every node; a timed-out primary leaves only on_llm_error, and the backup reports usage on on_llm_end.',
      band3: 'Cost ledger: retried and fallback calls are billed too; tag retry and fallback under the same run_id.',
    },
  )

  // Timeline mapping: 0..3,600 ms → x = 356..566.
  const tx = (ms: number) => 356 + (ms / 3600) * 210
  const rowH = 37
  const rowsTop = 42

  const shapes = [
    { x: 650, y: 42, tone: 'mint' as FigureTone },
    { x: 650, y: 145, tone: 'amber' as FigureTone },
    { x: 650, y: 248, tone: 'ink' as FigureTone },
  ]

  return (
    <FigureFrame fig="FIG. 5.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={456}>
      <ArrowDefs id="lc-callback-trace" />

      <text x={24} y={28} fontSize={9.3} fill="var(--ni-muted)" className="art-fig-mono">
        {L.leftHeader}
      </text>
      {[0, 1000, 2000, 3000].map((ms) => (
        <g key={'tick-' + ms}>
          <text
            x={tx(ms)}
            y={28}
            textAnchor={ms === 0 ? 'start' : 'middle'}
            fontSize={9.2}
            fill="var(--ni-muted)"
            className="art-fig-mono"
          >
            {ms === 0 ? '0' : ms.toLocaleString('en-US')}
          </text>
          {ms > 0 && (
            <line
              x1={tx(ms)}
              y1={36}
              x2={tx(ms)}
              y2={338}
              stroke="var(--ni-line-2)"
              strokeDasharray="2 4"
              strokeOpacity={0.6}
            />
          )}
        </g>
      ))}
      <text x={578} y={28} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
        ms
      </text>
      <line x1={356} y1={36} x2={356} y2={338} stroke="var(--ni-muted)" strokeOpacity={0.6} />

      {L.rows.map((row, index) => {
        const top = rowsTop + index * rowH
        const barX = tx(row.start)
        const barW = Math.max(tx(row.end) - tx(row.start), 2)
        const nameX = 24 + row.depth * 14
        return (
          <g key={row.run}>
            {index > 0 && <line x1={24} y1={top} x2={634} y2={top} stroke="var(--ni-line-2)" strokeOpacity={0.5} />}
            <text x={nameX} y={top + 15} fontSize={10.3} fontWeight={500} fill="var(--ni-ink)" className="art-fig-mono">
              {row.run + '  ' + row.name}
            </text>
            <text x={nameX} y={top + 29.5} fontSize={9.4} fill="var(--ni-muted)">
              {row.sub}
            </text>
            <rect
              x={barX}
              y={top + 7}
              width={barW}
              height={10}
              fill={TONE_FILL[row.tone]}
              fillOpacity={row.depth === 0 ? 0.2 : 0.36}
              stroke={TONE_FILL[row.tone]}
              strokeOpacity={0.65}
            />
            <text x={576} y={top + 16} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
              {row.dur}
            </text>
          </g>
        )
      })}
      <line x1={24} y1={338} x2={634} y2={338} stroke="var(--ni-line-2)" strokeOpacity={0.5} />

      {/* right column: three call-tree shapes */}
      <text x={650} y={28} fontSize={9.3} fill="var(--ni-mint)" className="art-fig-mono">
        {L.shapesTitle}
      </text>

      {/* shape 1: parallel siblings */}
      <rect x={shapes[0].x} y={shapes[0].y} width={234} height={94} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={shapes[0].x} y={shapes[0].y} width={3} height={94} fill="var(--ni-mint)" />
      <text x={664} y={60} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.shape1Title}
      </text>
      <rect
        x={664}
        y={70}
        width={52}
        height={6}
        fill="var(--ni-mint)"
        fillOpacity={0.45}
        stroke="var(--ni-mint)"
        strokeOpacity={0.65}
      />
      <line x1={690} y1={76} x2={690} y2={81} stroke="var(--ni-muted)" strokeOpacity={0.65} />
      <line x1={697} y1={81} x2={747} y2={81} stroke="var(--ni-muted)" strokeOpacity={0.65} />
      <line x1={697} y1={81} x2={697} y2={85} stroke="var(--ni-muted)" strokeOpacity={0.65} />
      <line x1={747} y1={81} x2={747} y2={85} stroke="var(--ni-muted)" strokeOpacity={0.65} />
      <rect
        x={676}
        y={85}
        width={42}
        height={6}
        fill="var(--ni-amber)"
        fillOpacity={0.36}
        stroke="var(--ni-amber)"
        strokeOpacity={0.65}
      />
      <rect
        x={726}
        y={85}
        width={42}
        height={6}
        fill="var(--ni-amber)"
        fillOpacity={0.36}
        stroke="var(--ni-amber)"
        strokeOpacity={0.65}
      />
      <text x={664} y={106} fontSize={9.3} fill="var(--ni-ink)">
        {L.shape1L1}
      </text>
      <text x={664} y={121} fontSize={9.3} fill="var(--ni-muted)">
        {L.shape1L2}
      </text>

      {/* shape 2: fallback siblings */}
      <rect x={shapes[1].x} y={shapes[1].y} width={234} height={94} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={shapes[1].x} y={shapes[1].y} width={3} height={94} fill="var(--ni-amber)" />
      <text x={664} y={163} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.shape2Title}
      </text>
      <rect
        x={662}
        y={172}
        width={76}
        height={20}
        fill="var(--ni-red)"
        fillOpacity={0.16}
        stroke="var(--ni-red)"
        strokeOpacity={0.6}
      />
      <text x={700} y={186} textAnchor="middle" fontSize={9.3} fill="var(--ni-red)">
        {L.shape2Fail}
      </text>
      <SvgArrow id="lc-callback-trace" d="M 739 182 L 743 182" tone="muted" width={1.1} />
      <rect
        x={744}
        y={172}
        width={76}
        height={20}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={782} y={186} textAnchor="middle" fontSize={9.3} fill="var(--ni-mint)">
        {L.shape2Ok}
      </text>
      <text x={664} y={210} fontSize={9.3} fill="var(--ni-ink)">
        {L.shape2L1}
      </text>
      <text x={664} y={225} fontSize={9.3} fill="var(--ni-muted)">
        {L.shape2L2}
      </text>

      {/* shape 3: Agent loop */}
      <rect x={shapes[2].x} y={shapes[2].y} width={234} height={94} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={shapes[2].x} y={shapes[2].y} width={3} height={94} fill="var(--ni-ink)" />
      <text x={664} y={266} fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.shape3Title}
      </text>
      {[
        { x: 662, w: 56, label: L.chipModel },
        { x: 732, w: 56, label: L.chipTool },
        { x: 804, w: 56, label: L.chipModel },
      ].map((chip, chipIndex) => (
        <g key={chip.x}>
          <rect
            x={chip.x}
            y={276}
            width={chip.w}
            height={18}
            fill={chipIndex % 2 === 0 ? 'var(--ni-mint)' : 'var(--ni-amber)'}
            fillOpacity={0.16}
            stroke={chipIndex % 2 === 0 ? 'var(--ni-mint)' : 'var(--ni-amber)'}
            strokeOpacity={0.6}
          />
          <text x={chip.x + chip.w / 2} y={288.5} textAnchor="middle" fontSize={9} fill="var(--ni-ink)">
            {chip.label}
          </text>
        </g>
      ))}
      <SvgArrow id="lc-callback-trace" d="M 720 285 L 730 285" tone="muted" width={1.1} />
      <SvgArrow id="lc-callback-trace" d="M 790 285 L 802 285" tone="muted" width={1.1} />
      <text x={664} y={313} fontSize={9.3} fill="var(--ni-ink)">
        {L.shape3L1}
      </text>
      <text x={664} y={328} fontSize={9.3} fill="var(--ni-muted)">
        {L.shape3L2}
      </text>

      {/* bottom takeaways */}
      <rect x={16} y={356} width={868} height={84} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <rect x={16} y={356} width={3} height={84} fill="var(--ni-amber)" />
      <text x={30} y={378} fontSize={9.7} fill="var(--ni-ink)">
        {L.band1}
      </text>
      <text x={30} y={398} fontSize={9.7} fill="var(--ni-ink)">
        {L.band2}
      </text>
      <text x={30} y={418} fontSize={9.7} fill="var(--ni-muted)">
        {L.band3}
      </text>
    </FigureFrame>
  )
}
