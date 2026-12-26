import type { NewsLocale } from './news'

export function formatNewsTimestamp(value: string, locale: NewsLocale): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  // 服务端与浏览器统一按固定时区格式化，避免水合时产生时区差异。
  const offsetHours = locale === 'zh' ? 8 : 0
  const shifted = new Date(date.getTime() + offsetHours * 60 * 60 * 1000).toISOString()
  const stamp = shifted.slice(0, 10) + ' ' + shifted.slice(11, 16)
  return locale === 'zh' ? stamp + ' 北京时间' : stamp + ' UTC'
}
