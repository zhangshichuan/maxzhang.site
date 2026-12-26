import type { CollectionPreviewItem } from '@/src/features/taste'
import { Link, useTranslations } from '@/src/i18n/client'

/** 首页书影音：五件混合作品，封面完整呈现，保持原色。 */
export function HomeCollection({ items }: { items: CollectionPreviewItem[] }) {
  const t = useTranslations('HomePage')
  if (items.length === 0) return null

  return (
    <section className="ni-section ni-home-collection" id="collection" aria-labelledby="ni-home-collection-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono">{t('sections.collectionIndex')}</span>
        <h2 id="ni-home-collection-title">{t('sections.collectionTitle')}</h2>
        <Link className="ni-section-link" href="/taste">
          {t('sections.collectionAll')} ↗
        </Link>
      </header>
      <div className="ni-home-shelf">
        {items.map((item) => (
          <Link key={item.slug} href={'/taste/' + item.slug} className="ni-home-work">
            <span className="ni-home-work-mat">
              <img src={item.cover} alt={item.coverAlt} loading="lazy" />
            </span>
            <span className="ni-home-work-title">{item.title}</span>
            <span className="ni-home-work-meta">{item.meta}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
