import type { PostSummary } from '@/src/features/posts/model'
import { PostItem } from '@/src/features/posts/components/post-item'
import { Link, useTranslations } from '@/src/i18n/client'

/** 首页「精选笔记」：Hero 之后的代表作入口，帮助访客快速判断内容深度，同时为站内文章提供内链。 */
export function FeaturedNotes({ posts }: { posts: PostSummary[] }) {
  const t = useTranslations('HomePage')
  if (posts.length === 0) return null

  return (
    <section className="ni-section ni-home-notes" id="notes" aria-labelledby="ni-home-notes-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono">{t('sections.notesIndex')}</span>
        <h2 id="ni-home-notes-title">{t('sections.notesTitle')}</h2>
        <Link className="ni-section-link" href="/posts">
          {t('sections.notesAll')} ↗
        </Link>
      </header>
      <div className="ni-list">
        {posts.map((post, idx) => (
          <PostItem key={post.slug} post={post} idx={idx} />
        ))}
      </div>
    </section>
  )
}
