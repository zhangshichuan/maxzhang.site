import { describe, expect, it } from 'vitest'
import en from '@/messages/en.json'
import zh from '@/messages/zh.json'

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }
type JsonTree = { [key: string]: JsonValue }

function flatten(tree: JsonTree, prefix = ''): Map<string, string> {
  const entries = new Map<string, string>()

  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key

    if (typeof value === 'string') {
      entries.set(path, value)
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (typeof item === 'string') {
          entries.set(`${path}.${index}`, item)
        } else if (item && typeof item === 'object') {
          for (const [childPath, childValue] of flatten(item as JsonTree, `${path}.${index}`)) {
            entries.set(childPath, childValue)
          }
        }
      })
    } else if (value && typeof value === 'object') {
      for (const [childPath, childValue] of flatten(value, path)) {
        entries.set(childPath, childValue)
      }
    }
  }

  return entries
}

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
}

const enMessages = flatten(en as unknown as JsonTree)
const zhMessages = flatten(zh as unknown as JsonTree)

describe('message catalogs', () => {
  it('keeps the English and Chinese key sets identical', () => {
    expect([...zhMessages.keys()].filter((key) => !enMessages.has(key))).toEqual([])
    expect([...enMessages.keys()].filter((key) => !zhMessages.has(key))).toEqual([])
  })

  it('keeps interpolation placeholders aligned', () => {
    const mismatches = [...enMessages.entries()]
      .filter(([key]) => zhMessages.has(key))
      .filter(([key, value]) => placeholders(value).join('|') !== placeholders(zhMessages.get(key) ?? '').join('|'))
      .map(([key]) => key)

    expect(mismatches).toEqual([])
  })

  it('does not ship empty strings except optional units', () => {
    const empty = [...enMessages.entries(), ...zhMessages.entries()]
      .filter(([key, value]) => !key.endsWith('.unit') && value.trim() === '')
      .map(([key]) => key)

    expect(empty).toEqual([])
  })

  it('keeps every page namespace backed by SEO metadata', () => {
    const pages = ['HomePage', 'AboutPage', 'PostsPage', 'SearchPage', 'PhotosPage', 'Chat']
    const missing = pages.flatMap((page) =>
      ['title', 'description'].filter((field) => !enMessages.has(`${page}.meta.${field}`)),
    )

    expect(missing).toEqual([])
  })
})
