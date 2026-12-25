import type { TasteWork } from '../model'

/**
 * The taste archive.
 *
 * One entry per work: a specific song (kind: 'music') or a film / series
 * (kind: 'screen'). Put artwork under apps/web/public/media/taste/<slug>/ and
 * reference it as /media/taste/<slug>/<file>.
 *
 * Comments are stored in the shared Comment table as `taste:<slug>`, so
 * changing a slug starts a new thread.
 */
export const TASTE_WORKS: TasteWork[] = [
  {
    slug: 'bu-wo-pei',
    kind: 'music',
    title: { zh: '我不配', en: 'Bu Wo Pei' },
    year: 2007,
    artist: { zh: '周杰伦', en: 'Jay Chou' },
    album: { zh: '我很忙', en: 'On the Run!' },
    albumYear: 2007,
    trackNo: 7,
    trackCount: 10,
    durationSeconds: 289,
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/bu-wo-pei/cover.jpg',
    coverAlt: { zh: '周杰伦《我很忙》专辑封面', en: 'Album cover of Jay Chou’s On the Run!' },
    coverCredit: 'Apple Music',
    preview: '/media/taste/bu-wo-pei/preview.m4a',
    lyric: {
      zh: '这街上太拥挤，太多人有秘密。',
      en: 'The street is too crowded; too many people keep secrets.',
    },
    note: {
      zh: '《我很忙》里最安静的一首。没有飙高音，只有一段成年人的自嘲：喜欢的人就在面前，却先替自己判了出局。副歌越唱越轻，越像真的。',
      en: 'The quietest song on On the Run!. No showy high notes — just an adult’s self-deprecating joke: the person you like is right there, and you have already ruled yourself out. The chorus grows softer as it goes, and that is what makes it ring true.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: '慢板情歌', en: 'Ballad' },
    ],
  },
  {
    slug: 'jiang-nan',
    kind: 'music',
    title: { zh: '江南', en: 'Jiang Nan' },
    year: 2004,
    artist: { zh: '林俊杰', en: 'JJ Lin' },
    album: { zh: '第二天堂', en: 'Heaven II' },
    albumYear: 2004,
    trackNo: 4,
    trackCount: 11,
    durationSeconds: 268,
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/jiang-nan/cover.jpg',
    coverAlt: { zh: '林俊杰《第二天堂》专辑封面', en: 'Album cover of JJ Lin’s Heaven II' },
    coverCredit: 'Apple Music',
    preview: '/media/taste/jiang-nan/preview.m4a',
    lyric: {
      zh: '风到这里就是粘，粘住过客的思念。',
      en: 'Here the wind turns sticky, holding fast to every traveller’s longing.',
    },
    note: {
      zh: '前奏的笛声一响，很多人就回到了 2004 年。林俊杰把 R&B 的转音放进古风的意境里，唱的是江南的雨，也是少年人拿不定主意的喜欢。二十年过去，旋律还是干净的。',
      en: 'The flute at the opening sends a whole generation back to 2004. JJ Lin folds R&B runs into a classical Chinese setting — it is about the rain in Jiangnan, and about a young man who cannot make up his mind. Twenty years on, the melody is still clean.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: '中国风', en: 'Chinese style' },
    ],
  },
  {
    slug: 'homeland',
    kind: 'screen',
    format: 'series',
    title: { zh: '国土安全', en: 'Homeland' },
    originalTitle: 'Homeland',
    year: 2011,
    creator: { zh: '霍华德·戈登 / 亚历克斯·甘萨', en: 'Howard Gordon / Alex Gansa' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '悬疑', en: 'Mystery' },
      { zh: '惊悚', en: 'Thriller' },
    ],
    seasons: 8,
    episodes: 96,
    cover: '/media/taste/homeland/cover.jpg',
    coverAlt: { zh: '《国土安全》第一季海报', en: 'Poster for Homeland season one' },
    coverCredit: 'Douban',
    note: {
      zh: '八季里最迷人的不是反转，而是 Carrie 一次次把判断押在自己身上。它写的是信念怎样让人伟大，又怎样把人拖垮；看到最后你会发现，最危险的不是敌人，是她永远不肯放过自己。',
      en: 'What stays with me across eight seasons is not the twists but Carrie, again and again staking everything on her own read of the world. It is about how conviction makes people great and how it wears them down. By the end, the most dangerous thing is not the enemy — it is that she never lets herself off the hook.',
    },
    tags: [
      { zh: '美剧', en: 'TV series' },
      { zh: '谍战', en: 'Espionage' },
    ],
    cast: [
      {
        id: 'claire-danes',
        name: { zh: '克莱尔·丹尼斯', en: 'Claire Danes' },
        latinName: 'Claire Danes',
        role: 'Carrie Mathison',
        photos: [
          {
            src: '/media/taste/homeland/claire-danes-1.jpg',
            alt: {
              zh: '克莱尔·丹尼斯写真，深色长发，黑色蕾丝上衣',
              en: 'Portrait of Claire Danes with dark hair and a black lace top',
            },
            credit: 'Douban',
            note: {
              zh: '她最早被记住的样子：还没穿上那件 CIA 风衣，眼神已经先到了。',
              en: 'The face she was first known for — before the CIA trench coat, the gaze was already there.',
            },
          },
          {
            src: '/media/taste/homeland/claire-danes-2.jpg',
            alt: {
              zh: '克莱尔·丹尼斯写真，金色短发，双手抬起挡住半边脸',
              en: 'Portrait of Claire Danes with short blonde hair, hands raised near her face',
            },
            credit: 'Douban',
            note: {
              zh: '短发时期的杂志内页，双手抬起，像在挡镜头，也像在挡世界。',
              en: 'A magazine outtake from the short-hair years — hands up as if warding off the camera, and the world.',
            },
          },
        ],
      },
      {
        id: 'damian-lewis',
        name: { zh: '戴米恩·路易斯', en: 'Damian Lewis' },
        latinName: 'Damian Lewis',
        role: 'Nicholas Brody',
        photos: [
          {
            src: '/media/taste/homeland/damian-lewis-1.jpg',
            alt: {
              zh: '戴米恩·路易斯黑白写真，穿西装、夹着一支烟',
              en: 'Black-and-white portrait of Damian Lewis in a suit with a cigarette',
            },
            credit: 'Douban',
            note: {
              zh: '一张完全不「Brody」的肖像：西装、烟、侧光。正因如此，才想起他演的是一个被撕成两半的人。',
              en: 'A portrait that is not Brody at all: suit, cigarette, side light. Which is exactly why it fits a man torn in two.',
            },
          },
          {
            src: '/media/taste/homeland/damian-lewis-2.jpg',
            alt: { zh: '戴米恩·路易斯黑白面部特写', en: 'Black-and-white close-up portrait of Damian Lewis' },
            credit: 'Douban',
            note: {
              zh: '眼睛里的那点疲惫和算计，是 Brody 最准确的一张说明书。',
              en: 'That fatigue and calculation in the eyes is the most accurate manual for Brody.',
            },
          },
        ],
      },
      {
        id: 'mandy-patinkin',
        name: { zh: '曼迪·帕廷金', en: 'Mandy Patinkin' },
        latinName: 'Mandy Patinkin',
        role: 'Saul Berenson',
        photos: [
          {
            src: '/media/taste/homeland/mandy-patinkin-1.jpg',
            alt: { zh: '曼迪·帕廷金写真，白衬衫，微笑', en: 'Portrait of Mandy Patinkin in a white shirt, smiling' },
            credit: 'Douban',
            note: {
              zh: 'Saul 少有的松弛时刻。多数时候他皱着眉，这张照片替他笑了一下。',
              en: 'A rare relaxed Saul. Most of the time he frowns; this photo smiles for him.',
            },
          },
          {
            src: '/media/taste/homeland/mandy-patinkin-2.jpg',
            alt: {
              zh: '曼迪·帕廷金年轻时黑白写真，穿燕尾服打领结',
              en: 'Black-and-white portrait of a young Mandy Patinkin in a tuxedo',
            },
            credit: 'Douban',
            note: {
              zh: '年轻时的曼迪·帕廷金，像一张老电影剧照。',
              en: 'A young Mandy Patinkin, looking like a still from an old film.',
            },
          },
        ],
      },
      {
        id: 'morena-baccarin',
        name: { zh: '莫蕾娜·巴卡琳', en: 'Morena Baccarin' },
        latinName: 'Morena Baccarin',
        role: 'Jessica Brody',
        photos: [
          {
            src: '/media/taste/homeland/morena-baccarin-1.jpg',
            alt: {
              zh: '莫蕾娜·巴卡琳黑白写真，卷发，深色西装外套',
              en: 'Black-and-white editorial portrait of Morena Baccarin in a dark blazer',
            },
            credit: 'Douban',
            note: {
              zh: '一张杂志感很强的黑白写真，和 Jessica 那种「站在风暴眼里还要体面」的劲儿很像。',
              en: 'A magazine-grade black-and-white portrait that wears the same poise Jessica keeps inside the storm.',
            },
          },
          {
            src: '/media/taste/homeland/morena-baccarin-2.jpg',
            alt: {
              zh: '莫蕾娜·巴卡琳写真，黑色卷发，微笑',
              en: 'Portrait of Morena Baccarin with dark curls, smiling',
            },
            credit: 'Douban',
            note: {
              zh: '最松弛的一张。卷发、笑、没有防备。',
              en: 'The most at ease she looks: curls, a smile, no guard up.',
            },
          },
        ],
      },
      {
        id: 'diego-klattenhoff',
        name: { zh: '迪亚哥·克莱特霍夫', en: 'Diego Klattenhoff' },
        latinName: 'Diego Klattenhoff',
        role: 'Mike Faber',
        photos: [
          {
            src: '/media/taste/homeland/diego-klattenhoff-1.jpg',
            alt: {
              zh: '迪亚哥·克莱特霍夫写真，蓝衬衫与浅蓝背景',
              en: 'Studio portrait of Diego Klattenhoff in a blue shirt',
            },
            credit: 'Douban',
            note: {
              zh: '干净的标准照，像他在剧里的大部分时刻：站在主角旁边，把话说完。',
              en: 'A clean studio portrait, like most of his scenes: standing beside the lead, getting the line said.',
            },
          },
          {
            src: '/media/taste/homeland/diego-klattenhoff-2.jpg',
            alt: {
              zh: '迪亚哥·克莱特霍夫写真，深色 T 恤，灰色砖墙',
              en: 'Portrait of Diego Klattenhoff in a dark T-shirt against grey tiles',
            },
            credit: 'Douban',
            note: {
              zh: '深色 T 恤和灰砖墙，把 Mike 的克制拍了出来。',
              en: 'Dark tee, grey tile — this is the one that catches Mike’s restraint.',
            },
          },
        ],
      },
    ],
  },
]
