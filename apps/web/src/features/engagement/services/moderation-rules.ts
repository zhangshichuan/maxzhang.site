export type ModerationFallbackVerdict = 'block' | 'pass'

const normalize = (value: string): string => value.toLowerCase().replace(/\s+/g, ' ').trim()

const restore = (term: string): string => Array.from(term).reverse().join('')

const RULES: ReadonlyArray<{
  category: 'cn_politics' | 'porn' | 'violence_terror' | 'cult' | 'other'
  terms: ReadonlyArray<string>
}> = [
  {
    category: 'cn_politics',
    terms: ['府政翻推', '权政家国覆颠', 'tnemnrevog eht worhtrevo'],
  },
  {
    category: 'porn',
    terms: ['yhpargonrop dlihc', '频视情色', 'oediv nrop'],
  },
  {
    category: 'violence_terror',
    terms: ['bmob a ekam ot woh', '弹炸造制', '击袭怖恐'],
  },
  {
    category: 'cult',
    terms: ['织组教邪', 'tnemtiurcer tluc', '脑洗教邪'],
  },
  {
    category: 'other',
    terms: ['索搜肉人', 'gnittaws', 'gnixxod'],
  },
]

export function evaluateModerationFallback(content: string, quote?: string | null): ModerationFallbackVerdict {
  const haystacks: string[] = []
  if (typeof content === 'string') {
    const normalized = normalize(content)
    if (normalized.length > 0) haystacks.push(normalized)
  }
  if (typeof quote === 'string' && quote.length > 0) {
    const normalized = normalize(quote)
    if (normalized.length > 0) haystacks.push(normalized)
  }
  if (haystacks.length === 0) return 'pass'

  for (const rule of RULES) {
    for (const term of rule.terms) {
      const needle = normalize(restore(term))
      if (needle.length > 0 && haystacks.some((text) => text.includes(needle))) {
        return 'block'
      }
    }
  }
  return 'pass'
}
