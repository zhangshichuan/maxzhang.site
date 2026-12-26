import { useLocale, useTranslations } from '@/src/i18n/client'
import { localized, type TasteBook } from '../model'

interface BookDetailProps {
  work: TasteBook
  label: string
}

/** Book page: the jacket first, then the edition's note, facts and tags. */
export function BookDetail({ work, label }: BookDetailProps) {
  const locale = useLocale()
  const t = useTranslations('TasteDetail')
  const title = localized(work.title, locale)
  const author = localized(work.author, locale)
  const publisher = localized(work.publisher, locale)

  return (
    <div className="ni-taste-spread">
      <div className="ni-taste-art">
        <figure className="ni-book-jacket">
          <img src={work.cover} alt={localized(work.coverAlt, locale)} />
        </figure>
        <p className="ni-book-plate ni-mono">
          <b>{label}</b> · {t('kind.book')}
        </p>
        <p className="ni-book-credit ni-mono">{t('book.coverCredit', { credit: work.coverCredit })}</p>
      </div>

      <div className="ni-taste-notes ni-taste-quotable">
        <p className="ni-kicker ni-mono">{t('book.kicker', { year: work.year })}</p>
        <h1 className="ni-page-title ni-taste-title">{title}</h1>
        {work.originalTitle && work.originalTitle !== title && (
          <p className="ni-taste-original ni-mono">{work.originalTitle}</p>
        )}
        <p className="ni-taste-byline">{author}</p>
        <p className="ni-taste-note">{localized(work.note, locale)}</p>

        <dl className="ni-taste-facts">
          <div>
            <dt>{t('book.author')}</dt>
            <dd>{author}</dd>
          </div>
          <div>
            <dt>{t('book.year')}</dt>
            <dd>{work.year}</dd>
          </div>
          <div>
            <dt>{t('book.publisher')}</dt>
            <dd>{publisher}</dd>
          </div>
          <div>
            <dt>{t('book.pages')}</dt>
            <dd>{t('book.pageCount', { count: work.pages })}</dd>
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
