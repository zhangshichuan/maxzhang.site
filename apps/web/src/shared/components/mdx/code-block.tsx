'use client'

import { Check, Copy, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslations } from '@/src/i18n/client'

type CopyState = 'idle' | 'copied' | 'failed'

/**
 * A plain code block with a copy affordance.
 *
 * `rehype-pretty-code` supplies the highlighted spans; this component only
 * adds the button and keeps the original text available to the clipboard.
 * Mermaid blocks are intercepted before this component by `MdxPre`.
 */
export function CodeBlock({ children, ...props }: React.ComponentPropsWithoutRef<'pre'>) {
  const t = useTranslations('Mdx')
  const preRef = useRef<HTMLPreElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [state, setState] = useState<CopyState>('idle')

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const resetLater = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 1600)
  }

  const copy = async () => {
    const text = (preRef.current?.innerText ?? '').replace(/\n$/, '')

    const fallbackCopy = () => {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      if (!ok) throw new Error('copy command failed')
    }

    try {
      if (navigator.clipboard?.writeText) {
        let timeout: ReturnType<typeof setTimeout> | null = null
        await Promise.race([
          navigator.clipboard.writeText(text),
          new Promise((_, reject) => {
            timeout = setTimeout(() => reject(new Error('clipboard timeout')), 700)
          }),
        ]).finally(() => {
          if (timeout) clearTimeout(timeout)
        })
      } else {
        // Clipboard API needs a secure context; keep a fallback for local HTTP.
        fallbackCopy()
      }
      setState('copied')
    } catch {
      try {
        fallbackCopy()
        setState('copied')
      } catch {
        setState('failed')
      }
    }

    resetLater()
  }

  const label = state === 'copied' ? t('copiedCode') : state === 'failed' ? t('copyFailed') : t('copyCode')
  const Icon = state === 'copied' ? Check : state === 'failed' ? TriangleAlert : Copy

  return (
    <div className="ni-code-shell">
      <pre ref={preRef} {...props}>
        {children}
      </pre>
      <button type="button" className="ni-code-copy" onClick={copy} aria-live="polite">
        <Icon size={13} aria-hidden="true" />
        <span>{label}</span>
      </button>
    </div>
  )
}
