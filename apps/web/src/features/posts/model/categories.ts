import type { Locale } from '@/i18n/routing'

/**
 * 文章分类元数据。
 *
 * category 是 frontmatter 里的固定枚举，slug 用于 /categories/<slug> 聚合页，
 * 中英文案在这里维护，避免依赖消息目录的 UI 文案键。
 */
export const CATEGORY_NAMES = ['AI', 'Backend', 'Frontend', 'DevOps'] as const
export type CategoryName = (typeof CATEGORY_NAMES)[number]

export interface CategoryCopy {
  title: string
  description: string
}

export interface CategoryMeta {
  name: CategoryName
  slug: string
  copy: Record<Locale, CategoryCopy>
}

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    name: 'AI',
    slug: 'ai',
    copy: {
      en: {
        title: 'AI',
        description: 'Field notes on AI products, LLM evaluation, agents, RAG, MCP and A2A protocol engineering.',
      },
      zh: {
        title: 'AI',
        description: '关于 AI 产品、LLM 评测、Agent、RAG、MCP 与 A2A 协议工程的实践笔记。',
      },
    },
  },
  {
    name: 'Backend',
    slug: 'backend',
    copy: {
      en: {
        title: 'Backend',
        description: 'Notes on backend architecture, Node.js services, data modelling and production reliability.',
      },
      zh: {
        title: '后端',
        description: '关于后端架构、Node.js 服务、数据建模与生产可靠性的笔记。',
      },
    },
  },
  {
    name: 'Frontend',
    slug: 'frontend',
    copy: {
      en: {
        title: 'Frontend',
        description: 'Notes on frontend architecture, design patterns, performance and developer experience.',
      },
      zh: {
        title: '前端',
        description: '关于前端架构、设计模式、性能与开发体验的笔记。',
      },
    },
  },
  {
    name: 'DevOps',
    slug: 'devops',
    copy: {
      en: {
        title: 'DevOps',
        description: 'Notes on deployment, observability, containers and platform operations.',
      },
      zh: {
        title: 'DevOps',
        description: '关于部署、可观测性、容器与平台运维的笔记。',
      },
    },
  },
] as const

const BY_NAME = new Map<string, CategoryMeta>(CATEGORIES.map((category) => [category.name, category]))
const BY_SLUG = new Map<string, CategoryMeta>(CATEGORIES.map((category) => [category.slug, category]))

export function isCategoryName(value: string): value is CategoryName {
  return BY_NAME.has(value)
}

/** Return the URL slug for a frontmatter category name, or undefined for unknown categories. */
export function categorySlug(name: string): string | undefined {
  return BY_NAME.get(name.trim())?.slug
}

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return BY_SLUG.get(slug.trim().toLowerCase())
}

export function categoryTitle(category: CategoryMeta, locale: Locale): string {
  return category.copy[locale].title
}

export function categoryDescription(category: CategoryMeta, locale: Locale): string {
  return category.copy[locale].description
}
