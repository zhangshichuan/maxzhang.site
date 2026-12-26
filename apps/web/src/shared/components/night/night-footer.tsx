'use client'

import { Link, useTranslations } from '@/src/i18n/client'

export function NightFooter() {
  const tn = useTranslations('Common.nav')
  const t = useTranslations('Common.footer')

  return (
    <footer className="ni-footer">
      <div className="ni-foot ni-mono">
        <span className="ni-foot-brand">{t('brand')}</span>
        <nav className="ni-foot-nav" aria-label={tn('footer')}>
          <Link href="/posts">{tn('posts')}</Link>
          <Link href="/news">{tn('news')}</Link>
          <Link href="/taste">{tn('taste')}</Link>
          <Link href="/about">{tn('about')}</Link>
        </nav>
        <span className="ni-foot-links">
          <a href="https://github.com/zhangshichuan" target="_blank" rel="noreferrer">
            {t('github')} ↗
          </a>{' '}
          · <a href="mailto:zsc.guru@qq.com">{t('email')}</a>
          <span className="ni-foot-chat">
            {' '}
            · <Link href="/chat">{tn('chat')}</Link>
          </span>
        </span>
        <span className="ni-foot-legal">
          {t('copyright', { year: new Date().getFullYear() })}
          <span className="ni-foot-loc"> · {t('location')}</span>
        </span>
      </div>
    </footer>
  )
}
