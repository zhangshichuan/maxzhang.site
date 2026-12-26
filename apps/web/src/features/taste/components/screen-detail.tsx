import { useState } from 'react'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { localized, padTwo, type TasteScreenWork } from '../model'
import { CastViewer } from './cast-viewer'

interface ScreenDetailProps {
  work: TasteScreenWork
  label: string
}

/** Side B work page: the poster first, then the cast plates the curator picked. */
export function ScreenDetail({ work, label }: ScreenDetailProps) {
  const locale = useLocale()
  const t = useTranslations('TasteDetail')
  const [activeMember, setActiveMember] = useState<number | null>(null)

  const title = localized(work.title, locale)
  const formatLabel = t(work.format === 'series' ? 'kind.series' : 'kind.film')
  const country = localized(work.country, locale)
  const genres = work.genres.map((genre) => localized(genre, locale)).join(' / ')
  const totalPhotos = work.cast.reduce((total, member) => total + member.photos.length, 0)
  const active = activeMember !== null ? work.cast[activeMember] : undefined

  return (
    <>
      <div className="ni-taste-spread">
        <div className="ni-taste-art">
          <figure className="ni-screen-poster">
            <img src={work.cover} alt={localized(work.coverAlt, locale)} />
          </figure>
          <p className="ni-screen-plate ni-mono">
            <b>{label}</b> · {formatLabel}
          </p>
          <p className="ni-screen-credit ni-mono">{t('screen.coverCredit', { credit: work.coverCredit })}</p>
        </div>

        <div className="ni-taste-notes ni-taste-quotable">
          <p className="ni-kicker ni-mono">{t('screen.kicker', { format: formatLabel, year: work.year, country })}</p>
          <h1 className="ni-page-title ni-taste-title">{title}</h1>
          {work.originalTitle !== title && <p className="ni-taste-original ni-mono">{work.originalTitle}</p>}
          <p className="ni-taste-byline">{localized(work.creator, locale)}</p>
          <p className="ni-taste-note">{localized(work.note, locale)}</p>

          <dl className="ni-taste-facts">
            <div>
              <dt>{t('screen.genres')}</dt>
              <dd>{genres}</dd>
            </div>
            <div>
              <dt>{t('screen.country')}</dt>
              <dd>{country}</dd>
            </div>
            {work.seasons && work.episodes ? (
              <div>
                <dt>{t('screen.seasons')}</dt>
                <dd>
                  {t(work.seasons === 1 ? 'screen.seasonEpisodesOneSeason' : 'screen.seasonEpisodes', {
                    seasons: work.seasons,
                    episodes: work.episodes,
                  })}
                </dd>
              </div>
            ) : work.runtimeMinutes ? (
              <div>
                <dt>{t('screen.runtime')}</dt>
                <dd>{t('screen.minutes', { minutes: work.runtimeMinutes })}</dd>
              </div>
            ) : null}
            <div>
              <dt>{t('screen.year')}</dt>
              <dd>{work.year}</dd>
            </div>
          </dl>

          {work.tags.length > 0 && (
            <ul className="ni-taste-tags" aria-label={t('tagsLabel')}>
              {work.tags.map((tag) => (
                <li className="ni-tag" key={tag.en}>
                  {localized(tag, locale)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {work.cast.length > 0 && (
        <section className="ni-section ni-cast" aria-labelledby="taste-cast">
          <header className="ni-section-head">
            <span className="ni-index ni-mono" aria-hidden="true">
              01
            </span>
            <h2 id="taste-cast">{t('screen.castTitle')}</h2>
            <span className="ni-taste-wing-label ni-mono">
              {t('screen.castCount', { people: work.cast.length, plates: totalPhotos })}
            </span>
          </header>

          <ul className="ni-cast-grid">
            {work.cast.map((member, index) => {
              const cover = member.photos[0]
              const name = localized(member.name, locale)
              return (
                <li key={member.id}>
                  <button
                    type="button"
                    className="ni-cast-plate"
                    onClick={() => setActiveMember(index)}
                    aria-haspopup="dialog"
                  >
                    {cover ? (
                      <span className="ni-cast-photo">
                        <img src={cover.src} alt={localized(cover.alt, locale)} loading="lazy" decoding="async" />
                        <span className="ni-cast-index ni-mono">{padTwo(index + 1)}</span>
                      </span>
                    ) : (
                      <span className="ni-cast-monogram" aria-hidden="true">
                        {Array.from(name)[0]}
                      </span>
                    )}
                    <span className="ni-cast-name">{name}</span>
                    {member.latinName !== name && <span className="ni-cast-latin">{member.latinName}</span>}
                    <span className="ni-cast-role">{t('asRole', { role: member.role })}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {active && <CastViewer member={active} workSlug={work.slug} onClose={() => setActiveMember(null)} />}
    </>
  )
}
