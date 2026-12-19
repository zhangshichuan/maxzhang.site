/**
 * 首页「精选笔记」的手动策展顺序（由 Max 维护此列表，不按浏览量自动生成）。
 * 以 AI 产品经理、大模型基础与 AI 工程实践为主；不存在的 slug 会被自动跳过，
 * 数量不足时由 selectFeaturedPosts 用最新文章补齐。
 */
export const FEATURED_POST_SLUGS = [
  'ai-product-manager-role-guide',
  'ai-large-model-fundamentals-guide',
  'ai-product-design-principles',
  'ai-product-evaluation',
  'ai-product-docs-and-prd',
  'rag-knowledge-base-guide',
] as const

export const FEATURED_LIMIT = 6
