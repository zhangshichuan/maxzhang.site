import { Comment, QuoteAnnotations, SelectionComment, ViewCounter } from '@/src/features/engagement'
import type { Post, PostSummary } from '@/src/features/posts/model'
import { categorySlug } from '@/src/features/posts/model/categories'
import { AudioPlayer, BackToTop } from '@/src/shared/components'
import { Link, useTranslations } from '@/src/i18n/client'
import { MessageCircle } from 'lucide-react'
import { Suspense } from 'react'
import { ArticleToc } from './article-toc'
import { PostMdx } from './post-mdx'
import { RelatedPosts } from './related-posts'

interface PostPageProps {
  post: Post
  commentCount: number
  related?: PostSummary[]
  locale: string
}

export function PostPage({ post, commentCount, related, locale }: PostPageProps) {
  const tPost = useTranslations('PostPage')
  const tPosts = useTranslations('PostsPage')
  const readingTime = Math.ceil(post.readTime.minutes)
  const category = categorySlug(post.category)

  return (
    <div className="ni-page">
      <div className="ni-article-layout">
        <div className="ni-article-rail">
          <ArticleToc content={post.content} />
          <BackToTop />
        </div>
        <div className="ni-article-body ni-article">
          <article>
            <header className="ni-article-head">
              <div className="ni-article-kicker">
                <span>{tPost('readingTime', { minutes: readingTime })}</span>
                {post.aiAssisted && <span className="ni-article-ai">{tPosts('aiAssisted')}</span>}
                {category && (
                  <Link className="ni-article-cat" href={'/categories/' + category}>
                    {post.category}
                  </Link>
                )}
              </div>

              <h1 className="ni-article-title">{post.title}</h1>

              <div className="ni-article-meta-row">
                <div className="ni-article-meta">
                  <span>{post.date}</span>
                  {post.updated && post.updated !== post.date && (
                    <span>{tPosts('updated', { date: post.updated })}</span>
                  )}
                  <span>{post.author}</span>
                  <ViewCounter slug={post.slug} locale={locale} />
                  <a href="#comments">
                    <MessageCircle aria-hidden="true" />
                    {commentCount}
                  </a>
                </div>

                <div className="ni-article-tools">
                  <AudioPlayer slug={post.slug} lang={locale} />
                </div>
              </div>
            </header>

            <div className="ni-prose">
              <Suspense
                fallback={
                  <div className="ni-loading" style={{ marginTop: 0 }}>
                    {tPost('loading')}
                  </div>
                }
              >
                <PostMdx locale={locale} slug={post.slug} />
              </Suspense>
            </div>

            <QuoteAnnotations slug={post.slug} locale={locale} />
            <SelectionComment slug={post.slug} locale={locale} />
          </article>

          {related && related.length > 0 && <RelatedPosts posts={related} />}

          <section id="comments" className="ni-comments" aria-label={tPost('commentsLabel')}>
            <Comment slug={post.slug} locale={locale} />
          </section>
        </div>
      </div>
    </div>
  )
}
