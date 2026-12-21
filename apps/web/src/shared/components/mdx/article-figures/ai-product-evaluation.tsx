import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

const TONE: Record<string, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  red: 'var(--ni-red)',
  ink: 'var(--ni-ink)',
  muted: 'var(--ni-muted)',
}

/**
 * Article figures for ai-product-evaluation.
 *
 * 1. ProductEvalEvidenceChainFigure — the four parallel evidence segments wired into one AND gate.
 * 2. ProductEvalSeverityLedgerFigure — two groups at 86% pass with weighted failure 0.45 vs 0.14, average view vs red line.
 * 3. ProductEvalThresholdCostFigure — confusion matrices, error-cost bars, and the A/B threshold verdict.
 */

export function ProductEvalEvidenceChainFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '证据链四段',
      title: '四段并列输入，缺一段就闭合不了',
      label:
        '评测证据链的四段并列输入：样本、判定、归因、决策分别列出核心检查、产物、缺失后果与文中算例，四路同时成立时分数才进入决策讨论',
      caption:
        '左侧四张卡片对应样本、判定、归因、决策四段，分别列出核心检查、产物、缺失后果与文中算例；四路同时成立，分数才进入决策讨论，任何一段缺失都只能停留在描述性汇报。',
      railLabel: '四段同时成立',
      cards: [
        {
          title: '01 样本',
          tone: 'ink',
          artifact: '产物：可追溯的样本集',
          check: '检查：来源、时间窗、分层与配比',
          missing: '缺失：分数难以外推，线上表现无法预测',
          example: '工单 96% → 合并 79.2%',
        },
        {
          title: '02 判定',
          tone: 'mint',
          artifact: '产物：可复现的标签与量表版本',
          check: '检查：量表档位、正反例、标注一致性',
          missing: '缺失：换人换结果，历史分数不可比较',
          example: 'Po 0.90 → κ ≈ −0.04',
        },
        {
          title: '03 归因',
          tone: 'ink',
          artifact: '产物：可解释的差异记录',
          check: '检查：对照集、版本记录、单变量改动',
          missing: '缺失：分数变化无法解释，迭代靠猜测',
          example: '82 → 86：4 分无归属',
        },
        {
          title: '04 决策',
          tone: 'amber',
          artifact: '产物：放量、灰度、补测或回滚的结论',
          check: '检查：绝对阈值、相对基线、严重度红线',
          missing: '缺失：报告没有落点，评审无法形成承诺',
          example: '平均 86% · 高危 1 条',
        },
      ],
      verdict1: ['四段齐备', '分数才进入决策讨论'],
      verdict2: ['任一段缺失', '只能做描述性汇报'],
    },
    {
      kicker: 'Four-segment evidence chain',
      title: 'Four parallel inputs; one missing breaks the chain',
      label:
        'Four parallel inputs of the evaluation evidence chain: samples, judgment, attribution and decision, each listing its core check, artifact, missing consequence and a worked number; the score enters the decision only when all four hold',
      caption:
        'The four cards on the left are samples, judgment, attribution and decision, each with its core check, artifact, consequence if missing, and a worked number from the article. The score enters the decision discussion only when all four hold; if any segment is missing, the result stays a descriptive report.',
      railLabel: 'ALL FOUR REQUIRED',
      cards: [
        {
          title: '01 Samples',
          tone: 'ink',
          artifact: 'Artifact: traceable sample set',
          check: 'Check: source, time window, strata, mix',
          missing: 'Missing: scores do not extrapolate online',
          example: 'tickets 96% → merged 79.2%',
        },
        {
          title: '02 Judgment',
          tone: 'mint',
          artifact: 'Artifact: reproducible labels + rubric',
          check: 'Check: levels, examples, agreement',
          missing: 'Missing: raters change results; scores not comparable',
          example: 'Po 0.90 → κ ≈ −0.04',
        },
        {
          title: '03 Attribution',
          tone: 'ink',
          artifact: 'Artifact: explainable difference log',
          check: 'Check: control set, versions, one variable',
          missing: 'Missing: changes unexplained; iteration by guess',
          example: '82 → 86: 4 pts unassigned',
        },
        {
          title: '04 Decision',
          tone: 'amber',
          artifact: 'Artifact: scale, canary, retest or rollback',
          check: 'Check: absolute bar, baseline, red line',
          missing: 'Missing: no landing point; no commitment',
          example: 'avg 86% · 1 high-risk fail',
        },
      ],
      verdict1: ['All four present', 'score enters the decision'],
      verdict2: ['Any segment missing', 'descriptive report only'],
    },
  )

  const cardY = [28, 122, 216, 310]

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={412}>
      <ArrowDefs id="eval-evidence-chain" />
      {L.cards.map((card, index) => {
        const y = cardY[index]
        return (
          <g key={card.title}>
            <rect x={16} y={y} width={544} height={82} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <rect x={16} y={y} width={3} height={82} fill={TONE[card.tone]} />
            <text x={32} y={y + 25} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={546} y={y + 25} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
              {card.artifact}
            </text>
            <text x={32} y={y + 46} fontSize={10.5} fill="var(--ni-ink)">
              {card.check}
            </text>
            <text x={32} y={y + 65} fontSize={10.5} fill="var(--ni-muted)">
              {card.missing}
            </text>
            <rect x={372} y={y + 35} width={180} height={29} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
            <text x={462} y={y + 54} textAnchor="middle" fontSize={9.5} fill="var(--ni-ink)">
              {card.example}
            </text>
            <SvgArrow
              id="eval-evidence-chain"
              d={`M 560 ${y + 41} L 608 ${y + 41}`}
              tone="muted"
              width={1.2}
              opacity={0.6}
            />
          </g>
        )
      })}

      <text x={612} y={26} textAnchor="middle" fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.railLabel}
      </text>
      <line x1={612} y1={36} x2={612} y2={364} stroke="var(--ni-ink)" strokeWidth={2} strokeOpacity={0.4} />

      <SvgArrow id="eval-evidence-chain" d="M 612 174 L 640 174" tone="mint" width={1.5} />
      <SvgArrow id="eval-evidence-chain" d="M 612 320 L 640 320" tone="amber" width={1.5} dashed />

      <rect
        x={644}
        y={140}
        width={240}
        height={68}
        fill="var(--ni-mint)"
        fillOpacity={0.12}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={764} y={166} textAnchor="middle" fontSize={10.5} fill="var(--ni-mint)">
        {L.verdict1[0]}
      </text>
      <text x={764} y={186} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.verdict1[1]}
      </text>

      <rect
        x={644}
        y={286}
        width={240}
        height={68}
        fill="var(--ni-amber)"
        fillOpacity={0.12}
        stroke="var(--ni-amber)"
        strokeOpacity={0.5}
      />
      <text x={764} y={312} textAnchor="middle" fontSize={10.5} fill="var(--ni-amber)">
        {L.verdict2[0]}
      </text>
      <text x={764} y={332} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ni-ink)">
        {L.verdict2[1]}
      </text>
    </FigureFrame>
  )
}

export function ProductEvalSeverityLedgerFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '严重度加权',
      title: '通过率同为 86%，加权失败率相差 3.2 倍',
      label:
        '严重度加权对比：影响范围、可发现性、可逆性三个维度决定权重，低危 1、中危 5、高危 20；A 组 100 条样本加权失败率 0.45，B 组 0.14；平均分 86 越过阈值 80，但 1 条高危引用失败仍触发阻断',
      caption:
        '上方三个维度决定权重；低危 1、中危 5、高危 20。两组各 100 条样本按权重展开：A 组加权失败率 0.45，B 组 0.14。下方平均分 86 越过阈值 80，但 1 条高危引用失败仍触发阻断。',
      dims: [
        { t: '影响范围', d: '范围越大，权重越高' },
        { t: '可发现性', d: '越难发现，权重越高' },
        { t: '可逆性', d: '不可逆，权重最高' },
      ],
      weightNote: '权重参数：低危 1 · 中危 5 · 高危 20；加权失败率 = Σ(失败条数 × 权重) ÷ 总样本数',
      rows: [
        {
          label: 'A 组',
          sub: '100 条 · 86 通过',
          weighted: '加权 0.45',
          tone: 'amber',
          segments: [
            { w: 55, label: '86 条通过 · 不计入失败', kind: 'pass' },
            { w: 10, label: '低 10', kind: 'low' },
            { w: 15, label: '中 3×5', kind: 'mid' },
            { w: 20, label: '高 1×20', kind: 'high' },
          ],
        },
        {
          label: 'B 组',
          sub: '100 条 · 86 通过',
          weighted: '加权 0.14',
          tone: 'mint',
          segments: [
            { w: 86, label: '86 条通过 · 不计入失败', kind: 'pass' },
            { w: 14, label: '低 14', kind: 'low' },
          ],
        },
      ],
      note1: '普通通过率两组同为 86%；加权失败率 0.45 ÷ 0.14 ≈ 3.2 倍。',
      avgTitle: '平均分视图',
      avgBadge: '达标',
      avgScore: '86 分',
      avgThreshold: '阈值 80',
      riskTitle: '风险红线视图 · 高危项不被平均分抵消',
      riskMain: '1 条高危失败：引用了已下线的旧版政策',
      riskSub: '红线按条数计，不按比例；均值再高也不清除',
      riskCalc: '10×1 + 3×5 + 1×20 = 45 → 加权 0.45',
    },
    {
      kicker: 'Severity weighting',
      title: 'Same 86% pass rate, 3.2× apart in weighted failure',
      label:
        'Severity weighting comparison: scope of impact, discoverability and reversibility set the weight, low 1, medium 5, high 20; Group A has weighted failure 0.45 and Group B 0.14; average score 86 clears threshold 80 but 1 high-risk citation failure still triggers a block',
      caption:
        'The three dimensions at the top set the weights: low 1, medium 5, high 20. Two groups of 100 samples expand by weight: Group A reaches a weighted failure rate of 0.45 and Group B 0.14. Below, average score 86 clears threshold 80, but 1 high-risk citation failure still triggers a block.',
      dims: [
        { t: 'Scope of impact', d: 'broader impact, higher weight' },
        { t: 'Discoverability', d: 'harder to notice, higher weight' },
        { t: 'Reversibility', d: 'irreversible, highest weight' },
      ],
      weightNote: 'Weights: low 1 · medium 5 · high 20; weighted failure = Σ(failures × weight) ÷ sample size',
      rows: [
        {
          label: 'Group A',
          sub: '100 samples · 86 pass',
          weighted: 'weighted 0.45',
          tone: 'amber',
          segments: [
            { w: 55, label: '86 pass · no failure', kind: 'pass' },
            { w: 10, label: 'low 10', kind: 'low' },
            { w: 15, label: 'mid 3×5', kind: 'mid' },
            { w: 20, label: 'high 1×20', kind: 'high' },
          ],
        },
        {
          label: 'Group B',
          sub: '100 samples · 86 pass',
          weighted: 'weighted 0.14',
          tone: 'mint',
          segments: [
            { w: 86, label: '86 pass · no failure', kind: 'pass' },
            { w: 14, label: 'low 14', kind: 'low' },
          ],
        },
      ],
      note1: 'Both groups pass 86%; weighted failure 0.45 ÷ 0.14 ≈ 3.2×.',
      avgTitle: 'AVERAGE VIEW',
      avgBadge: 'PASS',
      avgScore: '86',
      avgThreshold: 'threshold 80',
      riskTitle: 'RISK RED-LINE VIEW · high-risk items are not offset',
      riskMain: '1 high-risk failure: cited a retired policy',
      riskSub: 'Red line counts items, not ratios; a high mean cannot clear it',
      riskCalc: '10×1 + 3×5 + 1×20 = 45 → weighted 0.45',
    },
  )

  const segTone: Record<string, { fill: string; stroke: string; text: string; fo?: number; so?: number }> = {
    pass: { fill: 'var(--ni-panel-2)', stroke: 'var(--ni-line)', text: 'var(--ni-muted)' },
    low: { fill: 'var(--ni-muted-2)', stroke: 'var(--ni-muted-2)', text: 'var(--ni-ink)', fo: 0.22, so: 0.5 },
    mid: { fill: 'var(--ni-amber)', stroke: 'var(--ni-amber)', text: 'var(--ni-amber)', fo: 0.24, so: 0.6 },
    high: { fill: 'var(--ni-red)', stroke: 'var(--ni-red)', text: 'var(--ni-red)', fo: 0.28, so: 0.6 },
  }

  const barX = 150
  const barW = 620
  const rowY = [116, 190]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={424}>
      {L.dims.map((dim, index) => {
        const x = 16 + index * 296
        return (
          <g key={dim.t}>
            <rect x={x} y={24} width={276} height={52} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={x} y={24} width={3} height={52} fill="var(--ni-amber)" />
            <text x={x + 16} y={46} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {dim.t}
            </text>
            <text x={x + 16} y={64} fontSize={10} fill="var(--ni-muted)">
              {dim.d}
            </text>
          </g>
        )
      })}
      <text x={16} y={100} fontSize={10.5} fill="var(--ni-muted)">
        {L.weightNote}
      </text>

      {L.rows.map((row, rowIndex) => {
        const y = rowY[rowIndex]
        let cursor = barX
        return (
          <g key={row.label}>
            <text x={16} y={y + 22} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
              {row.label}
            </text>
            <text x={16} y={y + 38} fontSize={9.5} fill="var(--ni-muted)">
              {row.sub}
            </text>
            {row.segments.map((seg) => {
              const w = (seg.w / 100) * barW
              const x = cursor
              cursor += w
              const style = segTone[seg.kind]
              return (
                <g key={seg.kind}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={50}
                    fill={style.fill}
                    fillOpacity={style.fo}
                    stroke={style.stroke}
                    strokeOpacity={style.so ?? 0.45}
                  />
                  <text x={x + w / 2} y={y + 30} textAnchor="middle" fontSize={10} fill={style.text}>
                    {seg.label}
                  </text>
                </g>
              )
            })}
            <text x={786} y={y + 26} fontSize={12} fontWeight={500} fill={TONE[row.tone]}>
              {row.weighted}
            </text>
          </g>
        )
      })}

      <text x={16} y={266} fontSize={10.5} fill="var(--ni-muted)">
        {L.note1}
      </text>

      <rect x={16} y={292} width={424} height={112} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={32} y={316} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.avgTitle}
      </text>
      <text x={424} y={316} textAnchor="end" fontSize={10.5} fill="var(--ni-mint)">
        {L.avgBadge}
      </text>
      <rect x={48} y={334} width={372} height={22} fill="var(--ni-panel-2)" stroke="var(--ni-line-2)" />
      <rect
        x={48}
        y={334}
        width={319.9}
        height={22}
        fill="var(--ni-mint)"
        fillOpacity={0.22}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={200} y={350} textAnchor="middle" fontSize={10.5} fontWeight={500} fill="var(--ni-ink)">
        {L.avgScore}
      </text>
      <line x1={345.6} y1={328} x2={345.6} y2={362} stroke="var(--ni-red)" strokeWidth={1.5} />
      <text x={345.6} y={380} textAnchor="middle" fontSize={10} fill="var(--ni-red)">
        {L.avgThreshold}
      </text>
      <text x={48} y={380} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)">
        0
      </text>
      <text x={420} y={380} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)">
        100
      </text>

      <rect x={460} y={292} width={424} height={112} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={476} y={316} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.riskTitle}
      </text>
      <text x={476} y={340} fontSize={11} fontWeight={500} fill="var(--ni-red)">
        {L.riskMain}
      </text>
      <text x={476} y={360} fontSize={10.5} fill="var(--ni-muted)">
        {L.riskSub}
      </text>
      <text x={476} y={382} fontSize={10} fill="var(--ni-ink)">
        {L.riskCalc}
      </text>
    </FigureFrame>
  )
}

export function ProductEvalThresholdCostFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '阈值与成本',
      title: '准确率更高的阈值 A，总成本是阈值 B 的 1.9 倍',
      label:
        '阈值 A 与阈值 B 的混淆矩阵和错误成本对比：1,000 条样本、100 条正例、误伤 10 元、漏放 500 元；A 为 TP 80、FN 20、FP 90、TN 810，总成本 10,900 元；B 为 TP 92、FN 8、FP 180、TN 720，总成本 5,800 元',
      caption:
        '在 1,000 条样本、100 条正例、误伤 10 元、漏放 500 元的参数下，阈值 A 总成本 10,900 元，阈值 B 总成本 5,800 元。B 的准确率低 7.8 个百分点，总成本低 46.8%。',
      premise: '1,000 条样本 · 100 条正例 · 误伤 FP 10 元/条 · 漏放 FN 500 元/条',
      cards: [
        {
          name: '阈值 A',
          acc: '准确率 89.0%',
          cells: [
            { k: 'TP · 真正例', v: '80', note: '命中', tone: 'ink' },
            { k: 'FN · 漏放', v: '20', note: '20 × 500 = 10,000 元', tone: 'red' },
            { k: 'FP · 误伤', v: '90', note: '90 × 10 = 900 元', tone: 'amber' },
            { k: 'TN · 真负例', v: '810', note: '正确放行', tone: 'ink' },
          ],
          fp: 900,
          fn: 10000,
          legend: ['误伤 900 元', '漏放 10,000 元'],
          total: '合计 10,900 元',
          barValue: '10,900 元',
        },
        {
          name: '阈值 B',
          acc: '准确率 81.2%',
          cells: [
            { k: 'TP · 真正例', v: '92', note: '命中', tone: 'ink' },
            { k: 'FN · 漏放', v: '8', note: '8 × 500 = 4,000 元', tone: 'red' },
            { k: 'FP · 误伤', v: '180', note: '180 × 10 = 1,800 元', tone: 'amber' },
            { k: 'TN · 真负例', v: '720', note: '正确放行', tone: 'ink' },
          ],
          fp: 1800,
          fn: 4000,
          legend: ['误伤 1,800 元', '漏放 4,000 元'],
          total: '合计 5,800 元',
          barValue: '5,800 元',
        },
      ],
      verdict1: 'A：准确率 89.0% 更高；B：总成本 5,800 元，低 46.8%。',
      verdict2: '准确率是中间指标；决策看总成本，再按误伤与漏放的实际代价决定优先哪一类错误。',
    },
    {
      kicker: 'Thresholds and cost',
      title: 'Threshold A wins on accuracy, but costs 1.9× Threshold B',
      label:
        'Confusion matrices and error-cost comparison for Threshold A and Threshold B: 1,000 samples, 100 positives, false positive 10 CNY, missed positive 500 CNY; A is TP 80, FN 20, FP 90, TN 810 at 10,900 CNY; B is TP 92, FN 8, FP 180, TN 720 at 5,800 CNY',
      caption:
        'With 1,000 samples, 100 positives, a false positive at 10 CNY and a missed positive at 500 CNY, Threshold A costs 10,900 CNY and Threshold B costs 5,800 CNY. B is 7.8 percentage points lower in accuracy and 46.8% lower in total cost.',
      premise: '1,000 samples · 100 positives · false positive FP 10 CNY · missed positive FN 500 CNY',
      cards: [
        {
          name: 'Threshold A',
          acc: 'Accuracy 89.0%',
          cells: [
            { k: 'TP · true positive', v: '80', note: 'hit', tone: 'ink' },
            { k: 'FN · false negative', v: '20', note: '20 × 500 = 10,000', tone: 'red' },
            { k: 'FP · false positive', v: '90', note: '90 × 10 = 900', tone: 'amber' },
            { k: 'TN · true negative', v: '810', note: 'correct pass', tone: 'ink' },
          ],
          fp: 900,
          fn: 10000,
          legend: ['FP cost 900', 'FN cost 10,000'],
          total: 'Total 10,900',
          barValue: '10,900 CNY',
        },
        {
          name: 'Threshold B',
          acc: 'Accuracy 81.2%',
          cells: [
            { k: 'TP · true positive', v: '92', note: 'hit', tone: 'ink' },
            { k: 'FN · false negative', v: '8', note: '8 × 500 = 4,000', tone: 'red' },
            { k: 'FP · false positive', v: '180', note: '180 × 10 = 1,800', tone: 'amber' },
            { k: 'TN · true negative', v: '720', note: 'correct pass', tone: 'ink' },
          ],
          fp: 1800,
          fn: 4000,
          legend: ['FP cost 1,800', 'FN cost 4,000'],
          total: 'Total 5,800',
          barValue: '5,800 CNY',
        },
      ],
      verdict1: 'A has higher accuracy (89.0%); B costs 5,800 CNY, 46.8% less.',
      verdict2:
        'Accuracy is an intermediate metric; decide on total cost, then let error costs set which mistake to prioritize.',
    },
  )

  const cellStyle: Record<string, { fill: string; stroke: string; text: string; fo?: number; so?: number }> = {
    ink: { fill: 'var(--ni-panel-2)', stroke: 'var(--ni-line-2)', text: 'var(--ni-ink)' },
    red: { fill: 'var(--ni-red)', stroke: 'var(--ni-red)', text: 'var(--ni-red)', fo: 0.12, so: 0.45 },
    amber: { fill: 'var(--ni-amber)', stroke: 'var(--ni-amber)', text: 'var(--ni-amber)', fo: 0.12, so: 0.45 },
  }

  return (
    <FigureFrame fig="FIG. 9.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={410}>
      <text x={16} y={30} fontSize={10.5} fill="var(--ni-muted)">
        {L.premise}
      </text>

      {L.cards.map((card, cardIndex) => {
        const cardX = cardIndex === 0 ? 16 : 464
        const x0 = cardX + 16
        const fpW = (card.fp / (card.fp + card.fn)) * 388
        return (
          <g key={card.name}>
            <rect x={cardX} y={44} width={420} height={228} fill="var(--ni-bg)" stroke="var(--ni-line)" />
            <text x={x0} y={68} fontSize={13} fontWeight={500} fill="var(--ni-ink)">
              {card.name}
            </text>
            <text x={x0 + 388} y={68} textAnchor="end" fontSize={10.5} fill="var(--ni-muted)">
              {card.acc}
            </text>
            {card.cells.map((cell, cellIndex) => {
              const col = cellIndex % 2
              const row = Math.floor(cellIndex / 2)
              const cx = x0 + col * 194
              const cy = 82 + row * 58
              const style = cellStyle[cell.tone]
              return (
                <g key={cell.k}>
                  <rect
                    x={cx}
                    y={cy}
                    width={194}
                    height={58}
                    fill={style.fill}
                    fillOpacity={style.fo}
                    stroke={style.stroke}
                    strokeOpacity={style.so ?? 0.45}
                  />
                  <text x={cx + 14} y={cy + 20} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
                    {cell.k}
                  </text>
                  <text x={cx + 14} y={cy + 45} fontSize={16} fontWeight={500} fill={style.text}>
                    {cell.v}
                  </text>
                  <text x={cx + 180} y={cy + 42} textAnchor="end" fontSize={9.5} fill={style.text}>
                    {cell.note}
                  </text>
                </g>
              )
            })}
            <rect
              x={x0}
              y={210}
              width={fpW}
              height={22}
              fill="var(--ni-amber)"
              fillOpacity={0.24}
              stroke="var(--ni-amber)"
              strokeOpacity={0.5}
            />
            <rect
              x={x0 + fpW}
              y={210}
              width={388 - fpW}
              height={22}
              fill="var(--ni-red)"
              fillOpacity={0.24}
              stroke="var(--ni-red)"
              strokeOpacity={0.5}
            />
            <rect
              x={x0}
              y={244}
              width={8}
              height={8}
              fill="var(--ni-amber)"
              fillOpacity={0.36}
              stroke="var(--ni-amber)"
              strokeOpacity={0.5}
            />
            <text x={x0 + 12} y={253} fontSize={10} fill="var(--ni-ink)">
              {card.legend[0]}
            </text>
            <rect
              x={x0 + 114}
              y={244}
              width={8}
              height={8}
              fill="var(--ni-red)"
              fillOpacity={0.36}
              stroke="var(--ni-red)"
              strokeOpacity={0.5}
            />
            <text x={x0 + 126} y={253} fontSize={10} fill="var(--ni-ink)">
              {card.legend[1]}
            </text>
            <text x={x0 + 388} y={253} textAnchor="end" fontSize={11} fontWeight={500} fill="var(--ni-ink)">
              {card.total}
            </text>
          </g>
        )
      })}

      <rect x={16} y={288} width={868} height={102} fill="var(--ni-bg)" stroke="var(--ni-line)" />
      <text x={32} y={310} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
        {L.verdict1}
      </text>
      <text x={32} y={330} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        A
      </text>
      <rect
        x={60}
        y={320}
        width={218}
        height={12}
        fill="var(--ni-red)"
        fillOpacity={0.24}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <text x={286} y={331} fontSize={10} fill="var(--ni-ink)">
        {L.cards[0].barValue}
      </text>
      <text x={32} y={348} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
        B
      </text>
      <rect
        x={60}
        y={338}
        width={116}
        height={12}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={184} y={349} fontSize={10} fill="var(--ni-ink)">
        {L.cards[1].barValue}
      </text>
      <text x={32} y={374} fontSize={10.5} fill="var(--ni-muted)">
        {L.verdict2}
      </text>
    </FigureFrame>
  )
}
