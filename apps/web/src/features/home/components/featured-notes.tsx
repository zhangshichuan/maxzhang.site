import type { PostSummary } from '@/src/features/posts/model'
import { Link, useTranslations } from '@/src/i18n/client'

const padIndex = (index: number) => String(index).padStart(2, '0')

/** 首页「精选笔记」：首篇作为头条故事，其余按编号索引行排列，帮助访客快速判断内容深度，同时为站内文章提供内链。 */
export function FeaturedNotes({ posts }: { posts: PostSummary[] }) {
  const t = useTranslations('HomePage')
  const tPosts = useTranslations('PostsPage')
  if (posts.length === 0) return null

  const [lead, ...rest] = posts
  const readingTime = (post: PostSummary) => tPosts('readingTime', { minutes: Math.ceil(post.readTime.minutes) })

  return (
    <section className="ni-section ni-home-notes" id="notes" aria-labelledby="ni-home-notes-title">
      <header className="ni-section-head">
        <span className="ni-index ni-mono">{t('sections.notesIndex')}</span>
        <h2 id="ni-home-notes-title">{t('sections.notesTitle')}</h2>
        <span className="ni-section-count ni-mono">{t('sections.notesCount', { count: posts.length })}</span>
        <Link className="ni-section-link" href="/posts">
          {t('sections.notesAll')} ↗
        </Link>
      </header>
      <ol className="ni-home-notes-list">
        <li className="ni-home-lead">
          <Link className="ni-home-lead-link" href={`/posts/${lead.slug}`}>
            <span className="ni-home-lead-meta ni-mono">
              <span className="ni-home-lead-index">01</span>
              <span>{lead.date}</span>
              <span>{readingTime(lead)}</span>
            </span>
            <span className="ni-home-lead-title">{lead.title}</span>
            <span className="ni-home-lead-summary">{lead.summary}</span>
            <span className="ni-home-lead-more ni-mono">{t('sections.notesRead')} ↗</span>
            <span className="ni-home-lead-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </li>
        {rest.map((post, idx) => (
          <li className="ni-home-row" key={post.slug}>
            <Link className="ni-home-row-link" href={`/posts/${post.slug}`}>
              <span className="ni-home-row-index ni-mono">{padIndex(idx + 2)}</span>
              <span className="ni-home-row-main">
                <span className="ni-home-row-title">{post.title}</span>
                <span className="ni-home-row-meta ni-mono">
                  {post.date} · {readingTime(post)}
                </span>
              </span>
              <span className="ni-home-row-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
