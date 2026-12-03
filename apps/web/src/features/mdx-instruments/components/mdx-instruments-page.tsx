'use client'

import { useLocale } from '@/src/i18n/client'
import {
  AgentTrace,
  Callout,
  Check,
  ClaimAudit,
  CostLatency,
  EvalScorecard,
  ModelFrontier,
  Predict,
  PromptDiff,
  RAGInspector,
  Sampling,
  Sketch,
  Term,
  TokenBudget,
} from '@/src/shared/components/mdx'

const zh = {
  kicker: '实验室 / 解释仪器',
  title: '解释，而不是装饰',
  intro:
    '这一页不是组件目录，而是十一个问题的答案：上下文预算、采样、评测失败、Agent 轨迹、成本延迟、Prompt 改动、幻觉审计、模型选型、检索质量、先猜后看和低风险自测。每个图都围绕一个具体判断，而不是一种图形。',
  meta: ['2026.12', '11 instruments', 'Night Instrument'],
  indexLabel: '本页仪器',
  note: '所有数字都是示意数据，用来展示图怎么读，不代表任何真实模型或产品。开启“减少动态效果”后，交互仍然可用。',
  termNote: '模型一次请求里能引用的全部文本，包括系统提示、工具定义、历史、检索内容和输出预留。',
  sections: {
    budget: {
      heading: 'TokenBudget',
      lead: '上下文窗口不是桶，是预算。增加工具、历史或检索片段，都会挤掉别的东西。',
      caption: '当总量超过窗口，先淘汰最早的历史轮次，再淘汰分数最低的检索片段。输出预留不能被挤掉。',
    },
    sampling: {
      heading: 'Sampling',
      lead: '温度不是“创造力”旋钮。它改变的是下一个 token 的概率分布；top-k 和 top-p 再决定哪些候选留下。',
      caption: '示意 logits，不是真实模型输出。拖动温度，观察分布变尖或变平，再点“采样”。',
    },
    eval: {
      heading: 'EvalScorecard',
      lead: '平均分可以通过，同时高严重度失败仍然存在。评测要回答的是“失败长什么样”，不是一个总分。',
      caption: '示意失败分类。切换到分布，点一个格子看具体失败样本。',
    },
    trace: {
      heading: 'AgentTrace',
      lead: 'Agent 的价值和风险都在轨迹里：计划、工具调用、观察、重试、回答。线性流程图表达不了重试和接管。',
      caption: '示意 trace。用方向键或上一项/下一项逐步查看；retry 和 human 是独立状态。',
    },
    cost: {
      heading: 'CostLatency',
      lead: '成本和时间不是同一个旋钮。小模型可能更便宜，但检索和 guard 的固定开销占比更高。',
      caption: '示意成本与延迟拆分。切换模型规格，比较 prefill、decode、检索和 guard 的占比。',
    },
    diff: {
      heading: 'PromptDiff',
      lead: 'Prompt 工程是编辑。并排两段话看不出改了什么；逐词 diff 才能看到新增的约束和删掉的退路。',
      caption: '词级 diff；token 数是估算，除非作者传入精确值。',
    },
    claims: {
      heading: 'ClaimAudit',
      lead: '幻觉不是一个总分，是逐条 claim 的支持状态。有支持、无支持、被反驳，需要分开看。',
      caption: '示意回答。点一条 claim 查看证据和来源；没有证据的 claim 应该被标出来，而不是藏在脚注里。',
    },
    frontier: {
      heading: 'ModelFrontier',
      lead: '模型选型不是“谁分最高”，而是在质量阈值下找最便宜的可接受模型。阈值是产品决策。',
      caption: '示意模型。拖动质量阈值，看看哪些模型合格、最便宜的合格模型是谁。',
    },
    rag: {
      heading: 'RAGInspector',
      lead: '检索错，答案就会错。把 query、召回片段、分数和最终回答放在一起，才能看出错在哪一步。',
      caption: '示意检索场景。切换 good / bad / no retrieval，点片段查看原文。',
    },
    predict: {
      heading: 'Predict',
      lead: '先让读者猜，再揭示真实值。猜错不是失败，是让读者带着自己的假设去读图。',
      caption: '示意曲线。拖动数据点，或聚焦后使用方向键；点“揭示真实值”看平均偏差。',
    },
    check: {
      heading: 'Check',
      lead: '低风险自测比“展开看看”更有效。先让读者 retrieval，再给解释。',
      caption: '示意题目。选一个答案，点“检查”；不记录分数。',
    },
    escape: {
      heading: 'Term + Sketch',
      lead: '不是所有东西都值得做成全局组件。行内术语用 Term；一次性的复杂互动用 Sketch 沙箱。',
      caption: 'Sketch 运行在 sandbox="allow-scripts" 的 iframe 里，不能读取本站 cookie、storage 或 DOM。',
    },
  },
}

const en: typeof zh = {
  kicker: 'Lab / Instruments',
  title: 'Explain, don’t decorate',
  intro:
    'This page is not a component catalogue. It is eleven answers to eleven questions: context budget, sampling, eval failures, agent traces, cost and latency, prompt edits, hallucination audits, model selection, retrieval quality, predict-before-reveal, and a low-stakes self-check. Each figure is built around a judgment, not a shape.',
  meta: ['2026.12', '11 instruments', 'Night Instrument'],
  indexLabel: 'On this page',
  note: 'All numbers are illustrative. They show how to read the figure, not what any real model or product does. With reduced motion enabled, every interaction still works.',
  termNote:
    'All the text a model can reference in one request: system prompt, tool definitions, history, retrieved context, and the output reserve.',
  sections: {
    budget: {
      heading: 'TokenBudget',
      lead: 'The context window is a budget, not a bucket. Tools, history, and retrieved chunks all compete for the same space.',
      caption:
        'When the total exceeds the window, the oldest turns go first, then the lowest-scoring chunks. The output reserve is protected.',
    },
    sampling: {
      heading: 'Sampling',
      lead: 'Temperature is not a creativity knob. It changes the next-token distribution; top-k and top-p decide which candidates survive.',
      caption:
        'Illustrative logits, not a real model. Drag the temperature, watch the distribution sharpen or flatten, then sample.',
    },
    eval: {
      heading: 'EvalScorecard',
      lead: 'An average can pass while high-severity failures remain. An eval should show the shape of failure, not just a score.',
      caption: 'Illustrative failure categories. Switch to the distribution and open a cell to read a sample.',
    },
    trace: {
      heading: 'AgentTrace',
      lead: 'An agent’s value and risk live in the trace: plan, tool call, observation, retry, answer. A linear flow cannot show retries or handoff.',
      caption:
        'Illustrative trace. Use the arrow keys or previous/next to step through; retry and human are separate states.',
    },
    cost: {
      heading: 'CostLatency',
      lead: 'Cost and time are not the same knob. A smaller model can be cheaper while fixed retrieval and guard costs dominate the request.',
      caption:
        'Illustrative cost and latency split. Switch model size and compare prefill, decode, retrieval, and guard.',
    },
    diff: {
      heading: 'PromptDiff',
      lead: 'Prompt engineering is editing. Two blocks side by side hide the edit; a word-level diff shows the new constraint and the removed escape hatch.',
      caption: 'Word-level diff. Token counts are estimates unless the author supplies exact values.',
    },
    claims: {
      heading: 'ClaimAudit',
      lead: 'Hallucination is not one score; it is a per-claim support state. Supported, unsupported, and contradicted need to be separated.',
      caption:
        'Illustrative answer. Open a claim to see its evidence and source; an unsupported claim should be visible, not buried in a footnote.',
    },
    frontier: {
      heading: 'ModelFrontier',
      lead: 'Model selection is not “who scores highest.” It is the cheapest model that clears the quality bar — and the bar is a product decision.',
      caption:
        'Illustrative models. Drag the quality threshold to see which models qualify and which is the cheapest one that does.',
    },
    rag: {
      heading: 'RAGInspector',
      lead: 'When retrieval is wrong, the answer is wrong. Keep the query, ranked chunks, scores, and final answer on one screen to see which step failed.',
      caption: 'Illustrative retrieval scenarios. Switch good / bad / no retrieval, and open a chunk to read it.',
    },
    predict: {
      heading: 'Predict',
      lead: 'Ask the reader to guess before revealing the data. Being wrong is not a failure; it makes the reader bring a hypothesis to the figure.',
      caption:
        'Illustrative curve. Drag the points, or focus one and use the arrow keys; reveal the actual series to see the mean error.',
    },
    check: {
      heading: 'Check',
      lead: 'Low-stakes retrieval practice beats “expand to see.” Ask the reader to retrieve first, then explain.',
      caption: 'Illustrative question. Choose an answer and check; nothing is stored.',
    },
    escape: {
      heading: 'Term + Sketch',
      lead: 'Not everything deserves a global component. Use Term for inline vocabulary; use a sandboxed Sketch for a one-off interactive.',
      caption:
        'Sketch runs in an iframe with sandbox="allow-scripts"; it cannot read the site’s cookies, storage, or DOM.',
    },
  },
}

const anchors = [
  { id: 'budget', label: 'TokenBudget' },
  { id: 'sampling', label: 'Sampling' },
  { id: 'eval', label: 'EvalScorecard' },
  { id: 'trace', label: 'AgentTrace' },
  { id: 'cost', label: 'CostLatency' },
  { id: 'diff', label: 'PromptDiff' },
  { id: 'claims', label: 'ClaimAudit' },
  { id: 'frontier', label: 'ModelFrontier' },
  { id: 'rag', label: 'RAGInspector' },
  { id: 'predict', label: 'Predict' },
  { id: 'check', label: 'Check' },
  { id: 'escape', label: 'Term + Sketch' },
] as const

export function MdxInstrumentsPage() {
  const locale = useLocale()
  const t = locale === 'zh' ? zh : en

  return (
    <div className="ni-page ni-article">
      <article>
        <header className="ni-article-head">
          <div className="ni-article-kicker">
            <span>{t.kicker}</span>
            <span>11 instruments</span>
          </div>
          <h1 className="ni-article-title">{t.title}</h1>
          <div className="ni-article-meta-row">
            <div className="ni-article-meta">
              {t.meta.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </header>

        <div className="ni-prose">
          <p>
            {t.intro} <Term note={t.termNote}>{locale === 'zh' ? '上下文窗口' : 'context window'}</Term>
          </p>
          <nav aria-label={t.indexLabel}>
            <strong>{t.indexLabel}:</strong>{' '}
            {anchors.map((anchor, index) => (
              <span key={anchor.id}>
                {index > 0 ? ' / ' : null}
                <a href={`#${anchor.id}`}>{anchor.label}</a>
              </span>
            ))}
          </nav>

          <Callout type="tip">
            <p>{t.note}</p>
          </Callout>

          <h2 id="budget">{t.sections.budget.heading}</h2>
          <p>{t.sections.budget.lead}</p>
          <TokenBudget
            label={t.sections.budget.heading}
            caption={t.sections.budget.caption}
            kicker="Fig. 01 / Budget"
            title="A 20k window under pressure"
            limit={20000}
            system={1200}
            tools={800}
            outputReserve={4000}
            history={[
              { label: 'Turn 1', tokens: 900 },
              { label: 'Turn 2', tokens: 1200 },
              { label: 'Turn 3', tokens: 700 },
              { label: 'Turn 4', tokens: 1500 },
              { label: 'Turn 5', tokens: 1100 },
              { label: 'Turn 6', tokens: 800 },
            ]}
            retrieval={[
              { label: 'Policy v3 / 4.2', tokens: 3200, score: 0.91 },
              { label: 'Policy v3 / 4.4', tokens: 2800, score: 0.87 },
              { label: 'Order history', tokens: 2400, score: 0.82 },
              { label: 'FAQ / refunds', tokens: 1900, score: 0.74 },
              { label: 'Blog / support', tokens: 1200, score: 0.61 },
            ]}
          />

          <h2 id="sampling">{t.sections.sampling.heading}</h2>
          <p>{t.sections.sampling.lead}</p>
          <Sampling
            label={t.sections.sampling.heading}
            caption={t.sections.sampling.caption}
            kicker="Fig. 02 / Sampling"
            title="The next token, after temperature"
            candidates={[
              { token: 'mat', logit: 3.2 },
              { token: 'floor', logit: 2.1 },
              { token: 'sofa', logit: 1.4 },
              { token: 'table', logit: 0.8 },
              { token: 'chair', logit: 0.2 },
              { token: 'lamp', logit: -0.6 },
            ]}
            defaultTemperature={0.8}
            defaultTopP={0.92}
          />

          <h2 id="eval">{t.sections.eval.heading}</h2>
          <p>{t.sections.eval.lead}</p>
          <EvalScorecard
            label={t.sections.eval.heading}
            caption={t.sections.eval.caption}
            kicker="Fig. 03 / Eval"
            title="86 average, six high-severity failures"
            average={86}
            threshold={80}
            defaultView="distribution"
            cases={[
              { category: 'Retrieval', severity: 'high', count: 4, example: 'Answered from an outdated policy chunk.' },
              { category: 'Retrieval', severity: 'medium', count: 7 },
              {
                category: 'Tool use',
                severity: 'high',
                count: 2,
                example: 'Called the refund API without an order id.',
              },
              { category: 'Tool use', severity: 'medium', count: 5 },
              { category: 'Formatting', severity: 'low', count: 12 },
              { category: 'Refusal', severity: 'low', count: 3 },
            ]}
          />

          <h2 id="trace">{t.sections.trace.heading}</h2>
          <p>{t.sections.trace.lead}</p>
          <AgentTrace
            label={t.sections.trace.heading}
            caption={t.sections.trace.caption}
            kicker="Fig. 04 / Trace"
            title="A refund request, with one timeout"
            steps={[
              {
                type: 'Plan',
                title: 'Decompose the request',
                detail: 'Check the order, then the refund policy, then answer.',
                duration: '320ms',
                tokens: 480,
              },
              {
                type: 'Tool',
                title: 'lookup_order',
                detail: 'order_id=… → status=delivered, delivered_at=2026-11-24',
                duration: '180ms',
                tokens: 120,
              },
              {
                type: 'Observation',
                title: 'The order was delivered last week',
                detail: 'The refund window is still open.',
              },
              {
                type: 'Tool',
                title: 'check_refund_policy',
                detail: 'First call timed out; retrying with a smaller payload.',
                duration: '900ms',
                tokens: 90,
                status: 'retry',
              },
              {
                type: 'Tool',
                title: 'check_refund_policy',
                detail: 'Policy v3 → eligible within 30 days.',
                duration: '210ms',
                tokens: 160,
              },
              {
                type: 'Answer',
                title: 'Offer the refund and cite the policy',
                detail: 'Cite Policy v3 / 4.2 and the 30-day window.',
                duration: '600ms',
                tokens: 320,
              },
            ]}
          />

          <h2 id="cost">{t.sections.cost.heading}</h2>
          <p>{t.sections.cost.lead}</p>
          <CostLatency
            label={t.sections.cost.heading}
            caption={t.sections.cost.caption}
            kicker="Fig. 05 / Cost"
            title="One request, two model sizes"
            scenarios={[
              {
                name: 'Small model',
                segments: [
                  { label: 'Network', cost: 0.00002, latency: 0.08 },
                  { label: 'Retrieval', cost: 0.00001, latency: 0.12 },
                  { label: 'Prefill', cost: 0.00008, latency: 0.18, tone: 'mint' },
                  { label: 'Decode', cost: 0.00018, latency: 0.9, tone: 'amber' },
                  { label: 'Guard', cost: 0.00001, latency: 0.05 },
                ],
                p95: 1.62,
              },
              {
                name: 'Large model',
                segments: [
                  { label: 'Network', cost: 0.00002, latency: 0.08 },
                  { label: 'Retrieval', cost: 0.00001, latency: 0.12 },
                  { label: 'Prefill', cost: 0.0006, latency: 0.42, tone: 'mint' },
                  { label: 'Decode', cost: 0.0024, latency: 2.4, tone: 'amber' },
                  { label: 'Guard', cost: 0.00002, latency: 0.06 },
                ],
                p95: 4.2,
              },
            ]}
          />

          <h2 id="diff">{t.sections.diff.heading}</h2>
          <p>{t.sections.diff.lead}</p>
          <PromptDiff
            label={t.sections.diff.heading}
            caption={t.sections.diff.caption}
            kicker="Fig. 06 / Diff"
            title="From a general assistant to a support policy"
            before="You are a helpful assistant. Answer the user's question using the retrieved context. If you are not sure, say so."
            after="You are a support assistant. Answer only from the retrieved policy. Cite the policy section. If the policy does not cover the case, say you don't know and offer a human handoff."
          />

          <h2 id="claims">{t.sections.claims.heading}</h2>
          <p>{t.sections.claims.lead}</p>
          <ClaimAudit
            label={t.sections.claims.heading}
            caption={t.sections.claims.caption}
            kicker="Fig. 07 / Claims"
            title="A confident answer, audited"
            claims={[
              {
                text: 'The refund window is 30 days.',
                status: 'supported',
                evidence: 'Policy v3, section 4.2: refunds within 30 days of delivery.',
                source: 'Policy v3 / 4.2',
              },
              {
                text: "The customer's order was delivered last week.",
                status: 'supported',
                evidence: 'Order lookup returned delivered_at=2026-11-24.',
                source: 'Order service',
              },
              {
                text: 'Refunds are available for digital goods.',
                status: 'contradicted',
                evidence: 'Policy v3, section 4.4 excludes digital goods unless unused.',
                source: 'Policy v3 / 4.4',
              },
              {
                text: 'The agent can issue the refund immediately.',
                status: 'unsupported',
                evidence: 'No tool call succeeded; the refund API requires a human approval step.',
                source: 'Agent trace',
              },
            ]}
          />

          <h2 id="frontier">{t.sections.frontier.heading}</h2>
          <p>{t.sections.frontier.lead}</p>
          <ModelFrontier
            label={t.sections.frontier.heading}
            caption={t.sections.frontier.caption}
            kicker="Fig. 08 / Frontier"
            title="Quality is a threshold, not a ranking"
            defaultThreshold={80}
            models={[
              { name: 'Small', quality: 72, cost: 0.15 },
              { name: 'Open', quality: 78, cost: 0.25, tone: 'mint' },
              { name: 'Fast', quality: 80, cost: 0.35, tone: 'mint' },
              { name: 'Mid', quality: 84, cost: 0.6, tone: 'mint' },
              { name: 'Large', quality: 92, cost: 3.0, tone: 'amber' },
              { name: 'Legacy', quality: 68, cost: 0.1, tone: 'neutral' },
            ]}
          />

          <h2 id="rag">{t.sections.rag.heading}</h2>
          <p>{t.sections.rag.lead}</p>
          <RAGInspector
            label={t.sections.rag.heading}
            caption={t.sections.rag.caption}
            kicker="Fig. 09 / Retrieval"
            title="The same question, three retrieval outcomes"
            scenarios={[
              {
                name: 'Good retrieval',
                query: 'Can I refund a digital gift card?',
                chunks: [
                  {
                    label: 'Policy v3 / 4.4',
                    score: 0.94,
                    used: true,
                    text: 'Digital gift cards are non-refundable unless unused.',
                  },
                  {
                    label: 'Policy v3 / 4.2',
                    score: 0.81,
                    used: true,
                    text: 'Refunds are available within 30 days of delivery.',
                  },
                  { label: 'FAQ / gift cards', score: 0.62, used: false, text: 'Gift cards can be resold.' },
                ],
                answer: 'No. Digital gift cards are non-refundable unless unused (Policy v3, 4.4).',
              },
              {
                name: 'Bad retrieval',
                query: 'Can I refund a digital gift card?',
                chunks: [
                  { label: 'Blog / refunds', score: 0.71, used: true, text: 'Refunds are easy and fast.' },
                  { label: 'Policy v2 / 4.2', score: 0.68, used: true, text: 'Refunds are available within 14 days.' },
                  { label: 'FAQ / gift cards', score: 0.61, used: true, text: 'Gift cards can be resold.' },
                ],
                answer: 'Yes, you can refund it within 14 days.',
                note: 'Wrong policy version and an irrelevant blog post.',
              },
              {
                name: 'No retrieval',
                query: 'Can I refund a digital gift card?',
                chunks: [],
                answer: 'I think gift cards are refundable, but I am not sure.',
                note: 'No source; the answer is a guess.',
              },
            ]}
          />

          <h2 id="predict">{t.sections.predict.heading}</h2>
          <p>{t.sections.predict.lead}</p>
          <Predict
            label={t.sections.predict.heading}
            caption={t.sections.predict.caption}
            kicker="Fig. 10 / Predict"
            title="Guess the scaling curve before you see it"
            xLabel="Scale →"
            yLabel="Loss ↓"
            points={[
              { x: 0.1, y: 0.85, label: '10M' },
              { x: 0.35, y: 0.55 },
              { x: 0.6, y: 0.38 },
              { x: 0.85, y: 0.3 },
              { x: 1, y: 0.24, label: '1B' },
            ]}
          />

          <h2 id="check">{t.sections.check.heading}</h2>
          <p>{t.sections.check.lead}</p>
          <Check
            label={t.sections.check.heading}
            caption={t.sections.check.caption}
            kicker="Fig. 11 / Check"
            title="Before you ship a 92% average"
            question="A team reports 92% average accuracy. What should you ask before shipping?"
            options={[
              {
                text: 'How large is the test set?',
                explanation: 'Sample size matters, but it is not the first question when the failure shape is unknown.',
              },
              {
                text: 'What does the 8% failure look like, and is any of it high severity?',
                correct: true,
                explanation:
                  'A pass rate hides the failure distribution. Start with the failures, their severity, and whether they cluster.',
              },
              {
                text: 'Which model has the highest public benchmark score?',
                explanation: 'A public benchmark is not your task distribution.',
              },
              {
                text: 'Can we increase the temperature?',
                explanation: 'Sampling temperature is a product decision, not an eval substitute.',
              },
            ]}
          />

          <h2 id="escape">{t.sections.escape.heading}</h2>
          <p>{t.sections.escape.lead}</p>
          <Sketch
            src="/sketches/tokenizer.html"
            title="Tokenizer sketch"
            label="A sandboxed tokenizer sketch"
            caption={t.sections.escape.caption}
            kicker="Fig. 12 / Sketch"
            figureTitle="A one-off tokenizer, isolated in an iframe"
            height={360}
          />
        </div>
      </article>
    </div>
  )
}
