import type { Locale } from '@/i18n/routing'
import { Comment, QuoteAnnotations, SelectionComment } from '@/src/features/engagement'
import { Link, useTranslations } from '@/src/i18n/client'
import { tasteCommentSlug, type TasteNeighbor, type TasteWork } from '../model'
import { BookDetail } from './book-detail'
import { RecordDetail } from './record-detail'
import { ScreenDetail } from './screen-detail'
import { WorkNav } from './work-nav'

interface TasteDetailProps {
  work: TasteWork
  label: string
  prev: TasteNeighbor | null
  next: TasteNeighbor | null
  locale: Locale
}

/** One work page: the work itself first (lead stills for screen works), then comments. */
export function TasteDetail({ work, label, prev, next, locale }: TasteDetailProps) {
  const t = useTranslations('TasteDetail')
  const commentSlug = tasteCommentSlug(work.slug)

  return (
    <div className="ni-page ni-taste">
      <Link href="/taste" className="ni-taste-back ni-mono">
        ← {t('back')}
      </Link>

      {work.kind === 'music' ? (
        <RecordDetail key={work.slug} work={work} />
      ) : work.kind === 'book' ? (
        <BookDetail key={work.slug} work={work} label={label} />
      ) : (
        <ScreenDetail key={work.slug} work={work} label={label} />
      )}

      <QuoteAnnotations slug={commentSlug} locale={locale} rootSelector=".ni-taste-quotable" />
      <SelectionComment slug={commentSlug} locale={locale} rootSelector=".ni-taste-quotable" aiReplies={false} />

      <WorkNav prev={prev} next={next} />

      <section id="comments" className="ni-comments ni-taste-comments" aria-label={t('commentsLabel')}>
        <Comment slug={commentSlug} locale={locale} />
      </section>
    </div>
  )
}
