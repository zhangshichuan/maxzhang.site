import type { PostSummary } from '@/src/features/posts/model'
import { categoryDescription, categoryTitle, type CategoryMeta } from '@/src/features/posts/model/categories'
import { Link, useLocale, useTranslations } from '@/src/i18n/client'
import { CategoryNav } from './category-nav'
import { PostItem } from './post-item'

interface CategoryPageProps {
  category: CategoryMeta
  posts: PostSummary[]
  counts: Record<string, number>
}

/** /categories/<slug> 分类聚合页：服务端渲染完整列表，供爬虫与读者按主题浏览。 */
export function CategoryPage({ category, posts, counts }: CategoryPageProps) {
  const locale = useLocale()
  const t = useTranslations('CategoryPage')
  const tPosts = useTranslations('PostsPage')
  const title = categoryTitle(category, locale)
  const count = String(posts.length).padStart(2, '0')

  return (
    <div className="ni-page ni-page--compact ni-category-page">
      <header className="ni-page-head ni-page-head--compact">
        <div className="ni-page-head-lead">
          <span className="ni-kicker">{t('kicker')}</span>
          <h1 className="ni-compact-title">{title}</h1>
        </div>
        <div className="ni-page-head-meta">
          <div className="ni-head-stats">
            <div className="ni-head-stat">
              <span>{tPosts('metrics.entries')}</span>
              <b>{t('countLabel', { count })}</b>
            </div>
          </div>
          <Link className="ni-section-link" href="/posts">
            {t('all')} ↗
          </Link>
        </div>
      </header>

      <p className="ni-category-desc">{categoryDescription(category, locale)}</p>
      <CategoryNav counts={counts} active={category.slug} />

      <div className="ni-list">
        {posts.length > 0 ? (
          posts.map((post, idx) => <PostItem key={post.slug} post={post} idx={idx} />)
        ) : (
          <div className="ni-empty">
            <p className="ni-empty-title">{t('empty')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
