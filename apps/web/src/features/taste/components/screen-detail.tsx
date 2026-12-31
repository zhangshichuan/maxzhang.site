import { useState } from 'react'
import { useLocale, useTranslations } from '@/src/i18n/client'
import { localized, padTwo, type TasteScreenWork } from '../model'
import { LeadViewer } from './lead-viewer'

interface ScreenDetailProps {
  work: TasteScreenWork
  label: string
}

interface ViewerState {
  leadIndex: number
  stillIndex: number
}

/**
 * Side B work page: the lead's in-scene still leads the spread, with the work
 * facts beside it. A work without leads or stills shows a quiet placeholder
 * rather than the legacy poster.
 */
export function ScreenDetail({ work, label }: ScreenDetailProps) {
  const locale = useLocale()
  const t = useTranslations('TasteDetail')
  const [activeLeadIndex, setActiveLeadIndex] = useState(0)
  const [activeStillIndex, setActiveStillIndex] = useState(0)
  const [viewerState, setViewerState] = useState<ViewerState | null>(null)

  const title = localized(work.title, locale)
  const formatLabel = t(work.format === 'series' ? 'kind.series' : 'kind.film')
  const country = localized(work.country, locale)
  const genres = work.genres.map((genre) => localized(genre, locale)).join(' / ')

  const lead = work.leads[activeLeadIndex]
  const stills = lead?.stills ?? []
  const safeStillIndex = stills.length > 0 ? Math.min(activeStillIndex, stills.length - 1) : 0
  const still = stills[safeStillIndex]
  const monogram = Array.from(lead ? localized(lead.character, locale) : title)[0] ?? '·'
  const viewerLead = viewerState ? work.leads[viewerState.leadIndex] : undefined

  function selectLead(index: number) {
    setActiveLeadIndex(index)
    setActiveStillIndex(0)
  }

  return (
    <>
      <div className="ni-taste-spread">
        <div className="ni-taste-art">
          {work.leads.length > 1 && (
            <div className="ni-lead-switch" role="group" aria-label={t('screen.leadsLabel')}>
              {work.leads.map((item, index) => {
                const active = index === activeLeadIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={active ? 'ni-lead-switch-btn is-active' : 'ni-lead-switch-btn'}
                    aria-pressed={active}
                    onClick={() => selectLead(index)}
                  >
                    {localized(item.character, locale)}
                  </button>
                )
              })}
            </div>
          )}

          <figure className={still ? 'ni-lead-stage' : 'ni-lead-stage is-empty'}>
            {still ? (
              <img src={still.src} alt={localized(still.alt, locale)} />
            ) : (
              <span className="ni-lead-stage-monogram" aria-hidden="true">
                {monogram}
              </span>
            )}
            {stills.length > 1 && (
              <span className="ni-lead-count ni-mono" aria-hidden="true">
                {padTwo(safeStillIndex + 1)} / {padTwo(stills.length)}
              </span>
            )}
          </figure>

          {stills.length > 1 && (
            <div className="ni-lead-thumbs" role="group" aria-label={t('screen.stillsLabel')}>
              {stills.map((item, index) => {
                const active = index === safeStillIndex
                return (
                  <button
                    key={item.src}
                    type="button"
                    className={active ? 'is-active' : undefined}
                    aria-label={t('viewer.thumb', { index: padTwo(index + 1) })}
                    aria-pressed={active}
                    onClick={() => setActiveStillIndex(index)}
                  >
                    <img src={item.src} alt="" loading="lazy" decoding="async" />
                  </button>
                )
              })}
            </div>
          )}

          <div className="ni-lead-caption">
            <p className="ni-screen-plate ni-mono">
              <b>{label}</b> · {formatLabel}
            </p>
            {lead && (
              <div className="ni-lead-identity">
                <p className="ni-lead-character">{localized(lead.character, locale)}</p>
                {lead.actor && (
                  <p className="ni-lead-actor">{t('screen.playedBy', { actor: localized(lead.actor, locale) })}</p>
                )}
              </div>
            )}
            {still ? (
              <p className="ni-screen-credit ni-mono">{t('photoCredit', { credit: still.credit })}</p>
            ) : (
              <p className="ni-screen-credit ni-mono">{t('screen.noStill')}</p>
            )}
            {lead && (
              <button
                type="button"
                className="ni-lead-open ni-mono"
                aria-haspopup="dialog"
                onClick={() => setViewerState({ leadIndex: activeLeadIndex, stillIndex: safeStillIndex })}
              >
                {stills.length > 0 ? t('screen.openViewer') : t('screen.openComments')} →
              </button>
            )}
          </div>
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

      {viewerState && viewerLead && (
        <LeadViewer
          lead={viewerLead}
          workSlug={work.slug}
          initialIndex={viewerState.stillIndex}
          onClose={() => setViewerState(null)}
        />
      )}
    </>
  )
}
