'use client'

import { useTranslations } from '@/src/i18n/client'
import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

export function BackToTop() {
  const t = useTranslations('Common')
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 400)
    }
    window.addEventListener('scroll', toggleVisibility, { passive: true })
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <button
      onClick={scrollToTop}
      aria-label={t('backToTop')}
      title={t('backToTop')}
      className={isVisible ? 'ni-backtop' : 'ni-backtop is-hidden'}
      aria-hidden={!isVisible}
      tabIndex={isVisible ? undefined : -1}
    >
      <ArrowUp className="size-4" />
      <span>{t('backToTop')}</span>
    </button>
  )
}
