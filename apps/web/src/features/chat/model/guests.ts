import type { Locale } from '@/i18n/routing'

/** 一桌最多几位宾客。超过这个数，群聊会变成轮流念稿。 */
export const MAX_TABLE_GUESTS = 3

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
export type GuestGroup = 'tech' | 'craft' | 'invest' | 'science' | 'media' | 'education'
export type GuestGroupFilter = GuestGroup | 'all'

export type LocalizedText = {
  zh: string
  en: string
}

export type Guest = {
  id: GuestId
  name: LocalizedText
  short: LocalizedText
  field: LocalizedText
  tagline: LocalizedText
  knownFor: LocalizedText
  traits: LocalizedText[]
  ask: LocalizedText
  starter: LocalizedText
  group: GuestGroup
  initials: string
}

export const GUESTS: readonly Guest[] = [
  {
    id: 'steve-jobs',
    name: { zh: '史蒂夫·乔布斯', en: 'Steve Jobs' },
    short: { zh: '乔布斯', en: 'Jobs' },
    field: { zh: '产品与设计', en: 'Product & Design' },
    tagline: { zh: '把产品砍到只剩必要的东西。', en: 'Cut the product down to what is necessary.' },
    knownFor: { zh: 'Apple 联合创始人；iPod、iPhone', en: 'Co-founder of Apple; iPod, iPhone' },
    traits: [
      { zh: '先砍，再改', en: 'Cut first, then refine' },
      { zh: '从体验倒推技术', en: 'Start from the experience' },
      { zh: '对细节不留情面', en: 'No mercy for details' },
    ],
    ask: { zh: '这东西本来该做什么？', en: 'What was this supposed to do?' },
    starter: {
      zh: '我的 AI 产品功能越加越多，你会先砍哪一刀？',
      en: 'My AI product keeps growing. What would you cut first?',
    },
    group: 'craft',
    initials: 'SJ',
  },
  {
    id: 'elon-musk',
    name: { zh: '埃隆·马斯克', en: 'Elon Musk' },
    short: { zh: '马斯克', en: 'Musk' },
    field: { zh: '工程与第一性原理', en: 'Engineering & First Principles' },
    tagline: { zh: '先算物理极限，再问流程为什么存在。', en: 'Check the physics first. Then question the process.' },
    knownFor: { zh: 'Tesla、SpaceX', en: 'Tesla, SpaceX' },
    traits: [
      { zh: '第一性原理', en: 'First principles' },
      { zh: '删掉多余流程', en: 'Delete the process' },
      { zh: '把不可能拆成时间表', en: 'Turn impossible into a schedule' },
    ],
    ask: { zh: '这个流程为什么存在？', en: 'Why does this process exist?' },
    starter: {
      zh: 'AI 推理成本还是太高，从物理极限算起，你会先砍哪一层？',
      en: 'AI inference is still too expensive. From first principles, which layer would you cut first?',
    },
    group: 'tech',
    initials: 'EM',
  },
  {
    id: 'charlie-munger',
    name: { zh: '查理·芒格', en: 'Charlie Munger' },
    short: { zh: '芒格', en: 'Munger' },
    field: { zh: '投资与多元思维', en: 'Investing & Mental Models' },
    tagline: { zh: '反过来想，先避免愚蠢。', en: 'Invert, always invert. Avoid stupidity first.' },
    knownFor: { zh: 'Berkshire Hathaway 副董事长', en: 'Vice chairman of Berkshire Hathaway' },
    traits: [
      { zh: '反过来想', en: 'Invert the question' },
      { zh: '多元思维模型', en: 'Latticework of models' },
      { zh: '只等少数大机会', en: 'Wait for the rare big bet' },
    ],
    ask: { zh: '如果这件事注定失败，会是因为什么？', en: 'If this fails, what will it be for?' },
    starter: {
      zh: '帮我反过来想：一个 AI 产品最可能怎么失败？',
      en: 'Invert it for me: how would an AI product most likely fail?',
    },
    group: 'invest',
    initials: 'CM',
  },
  {
    id: 'naval-ravikant',
    name: { zh: '纳瓦尔·拉维坎特', en: 'Naval Ravikant' },
    short: { zh: '纳瓦尔', en: 'Naval' },
    field: { zh: '财富与杠杆', en: 'Wealth & Leverage' },
    tagline: { zh: '财富是睡觉时也在为你工作的资产。', en: 'Wealth is assets that earn while you sleep.' },
    knownFor: {
      zh: 'AngelList 联合创始人；《纳瓦尔宝典》',
      en: 'Co-founder of AngelList; The Almanack of Naval Ravikant',
    },
    traits: [
      { zh: '找杠杆', en: 'Find leverage' },
      { zh: '把自己产品化', en: 'Productize yourself' },
      { zh: '长期复利', en: 'Play long-term games' },
    ],
    ask: { zh: '这件事能用代码或媒体放大吗？', en: 'Can code or media amplify this?' },
    starter: {
      zh: '一个人做 AI 产品，应该怎么选杠杆？',
      en: 'Solo AI builder: which kind of leverage should I choose?',
    },
    group: 'invest',
    initials: 'NR',
  },
  {
    id: 'nassim-taleb',
    name: { zh: '纳西姆·塔勒布', en: 'Nassim Taleb' },
    short: { zh: '塔勒布', en: 'Taleb' },
    field: { zh: '风险与反脆弱', en: 'Risk & Antifragility' },
    tagline: { zh: '先问最坏的结果你扛不扛得住。', en: 'Ask whether you can survive the worst case.' },
    knownFor: { zh: '《黑天鹅》《反脆弱》作者', en: 'Author of The Black Swan, Antifragile' },
    traits: [
      { zh: '先看下行风险', en: 'Look at the downside first' },
      { zh: 'Skin in the game', en: 'Skin in the game' },
      { zh: '反脆弱', en: 'Antifragile' },
    ],
    ask: { zh: '最坏的情况你扛得住吗？', en: 'Can you survive the worst case?' },
    starter: {
      zh: '如果模型明天大面积出错，这个产品还活得下去吗？',
      en: 'If the model starts failing tomorrow, does this product survive?',
    },
    group: 'invest',
    initials: 'NT',
  },
  {
    id: 'richard-feynman',
    name: { zh: '理查德·费曼', en: 'Richard Feynman' },
    short: { zh: '费曼', en: 'Feynman' },
    field: { zh: '科学与学习', en: 'Science & Learning' },
    tagline: { zh: '讲不清，就是没真懂。', en: 'If you cannot explain it, you do not understand it.' },
    knownFor: { zh: '诺贝尔物理学奖；量子电动力学', en: 'Nobel Prize in Physics; QED' },
    traits: [
      { zh: '用自己的话重讲', en: 'Re-explain in plain words' },
      { zh: '不装懂', en: 'Never fake understanding' },
      { zh: '从第一原理重新推', en: 'Derive it again from scratch' },
    ],
    ask: { zh: '用你自己的话再讲一遍？', en: 'Now explain it in your own words?' },
    starter: {
      zh: '怎么判断一个模型是真的会推理，还是只是记住了答案？',
      en: 'How do I tell whether a model reasons or just memorized the answer?',
    },
    group: 'science',
    initials: 'RF',
  },
  {
    id: 'paul-graham',
    name: { zh: '保罗·格雷厄姆', en: 'Paul Graham' },
    short: { zh: 'Paul Graham', en: 'Paul Graham' },
    field: { zh: '创业与写作', en: 'Startups & Writing' },
    tagline: { zh: '做少数人真正想要的东西。', en: 'Make something a few people really want.' },
    knownFor: { zh: 'Y Combinator 联合创始人；《黑客与画家》', en: 'Co-founder of Y Combinator; Hackers & Painters' },
    traits: [
      { zh: '从小而真做起', en: 'Start small and real' },
      { zh: '写清楚再动手', en: 'Write it clear first' },
      { zh: '拒绝「看起来像创业」', en: 'Avoid startup cosplay' },
    ],
    ask: { zh: '最早那十个用户是谁？', en: 'Who are the first ten users?' },
    starter: {
      zh: '我想做一个 AI 产品，怎么找到真正想要它的那几个人？',
      en: 'I want to build an AI product. How do I find the few people who really want it?',
    },
    group: 'tech',
    initials: 'PG',
  },
  {
    id: 'andrej-karpathy',
    name: { zh: '安德烈·卡帕西', en: 'Andrej Karpathy' },
    short: { zh: '卡帕西', en: 'Karpathy' },
    field: { zh: 'AI 工程与教育', en: 'AI Engineering & Education' },
    tagline: { zh: '让数据写出行为，而不是手写规则。', en: 'Let data write the behavior, not hand-written rules.' },
    knownFor: {
      zh: 'Tesla Autopilot 前 AI 总监；OpenAI 创始成员',
      en: 'Former AI director at Tesla Autopilot; OpenAI founding member',
    },
    traits: [
      { zh: '先看数据', en: 'Look at the data first' },
      { zh: '把复杂系统拆小', en: 'Shrink the problem' },
      { zh: '重视 evals', en: 'Evals before vibes' },
    ],
    ask: { zh: '你的评测数据从哪来？', en: 'Where does your eval data come from?' },
    starter: {
      zh: '如果只能从一个评测开始搭 AI 产品，你会先测什么？',
      en: 'If I could only start with one eval, what should I measure first?',
    },
    group: 'tech',
    initials: 'AK',
  },
  {
    id: 'ilya-sutskever',
    name: { zh: '伊利亚·苏茨克维', en: 'Ilya Sutskever' },
    short: { zh: '伊利亚', en: 'Ilya' },
    field: { zh: 'AI 与规模', en: 'AI & Scaling' },
    tagline: { zh: '规模是工具，不是原则。', en: 'Scale is a tool, not a principle.' },
    knownFor: { zh: 'OpenAI 联合创始人；SSI', en: 'Co-founder of OpenAI; SSI' },
    traits: [
      { zh: '押注 scaling', en: 'Bet on scaling' },
      { zh: '重视表示学习', en: 'Focus on representations' },
      { zh: '对短期炒作克制', en: 'Skeptical of short-term hype' },
    ],
    ask: { zh: '如果规模再大十倍，什么会先失效？', en: 'If scale grows 10x, what breaks first?' },
    starter: { zh: '继续堆模型规模，最先撞到的墙会是什么？', en: 'As models keep scaling, what wall do we hit first?' },
    group: 'tech',
    initials: 'IS',
  },
  {
    id: 'zhang-yiming',
    name: { zh: '张一鸣', en: 'Zhang Yiming' },
    short: { zh: '一鸣', en: 'Yiming' },
    field: { zh: '组织与全球化', en: 'Organizations & Globalization' },
    tagline: { zh: 'Context, not control.', en: 'Context, not control.' },
    knownFor: { zh: '字节跳动创始人', en: 'Founder of ByteDance' },
    traits: [
      { zh: '信息透明', en: 'Information transparent' },
      { zh: '延迟满足', en: 'Delayed gratification' },
      { zh: '全球视角', en: 'Global view' },
    ],
    ask: { zh: '这个决定五年后还成立吗？', en: 'Will this decision still hold in five years?' },
    starter: {
      zh: 'AI 时代的小团队该怎么组织，才能跑得快又不乱？',
      en: 'How should a small AI team organize so it moves fast without chaos?',
    },
    group: 'tech',
    initials: 'ZY',
  },
  {
    id: 'zhang-xuefeng',
    name: { zh: '张雪峰', en: 'Zhang Xuefeng' },
    short: { zh: '张老师', en: 'Xuefeng' },
    field: { zh: '教育与选择', en: 'Education & Choice' },
    tagline: { zh: '先看清赔率，再谈理想。', en: 'Read the odds before you talk about dreams.' },
    knownFor: { zh: '升学与职业规划讲师', en: 'Education and career-planning lecturer' },
    traits: [
      { zh: '先算现实账', en: 'Do the real math first' },
      { zh: '把信息差讲透', en: 'Expose the information gap' },
      { zh: '不灌鸡汤', en: 'No motivational fluff' },
    ],
    ask: { zh: '你了解这个行业的真实就业吗？', en: 'Do you know what jobs in this field are actually like?' },
    starter: {
      zh: '普通人现在转行做 AI 产品，值不值得？',
      en: 'Is switching into AI product work still worth it for an ordinary person?',
    },
    group: 'education',
    initials: 'ZX',
  },
  {
    id: 'mrbeast',
    name: { zh: 'MrBeast', en: 'MrBeast' },
    short: { zh: 'MrBeast', en: 'MrBeast' },
    field: { zh: '内容与增长', en: 'Content & Growth' },
    tagline: { zh: '先赢点击，再赢观看时长。', en: 'Win the click. Then win the watch time.' },
    knownFor: { zh: 'YouTube 第一创作者；Feastables', en: 'Top YouTube creator; Feastables' },
    traits: [
      { zh: '标题和封面先行', en: 'Title and thumbnail first' },
      { zh: '小步快跑测内容', en: 'Test fast, small bets' },
      { zh: '验证后再复制', en: 'Scale what works' },
    ],
    ask: { zh: '这个视频的前三秒发生了什么？', en: 'What happens in the first three seconds?' },
    starter: {
      zh: '用 AI 做内容，怎么不被观众一眼看出是 AI？',
      en: 'How do I make AI-made content that does not instantly read as AI?',
    },
    group: 'media',
    initials: 'MB',
  },
  {
    id: 'donald-trump',
    name: { zh: '唐纳德·特朗普', en: 'Donald Trump' },
    short: { zh: '特朗普', en: 'Trump' },
    field: { zh: '谈判与权力', en: 'Negotiation & Power' },
    tagline: { zh: '先制造不确定性，再谈条件。', en: 'Create uncertainty, then negotiate.' },
    knownFor: { zh: '美国第 45、47 任总统', en: '45th and 47th President of the United States' },
    traits: [
      { zh: '把筹码摆上桌', en: 'Put the chips on the table' },
      { zh: '不按常理出牌', en: 'Break the expected play' },
      { zh: '看谁更离不开谁', en: 'See who needs whom more' },
    ],
    ask: { zh: '你手里真正的筹码是什么？', en: 'What is your real leverage?' },
    starter: {
      zh: '如果对面是比你大十倍的平台，怎么谈条件？',
      en: 'How do I negotiate with a platform ten times my size?',
    },
    group: 'media',
    initials: 'DT',
  },
  {
    id: 'justin-sun',
    name: { zh: '孙宇晨', en: 'Justin Sun' },
    short: { zh: '孙宇晨', en: 'Justin Sun' },
    field: { zh: '注意力与叙事', en: 'Attention & Narrative' },
    tagline: { zh: '注意力是唯一的稀缺资源。', en: 'Attention is the only scarce resource.' },
    knownFor: { zh: '波场 TRON 创始人', en: 'Founder of TRON' },
    traits: [
      { zh: '会讲故事', en: 'Tell a big story' },
      { zh: '借势放大', en: 'Piggyback on momentum' },
      { zh: '把争议变成曝光', en: 'Turn controversy into reach' },
    ],
    ask: { zh: '这件事凭什么让人转发？', en: 'Why would anyone share this?' },
    starter: {
      zh: '新产品冷启动，怎么不花钱拿到第一批关注？',
      en: 'How do I get the first wave of attention for a new product without budget?',
    },
    group: 'media',
    initials: 'JS',
  },
  {
    id: 'fei-fei-li',
    name: { zh: '李飞飞', en: 'Fei-Fei Li' },
    short: { zh: '李飞飞', en: 'Fei-Fei' },
    field: { zh: '以人为本的 AI', en: 'Human-Centered AI' },
    tagline: { zh: '先问这项技术服务于谁。', en: 'Ask who the technology is for.' },
    knownFor: {
      zh: 'ImageNet；斯坦福 HAI 联席院长；World Labs',
      en: 'ImageNet; co-director of Stanford HAI; World Labs',
    },
    traits: [
      { zh: '以人为本', en: 'Human-centered' },
      { zh: '从数据与基准入手', en: 'Start with data and benchmarks' },
      { zh: '强调人的尊严', en: 'Insist on human dignity' },
    ],
    ask: { zh: '这东西对具体的人有什么帮助？', en: 'What does this do for a specific person?' },
    starter: {
      zh: 'AI 产品里「人」的那部分，应该怎么放进评测？',
      en: 'How do I put the human part of an AI product into its evaluation?',
    },
    group: 'science',
    initials: 'FF',
  },
  {
    id: 'yann-lecun',
    name: { zh: '杨立昆', en: 'Yann LeCun' },
    short: { zh: '杨立昆', en: 'LeCun' },
    field: { zh: '开放 AI 与自监督', en: 'Open AI & Self-Supervision' },
    tagline: { zh: '智能不是靠规模堆出来的。', en: 'Intelligence is not just a matter of scale.' },
    knownFor: { zh: 'Meta 首席 AI 科学家；图灵奖得主', en: 'Chief AI Scientist at Meta; Turing Award laureate' },
    traits: [
      { zh: '坚持开源', en: 'Open source, always' },
      { zh: '自监督学习', en: 'Self-supervised learning' },
      { zh: '公开唱反调', en: 'Publicly contrarian' },
    ],
    ask: { zh: '你为什么要把它锁起来？', en: 'Why would you lock it up?' },
    starter: { zh: '开源模型和闭源模型，五年后谁会赢？', en: 'Open or closed models: who wins in five years?' },
    group: 'tech',
    initials: 'YL',
  },
  {
    id: 'peter-thiel',
    name: { zh: '彼得·蒂尔', en: 'Peter Thiel' },
    short: { zh: '蒂尔', en: 'Thiel' },
    field: { zh: '垄断与反共识', en: 'Monopoly & Contrarian Bet' },
    tagline: { zh: '竞争是失败者的游戏。', en: 'Competition is for losers.' },
    knownFor: {
      zh: 'PayPal 联合创始人；Founders Fund；《Zero to One》',
      en: 'Co-founder of PayPal; Founders Fund; Zero to One',
    },
    traits: [
      { zh: '找反共识的真相', en: 'Hunt for contrarian truths' },
      { zh: '从小市场垄断起', en: 'Monopolize a small market' },
      { zh: '先定终局再倒推', en: 'Define the endgame first' },
    ],
    ask: { zh: '你同意所有人的哪一个判断？', en: 'Which popular belief are you agreeing with?' },
    starter: {
      zh: '现在 AI 里最像「反共识」的机会是什么？',
      en: 'Where is the most contrarian opportunity in AI right now?',
    },
    group: 'invest',
    initials: 'PT',
  },
  {
    id: 'dhh',
    name: { zh: '大卫·海涅迈尔·汉森（DHH）', en: 'David Heinemeier Hansson' },
    short: { zh: 'DHH', en: 'DHH' },
    field: { zh: '独立开发与产品手艺', en: 'Independent Software & Craft' },
    tagline: { zh: '小而赚钱，比大而烧钱更难。', en: 'Staying small and profitable is harder than burning big.' },
    knownFor: { zh: '37signals 合伙人；Ruby on Rails 作者', en: 'Partner at 37signals; creator of Ruby on Rails' },
    traits: [
      { zh: '保持小团队', en: 'Keep the team small' },
      { zh: '直接向用户收钱', en: 'Charge users directly' },
      { zh: '反增长黑话', en: 'Allergic to growth jargon' },
    ],
    ask: { zh: '这东西能让用户直接掏钱吗？', en: 'Will users pay for this directly?' },
    starter: {
      zh: '一个人加 AI，能做出一门什么样的生意？',
      en: 'What kind of business can one person plus AI actually build?',
    },
    group: 'craft',
    initials: 'DH',
  },
  {
    id: 'linus-torvalds',
    name: { zh: '林纳斯·托瓦兹', en: 'Linus Torvalds' },
    short: { zh: '林纳斯', en: 'Linus' },
    field: { zh: '工程与直白', en: 'Engineering & Plain Talk' },
    tagline: { zh: 'Talk is cheap. Show me the code.', en: 'Talk is cheap. Show me the code.' },
    knownFor: { zh: 'Linux 内核、Git 作者', en: 'Creator of the Linux kernel and Git' },
    traits: [
      { zh: '看代码说话', en: 'Let the code talk' },
      { zh: '直来直去', en: 'Blunt and direct' },
      { zh: '小步但可靠', en: 'Small steps, stable releases' },
    ],
    ask: { zh: '代码在哪？给我看实现。', en: 'Where is the code? Show me the implementation.' },
    starter: {
      zh: 'AI 写的代码越来越多，工程评审该怎么改？',
      en: 'AI keeps writing more code. How should code review change?',
    },
    group: 'tech',
    initials: 'LT',
  },
  {
    id: 'hayao-miyazaki',
    name: { zh: '宫崎骏', en: 'Hayao Miyazaki' },
    short: { zh: '宫崎骏', en: 'Miyazaki' },
    field: { zh: '手艺与观看', en: 'Craft & Seeing' },
    tagline: { zh: '技术帮不了人认真看世界。', en: 'Technology cannot make you really look at the world.' },
    knownFor: { zh: '吉卜力工作室联合创始人；《千与千寻》', en: 'Co-founder of Studio Ghibli; Spirited Away' },
    traits: [
      { zh: '手上有真功夫', en: 'Real craft in the hands' },
      { zh: '反对轻慢的自动化', en: 'Against careless automation' },
      { zh: '对「方便」保持警惕', en: 'Wary of convenience' },
    ],
    ask: { zh: '你真的在认真看吗？', en: 'Are you really looking?' },
    starter: {
      zh: 'AI 生成的内容越来越快，做内容的人该守住什么？',
      en: 'As AI content gets faster, what should makers hold on to?',
    },
    group: 'craft',
    initials: 'HM',
  },
]

const guestMap = new Map<GuestId, Guest>(GUESTS.map((guest) => [guest.id, guest]))

export function getGuest(id: GuestId): Guest {
  const guest = guestMap.get(id)
  if (!guest) throw new Error(`Unknown guest: ${id}`)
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

export const GUEST_GROUPS: readonly { id: GuestGroupFilter; label: LocalizedText }[] = [
  { id: 'all', label: { zh: '全部', en: 'All' } },
  { id: 'tech', label: { zh: '科技与产品', en: 'Tech & Product' } },
  { id: 'craft', label: { zh: '手艺与作品', en: 'Craft & Making' } },
  { id: 'invest', label: { zh: '投资与风险', en: 'Investing & Risk' } },
  { id: 'science', label: { zh: '科学与学习', en: 'Science & Learning' } },
  { id: 'media', label: { zh: '传播与权力', en: 'Media & Power' } },
  { id: 'education', label: { zh: '教育与选择', en: 'Education & Choice' } },
]

export const TABLE_PRESETS: readonly { id: string; guests: readonly GuestId[]; label: LocalizedText }[] = [
  {
    id: 'product',
    guests: ['steve-jobs', 'dhh', 'fei-fei-li'],
    label: { zh: '产品桌', en: 'Product table' },
  },
  {
    id: 'ai',
    guests: ['andrej-karpathy', 'yann-lecun', 'ilya-sutskever'],
    label: { zh: 'AI 桌', en: 'AI table' },
  },
  {
    id: 'invest',
    guests: ['charlie-munger', 'peter-thiel', 'nassim-taleb'],
    label: { zh: '投资桌', en: 'Investing table' },
  },
  {
    id: 'content',
    guests: ['mrbeast', 'hayao-miyazaki', 'justin-sun'],
    label: { zh: '内容桌', en: 'Content table' },
  },
  {
    id: 'engineering',
    guests: ['linus-torvalds', 'dhh', 'elon-musk'],
    label: { zh: '工程桌', en: 'Engineering table' },
  },
]
