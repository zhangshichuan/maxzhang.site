'use client'

import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { ReplayButton } from './motion/playback-controls'
import { cx, pad, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface LayersProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  children: ReactNode
}

interface LayerProps {
  title: ReactNode
  note?: ReactNode
  tone?: string
}

const MAX_LAYERS = 6

/** Marker child for `Layers`. */
export function Layer({ title }: LayerProps) {
  return <>{title}</>
}

function collectLayers(children: ReactNode): Array<ReactElement<LayerProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<LayerProps> => isValidElement<LayerProps>(child))
    .filter((child) => 'title' in child.props)
    .slice(0, MAX_LAYERS)
}

/**
 * A stack of layers, from interface down to infrastructure.
 *
 * Layers settle in reading order and one signal point travels down the rail
 * once. The depth is expressed with indentation and hairlines, not shadows.
 */
export function Layers({ label, caption, kicker, title, children }: LayersProps) {
  const scene = useSceneMotion()
  const layers = collectLayers(children)

  if (layers.length === 0) return null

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
      toolbar={<ReplayButton onClick={scene.replay} />}
      className="mdx-layers-figure"
    >
      <div className="mdx-layers">
        <span className="mdx-layers-rail" aria-hidden="true" />
        <span className="mdx-layers-signal" aria-hidden="true" />
        <ol className="mdx-layers-list">
          {layers.map((layer, index) => (
            <li className="mdx-layers-item" key={index}>
              <div className={cx(toneClass('mdx-layer', layer.props.tone), 'mdx-reveal')} style={stagger(index)}>
                <span className="mdx-layer-index" aria-hidden="true">
                  {pad(index + 1)}
                </span>
                <span className="mdx-layer-main">
                  <span className="mdx-layer-title">{layer.props.title}</span>
                  {layer.props.note ? <span className="mdx-layer-note">{layer.props.note}</span> : null}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </AnimatedFigure>
  )
}
