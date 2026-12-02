'use client'

import type { KeyboardEvent, ReactElement, ReactNode } from 'react'
import { Children, useId, useRef, useState } from 'react'
import { useTranslations } from '@/src/i18n/client'

interface TabProps {
  /** Visible tab label. Keep it short; it is also used by `defaultTab`. */
  label: string
  children: ReactNode
}

interface TabsProps {
  children: ReactNode
  /** Label of the tab selected on first render. Defaults to the first tab. */
  defaultTab?: string
  /** Accessible name for the tab list. */
  label?: string
}

interface TabElement extends ReactElement<TabProps> {
  type: typeof Tab
}

function isTabElement(node: ReactNode): node is TabElement {
  return typeof node === 'object' && node !== null && 'type' in node && node.type === Tab
}

/**
 * A single tab panel. It is a marker component: `Tabs` reads its props and
 * renders the active panel instead of rendering `Tab` directly.
 */
export function Tab({ children }: TabProps) {
  return <>{children}</>
}

/**
 * Switch between equivalent representations of the same content.
 *
 * Good for package-manager commands and before/after configuration. Do not
 * hide information a reader needs to compare side by side; use `Compare`.
 */
export function Tabs({ children, defaultTab, label }: TabsProps) {
  const t = useTranslations('Mdx')
  const baseId = useId()
  const tabs = Children.toArray(children).filter(isTabElement)
  const labels = tabs.map((tab, index) => tab.props.label?.trim() || `Tab ${index + 1}`)
  const initialIndex = Math.max(0, defaultTab ? labels.indexOf(defaultTab) : 0)
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  if (tabs.length === 0) return null

  const currentIndex = Math.min(activeIndex, tabs.length - 1)

  function select(index: number, focus = false) {
    const next = (index + tabs.length) % tabs.length
    setActiveIndex(next)
    if (focus) tabRefs.current[next]?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        select(currentIndex + 1, true)
        break
      case 'ArrowLeft':
        event.preventDefault()
        select(currentIndex - 1, true)
        break
      case 'Home':
        event.preventDefault()
        select(0, true)
        break
      case 'End':
        event.preventDefault()
        select(tabs.length - 1, true)
        break
    }
  }

  return (
    <div className="mdx-tabs">
      <div className="mdx-tabs-list" role="tablist" aria-label={label ?? t('tabs')}>
        {tabs.map((tab, index) => {
          const selected = index === currentIndex
          const label = labels[index]
          return (
            <button
              key={`${label}-${index}`}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${index}`}
              tabIndex={selected ? 0 : -1}
              className={selected ? 'mdx-tab is-active' : 'mdx-tab'}
              onClick={() => select(index)}
              onKeyDown={handleKeyDown}
            >
              {label}
            </button>
          )
        })}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={`${labels[index]}-panel-${index}`}
          className="mdx-tabs-panel"
          role="tabpanel"
          id={`${baseId}-panel-${index}`}
          aria-labelledby={`${baseId}-tab-${index}`}
          tabIndex={0}
          hidden={index !== currentIndex}
        >
          {tab.props.children}
        </div>
      ))}
    </div>
  )
}
