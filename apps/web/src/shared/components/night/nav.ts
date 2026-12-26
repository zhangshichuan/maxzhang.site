export type NavKey = 'home' | 'posts' | 'news' | 'taste' | 'chat' | 'about'

export type NavItem = {
  index: string
  key: NavKey
  href: '/' | '/posts' | '/news' | '/taste' | '/chat' | '/about'
}

export const NAV_ITEMS = [
  { index: '01', key: 'home', href: '/' },
  { index: '02', key: 'posts', href: '/posts' },
  { index: '03', key: 'news', href: '/news' },
  { index: '04', key: 'taste', href: '/taste' },
  { index: '05', key: 'chat', href: '/chat' },
  { index: '06', key: 'about', href: '/about' },
] as const satisfies readonly NavItem[]

export type TabKey = Exclude<NavKey, 'about'>

/** The five primary destinations in the mobile bottom tab bar. About lives in the top-bar avatar. */
export const TAB_ITEMS = NAV_ITEMS.filter(
  (item): item is (typeof NAV_ITEMS)[number] & { key: TabKey } => item.key !== 'about',
)

/**
 * Maps an internal pathname (locale stripped) to the owning primary destination.
 * Search and category hubs belong to Notes; the legacy photo routes belong to Collection.
 */
export function activeKey(internalPath: string): NavKey | '' {
  const segment = internalPath.split('/').find(Boolean)
  if (!segment) return 'home'

  switch (segment) {
    case 'posts':
    case 'search':
    case 'categories':
      return 'posts'
    case 'news':
      return 'news'
    case 'taste':
    case 'photos':
      return 'taste'
    case 'chat':
      return 'chat'
    case 'about':
      return 'about'
    default:
      return ''
  }
}
