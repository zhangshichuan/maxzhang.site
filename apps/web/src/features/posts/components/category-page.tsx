import type { PostSummary } from '@/src/features/posts/model'
import { categoryDescription, categoryTitle, type CategoryMeta } from '@/src/features/posts/model/categories'
import { Link, useLocale } from '@/src/i18n/client'
import { CategoryNav } from './category-nav'
import { PostItem } from './post-item'

const COPY = {
  en: {
    kicker: 'Notes / Category',
    all: 'All notes',
    indexTitle: 'Notes in this category',
    empty: 'No notes in this category yet.',
  },
  zh: {
    kicker: '笔记 / 分类',
    all: '全部笔记',
    indexTitle: '本分类下的笔记',
    empty: '这个分类下暂时没有笔记。',
  },
} as const

interface CategoryPageProps {
  category: CategoryMeta
  posts: PostSummary[]
  counts: Record<string, number>
}

/** /categories/<slug> 分类聚合页：服务端渲染完整列表，供爬虫与读者按主题浏览。 */
export function CategoryPage({ category, posts, counts }: CategoryPageProps) {
  const locale = useLocale()
  const copy = COPY[locale]
  const title = categoryTitle(category, locale)

  return (
    <div className="ni-page">
      <header className="ni-page-head">
        <p className="ni-kicker ni-mono ni-page-kicker">{copy.kicker}</p>
        <div className="ni-page-head-grid">
          <h1 className="ni-page-title">{title}</h1>
          <div className="ni-page-aside">
            <p className="ni-page-desc">{categoryDescription(category, locale)}</p>
            <p className="ni-page-note">
              <Link href="/posts">{copy.all} ↗</Link>
            </p>
          </div>
        </div>
        <CategoryNav counts={counts} active={category.slug} />
      </header>

      <section className="ni-section" aria-labelledby="ni-category-index">
        <header className="ni-section-head">
          <span className="ni-index ni-mono">01</span>
          <h2 id="ni-category-index">{copy.indexTitle}</h2>
          <span className="ni-section-link" aria-hidden="true">
            {String(posts.length).padStart(2, '0')}
          </span>
        </header>
        <div className="ni-list">
          {posts.length > 0 ? (
            posts.map((post, idx) => <PostItem key={post.slug} post={post} idx={idx} />)
          ) : (
            <div className="ni-empty">
              <p className="ni-empty-title">{copy.empty}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
