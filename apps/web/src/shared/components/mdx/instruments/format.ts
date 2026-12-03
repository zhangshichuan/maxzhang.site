export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value))
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatPercent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`
}

export function formatCurrency(value: number): string {
  if (value === 0) return '$0'
  if (Math.abs(value) < 0.001) return `$${Number(value.toFixed(5))}`
  if (Math.abs(value) < 0.01) return `$${Number(value.toFixed(4))}`
  if (Math.abs(value) < 1) return `$${Number(value.toFixed(3))}`
  return `$${value.toFixed(2)}`
}

export function formatSeconds(value: number): string {
  if (value < 1) return `${Math.round(value * 1000)}ms`
  return `${value.toFixed(value < 10 ? 2 : 1)}s`
}

/**
 * Rough token estimate for copy that has no tokenizer attached.
 * CJK characters are counted one-for-one; other text is counted at four
 * characters per token. Always label the result as an estimate.
 */
export function estimateTokens(text: string): number {
  const cjk = (text.match(/[\u3400-\u9fff]/g) ?? []).length
  const rest = Math.max(text.length - cjk, 0)
  return Math.max(1, Math.round(cjk + rest / 4))
}
