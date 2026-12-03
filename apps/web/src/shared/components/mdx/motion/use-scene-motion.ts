'use client'

import { useInView, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'

export interface SceneMotion {
  ref: React.RefObject<HTMLElement | null>
  motion: boolean
  state: 'hidden' | 'visible'
  replayKey: number
  replay: () => void
  reduceMotion: boolean | null
}

/**
 * Entry motion for an animated figure.
 *
 * SSR renders the final state. After hydration, only figures that start below
 * the fold opt into motion; above-the-fold figures stay static so the reader
 * never sees content disappear and replay. A replay can force motion on later.
 */
export function useSceneMotion(amount = 0.28): SceneMotion {
  const reduceMotion = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, amount })
  const [belowFold, setBelowFold] = useState(false)
  const [replayKey, setReplayKey] = useState(0)

  useEffect(() => {
    if (reduceMotion) return
    const node = ref.current
    if (!node) return

    const rect = node.getBoundingClientRect()
    if (rect.top > window.innerHeight * 0.92) {
      setBelowFold(true)
    }
  }, [reduceMotion])

  const motion = !reduceMotion && belowFold
  const state: 'hidden' | 'visible' = motion ? (inView ? 'visible' : 'hidden') : 'visible'

  const replay = useCallback(() => {
    setBelowFold(true)
    setReplayKey((key) => key + 1)
  }, [])

  return { ref, motion, state, replayKey, replay, reduceMotion }
}
