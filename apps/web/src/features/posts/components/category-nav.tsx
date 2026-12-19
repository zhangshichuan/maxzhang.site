import { CATEGORIES, categoryTitle } from '@/src/features/posts/model/categories'
import { Link, useLocale } from '@/src/i18n/client'

const LABEL = { en: 'Browse by category', zh: '按分类浏览' } as const

interface CategoryNavProps {
  counts: Record<string, number>
  active?: string
}

/** 分类聚合页的导航：列表页与分类页共用。 */
export function CategoryNav({ counts, active }: CategoryNavProps) {
  const locale = useLocale()

  return (
    <nav className="ni-hub-tabs" aria-label={LABEL[locale]}>
      {CATEGORIES.map((category) => {
        const isActive = active === category.slug
        return (
          <Link
            key={category.slug}
            href={'/categories/' + category.slug}
            className="ni-hub-tab"
            data-active={isActive ? 'true' : undefined}
            aria-current={isActive ? 'page' : undefined}
          >
            <span>{categoryTitle(category, locale)}</span>
            <b>{String(counts[category.name] ?? 0).padStart(2, '0')}</b>
          </Link>
        )
      })}
    </nav>
  )
}
