import type { PostSummary } from '@/src/features/posts/model'
import { Link, useLocale } from '@/src/i18n/client'
import { PostItem } from './post-item'

const COPY = {
  en: { title: 'Related notes', all: 'All notes' },
  zh: { title: '相关笔记', all: '全部笔记' },
} as const

/** 文章底部的相关文章区块，把长篇笔记串成主题簇。 */
export function RelatedPosts({ posts }: { posts: PostSummary[] }) {
  const locale = useLocale()
  const copy = COPY[locale]
  if (posts.length === 0) return null

  return (
    <section className="ni-related" aria-labelledby="ni-related-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono" aria-hidden="true">
          ↗
        </span>
        <h2 id="ni-related-title">{copy.title}</h2>
        <Link className="ni-section-link" href="/posts">
          {copy.all}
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
