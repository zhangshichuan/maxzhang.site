import type { CollectionPreviewItem } from '@/src/features/taste'
import { Link, useTranslations } from '@/src/i18n/client'

const padIndex = (index: number) => String(index).padStart(2, '0')

/**
 * 预览模型只区分 music / screen / book，而 TasteDetail 的类别文案按 film / series 细分；
 * 首页候选的 screen 作品均为电影，因此 screen 取 film 文案。
 */
const KIND_LABEL_KEY: Record<CollectionPreviewItem['kind'], string> = {
  music: 'kind.music',
  screen: 'kind.film',
  book: 'kind.book',
}

/** 首页书影音：五件混合作品立在带编号与类别标签的基座架上，封面完整呈现，保持原色。 */
export function HomeCollection({ items }: { items: CollectionPreviewItem[] }) {
  const t = useTranslations('HomePage')
  const tTaste = useTranslations('TasteDetail')
  if (items.length === 0) return null

  return (
    <section className="ni-section ni-home-collection" id="collection" aria-labelledby="ni-home-collection-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono">{t('sections.collectionIndex')}</span>
        <h2 id="ni-home-collection-title">{t('sections.collectionTitle')}</h2>
        <span className="ni-section-count ni-mono">{t('sections.collectionCount', { count: items.length })}</span>
        <Link className="ni-section-link" href="/taste">
          {t('sections.collectionAll')} ↗
        </Link>
      </header>
      <div className="ni-home-shelf">
        {items.map((item, idx) => (
          <Link key={item.slug} href={`/taste/${item.slug}`} className="ni-home-work">
            <span className="ni-home-work-head ni-mono">
              <span className="ni-home-work-index">{padIndex(idx + 1)}</span>
              <span className="ni-home-work-kind">{tTaste(KIND_LABEL_KEY[item.kind])}</span>
            </span>
            <span className="ni-home-work-mat">
              {item.cover && <img src={item.cover} alt={item.coverAlt} loading="lazy" />}
            </span>
            <span className="ni-home-work-title">{item.title}</span>
            <span className="ni-home-work-meta">{item.meta}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
