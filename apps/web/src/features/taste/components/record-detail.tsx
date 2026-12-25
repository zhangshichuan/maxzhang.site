import { useLocale, useTranslations } from '@/src/i18n/client'
import { formatClock, localized, padTwo, type TasteMusicWork } from '../model'
import { RecordStage } from './record-stage'

interface RecordDetailProps {
  work: TasteMusicWork
}

/** Side A work page: the record stage on the left, note, lyric and disc facts on the right. */
export function RecordDetail({ work }: RecordDetailProps) {
  const locale = useLocale()
  const t = useTranslations('TasteDetail')
  const artist = localized(work.artist, locale)
  const album = localized(work.album, locale)

  return (
    <div className="ni-taste-spread">
      <div>
        <RecordStage
          cover={work.cover}
          coverAlt={localized(work.coverAlt, locale)}
          previewSrc={work.preview}
          coverCredit={work.coverCredit}
        />
      </div>

      <div className="ni-taste-notes">
        <p className="ni-kicker ni-mono">{t('record.kicker', { track: padTwo(work.trackNo), year: work.albumYear })}</p>
        <h1 className="ni-page-title ni-taste-title">{localized(work.title, locale)}</h1>
        <p className="ni-taste-byline">
          {artist}
          <span aria-hidden="true">—</span>
          {album}
        </p>
        <p className="ni-taste-note">{localized(work.note, locale)}</p>

        {work.lyric && (
          <figure className="ni-taste-lyric">
            <blockquote>
              <p>{localized(work.lyric, locale)}</p>
            </blockquote>
            <figcaption>
              <cite>{t('record.lyricLabel')}</cite>
            </figcaption>
          </figure>
        )}

        <dl className="ni-taste-facts">
          <div>
            <dt>{t('record.artist')}</dt>
            <dd>{artist}</dd>
          </div>
          <div>
            <dt>{t('record.album')}</dt>
            <dd>
              {album} · {work.albumYear}
            </dd>
          </div>
          <div>
            <dt>{t('record.track')}</dt>
            <dd>
              {padTwo(work.trackNo)} / {padTwo(work.trackCount)}
            </dd>
          </div>
          <div>
            <dt>{t('record.duration')}</dt>
            <dd>{formatClock(work.durationSeconds)}</dd>
          </div>
          <div>
            <dt>{t('record.genre')}</dt>
            <dd>{localized(work.genre, locale)}</dd>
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
  )
}
