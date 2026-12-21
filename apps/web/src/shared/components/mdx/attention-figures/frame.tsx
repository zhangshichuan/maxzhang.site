import type { ReactNode } from 'react'

export type AttnLang = 'zh' | 'en'

export function tr<T>(lang: AttnLang, zh: T, en: T): T {
  return lang === 'en' ? en : zh
}

export type AttnTone = 'mint' | 'amber' | 'muted' | 'ink' | 'red'

export const ATTENTION_COLOR: Record<AttnTone, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  ink: 'var(--ni-ink)',
  red: 'var(--ni-red)',
}

export function arrowUrl(id: string, tone: AttnTone = 'muted'): string {
  return `url(#${id}-${tone})`
}

export function ArrowDefs({ id }: { id: string }) {
  return (
    <defs>
      {(Object.entries(ATTENTION_COLOR) as Array<[AttnTone, string]>).map(([tone, color]) => (
        <marker
          key={tone}
          id={`${id}-${tone}`}
          viewBox="0 0 10 10"
          refX="8.4"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 Z" fill={color} />
        </marker>
      ))}
    </defs>
  )
}

export interface SvgBoxLine {
  text: string
  size?: number
  fill?: string
  mono?: boolean
}

interface SvgBoxProps {
  x: number
  y: number
  w: number
  h: number
  lines: SvgBoxLine[]
  fill?: string
  stroke?: string
  strokeWidth?: number
}

export function SvgBox({
  x,
  y,
  w,
  h,
  lines,
  fill = 'var(--ni-bg)',
  stroke = 'var(--ni-line)',
  strokeWidth = 1,
}: SvgBoxProps) {
  const sizes = lines.map((line) => line.size ?? 11.5)
  const gap = 3
  const total = sizes.reduce((sum, size) => sum + size, 0) + gap * Math.max(lines.length - 1, 0)
  let cursor = y + h / 2 - total / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      {lines.map((line, index) => {
        const size = sizes[index]
        cursor += size
        const baseline = cursor - size * 0.24
        cursor += gap
        return (
          <text
            key={`${index}-${line.text}`}
            x={x + w / 2}
            y={baseline}
            textAnchor="middle"
            fontSize={size}
            fill={line.fill ?? 'var(--ni-ink)'}
            className={line.mono ? 'attn-mono' : undefined}
          >
            {line.text}
          </text>
        )
      })}
    </g>
  )
}

interface AttnFrameProps {
  fig: string
  kicker: string
  title: string
  caption: string
  label: string
  height: number
  children: ReactNode
}

export function AttnFrame({ fig, kicker, title, caption, label, height, children }: AttnFrameProps) {
  const anchor = fig.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <figure className="attn-fig" id={anchor}>
      <div className="attn-fig-head">
        <span className="attn-fig-kicker">
          {fig} / {kicker}
        </span>
        <span className="attn-fig-title">{title}</span>
      </div>
      <div className="attn-fig-body">
        <p className="attn-fig-hint" aria-hidden="true" />
        <div className="attn-fig-scroll" tabIndex={0} role="group" aria-label={label}>
          <svg className="attn-fig-svg" viewBox={`0 0 900 ${height}`} aria-hidden="true">
            {children}
          </svg>
        </div>
        <figcaption className="attn-fig-caption">{caption}</figcaption>
      </div>
    </figure>
  )
}
