'use client'

import type { CSSProperties, KeyboardEvent, ReactElement, ReactNode } from 'react'
import { Children, isValidElement, useId, useRef, useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { PlaybackControls } from './motion/playback-controls'
import { clamp } from './motion/geometry'
import { cx, pad, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface SequenceProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  defaultActive?: number
  children: ReactNode
}

interface SequenceItemProps {
  date: ReactNode
  title: ReactNode
  note?: ReactNode
  tone?: string
}

const MAX_ITEMS = 6

/** Marker child for `Sequence`. */
export function SequenceItem({ title }: SequenceItemProps) {
  return <>{title}</>
}

function collectItems(children: ReactNode): Array<ReactElement<SequenceItemProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<SequenceItemProps> => isValidElement<SequenceItemProps>(child))
    .filter((child) => 'date' in child.props && 'title' in child.props)
    .slice(0, MAX_ITEMS)
}

/**
 * An interactive horizontal chronology. All stage titles stay visible; the
 * note panel follows the focused stage. It never autoplays.
 */
export function Sequence({ label, caption, kicker, title, defaultActive = 0, children }: SequenceProps) {
  const scene = useSceneMotion()
  const items = collectItems(children)
  const noteId = useId()
  const initial = items.length > 0 ? clamp(defaultActive, 0, items.length - 1) : 0
  const [active, setActive] = useState(initial)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  if (items.length === 0) return null

  const select = (index: number, focus = false) => {
    const next = clamp(index, 0, items.length - 1)
    setActive(next)
    if (focus) buttonRefs.current[next]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault()
        select(active + 1, true)
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault()
        select(active - 1, true)
        break
      case 'Home':
        event.preventDefault()
        select(0, true)
        break
      case 'End':
        event.preventDefault()
        select(items.length - 1, true)
        break
    }
  }

  const replay = () => {
    setActive(initial)
    scene.replay()
  }

  return (
    <AnimatedFigure
      ref={scene.ref}
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      motion={scene.motion}
      state={scene.state}
      replayKey={scene.replayKey}
      toolbar={
        <PlaybackControls
          onReplay={replay}
          onPrevious={() => select(active - 1)}
          onNext={() => select(active + 1)}
          previousDisabled={active === 0}
          nextDisabled={active === items.length - 1}
          counter={
            <>
              {pad(active + 1)} / {pad(items.length)}
            </>
          }
        />
      }
      className="mdx-sequence-figure"
    >
      <div className="mdx-sequence">
        <div className="mdx-sequence-rail" aria-hidden="true">
          <span
            className="mdx-sequence-progress"
            style={{ '--mdx-progress': `${((active + 0.5) / items.length) * 100}%` } as CSSProperties}
          />
        </div>

        <ol className="mdx-sequence-list" onKeyDown={handleKeyDown} aria-label={label}>
          {items.map((item, index) => {
            const selected = index === active
            return (
              <li className="mdx-sequence-item" key={index}>
                <button
                  ref={(node) => {
                    buttonRefs.current[index] = node
                  }}
                  type="button"
                  className={cx(toneClass('mdx-sequence-step', item.props.tone), selected && 'is-active', 'mdx-reveal')}
                  aria-current={selected ? 'step' : undefined}
                  aria-controls={noteId}
                  onClick={() => select(index)}
                  style={stagger(index)}
                >
                  <span className="mdx-sequence-date">{item.props.date}</span>
                  <span className="mdx-sequence-title">{item.props.title}</span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="mdx-sequence-note" id={noteId} aria-live="polite">
          <span className="mdx-sequence-note-index">
            {pad(active + 1)} / {pad(items.length)}
          </span>
          <p>{items[active].props.note ?? items[active].props.title}</p>
        </div>
      </div>
    </AnimatedFigure>
  )
}
