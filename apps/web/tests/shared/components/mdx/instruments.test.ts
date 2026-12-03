import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/src/i18n/client', () => ({
  useTranslations: () => {
    const t = (key: string) => key
    return Object.assign(t, {
      raw: () => undefined,
      has: () => true,
    })
  },
}))

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element)

describe('MDX instruments', () => {
  it('renders a token budget, its total and the over-window state', async () => {
    const { TokenBudget } = await import('@/src/shared/components/mdx/token-budget')

    const html = render(
      h(TokenBudget, {
        label: 'Context budget',
        limit: 1000,
        system: 200,
        tools: 100,
        outputReserve: 200,
        history: [
          { label: 'T1', tokens: 300 },
          { label: 'T2', tokens: 400 },
        ],
        retrieval: [{ label: 'C1', tokens: 500, score: 0.9 }],
      }),
    )

    expect(html).toContain('1,700')
    expect(html).toContain('overWindow')
    expect(html).toContain('Context budget')
    expect(html).toContain('retrievedContext')
    expect(html).toContain('500')
  })

  it('computes a temperature-shaped distribution and keeps top-k candidates', async () => {
    const { samplingDistribution } = await import('@/src/shared/components/mdx/instruments/math')

    const distribution = samplingDistribution(
      [
        { token: 'a', logit: 3 },
        { token: 'b', logit: 2 },
        { token: 'c', logit: 1 },
      ],
      0.8,
      2,
      1,
    )

    expect(distribution.base[0]).toBeGreaterThan(distribution.base[1])
    expect(distribution.kept[0]).toBeGreaterThan(distribution.kept[1])
    expect(distribution.kept[2]).toBe(0)
    expect(distribution.kept[0] + distribution.kept[1]).toBeCloseTo(1, 5)
  })

  it('renders sampling candidates and a hidden data table', async () => {
    const { Sampling } = await import('@/src/shared/components/mdx/sampling')

    const html = render(
      h(Sampling, {
        label: 'Sampling',
        candidates: [
          { token: 'mat', logit: 3 },
          { token: 'floor', logit: 2 },
          { token: 'sofa', logit: 1 },
        ],
      }),
    )

    expect(html).toContain('mat')
    expect(html).toContain('floor')
    expect(html).toContain('mdx-sampling-track')
    expect(html).toContain('Probability')
  })

  it('renders the eval average warning and the failure distribution', async () => {
    const { EvalScorecard } = await import('@/src/shared/components/mdx/eval-scorecard')

    const cases = [
      { category: 'Retrieval', severity: 'high' as const, count: 4, example: 'Old policy' },
      { category: 'Formatting', severity: 'low' as const, count: 12 },
    ]

    const averageHtml = render(
      h(EvalScorecard, {
        label: 'Eval',
        average: 86,
        threshold: 80,
        cases,
      }),
    )
    expect(averageHtml).toContain('86')
    expect(averageHtml).toContain('averageHidesHigh')

    const distributionHtml = render(
      h(EvalScorecard, {
        label: 'Eval',
        average: 86,
        threshold: 80,
        defaultView: 'distribution',
        cases,
      }),
    )
    expect(distributionHtml).toContain('Retrieval')
    expect(distributionHtml).toContain('Old policy')
    expect(distributionHtml).toContain('severity_high')
  })

  it('renders an agent trace with the active step and token counts', async () => {
    const { AgentTrace } = await import('@/src/shared/components/mdx/agent-trace')

    const html = render(
      h(AgentTrace, {
        label: 'Trace',
        steps: [
          { type: 'Plan', title: 'Decompose', duration: '320ms', tokens: 480 },
          { type: 'Tool', title: 'lookup_order', status: 'retry', tokens: 120 },
          { type: 'Answer', title: 'Offer refund', tokens: 320 },
        ],
      }),
    )

    expect(html).toContain('aria-current="step"')
    expect(html).toContain('lookup_order')
    expect(html).toContain('retry')
    expect(html).toContain('480')
  })

  it('renders cost and latency totals and a scenario switch', async () => {
    const { CostLatency } = await import('@/src/shared/components/mdx/cost-latency')

    const html = render(
      h(CostLatency, {
        label: 'Cost',
        scenarios: [
          {
            name: 'Small',
            p95: 1.6,
            segments: [
              { label: 'Prefill', cost: 0.00008, latency: 0.18, tone: 'mint' },
              { label: 'Decode', cost: 0.00018, latency: 0.9, tone: 'amber' },
            ],
          },
          {
            name: 'Large',
            segments: [{ label: 'Decode', cost: 0.0024, latency: 2.4, tone: 'amber' }],
          },
        ],
      }),
    )

    expect(html).toContain('$0.00026')
    expect(html).toContain('1.08s')
    expect(html).toContain('Small')
    expect(html).toContain('Large')
  })

  it('diffs two prompts and marks additions and removals', async () => {
    const { PromptDiff } = await import('@/src/shared/components/mdx/prompt-diff')

    const html = render(
      h(PromptDiff, {
        label: 'Prompt diff',
        before: 'hello world',
        after: 'hello there world',
      }),
    )

    expect(html).toContain('<ins>there</ins>')
    expect(html).not.toContain('<del>')
    expect(html).toContain('mdx-diff-grid')
  })

  it('renders claim statuses and evidence', async () => {
    const { ClaimAudit } = await import('@/src/shared/components/mdx/claim-audit')

    const html = render(
      h(ClaimAudit, {
        label: 'Claims',
        claims: [
          { text: 'Supported claim', status: 'supported', evidence: 'Evidence A' },
          { text: 'Unsupported claim', status: 'unsupported' },
          { text: 'Contradicted claim', status: 'contradicted', evidence: 'Evidence C' },
        ],
      }),
    )

    expect(html).toContain('Supported claim')
    expect(html).toContain('Evidence A')
    expect(html).toContain('Unsupported claim')
    expect(html).toContain('Contradicted claim')
    expect(html).toContain('supported')
  })

  it('renders the frontier threshold, qualified count and cheapest model', async () => {
    const { ModelFrontier } = await import('@/src/shared/components/mdx/model-frontier')

    const html = render(
      h(ModelFrontier, {
        label: 'Frontier',
        defaultThreshold: 80,
        models: [
          { name: 'Small', quality: 72, cost: 0.15 },
          { name: 'Fast', quality: 80, cost: 0.35 },
          { name: 'Large', quality: 92, cost: 3 },
        ],
      }),
    )

    expect(html).toContain('qualified')
    expect(html).toContain('Fast')
    expect(html).toContain('$0.35')
    expect(html).toContain('mdx-frontier-svg')
  })

  it('renders retrieval scenarios with chunks and an answer', async () => {
    const { RAGInspector } = await import('@/src/shared/components/mdx/rag-inspector')

    const html = render(
      h(RAGInspector, {
        label: 'RAG',
        scenarios: [
          {
            name: 'Good',
            query: 'Can I refund?',
            chunks: [{ label: 'Policy 4.2', score: 0.94, used: true, text: 'Within 30 days.' }],
            answer: 'Yes, within 30 days.',
          },
          {
            name: 'No retrieval',
            query: 'Can I refund?',
            chunks: [],
            answer: 'I am not sure.',
          },
        ],
      }),
    )

    expect(html).toContain('Can I refund?')
    expect(html).toContain('Policy 4.2')
    expect(html).toContain('Yes, within 30 days.')
    expect(html).toContain('No retrieval')
  })

  it('renders draggable predict handles and a reveal control', async () => {
    const { Predict } = await import('@/src/shared/components/mdx/predict')

    const html = render(
      h(Predict, {
        label: 'Predict',
        points: [
          { x: 0, y: 0.8 },
          { x: 0.5, y: 0.5 },
          { x: 1, y: 0.3 },
        ],
      }),
    )

    expect(html).toContain('role="slider"')
    expect(html).toContain('aria-valuenow="50"')
    expect(html).toContain('reveal')
    expect(html).toContain('mdx-predict-handle')
  })

  it('renders a check question with options and a feedback slot', async () => {
    const { Check } = await import('@/src/shared/components/mdx/check')

    const html = render(
      h(Check, {
        label: 'Check',
        question: 'What should you ask?',
        options: [
          { text: 'Option A', explanation: 'A' },
          { text: 'Option B', correct: true, explanation: 'B' },
        ],
      }),
    )

    expect(html).toContain('What should you ask?')
    expect(html).toContain('Option A')
    expect(html).toContain('Option B')
    expect(html).toContain('check')
  })

  it('renders an inline term and a sandboxed sketch', async () => {
    const { Term, Sketch } = await import('@/src/shared/components/mdx')

    const termHtml = render(h(Term, { note: 'A working memory budget', children: 'context window' }))
    expect(termHtml).toContain('mdx-term')
    expect(termHtml).toContain('A working memory budget')

    const sketchHtml = render(
      h(Sketch, {
        src: '/sketches/tokenizer.html',
        title: 'Tokenizer',
        label: 'Tokenizer sketch',
      }),
    )
    expect(sketchHtml).toContain('sandbox="allow-scripts"')
    expect(sketchHtml).toContain('src="/sketches/tokenizer.html"')
    expect(sketchHtml).toContain('title="Tokenizer"')
  })
})
