export interface DiffToken {
  text: string
  type: 'same' | 'add' | 'remove'
}

/**
 * Word-level diff for prompt comparison. Whitespace is kept as its own token so
 * the rendered prompt reads exactly like the source. This is deliberately not a
 * tokenizer: prompt token counts are estimates unless the author supplies them.
 */
export function diffWords(before: string, after: string): DiffToken[] {
  const tokenize = (text: string) =>
    text.match(/[\u3400-\u9fff]|[A-Za-z0-9_]+|[^\s\u3400-\u9fffA-Za-z0-9_]+|\s+/g) ?? []

  const a = tokenize(before)
  const b = tokenize(after)

  if (a.length === 0 && b.length === 0) return []
  if (a.length === 0) return b.map((text) => ({ text, type: 'add' as const }))
  if (b.length === 0) return a.map((text) => ({ text, type: 'remove' as const }))

  if (a.length * b.length > 40_000) {
    return [
      ...a.map((text) => ({ text, type: 'remove' as const })),
      ...b.map((text) => ({ text, type: 'add' as const })),
    ]
  }

  const rows = a.length + 1
  const cols = b.length + 1
  const lcs: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0))

  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const result: DiffToken[] = []
  let i = 0
  let j = 0

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      result.push({ text: a[i], type: 'same' })
      i++
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      result.push({ text: a[i], type: 'remove' })
      i++
    } else {
      result.push({ text: b[j], type: 'add' })
      j++
    }
  }

  while (i < a.length) {
    result.push({ text: a[i], type: 'remove' })
    i++
  }
  while (j < b.length) {
    result.push({ text: b[j], type: 'add' })
    j++
  }

  return result
}

export interface SamplingCandidate {
  token: string
  logit: number
}

export interface SamplingDistribution {
  /** Softmax after temperature, before top-k / top-p. */
  base: number[]
  /** Renormalized probabilities after top-k / top-p. */
  kept: number[]
  keptSet: boolean[]
  argmax: number
}

export function samplingDistribution(
  candidates: readonly SamplingCandidate[],
  temperature: number,
  topK: number,
  topP: number,
): SamplingDistribution {
  const count = candidates.length
  if (count === 0) return { base: [], kept: [], keptSet: [], argmax: -1 }

  const logits = candidates.map((candidate) => candidate.logit)
  const maxLogit = Math.max(...logits)
  const argmax = logits.indexOf(maxLogit)

  if (temperature <= 0.05) {
    const base = logits.map((_, index) => (index === argmax ? 1 : 0))
    return { base, kept: base, keptSet: base.map((value) => value === 1), argmax }
  }

  const exponentials = logits.map((logit) => Math.exp((logit - maxLogit) / temperature))
  const total = exponentials.reduce((sum, value) => sum + value, 0)
  const base = exponentials.map((value) => value / total)

  const ranked = base
    .map((probability, index) => ({ probability, index }))
    .sort((left, right) => right.probability - left.probability)

  const k = Math.min(Math.max(Math.round(topK), 1), count)
  const afterTopK = new Set(ranked.slice(0, k).map((item) => item.index))

  const afterTopP = new Set<number>()
  let cumulative = 0
  for (const item of ranked) {
    if (!afterTopK.has(item.index)) continue
    afterTopP.add(item.index)
    cumulative += item.probability
    if (cumulative >= Math.min(Math.max(topP, 0.05), 1) - 1e-9) break
  }

  const keptTotal = [...afterTopP].reduce((sum, index) => sum + base[index], 0)
  const kept = base.map((probability, index) => (afterTopP.has(index) ? probability / keptTotal : 0))
  const keptSet = base.map((_, index) => afterTopP.has(index))

  return { base, kept, keptSet, argmax }
}

export function sampleFrom(probabilities: readonly number[], fallback = 0): number {
  const total = probabilities.reduce((sum, value) => sum + value, 0)
  if (total <= 0) return fallback

  let ticket = Math.random() * total
  for (let index = 0; index < probabilities.length; index++) {
    ticket -= probabilities[index]
    if (ticket <= 0) return index
  }

  return probabilities.length - 1
}
