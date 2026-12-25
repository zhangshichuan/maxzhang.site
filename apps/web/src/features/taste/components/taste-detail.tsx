import type { Locale } from '@/i18n/routing'
import { Comment } from '@/src/features/engagement'
import { Link, useTranslations } from '@/src/i18n/client'
import { tasteCommentSlug, type TasteNeighbor, type TasteWork } from '../model'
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

/** One work page: the work itself first, cast plates for screen works, then comments. */
export function TasteDetail({ work, label, prev, next, locale }: TasteDetailProps) {
  const t = useTranslations('TasteDetail')

  return (
    <div className="ni-page ni-taste">
      <Link href="/taste" className="ni-taste-back ni-mono">
        ← {t('back')}
      </Link>

      {work.kind === 'music' ? <RecordDetail work={work} /> : <ScreenDetail work={work} label={label} />}

      <WorkNav prev={prev} next={next} />

      <section id="comments" className="ni-comments ni-taste-comments" aria-label={t('commentsLabel')}>
        <Comment slug={tasteCommentSlug(work.slug)} locale={locale} />
      </section>
    </div>
  )
}
