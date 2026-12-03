'use client'

import type { ReactElement, ReactNode } from 'react'
import { Children, isValidElement } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { ReplayButton } from './motion/playback-controls'
import { cx, stagger, toneClass } from './motion/tones'
import { useSceneMotion } from './motion/use-scene-motion'

interface TreeProps {
  label: string
  root: ReactNode
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  children: ReactNode
}

interface TreeNodeProps {
  title: ReactNode
  note?: ReactNode
  tone?: string
  children?: ReactNode
}

const MAX_DEPTH = 4

/** Marker child for `Tree`. */
export function TreeNode({ title }: TreeNodeProps) {
  return <>{title}</>
}

function collectNodes(children: ReactNode): Array<ReactElement<TreeNodeProps>> {
  return Children.toArray(children)
    .filter((child): child is ReactElement<TreeNodeProps> => isValidElement<TreeNodeProps>(child))
    .filter((child) => 'title' in child.props)
}

function TreeBranch({ node, depth, order }: { node: ReactElement<TreeNodeProps>; depth: number; order: number }) {
  const children = depth < MAX_DEPTH ? collectNodes(node.props.children) : []

  return (
    <li className="mdx-tree-item">
      <div className={cx(toneClass('mdx-tree-node', node.props.tone), 'mdx-reveal')} style={stagger(order)}>
        <span className="mdx-tree-node-title">{node.props.title}</span>
        {node.props.note ? <span className="mdx-tree-node-note">{node.props.note}</span> : null}
      </div>
      {children.length > 0 ? (
        <ul className="mdx-tree-list">
          {children.map((child, index) => (
            <TreeBranch key={index} node={child} depth={depth + 1} order={order + index + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

/**
 * A branching decision tree. The root and branches settle in order; connectors
 * stay hairline-quiet. This is a diagram, not an interactive ARIA tree.
 */
export function Tree({ label, root, caption, kicker, title, children }: TreeProps) {
  const scene = useSceneMotion()
  const nodes = collectNodes(children)

  if (nodes.length === 0) return null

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
      className="mdx-tree-figure"
    >
      <div className="mdx-tree">
        <div className="mdx-tree-root mdx-reveal" style={stagger(0)}>
          {root}
        </div>
        <ul className="mdx-tree-list">
          {nodes.map((node, index) => (
            <TreeBranch key={index} node={node} depth={1} order={index + 1} />
          ))}
        </ul>
      </div>
    </AnimatedFigure>
  )
}
