import { SITE_URL, feedUrl } from '@/src/i18n/seo'
import type { Locale } from '@/i18n/routing'
import type { PostSummary } from '@/src/features/posts/model'
import { CATEGORIES, categoryDescription, categoryTitle, type CategoryMeta } from '../model/categories'
import { getAllPostSummaries } from '../queries/posts.server'

const CORE_PAGES: Array<{ title: string; url: string; note: string }> = [
  { title: 'Overview', url: SITE_URL + '/', note: 'Home page: background and selected notes.' },
  {
    title: 'AI News',
    url: SITE_URL + '/news',
    note: 'Daily AI news sweep: models, tools, embodied AI and industry moves.',
  },
  { title: 'Notes (English)', url: SITE_URL + '/posts', note: 'All English notes, newest first.' },
  { title: 'About', url: SITE_URL + '/about', note: 'Background, experience and current focus.' },
  { title: '概览（中文）', url: SITE_URL + '/zh', note: '中文首页：背景与精选笔记。' },
  { title: 'AI 资讯（中文）', url: SITE_URL + '/zh/news', note: '每日 AI 资讯汇总：模型、工具、具身智能与行业动态。' },
  { title: '笔记（中文）', url: SITE_URL + '/zh/posts', note: '全部中文笔记，按时间倒序。' },
  { title: '关于（中文）', url: SITE_URL + '/zh/about', note: '背景、经历与当前方向。' },
]

function clip(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max - 1).trimEnd() + '…'
}

function postLine(post: PostSummary, locale: Locale): string {
  const base = locale === 'zh' ? SITE_URL + '/zh/posts/' : SITE_URL + '/posts/'
  return '- [' + clip(post.title, 160) + '](' + base + post.slug + '): ' + clip(post.summary) + ' (' + post.date + ')'
}

function categorySection(category: CategoryMeta, posts: PostSummary[], locale: Locale): string[] {
  const inCategory = posts.filter((post) => post.category === category.name)
  if (inCategory.length === 0) return []
  const heading = '### ' + categoryTitle(category, locale) + ' (' + inCategory.length + ')'
  return [
    heading,
    '',
    categoryDescription(category, locale),
    '',
    ...inCategory.map((post) => postLine(post, locale)),
    '',
  ]
}

/**
 * Build /llms.txt (https://llmstxt.org): a compact Markdown index of the site for
 * AI agents and answer engines. Google Search ignores llms.txt; this is a low-cost
 * navigation aid, not a ranking mechanism.
 */
export function buildLlmsTxt(): string {
  const en = getAllPostSummaries('en')
  const zh = getAllPostSummaries('zh')

  const lines: string[] = [
    '# Max Zhang — Product Manager & Full-Stack Engineer',
    '',
    '> Product manager and full-stack engineer based in Chengdu, China. Bilingual (English / 简体中文) field notes on AI products, LLM evaluation, agents, RAG, MCP and A2A protocol engineering, plus backend, frontend and DevOps practice.',
    '',
    '## Core pages',
    '',
    ...CORE_PAGES.map((page) => '- [' + page.title + '](' + page.url + '): ' + page.note),
    '- [RSS (English)](' + feedUrl('en') + ') · [RSS (中文)](' + feedUrl('zh') + ')',
    '',
    '## Notes (English)',
    '',
  ]

  for (const category of CATEGORIES) {
    lines.push(...categorySection(category, en, 'en'))
  }

  lines.push('## 笔记（中文）', '')

  for (const category of CATEGORIES) {
    lines.push(...categorySection(category, zh, 'zh'))
  }

  lines.push(
    '## Optional',
    '',
    '- [Sitemap](' + SITE_URL + '/sitemap.xml)',
    '- [中文笔记 RSS](' + feedUrl('zh') + ')',
    '',
  )
  return lines.join('\n')
}
