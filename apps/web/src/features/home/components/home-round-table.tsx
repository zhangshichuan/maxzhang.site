import type { CSSProperties } from 'react'
import { GUESTS } from '@/src/features/chat/model/guests'
import { Link, useTranslations } from '@/src/i18n/client'

function seatStyle(index: number): CSSProperties {
  const angle = (index / GUESTS.length) * Math.PI * 2 - Math.PI / 2
  const x = 50 + Math.cos(angle) * 43
  const y = 50 + Math.sin(angle) * 39
  return { left: x.toFixed(2) + '%', top: y.toFixed(2) + '%' }
}

/** 首页圆桌邀请：左侧文案与入口，右侧二十个字母标牌围成椭圆。 */
export function HomeRoundTable() {
  const t = useTranslations('HomePage')

  return (
    <section className="ni-section ni-home-invite" id="round-table" aria-labelledby="ni-home-invite-title">
      <div className="ni-home-invite-panel">
        <div className="ni-home-invite-copy">
          <p className="ni-kicker ni-mono ni-home-invite-kicker">{t('roundTable.kicker')}</p>
          <h2 id="ni-home-invite-title">{t('roundTable.title')}</h2>
          <p className="ni-home-invite-line">{t('roundTable.line')}</p>
          <Link className="ni-home-invite-link" href="/chat">
            {t('roundTable.cta')}
          </Link>
        </div>
        <div className="ni-home-invite-ring" aria-hidden="true">
          <span className="ni-home-invite-rim" />
          {GUESTS.map((guest, index) => (
            <span key={guest.id} className="ni-home-invite-seat ni-mono" style={seatStyle(index)}>
              {guest.initials}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
