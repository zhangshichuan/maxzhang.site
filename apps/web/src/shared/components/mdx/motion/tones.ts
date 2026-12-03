import type { CSSProperties } from 'react'

export type MdxTone = 'neutral' | 'mint' | 'amber' | 'danger' | 'reserve'

const tones = new Set<MdxTone>(['neutral', 'mint', 'amber', 'danger', 'reserve'])

export function resolveTone(value?: string): MdxTone {
  return value && tones.has(value as MdxTone) ? (value as MdxTone) : 'neutral'
}

export function toneClass(base: string, value?: string): string {
  return `${base} ${base}--${resolveTone(value)}`
}

/**
 * Join a base class with a known finite variant (a status or severity).
 * Kept here so component files do not build class names inline.
 */
export function variantClass(base: string, value: string): string {
  return `${base} ${base}--${value}`
}

/** Join class names without pulling in clsx for these small client components. */
export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}

/**
 * Stagger delay for CSS motion. The value lands in `--mdx-i`, which the
 * stylesheet multiplies by the shared stagger token.
 */
export function stagger(index: number, extra?: Record<string, string | number>): CSSProperties {
  return { ...extra, '--mdx-i': index } as CSSProperties
}

export function pad(value: number): string {
  return String(value).padStart(2, '0')
}
