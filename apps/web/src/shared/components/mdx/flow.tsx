'use client'

import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { ReplayButton } from './motion/playback-controls'
import { cx, pad, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface FlowProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  children: ReactNode
}

interface FlowStepProps {
  title: ReactNode
  note?: ReactNode
  tone?: string
}

const MAX_STEPS = 6

/** Marker child for `Flow`; the parent reads its props and renders the layout. */
export function FlowStep({ title }: FlowStepProps) {
  return <>{title}</>
}

function collectSteps(children: ReactNode): Array<ReactElement<FlowStepProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<FlowStepProps> => isValidElement<FlowStepProps>(child))
    .filter((child) => 'title' in child.props)
    .slice(0, MAX_STEPS)
}

/**
 * A linear process, request path or causal chain.
 *
 * The connector draws first, then nodes settle in reading order and one pulse
 * crosses the path once. On narrow screens the same DOM becomes vertical.
 */
export function Flow({ label, caption, kicker, title, children }: FlowProps) {
  const scene = useSceneMotion()
  const steps = collectSteps(children)

  if (steps.length === 0) return null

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
      className="mdx-flow-figure"
    >
      <ol className="mdx-flow">
        {steps.map((step, index) => (
          <li className="mdx-flow-item" key={index}>
            {index < steps.length - 1 ? (
              <span className="mdx-flow-link" aria-hidden="true">
                <span className="mdx-flow-line" style={stagger(index)} />
                <span className="mdx-flow-dot" style={stagger(index)} />
              </span>
            ) : null}
            <div className={cx(toneClass('mdx-flow-node', step.props.tone), 'mdx-reveal')} style={stagger(index)}>
              <span className="mdx-flow-index" aria-hidden="true">
                {pad(index + 1)}
              </span>
              <span className="mdx-flow-title">{step.props.title}</span>
              {step.props.note ? <span className="mdx-flow-note">{step.props.note}</span> : null}
            </div>
          </li>
        ))}
      </ol>
    </AnimatedFigure>
  )
}
