import { PostItem } from '@/src/features/posts/components'
import type { PostSummaryWithViews } from '@/src/features/posts/model'
import { CATEGORIES } from '@/src/features/posts/model/categories'
import { useTranslations } from '@/src/i18n/client'
import { CategoryNav } from './category-nav'
import Fuse from 'fuse.js'
import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

interface PostsClientProps {
  posts: PostSummaryWithViews[]
  initialSearch?: { q?: string }
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function PostsClient({ posts, initialSearch }: PostsClientProps) {
  const t = useTranslations('PostsPage')
  const latest = posts[0]?.date ?? '—'
  const [query, setQuery] = useState(initialSearch?.q ?? '')

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const category of CATEGORIES) counts[category.name] = 0
    for (const post of posts) {
      if (post.category in counts) counts[post.category] += 1
    }
    return counts
  }, [posts])

  const fuse = useMemo(
    () =>
      new Fuse(posts, {
        keys: ['title', 'summary'],
        threshold: 0.3,
        includeScore: true,
      }),
    [posts],
  )

  const trimmed = query.trim()
  const filteredPosts = useMemo(() => {
    if (!trimmed) return posts
    return fuse.search(trimmed).map((result) => result.item)
  }, [trimmed, fuse, posts])

  // 搜索即筛选：?q= 跟着地址栏走，刷新或分享链接时能还原同一组结果。
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search)
      if (trimmed) params.set('q', trimmed)
      else params.delete('q')
      const queryString = params.toString()
      const newUrl = queryString ? window.location.pathname + '?' + queryString : window.location.pathname
      window.history.replaceState(null, '', newUrl)
    }, 300)
    return () => clearTimeout(timer)
  }, [trimmed])

  return (
    <div className="ni-page ni-page--compact ni-notes-page">
      <header className="ni-page-head ni-page-head--compact">
        <div className="ni-page-head-lead">
          <span className="ni-kicker">{t('kicker')}</span>
          <h1 className="ni-compact-title">{t('title')}</h1>
        </div>
        <div className="ni-page-head-meta">
          <div className="ni-head-stats">
            <div className="ni-head-stat">
              <span>{t('metrics.entries')}</span>
              <b>{t('countLabel', { count: pad(posts.length) })}</b>
            </div>
            <div className="ni-head-stat">
              <span>{t('metrics.latest')}</span>
              <b>{latest}</b>
            </div>
          </div>
        </div>
      </header>

      <div className="ni-notes-toolbar">
        <CategoryNav counts={categoryCounts} />
        <form className="ni-search-form" role="search" onSubmit={(event) => event.preventDefault()}>
          <Search className="ni-search-icon" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchLabel')}
            autoComplete="off"
            spellCheck={false}
            className="ni-search-input"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="ni-search-clear"
              aria-label={t('searchClear')}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </form>
      </div>

      {trimmed && (
        <div className="ni-status">
          <p className="ni-status-count" aria-live="polite">
            {t('searchFound', { count: filteredPosts.length })}
          </p>
          <button type="button" onClick={() => setQuery('')} className="ni-clear">
            {t('searchClearFilters')}
          </button>
        </div>
      )}

      <div className="ni-list">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post, idx) => <PostItem key={post.slug} post={post} idx={idx} />)
        ) : trimmed ? (
          <div className="ni-empty">
            <span className="ni-empty-code">{t('searchNoMatchCode')}</span>
            <p className="ni-empty-title">{t('searchNoResults')}</p>
            <button type="button" onClick={() => setQuery('')} className="ni-btn">
              {t('searchClearFilters')}
            </button>
          </div>
        ) : (
          <div className="ni-empty">
            <span className="ni-empty-code">{t('emptyCode')}</span>
            <p className="ni-empty-title">{t('noPosts')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
