import type { PostSummary } from '@/src/features/posts/model'
import { PostItem } from '@/src/features/posts/components/post-item'
import { Link, useLocale } from '@/src/i18n/client'

const COPY = {
  en: {
    index: '02',
    title: 'Selected notes',
    all: 'All notes',
  },
  zh: {
    index: '02',
    title: '精选笔记',
    all: '全部笔记',
  },
} as const

/** 首页「精选笔记」：Hero 之后的代表作入口，帮助访客快速判断内容深度，同时为站内文章提供内链。 */
export function FeaturedNotes({ posts }: { posts: PostSummary[] }) {
  const locale = useLocale()
  const copy = COPY[locale]
  if (posts.length === 0) return null

  return (
    <section className="ni-section ni-home-notes" id="notes" aria-labelledby="ni-home-notes-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono">{copy.index}</span>
        <h2 id="ni-home-notes-title">{copy.title}</h2>
        <Link className="ni-section-link" href="/posts">
          {copy.all} ↗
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
