import type { Locale } from '@/i18n/routing'

/** 固定 20 位嘉宾；顺序与 chat 服务的 personas 保持一致。 */
export const GUEST_IDS = [
  'steve-jobs',
  'elon-musk',
  'charlie-munger',
  'naval-ravikant',
  'nassim-taleb',
  'richard-feynman',
  'paul-graham',
  'andrej-karpathy',
  'ilya-sutskever',
  'zhang-yiming',
  'zhang-xuefeng',
  'mrbeast',
  'donald-trump',
  'justin-sun',
  'fei-fei-li',
  'yann-lecun',
  'peter-thiel',
  'dhh',
  'linus-torvalds',
  'hayao-miyazaki',
] as const

export type GuestId = (typeof GUEST_IDS)[number]

export type LocalizedText = {
  zh: string
  en: string
}

export type Guest = {
  id: GuestId
  name: LocalizedText
  short: LocalizedText
  field: LocalizedText
  initials: string
}

export const GUESTS: readonly Guest[] = [
  {
    id: 'steve-jobs',
    name: { zh: '史蒂夫·乔布斯', en: 'Steve Jobs' },
    short: { zh: '乔布斯', en: 'Jobs' },
    field: { zh: '产品与设计', en: 'Product & Design' },
    initials: 'SJ',
  },
  {
    id: 'elon-musk',
    name: { zh: '埃隆·马斯克', en: 'Elon Musk' },
    short: { zh: '马斯克', en: 'Musk' },
    field: { zh: '工程与第一性原理', en: 'Engineering & First Principles' },
    initials: 'EM',
  },
  {
    id: 'charlie-munger',
    name: { zh: '查理·芒格', en: 'Charlie Munger' },
    short: { zh: '芒格', en: 'Munger' },
    field: { zh: '投资与多元思维', en: 'Investing & Mental Models' },
    initials: 'CM',
  },
  {
    id: 'naval-ravikant',
    name: { zh: '纳瓦尔·拉维坎特', en: 'Naval Ravikant' },
    short: { zh: '纳瓦尔', en: 'Naval' },
    field: { zh: '财富与杠杆', en: 'Wealth & Leverage' },
    initials: 'NR',
  },
  {
    id: 'nassim-taleb',
    name: { zh: '纳西姆·塔勒布', en: 'Nassim Taleb' },
    short: { zh: '塔勒布', en: 'Taleb' },
    field: { zh: '风险与反脆弱', en: 'Risk & Antifragility' },
    initials: 'NT',
  },
  {
    id: 'richard-feynman',
    name: { zh: '理查德·费曼', en: 'Richard Feynman' },
    short: { zh: '费曼', en: 'Feynman' },
    field: { zh: '科学与学习', en: 'Science & Learning' },
    initials: 'RF',
  },
  {
    id: 'paul-graham',
    name: { zh: '保罗·格雷厄姆', en: 'Paul Graham' },
    short: { zh: 'Paul Graham', en: 'Paul Graham' },
    field: { zh: '创业与写作', en: 'Startups & Writing' },
    initials: 'PG',
  },
  {
    id: 'andrej-karpathy',
    name: { zh: '安德烈·卡帕西', en: 'Andrej Karpathy' },
    short: { zh: '卡帕西', en: 'Karpathy' },
    field: { zh: 'AI 工程与教育', en: 'AI Engineering & Education' },
    initials: 'AK',
  },
  {
    id: 'ilya-sutskever',
    name: { zh: '伊利亚·苏茨克维', en: 'Ilya Sutskever' },
    short: { zh: '伊利亚', en: 'Ilya' },
    field: { zh: 'AI 与规模', en: 'AI & Scaling' },
    initials: 'IS',
  },
  {
    id: 'zhang-yiming',
    name: { zh: '张一鸣', en: 'Zhang Yiming' },
    short: { zh: '一鸣', en: 'Yiming' },
    field: { zh: '组织与全球化', en: 'Organizations & Globalization' },
    initials: 'ZY',
  },
  {
    id: 'zhang-xuefeng',
    name: { zh: '张雪峰', en: 'Zhang Xuefeng' },
    short: { zh: '张老师', en: 'Xuefeng' },
    field: { zh: '教育与选择', en: 'Education & Choice' },
    initials: 'ZX',
  },
  {
    id: 'mrbeast',
    name: { zh: 'MrBeast', en: 'MrBeast' },
    short: { zh: 'MrBeast', en: 'MrBeast' },
    field: { zh: '内容与增长', en: 'Content & Growth' },
    initials: 'MB',
  },
  {
    id: 'donald-trump',
    name: { zh: '唐纳德·特朗普', en: 'Donald Trump' },
    short: { zh: '特朗普', en: 'Trump' },
    field: { zh: '谈判与权力', en: 'Negotiation & Power' },
    initials: 'DT',
  },
  {
    id: 'justin-sun',
    name: { zh: '孙宇晨', en: 'Justin Sun' },
    short: { zh: '孙宇晨', en: 'Justin Sun' },
    field: { zh: '注意力与叙事', en: 'Attention & Narrative' },
    initials: 'JS',
  },
  {
    id: 'fei-fei-li',
    name: { zh: '李飞飞', en: 'Fei-Fei Li' },
    short: { zh: '李飞飞', en: 'Fei-Fei' },
    field: { zh: '以人为本的 AI', en: 'Human-Centered AI' },
    initials: 'FF',
  },
  {
    id: 'yann-lecun',
    name: { zh: '杨立昆', en: 'Yann LeCun' },
    short: { zh: '杨立昆', en: 'LeCun' },
    field: { zh: '开放 AI 与自监督', en: 'Open AI & Self-Supervision' },
    initials: 'YL',
  },
  {
    id: 'peter-thiel',
    name: { zh: '彼得·蒂尔', en: 'Peter Thiel' },
    short: { zh: '蒂尔', en: 'Thiel' },
    field: { zh: '垄断与反共识', en: 'Monopoly & Contrarian Bet' },
    initials: 'PT',
  },
  {
    id: 'dhh',
    name: { zh: '大卫·海涅迈尔·汉森（DHH）', en: 'David Heinemeier Hansson' },
    short: { zh: 'DHH', en: 'DHH' },
    field: { zh: '独立开发与产品手艺', en: 'Independent Software & Craft' },
    initials: 'DH',
  },
  {
    id: 'linus-torvalds',
    name: { zh: '林纳斯·托瓦兹', en: 'Linus Torvalds' },
    short: { zh: '林纳斯', en: 'Linus' },
    field: { zh: '工程与直白', en: 'Engineering & Plain Talk' },
    initials: 'LT',
  },
  {
    id: 'hayao-miyazaki',
    name: { zh: '宫崎骏', en: 'Hayao Miyazaki' },
    short: { zh: '宫崎骏', en: 'Miyazaki' },
    field: { zh: '手艺与观看', en: 'Craft & Seeing' },
    initials: 'HM',
  },
]

const guestMap = new Map<GuestId, Guest>(GUESTS.map((guest) => [guest.id, guest]))

export function getGuest(id: GuestId): Guest {
  const guest = guestMap.get(id)
  if (!guest) throw new Error('Unknown guest: ' + id)
  return guest
}

export function isGuestId(value: string): value is GuestId {
  return guestMap.has(value as GuestId)
}

export function localizedText(value: LocalizedText, locale: Locale): string {
  return value[locale === 'zh' ? 'zh' : 'en']
}

export function guestName(guest: Guest, locale: Locale, short = false): string {
  return localizedText(short ? guest.short : guest.name, locale)
}
