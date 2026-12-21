import { ArrowDefs, FigureFrame, arrowUrl, tr, type FigureLang } from './frame'

/**
 * Article figures for llm-hallucination-rag-guide.
 *
 * 1. HallucRagRecallFunnelFigure — the Section 3.3 worked example drawn to scale:
 *    240 questions → 180 answerable → 162 recalled (recall@20 90.0%) → 144 in the top 5
 *    (recall@5 80.0%, 88.9% of candidates) → 144 in context → 72.0% end-to-end ceiling.
 * 2. HallucRagAttributionFigure — the four attribution stages, what is lost at each stage,
 *    the fix direction, and the intermediate logs each branch needs.
 */

export function HallucRagRecallFunnelFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '召回漏斗',
      title: '240 道题沿检索链路少掉 36 道：72.0% 的端到端上界从哪来',
      label:
        '按题数等比例画出的召回漏斗：240 道评测题分为 180 道可回答与 60 道无答案或冲突；可回答题中 162 道进入 recall@20（90.0%），流失 18 道；重排后 144 道进入前 5（80.0%，前 20 内保留 88.9%），再流失 18 道；组装后 144 道留在上下文（80.0%）；条件正确率 90.0% 时端到端正确率上界为 80.0% × 90.0% = 72.0%',
      caption:
        '每道题占 3 个画布单位，按 3.3 节的参数算例展开：240 道评估题里 180 道有明确依据段落，其中 162 道进入 recall@20 候选（90.0%），重排后 144 道进入前 5（80.0%）；前 5 从后 20 个候选中选出，所以在已进候选的条件下保留率为 88.9%。两处各丢 18 道，属于不同批次的题：前一处查语料、切分、嵌入、过滤与改写，后一处查重排截断、打分与 k 值。假设预算足够、组装未截断，上下文包含率保持 80.0%，再乘以条件正确率 90.0%，端到端正确率上界为 72.0%；60 道无答案或冲突题不进这条漏斗，拒答正确率单独统计。',
      rows: ['评测集', 'recall@20', 'rerank top-5', '组装上下文', '生成'],
      step1: '240 道评测题：180 道有明确依据段落，60 道为无答案或资料冲突',
      bar1a: '可回答 180 题',
      bar1b: '无答案 / 冲突 60',
      step2: 'recall@20：正确块进入前 20 个候选的是 162 题（162 ÷ 180 = 90.0%）',
      bar2: '162 题进入候选',
      lost2a: '丢失 18 题（10.0%）',
      lost2b: '语料、切分、嵌入、过滤或改写',
      step3: 'rerank → top-5：重排后进入前 5 的是 144 题（144 ÷ 180 = 80.0%）',
      bar3: '144 题进入前 5',
      lost3a: '再丢 18 题（前 20 内保留 88.9%）',
      lost3b: '重排输入截断、打分异常或 k 值过小',
      lost3c: '与上一批 18 题不是同一批',
      step4: '组装：144 题留在最终上下文（上下文包含率 80.0%，假设预算足够）',
      bar4: '144 题留在上下文 · 本算例无额外损失',
      cutA: '若预算不足会在此截断：',
      cutB: '查 Token 预算、去重、位置、历史占用',
      step5: '生成：正确块已在上下文时，条件正确率 90.0%',
      bar5: '≈ 129.6 题答对',
      ceiling: '端到端正确率上界',
      ceilingMath: '80.0% × 90.0% = 72.0%（129.6/180）',
      foot1: '60 道无答案或冲突题不进入这条漏斗，拒答正确率单独统计。',
      foot2: '四段中间产物都要留存：查询改写、候选与分数、重排顺序、最终上下文，才能按链路归因。',
    },
    {
      kicker: 'Recall funnel',
      title: '240 questions lose 36 along retrieval: where the 72.0% ceiling comes from',
      label:
        'A recall funnel drawn to scale by question count: 240 evaluation questions split into 180 answerable and 60 no-answer or conflicting; 162 answerable questions enter recall@20 (90.0%), losing 18; after reranking 144 reach the top 5 (80.0%, 88.9% of candidates), losing 18 more; assembly keeps 144 in context (80.0%); with conditional accuracy 90.0% the end-to-end accuracy ceiling is 80.0% × 90.0% = 72.0%',
      caption:
        'At 3 canvas units per question, the funnel follows the Section 3.3 worked example: of 240 evaluation questions, 180 have a gold paragraph; 162 enter the recall@20 candidates (90.0%) and 144 reach the top 5 after reranking (80.0%). The top 5 is chosen from the 20 candidates, so 88.9% of candidates are kept. Two groups of 18 are lost, and they are different questions: the first loss points to corpus, chunking, embeddings, filters and rewriting; the second to rerank truncation, scoring and k. With the budget assumed sufficient and no truncation at assembly, context inclusion stays 80.0%; multiplying by 90.0% conditional accuracy gives a 72.0% end-to-end ceiling. The 60 no-answer or conflicting questions sit outside the funnel and are counted in refusal accuracy.',
      rows: ['Eval set', 'recall@20', 'rerank top-5', 'Assemble', 'Generate'],
      step1: '240 evaluation questions: 180 answerable with a gold chunk, 60 no-answer or conflicting',
      bar1a: '180 answerable',
      bar1b: '60 no-answer / conflict',
      step2: 'recall@20: the right chunk enters the top 20 for 162 questions (162 ÷ 180 = 90.0%)',
      bar2: '162 in candidates',
      lost2a: '18 lost (10.0%)',
      lost2b: 'corpus, chunk, embedding, filters',
      step3: 'rerank → top-5: 144 questions reach the top 5 after reranking (144 ÷ 180 = 80.0%)',
      bar3: '144 in the top 5',
      lost3a: '18 more lost (88.9% kept in top 20)',
      lost3b: 'rerank input cut, scoring, small k',
      lost3c: 'not the same 18 as above',
      step4: 'assemble: 144 questions stay in the final context (inclusion 80.0%, budget assumed sufficient)',
      bar4: '144 stay in context · no extra loss here',
      cutA: 'If the budget falls short:',
      cutB: 'check budget, dedupe, position',
      step5: 'generate: with the right chunk in context, conditional accuracy is 90.0%',
      bar5: '≈ 129.6 correct',
      ceiling: 'End-to-end accuracy upper bound',
      ceilingMath: '80.0% × 90.0% = 72.0% (129.6/180)',
      foot1:
        'The 60 no-answer or conflicting questions sit outside this funnel; refusal accuracy is reported separately.',
      foot2: "Keep every stage's artifacts: rewrite, candidates and scores, rerank order, final context.",
    },
  )

  const barY = [44, 108, 172, 236, 300]
  const labelY = [60, 124, 188, 252, 316]

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={396}>
      <text x={120} y={36} fontSize={10.5} fill="var(--ni-ink)">
        {L.step1}
      </text>
      <rect
        x={120}
        y={barY[0]}
        width={540}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <rect
        x={660}
        y={barY[0]}
        width={180}
        height={24}
        fill="var(--ni-muted)"
        fillOpacity={0.16}
        stroke="var(--ni-muted)"
        strokeOpacity={0.5}
      />
      <text x={390} y={labelY[0]} textAnchor="middle" fontSize={10.8} fill="var(--ni-ink)">
        {L.bar1a}
      </text>
      <text x={750} y={labelY[0]} textAnchor="middle" fontSize={10.8} fill="var(--ni-ink)">
        {L.bar1b}
      </text>

      <text x={120} y={100} fontSize={10.5} fill="var(--ni-ink)">
        {L.step2}
      </text>
      <rect
        x={120}
        y={barY[1]}
        width={486}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <rect
        x={606}
        y={barY[1]}
        width={54}
        height={24}
        fill="var(--ni-red)"
        fillOpacity={0.16}
        stroke="var(--ni-red)"
        strokeOpacity={0.6}
      />
      <text x={363} y={labelY[1]} textAnchor="middle" fontSize={10.8} fill="var(--ni-ink)">
        {L.bar2}
      </text>
      <text x={674} y={117} fontSize={10.5} fill="var(--ni-red)">
        {L.lost2a}
      </text>
      <text x={674} y={131} fontSize={9.6} fill="var(--ni-muted)">
        {L.lost2b}
      </text>

      <text x={120} y={164} fontSize={10.5} fill="var(--ni-ink)">
        {L.step3}
      </text>
      <rect
        x={120}
        y={barY[2]}
        width={432}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <rect
        x={552}
        y={barY[2]}
        width={54}
        height={24}
        fill="var(--ni-red)"
        fillOpacity={0.16}
        stroke="var(--ni-red)"
        strokeOpacity={0.6}
      />
      <text x={336} y={labelY[2]} textAnchor="middle" fontSize={10.8} fill="var(--ni-ink)">
        {L.bar3}
      </text>
      <text x={674} y={180} fontSize={10.5} fill="var(--ni-red)">
        {L.lost3a}
      </text>
      <text x={674} y={194} fontSize={9.6} fill="var(--ni-muted)">
        {L.lost3b}
      </text>
      <text x={674} y={208} fontSize={9.6} fill="var(--ni-muted)">
        {L.lost3c}
      </text>

      <text x={120} y={228} fontSize={10.5} fill="var(--ni-ink)">
        {L.step4}
      </text>
      <rect
        x={120}
        y={barY[3]}
        width={432}
        height={24}
        fill="var(--ni-amber)"
        fillOpacity={0.16}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <text x={336} y={labelY[3]} textAnchor="middle" fontSize={10.8} fill="var(--ni-ink)">
        {L.bar4}
      </text>
      <text x={674} y={245} fontSize={9.8} fill="var(--ni-ink)">
        {L.cutA}
      </text>
      <text x={674} y={259} fontSize={9.6} fill="var(--ni-muted)">
        {L.cutB}
      </text>

      <text x={120} y={292} fontSize={10.5} fill="var(--ni-ink)">
        {L.step5}
      </text>
      <rect
        x={120}
        y={barY[4]}
        width={388.8}
        height={24}
        fill="var(--ni-mint)"
        fillOpacity={0.24}
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <rect
        x={508.8}
        y={barY[4]}
        width={43.2}
        height={24}
        fill="var(--ni-amber)"
        fillOpacity={0.28}
        stroke="var(--ni-amber)"
        strokeOpacity={0.6}
      />
      <text x={314} y={labelY[4]} textAnchor="middle" fontSize={10.8} fill="var(--ni-ink)">
        {L.bar5}
      </text>
      <rect
        x={570}
        y={282}
        width={300}
        height={58}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.6}
      />
      <text x={720} y={303} textAnchor="middle" fontSize={10.4} fill="var(--ni-ink)">
        {L.ceiling}
      </text>
      <text x={720} y={324} textAnchor="middle" fontSize={10.4} fill="var(--ni-mint)" className="art-fig-mono">
        {L.ceilingMath}
      </text>

      {L.rows.map((row, index) => (
        <text
          key={row}
          x={108}
          y={labelY[index]}
          textAnchor="end"
          fontSize={10.2}
          fill="var(--ni-muted)"
          className={index === 1 || index === 2 ? 'art-fig-mono' : undefined}
        >
          {row}
        </text>
      ))}

      <text x={16} y={356} fontSize={10} fill="var(--ni-muted)">
        {L.foot1}
      </text>
      <text x={16} y={372} fontSize={10} fill="var(--ni-muted)">
        {L.foot2}
      </text>
    </FigureFrame>
  )
}

export function HallucRagAttributionFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '错误归因',
      title: '一条错答从召回查到生成：每一段丢在哪、查什么、留什么日志',
      label:
        '沿召回候选、重排前 k、组装上下文、生成与引用四段检查一条错答：召回段未进候选时查语料、切分、嵌入、过滤与改写；重排段未进前 k 时查输入截断、k 值与打分；组装段被截断或挤掉时查 Token 预算、去重、位置与历史占用；仍在上下文却结果不对时分有引用但结论错与未引用却作答；底部列出每段要留的中间日志，并说明同一错答命中多个分叉时先修更靠前的一环',
      caption:
        '检查顺序沿链路从前往后固定：第一步看正确依据是否在语料中并进入过滤后的召回候选，第二步看进入候选的块是否通过重排进入前 k，第三步看前 k 的块是否留在最终上下文，第四步看模型有正确块时是否引用它并得出正确结论。每个分叉都对应一类修复方向和一组必须保留的日志字段；同一错答若同时命中多个分叉，先修更靠前的一环，修复后把该错答加入回归集，用同一组中间日志验证。',
      root: '一条错答 + 当时保留的中间结果 → 沿链路从前往后，逐段判断在哪一步丢失',
      headers: ['01 召回候选', '02 重排前 k', '03 组装上下文', '04 生成与引用'],
      questions: [
        ['正确段落在', '召回候选里吗？'],
        ['它通过重排', '进入前 k 了吗？'],
        ['组装之后仍', '留在上下文里吗？'],
        ['有正确块时', '引用了并答对吗？'],
      ],
      pass: ['在候选', '进前 k', '仍保留'],
      no: '否',
      lost: [
        {
          title: '丢失：未进召回候选',
          checks: ['语料缺少对应段落', '切分把答案拆散', '嵌入失配、过滤误排', '查询改写带偏'],
          fix: '→ 补语料、调切分与嵌入',
        },
        {
          title: '丢失：未进前 k',
          checks: ['重排输入被截断', 'k 值过小', '重排分数异常'],
          fix: '→ 查重排器输入与 k 值',
        },
        {
          title: '丢失：被截断或挤掉',
          checks: ['Token 预算不足', '去重误删或位置截断', '历史消息占用过多'],
          fix: '→ 查预算、去重与位置',
        },
      ],
      fourth: {
        title: '仍在上下文，但结果不对',
        subA: '有引用但结论错',
        noteA: '查理解、推理与引用支持性',
        subB: '未引用却自由作答',
        noteB: '查提示约束与拒答阈值',
      },
      logsTitle: '每个分叉需要留下的中间日志',
      logs: [
        ['候选 ID 与排名', '查询改写结果', '过滤前后候选数'],
        ['重排输入与截断', '重排分数与排名', '最终 k 值'],
        ['最终上下文分块列表', 'Token 预算与位置', '历史消息占用'],
        ['模型输出与引用', '引用校验结果', '提示与模型版本'],
      ],
      notes: [
        '若同一错答同时落在多个分叉，先修更靠前的一环；修复后把该错答加入回归集，用同一组中间日志验证。',
        '没有这些中间记录，团队只能复现问题，难以判断问题发生在哪一段。',
      ],
    },
    {
      kicker: 'Attribution',
      title: 'One wrong answer from recall to generation: what dropped, what to check, what to log',
      label:
        'Check one wrong answer across four stages: recall candidates, rerank top-k, assembled context, generation and citations. A chunk missing from recall points to corpus, chunking, embeddings, filters and rewriting; missing from the top k points to reranker input truncation, k and scores; truncated or squeezed out at assembly points to token budget, dedupe, position and history; still in context but wrong splits into cited but wrong and answered without citing; the bottom lists the intermediate logs each stage needs and notes that the earlier stage is fixed first when one answer hits several branches',
      caption:
        'The inspection order is fixed from front to back: first check whether the supporting paragraph exists in the corpus and enters the filtered recall candidates; then whether the recalled chunk passes reranking into the top k; then whether the top-k chunk stays in the final context; finally whether the model cites the chunk and reaches the right conclusion. Every branch maps to a fix direction and a set of log fields that must be kept. If one wrong answer hits several branches, fix the earlier stage first, then add the answer to the regression suite and verify with the same intermediate logs.',
      root: 'One wrong answer + the intermediate results kept at the time → check the pipeline front to back',
      headers: ['01 Recall', '02 Rerank top-k', '03 Assemble', '04 Generate'],
      questions: [
        ['Is the right chunk', 'in the recall candidates?'],
        ['Did it pass rerank', 'into the top k?'],
        ['Is it still in the', 'assembled context?'],
        ['With the chunk there,', 'does it cite and answer?'],
      ],
      pass: ['found', 'top-k', 'kept'],
      no: 'No',
      lost: [
        {
          title: 'Lost: not recalled',
          checks: [
            'Corpus lacks paragraph',
            'Chunking splits the answer',
            'Embedding miss, bad filter',
            'Rewrite steered it off',
          ],
          fix: '→ cover docs, tune chunks',
        },
        {
          title: 'Lost: outside top-k',
          checks: ['Reranker input truncated', 'k is too small', 'Reranker score abnormal'],
          fix: '→ check rerank input and k',
        },
        {
          title: 'Lost: cut or squeezed',
          checks: ['Token budget too small', 'Dedupe or position cut', 'History fills the window'],
          fix: '→ check budget and order',
        },
      ],
      fourth: {
        title: 'In context, wrong result',
        subA: 'Cited, wrong conclusion',
        noteA: 'Check reasoning and support',
        subB: 'Uncited free answer',
        noteB: 'Check prompt and refusal bar',
      },
      logsTitle: 'Intermediate logs each branch needs',
      logs: [
        ['Candidate IDs and ranks', 'Query rewrite output', 'Counts before/after filter'],
        ['Reranker input, cut', 'Rerank scores and ranks', 'Final k value'],
        ['Final context chunk list', 'Token budget, position', 'History messages used'],
        ['Model output, citations', 'Citation validation', 'Prompt and model version'],
      ],
      notes: [
        'If one wrong answer hits several branches, fix the earlier stage first; add it to the regression suite and verify with the same logs.',
        'Without these intermediate records, a team can reproduce the problem but cannot locate the stage.',
      ],
    },
  )

  const colX = [16, 239, 462, 685]

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={492}>
      <ArrowDefs id="halluc-rag-attr" />

      <rect x={16} y={18} width={868} height={28} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={450} y={36} textAnchor="middle" fontSize={11} fill="var(--ni-ink)">
        {L.root}
      </text>

      {L.headers.map((header, index) => {
        const x = colX[index]
        return (
          <g key={header}>
            <rect x={x} y={58} width={183} height={30} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={x + 91.5} y={77} textAnchor="middle" fontSize={12.2} fontWeight={500} fill="var(--ni-ink)">
              {header}
            </text>
            <rect x={x} y={100} width={183} height={48} fill="var(--ni-bg)" stroke="var(--ni-line-2)" />
            {L.questions[index].map((line, lineIndex) => (
              <text
                key={line}
                x={x + 91.5}
                y={120 + lineIndex * 16}
                textAnchor="middle"
                fontSize={10.3}
                fill="var(--ni-ink)"
              >
                {line}
              </text>
            ))}
            {index < 3 ? (
              <>
                <line
                  x1={x + 185}
                  y1={124}
                  x2={x + 237}
                  y2={124}
                  stroke="var(--ni-mint)"
                  strokeWidth={1.15}
                  markerEnd={arrowUrl('halluc-rag-attr', 'mint')}
                />
                <text x={x + 203} y={114} textAnchor="middle" fontSize={9.6} fill="var(--ni-mint)">
                  {L.pass[index]}
                </text>
              </>
            ) : null}
            <line
              x1={x + 91.5}
              y1={148}
              x2={x + 91.5}
              y2={182}
              stroke="var(--ni-red)"
              strokeWidth={1.15}
              markerEnd={arrowUrl('halluc-rag-attr', 'red')}
            />
            <text x={x + 100} y={170} fontSize={9.6} fill="var(--ni-red)">
              {L.no}
            </text>
          </g>
        )
      })}

      {L.lost.map((item, index) => {
        const x = colX[index]
        return (
          <g key={item.title}>
            <rect
              x={x}
              y={186}
              width={183}
              height={122}
              fill="var(--ni-bg)"
              stroke="var(--ni-red)"
              strokeOpacity={0.5}
            />
            <text x={x + 14} y={208} fontSize={10.8} fontWeight={500} fill="var(--ni-red)">
              {item.title}
            </text>
            {item.checks.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={230 + lineIndex * 15} fontSize={9.7} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
            <text x={x + 14} y={294} fontSize={9.6} fill="var(--ni-mint)">
              {item.fix}
            </text>
          </g>
        )
      })}

      <g>
        <rect
          x={colX[3]}
          y={186}
          width={183}
          height={122}
          fill="var(--ni-bg)"
          stroke="var(--ni-amber)"
          strokeOpacity={0.6}
        />
        <text x={colX[3] + 14} y={208} fontSize={10.8} fontWeight={500} fill="var(--ni-amber)">
          {L.fourth.title}
        </text>
        <text x={colX[3] + 14} y={234} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
          {L.fourth.subA}
        </text>
        <text x={colX[3] + 14} y={250} fontSize={9.6} fill="var(--ni-muted)">
          {L.fourth.noteA}
        </text>
        <line x1={colX[3] + 14} y1={262} x2={colX[3] + 169} y2={262} stroke="var(--ni-line-2)" />
        <text x={colX[3] + 14} y={280} fontSize={10.2} fontWeight={500} fill="var(--ni-ink)">
          {L.fourth.subB}
        </text>
        <text x={colX[3] + 14} y={296} fontSize={9.6} fill="var(--ni-muted)">
          {L.fourth.noteB}
        </text>
      </g>

      <text x={16} y={338} fontSize={10.5} fill="var(--ni-ink)">
        {L.logsTitle}
      </text>
      {L.logs.map((lines, index) => {
        const x = colX[index]
        return (
          <g key={lines[0]}>
            <rect x={x} y={350} width={183} height={76} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            {lines.map((line, lineIndex) => (
              <text key={line} x={x + 14} y={374 + lineIndex * 16} fontSize={9.6} fill="var(--ni-muted)">
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={16} y={452} fontSize={10.2} fill="var(--ni-muted)">
        {L.notes[0]}
      </text>
      <text x={16} y={470} fontSize={10.2} fill="var(--ni-muted)">
        {L.notes[1]}
      </text>
    </FigureFrame>
  )
}
