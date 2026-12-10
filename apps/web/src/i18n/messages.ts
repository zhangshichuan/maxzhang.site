import type { Locale } from '@/i18n/routing'
import enMessages from '@/messages/en.json'
import zhMessages from '@/messages/zh.json'

type MessageNode = Record<string, unknown> | string | unknown[] | undefined
type MessageParams = Record<string, string | number>

const catalogs: Record<Locale, Record<string, unknown>> = {
  en: enMessages as Record<string, unknown>,
  zh: zhMessages as Record<string, unknown>,
}

function lookup(catalog: Record<string, unknown>, path: string): MessageNode {
  let node: MessageNode = catalog
  for (const key of path.split('.')) {
    if (node && typeof node === 'object' && !Array.isArray(node)) {
      node = (node as Record<string, unknown>)[key] as MessageNode
    } else {
      return undefined
    }
  }
  return node
}

function interpolate(value: string, params?: MessageParams): string {
  if (!params) return value
  return value.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match))
}

/** Resolve a dotted message path without React, shared by the server and the client. */
export function getMessage(locale: Locale, path: string, params?: MessageParams): string | undefined {
  const value = lookup(catalogs[locale], path)
  return typeof value === 'string' ? interpolate(value, params) : undefined
}

export interface Translator {
  (key: string, params?: MessageParams): string
  raw<T = unknown>(key: string): T
  has(key: string): boolean
}

/** Namespace-scoped translator used by both components and route `head` functions. */
export function createTranslator(locale: Locale, namespace: string): Translator {
  const catalog = catalogs[locale]

  const t = ((key: string, params?: MessageParams) => {
    const value = lookup(catalog, `${namespace}.${key}`)
    if (typeof value !== 'string') return String(value ?? key)
    return interpolate(value, params)
  }) as Translator

  t.raw = <T = unknown>(key: string): T => lookup(catalog, `${namespace}.${key}`) as T
  t.has = (key: string): boolean => lookup(catalog, `${namespace}.${key}`) !== undefined

  return t
}

/**
 * Standard SEO head for a page namespace.
 *
 * Every public namespace keeps `meta.title` and `meta.description` next to its
 * visible copy, so the document head uses the same source as the page body.
 */
export function pageHead(locale: Locale, namespace: string) {
  return {
    meta: [
      { title: getMessage(locale, `${namespace}.meta.title`) ?? 'Max Zhang' },
      { name: 'description', content: getMessage(locale, `${namespace}.meta.description`) ?? '' },
    ],
  }
}
