'use client'

import { Link, useTranslations } from '@/src/i18n/client'

export function NightFooter() {
  const tn = useTranslations('Common.nav')
  const t = useTranslations('Common.footer')

  return (
    <footer className="ni-footer">
      <div className="ni-foot ni-mono">
        <span>{t('brand')}</span>
        <nav className="ni-foot-nav" aria-label={tn('footer')}>
          <Link href="/posts">{tn('posts')}</Link>
          <Link href="/photos">{tn('photos')}</Link>
          <Link href="/about">{tn('about')}</Link>
          <Link href="/search">{tn('search')}</Link>
        </nav>
        <span>
          <a href="https://github.com/zhangshichuan" target="_blank" rel="noreferrer">
            {t('github')} ↗
          </a>{' '}
          · <a href="mailto:zsc.guru@qq.com">{t('email')}</a> · <Link href="/chat">{tn('chat')}</Link>
        </span>
        <span>
          {t('copyright', { year: new Date().getFullYear() })} · {t('location')}
        </span>
      </div>
    </footer>
  )
}
