import { createFileRoute, notFound } from '@tanstack/react-router'
import { loadTasteWorkFn, primaryStill, TasteDetail } from '@/src/features/taste'
import { getMessage } from '@/src/i18n/messages'
import { breadcrumbJsonLd, buildSeoHead, privateHead, webPageJsonLd } from '@/src/i18n/seo'
import { NotFoundPage } from '@/src/shared/components'

export const Route = createFileRoute('/_en/taste/$slug')({
  loader: async ({ params, context }) => {
    const data = await loadTasteWorkFn({ data: { slug: params.slug, locale: context.locale } })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return privateHead(`${getMessage('en', 'Common.notFound.title') ?? 'Page not found'} — Max Zhang`)
    }
    const { work } = loaderData
    const tr = (text: { zh: string; en: string }) => text.en || text.zh
    const path = `/taste/${work.slug}`
    const title = tr(work.title)
    const description = tr(work.note)
    const formatLabel =
      work.kind === 'screen'
        ? (getMessage('en', work.format === 'series' ? 'TastePage.format.series' : 'TastePage.format.film') ??
          (work.format === 'series' ? 'Series' : 'Film'))
        : ''
    const section =
      work.kind === 'music' ? tr(work.artist) : work.kind === 'book' ? tr(work.author) : `${formatLabel} · ${work.year}`
    const keywords = [
      title,
      ...(work.kind === 'music'
        ? [tr(work.artist), ...work.tracks.map((track) => tr(track.title))]
        : work.kind === 'book'
          ? [tr(work.author), ...(work.originalTitle ? [work.originalTitle] : [])]
          : [work.originalTitle, tr(work.creator)]),
      ...work.tags.map((tag) => tr(tag)),
    ]
    const still = work.kind === 'screen' ? primaryStill(work) : undefined
    const image =
      work.kind === 'screen'
        ? still
          ? { url: still.src, alt: tr(still.alt) }
          : work.cover
            ? { url: work.cover, alt: tr(work.coverAlt ?? work.title) }
            : undefined
        : { url: work.cover, alt: tr(work.coverAlt) }
    return buildSeoHead({
      locale: 'en',
      path,
      title: `${title} — ${section} — Max Zhang`,
      description,
      keywords,
      image,

      jsonLd: [
        webPageJsonLd('en', { path, name: title, description }),
        breadcrumbJsonLd('en', [
          { name: getMessage('en', 'Common.nav.home') ?? 'Home', path: '/' },
          { name: getMessage('en', 'Common.nav.taste') ?? 'Taste', path: '/taste' },
          { name: title, path },
        ]),
      ],
    })
  },
  component: TasteDetailComponent,
  notFoundComponent: NotFoundPage,
})

function TasteDetailComponent() {
  const { work, label, prev, next } = Route.useLoaderData()
  const { locale } = Route.useRouteContext()
  return <TasteDetail work={work} label={label} prev={prev} next={next} locale={locale} />
}
