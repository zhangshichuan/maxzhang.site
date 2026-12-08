/**
 * HTML工具函数
 *
 * 导出HTML转义函数，用于防止XSS攻击
 */

import escapeHtml from 'escape-html'

export { escapeHtml }

/**
 * 还原 escape-html 产生的实体。
 *
 * 评论和引用在入库前会被转义，用于 AI 上下文和正文锚点匹配时需要拿回原文。
 */
export function unescapeHtml(value: string): string {
  return value
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
}
