import { describe, expect, it } from 'vitest'
import { NAV_ITEMS, TAB_ITEMS, activeKey } from '@/src/shared/components/night/nav'

describe('night navigation model', () => {
  it('keeps six desktop destinations and five bottom tabs', () => {
    expect(NAV_ITEMS.map((item) => item.key)).toEqual(['home', 'posts', 'news', 'taste', 'chat', 'about'])
    expect(TAB_ITEMS.map((item) => item.key)).toEqual(['home', 'posts', 'news', 'taste', 'chat'])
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
    expect(activeKey('/chat')).toBe('chat')
    expect(activeKey('/about')).toBe('about')
    expect(activeKey('/mdx-demo')).toBe('')
  })
})
