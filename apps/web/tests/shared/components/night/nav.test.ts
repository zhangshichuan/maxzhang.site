import { describe, expect, it } from 'vitest'
import { NAV_ITEMS, TAB_ITEMS, activeKey } from '@/src/shared/components/night/nav'

describe('night navigation model', () => {
  it('keeps five desktop destinations and four bottom tabs', () => {
    expect(NAV_ITEMS.map((item) => item.key)).toEqual(['home', 'posts', 'news', 'taste', 'about'])
    expect(NAV_ITEMS.map((item) => item.index)).toEqual(['01', '02', '03', '04', '05'])
    expect(TAB_ITEMS.map((item) => item.key)).toEqual(['home', 'posts', 'news', 'taste'])
  })

  it('maps locale-stripped pathnames to their owning destination', () => {
    expect(activeKey('/')).toBe('home')
    expect(activeKey('/posts')).toBe('posts')
    expect(activeKey('/posts/some-article')).toBe('posts')
    expect(activeKey('/categories/ai')).toBe('posts')
    expect(activeKey('/search')).toBe('posts')
    expect(activeKey('/news')).toBe('news')
    expect(activeKey('/taste')).toBe('taste')
    expect(activeKey('/taste/some-work')).toBe('taste')
    expect(activeKey('/photos/old-slug')).toBe('taste')
    expect(activeKey('/about')).toBe('about')
    expect(activeKey('/chat')).toBe('')
    expect(activeKey('/mdx-demo')).toBe('')
  })
})
