import type { ReactNode } from 'react'

/** Language of the article that renders a figure. */
export type FigureLang = 'zh' | 'en'

export function tr<T>(lang: FigureLang, zh: T, en: T): T {
  return lang === 'en' ? en : zh
}

export type FigureTone = 'mint' | 'amber' | 'muted' | 'ink' | 'red'

export const FIGURE_COLOR: Record<FigureTone, string> = {
  mint: 'var(--ni-mint)',
  amber: 'var(--ni-amber)',
  muted: 'var(--ni-muted)',
  ink: 'var(--ni-ink)',
  red: 'var(--ni-red)',
}

export function arrowUrl(id: string, tone: FigureTone = 'muted'): string {
  return `url(#${id}-${tone})`
}

/** Arrow markers for every tone; pass a figure-specific `id` so markers never collide. */
export function ArrowDefs({ id }: { id: string }) {
  return (
    <defs>
      {(Object.entries(FIGURE_COLOR) as Array<[FigureTone, string]>).map(([tone, color]) => (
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

/** A square-cornered panel with one or more centred lines of text. */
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
            className={line.mono ? 'art-fig-mono' : undefined}
          >
            {line.text}
          </text>
        )
      })}
    </g>
  )
}

interface SvgArrowProps {
  /** Figure-specific id passed to `<ArrowDefs id=... />`. */
  id: string
  /** SVG path data for the connector. */
  d: string
  tone?: FigureTone
  width?: number
  dashed?: boolean
  /** Use one of the supported opacity values (0.4, 0.45, 0.5, 0.6, 0.65) for light-mode contrast. */
  opacity?: number
  marker?: boolean
}

/** A stroked connector, optionally dashed or without an arrowhead. */
export function SvgArrow({
  id,
  d,
  tone = 'muted',
  width = 1.2,
  dashed = false,
  opacity,
  marker = true,
}: SvgArrowProps) {
  return (
    <path
      d={d}
      fill="none"
      stroke={FIGURE_COLOR[tone]}
      strokeWidth={width}
      strokeDasharray={dashed ? '4 4' : undefined}
      strokeOpacity={opacity}
      markerEnd={marker ? arrowUrl(id, tone) : undefined}
      strokeLinecap="round"
    />
  )
}

function figureAnchor(fig: string): string {
  const slug = fig
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `fig-${slug}`
}

interface FigureFrameProps {
  /** Figure label, for example `FIG. 2.1`. Also generates the `#fig-2-1` anchor. */
  fig: string
  kicker: string
  title: string
  caption: string
  /** Accessible description of what the figure shows. */
  label: string
  /** SVG viewBox height; the width is always 900. */
  height: number
  children: ReactNode
}

/**
 * Shared frame for article-specific figures: header, horizontally scrollable
 * SVG canvas, and caption. Every color comes from the Night Instrument tokens.
 */
export function FigureFrame({ fig, kicker, title, caption, label, height, children }: FigureFrameProps) {
  const anchor = figureAnchor(fig)
  return (
    <figure className="art-fig" id={anchor}>
      <div className="art-fig-head">
        <span className="art-fig-kicker">
          {fig} / {kicker}
        </span>
        <span className="art-fig-title">{title}</span>
      </div>
      <div className="art-fig-body">
        <p className="art-fig-hint" aria-hidden="true" />
        <div className="art-fig-scroll" tabIndex={0} role="group" aria-label={label}>
          <svg className="art-fig-svg" viewBox={`0 0 900 ${height}`} aria-hidden="true">
            {children}
          </svg>
        </div>
        <figcaption className="art-fig-caption">{caption}</figcaption>
      </div>
    </figure>
  )
}
