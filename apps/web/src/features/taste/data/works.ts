import type { TasteWork } from '../model'

/**
 * The taste archive.
 *
 * Records (`kind: 'music'`) are albums: the shelf card and the page title are
 * the album itself, and the songs live in `tracks`. Screen works
 * (`kind: 'screen'`) are films or series. Books (`kind: 'book'`) carry the
 * edition's author, publisher and page count. Put artwork under
 * apps/web/public/media/taste/<slug>/ and reference it as
 * /media/taste/<slug>/<file>.
 *
 * Comments are stored in the shared Comment table as `taste:<slug>` for a work
 * and `taste:<slug>:cast:<memberId>` for a cast member, so changing a slug
 * starts a new thread.
 */
export const TASTE_WORKS: TasteWork[] = [
  {
    slug: 'wo-hen-mang',
    kind: 'music',
    title: { zh: '我很忙', en: 'On the Run!' },
    year: 2007,
    artist: { zh: '周杰伦', en: 'Jay Chou' },
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/wo-hen-mang/cover.jpg',
    coverAlt: { zh: '周杰伦《我很忙》专辑封面', en: 'Album cover of Jay Chou’s On the Run!' },
    coverCredit: 'Apple Music',
    note: {
      zh: '周杰伦 2007 年的专辑，也是他开公司自己做之后的第一张。牛仔、魔术、情歌和自嘲都在这张唱片里，歌里的人都很忙，忙到连喜欢都要绕几个弯才说得出口。',
      en: 'Jay Chou’s 2007 album, the first after he set up his own label. Cowboy hats, magic tricks, ballads and self-deprecation all sit on one record; everyone in these songs is busy, too busy to say what they feel straight.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: '流行', en: 'Pop' },
    ],
    tracks: [
      {
        id: 'bu-wo-pei',
        title: { zh: '我不配', en: 'Bu Wo Pei' },
        trackNo: 7,
        durationSeconds: 289,
        preview: '/media/taste/wo-hen-mang/bu-wo-pei.m4a',
        lyric: {
          zh: '这街上太拥挤，太多人有秘密。',
          en: 'The street is too crowded; too many people keep secrets.',
        },
        note: {
          zh: '《我很忙》里最安静的一首，整首歌都没怎么飙高音。歌词写的是一段成年人的自嘲：喜欢的人就在面前，却先替自己判了出局。副歌越唱越轻，越像真的。',
          en: 'The quietest song on On the Run!. It never reaches for a big high note; the lyric is an adult’s self-deprecating joke: the person you like is right there, and you have already ruled yourself out. The chorus grows softer as it goes, and that is what makes it ring true.',
        },
      },
    ],
  },
  {
    slug: 'di-er-tian-tang',
    kind: 'music',
    title: { zh: '第二天堂', en: 'Heaven II' },
    year: 2004,
    artist: { zh: '林俊杰', en: 'JJ Lin' },
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/di-er-tian-tang/cover.jpg',
    coverAlt: { zh: '林俊杰《第二天堂》专辑封面', en: 'Album cover of JJ Lin’s Heaven II' },
    coverCredit: 'Apple Music',
    note: {
      zh: '林俊杰 2004 年的第二张专辑。《江南》让很多华语听众记住了这个来自新加坡的声音：R&B 的转音放进古风的意境里，旋律干净，二十年后听也不过时。',
      en: 'JJ Lin’s second album, from 2004. “Jiang Nan” introduced this voice from Singapore to Mandarin pop: R&B runs folded into a classical Chinese setting, a melody so clean it still sounds fresh twenty years on.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: '中国风', en: 'Chinese style' },
    ],
    tracks: [
      {
        id: 'jiang-nan',
        title: { zh: '江南', en: 'Jiang Nan' },
        trackNo: 4,
        durationSeconds: 268,
        preview: '/media/taste/di-er-tian-tang/jiang-nan.m4a',
        lyric: {
          zh: '风到这里就是粘，粘住过客的思念。',
          en: 'Here the wind turns sticky, holding fast to every traveller’s longing.',
        },
        note: {
          zh: '前奏的笛声一响，很多人就回到了 2004 年。歌里唱江南的雨，也唱少年人拿不定主意的喜欢；R&B 的转音落在古风的旋律上，二十年过去，听起来还是干净。',
          en: 'The flute at the opening sends a lot of people back to 2004. The song is about rain in Jiangnan and a young man who cannot make up his mind; R&B turns sit on a classical melody, and twenty years on it still sounds clean.',
        },
      },
    ],
  },
  {
    slug: 'hei-se-liu-ding',
    kind: 'music',
    title: { zh: '黑色柳丁', en: 'Black Tangerine' },
    year: 2002,
    artist: { zh: '陶喆', en: 'David Tao' },
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/hei-se-liu-ding/cover.jpg',
    coverAlt: {
      zh: '陶喆《黑色柳丁》专辑封面，眼睛特写里映出一颗橙色的柳丁',
      en: 'Album cover of David Tao’s Black Tangerine, a close-up of an eye with an orange tangerine reflected in it',
    },
    coverCredit: 'Apple Music',
    note: {
      zh: '陶喆 2002 年的第三张专辑。13 首歌里有《Dear God》这样的摇滚火气，也有《Melody》《月亮代表谁的心》这样的情歌；R&B 的底子贯穿整张唱片，编曲和制作放到今天听依然扎实。',
      en: 'David Tao’s third album, from 2002. Its thirteen tracks run from the rock fire of “Dear God” to love songs like “Melody” and “Yue Liang Dai Biao Shui De Xin”; R&B runs through the whole record, and the arrangements and production still hold up today.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: 'R&B', en: 'R&B' },
    ],
    tracks: [
      {
        id: 'melody',
        title: { zh: 'Melody', en: 'Melody' },
        trackNo: 8,
        durationSeconds: 269,
        preview: '/media/taste/hei-se-liu-ding/melody.m4a',
        lyric: {
          zh: 'Melody，脑海中的旋律如此熟悉。',
          en: 'Melody, the melody in my head is so familiar.',
        },
        note: {
          zh: '《黑色柳丁》的第 8 首，也是很多人认识陶喆的第一首歌。词里写的是一段已经结束的感情，副歌一遍遍唱到 Melody 这个名字，二十多年后还是很多人能跟着哼完。',
          en: 'Track eight on Black Tangerine, and the first David Tao song a lot of people ever heard. The lyric is about a relationship that is already over; the chorus keeps returning to the name Melody, and more than twenty years on plenty of people can still sing it through.',
        },
      },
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
    coverAlt: {
      zh: '《国土安全》英文版官方海报，克莱尔·丹尼斯正面肖像，蓝红几何花纹作底',
      en: 'Official English poster for Homeland, a portrait of Claire Danes against a blue and red ornamental pattern',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '八季里最让我难忘的是 Carrie：她一次次把自己的判断押上去。剧集写了信念怎样让人变强，也写了它怎样把人拖垮。看到最后，敌人已经不算最危险的了，她那种永远不肯放过自己的劲头才更让人害怕。',
      en: 'What stays with me across eight seasons is Carrie, again and again staking everything on her own read of the world. The show looks at how conviction can make someone strong and how it can wear her down. By the end the enemy no longer seems like the most dangerous thing; what frightens me more is the way she never lets herself off the hook.',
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
              zh: '深色长发，黑色蕾丝上衣，眼神很直接。她后来演了八年 Carrie，这张照片里已经能看出那股倔劲。',
              en: 'Dark hair, a black lace top, a direct gaze. She went on to play Carrie for eight seasons, and the stubbornness is already visible here.',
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
              zh: '金色短发，双手抬起来挡住半边脸。杂志内页的构图很紧，视线全落在手上和眼睛上。',
              en: 'Short blonde hair, both hands raised across half her face. The crop is tight, so your eye stays on her hands and her look.',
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
              zh: '西装、夹着的一支烟、侧光，这张黑白肖像跟 Brody 没什么相似处。他演的却正是那个在两个身份之间来回摇摆的人。',
              en: 'Suit, a cigarette, side light: this black-and-white portrait looks nothing like Brody. The man he plays is still pulled back and forth between two loyalties.',
            },
          },
          {
            src: '/media/taste/homeland/damian-lewis-2.jpg',
            alt: { zh: '戴米恩·路易斯黑白面部特写', en: 'Black-and-white close-up portrait of Damian Lewis' },
            credit: 'Douban',
            note: {
              zh: '黑白面部特写，眼角的疲惫和算计都写在里面，Brody 这个角色最需要的表情大概就是这样。',
              en: 'A black-and-white close-up. The fatigue and calculation around his eyes are exactly the expression Brody lives in.',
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
              zh: '白衬衫，笑得很放松。Saul 在剧里多数时候皱着眉，这样的表情不多见。',
              en: 'White shirt, an easy smile. Saul spends most of the show frowning, so this is a rare sight.',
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
              zh: '年轻时的曼迪·帕廷金，燕尾服和领结穿得很规矩，照片的影调是旧式的。',
              en: 'A young Mandy Patinkin in white tie and tails, the tones of an old studio portrait.',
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
              zh: '卷发，深色西装外套，黑白写真拍得很讲究。Jessica 在剧里也是这种人物，心里再乱，外表都要撑住。',
              en: 'Curls, a dark blazer, a carefully made black-and-white portrait. Jessica is the same kind of person: whatever is happening inside, the surface holds.',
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
              zh: '黑色卷发，笑得很开，比上一张放松得多。',
              en: 'Dark curls and an open smile, far more relaxed than the other portrait.',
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
              zh: '蓝衬衫，浅蓝背景，一张规规矩矩的标准照。Mike 在剧里大都也这样，站在主角旁边，把该说的话说完。',
              en: 'Blue shirt, pale blue backdrop, a neatly standard studio shot. That is Mike for most of the show too: beside the lead, saying his lines and finishing them.',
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
              zh: '深色 T 恤靠着灰砖墙，表情淡淡的，Mike 的克制感就在这份不声张里。',
              en: 'A dark tee against grey brick and a flat expression; Mike’s restraint shows in how little he gives away.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'love-letter',
    kind: 'screen',
    format: 'film',
    title: { zh: '情书', en: 'Love Letter' },
    originalTitle: 'Love Letter',
    year: 1995,
    creator: { zh: '岩井俊二', en: 'Shunji Iwai' },
    country: { zh: '日本', en: 'Japan' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '爱情', en: 'Romance' },
    ],
    runtimeMinutes: 117,
    cover: '/media/taste/love-letter/cover.jpg',
    coverAlt: {
      zh: '《情书》英文版官方海报，中山美穗抬头仰望',
      en: 'Official English poster for Love Letter, with Miho Nakayama looking upward',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '雪、图书馆的借书卡、两个同名的藤井树。岩井俊二把暗恋拍成一场漫长的回声：一封信寄往天国，收到回信的人却在多年以后才发现，有人曾用一整段青春喜欢过自己。',
      en: 'Snow, library cards, and two people who share the name Itsuki Fujii. Shunji Iwai turns a crush into a long echo: a letter addressed to heaven gets an answer, and years later the one who answers realizes someone spent a whole youth loving her.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '爱情', en: 'Romance' },
    ],
    cast: [
      {
        id: 'miho-nakayama',
        name: { zh: '中山美穗', en: 'Miho Nakayama' },
        latinName: 'Miho Nakayama',
        role: 'Hiroko Watanabe / Itsuki Fujii',
        photos: [
          {
            src: '/media/taste/love-letter/miho-nakayama-1.jpg',
            alt: {
              zh: '中山美穗早期制服写真，手扶脸侧',
              en: 'Early portrait of Miho Nakayama in a dark school uniform, hand resting near her face',
            },
            credit: 'Douban',
            note: {
              zh: '早期的制服照，手扶着侧脸，样子还很青涩。',
              en: 'An early school-uniform portrait, hand resting against her cheek, still very young.',
            },
          },
          {
            src: '/media/taste/love-letter/miho-nakayama-2.jpg',
            alt: {
              zh: '中山美穗写真，暖色逆光，长发遮住半边脸',
              en: 'Warm-toned portrait of Miho Nakayama with long hair falling across her face',
            },
            credit: 'Douban',
            note: {
              zh: '暖色逆光，长发遮住半边脸，视线落在画面外。安静又有点走神。',
              en: 'Warm backlight, long hair over half her face, eyes off frame. Quiet, a little distracted.',
            },
          },
        ],
      },
      {
        id: 'takashi-kashiwabara',
        name: { zh: '柏原崇', en: 'Takashi Kashiwabara' },
        latinName: 'Takashi Kashiwabara',
        role: 'Itsuki Fujii (boy)',
        photos: [
          {
            src: '/media/taste/love-letter/takashi-kashiwabara-1.jpg',
            alt: {
              zh: '柏原崇写真，白衬衫，在室内抬头看向镜头',
              en: 'Portrait of Takashi Kashiwabara in a white shirt, looking up indoors',
            },
            credit: 'Douban',
            note: {
              zh: '白衬衫，窗边的光落在脸上，很像电影里那个总坐在窗边看书的少年。',
              en: 'A white shirt and window light on his face, close to the boy who is always reading by the window in the film.',
            },
          },
          {
            src: '/media/taste/love-letter/takashi-kashiwabara-2.jpg',
            alt: {
              zh: '柏原崇早期写真，湿发，金色逆光',
              en: 'Early portrait of Takashi Kashiwabara with wet hair in golden backlight',
            },
            credit: 'Douban',
            note: {
              zh: '早期的一张写真，湿发，金色逆光，神情张扬，和电影里那个安静的少年判若两人。',
              en: 'An earlier portrait with wet hair and gold backlight, bolder than the quiet boy he plays.',
            },
          },
        ],
      },
      {
        id: 'miki-sakai',
        name: { zh: '酒井美纪', en: 'Miki Sakai' },
        latinName: 'Miki Sakai',
        role: 'Itsuki Fujii (girl)',
        photos: [
          {
            src: '/media/taste/love-letter/miki-sakai-1.jpg',
            alt: {
              zh: '酒井美纪写真，暖灯下的侧影，坐在暗色室内',
              en: 'Portrait of Miki Sakai seated in a dim room under warm lamplight',
            },
            credit: 'Douban',
            note: {
              zh: '暖灯下的侧影，坐在暗色室内，抬眼看向一边。',
              en: 'A profile under warm lamplight, sitting in a dark room, looking off to the side.',
            },
          },
          {
            src: '/media/taste/love-letter/miki-sakai-2.jpg',
            alt: {
              zh: '酒井美纪年轻时的剧照，穿校服骑自行车经过乡间小路',
              en: 'Film still of a young Miki Sakai in school uniform riding a bicycle along a country road',
            },
            credit: 'Douban',
            note: {
              zh: '校服，单车，乡间小路，是电影里小樽的雪景之外另一面。',
              en: 'School uniform, a bicycle and a country road: the other side of Otaru from the snow in the film.',
            },
          },
        ],
      },
      {
        id: 'etsushi-toyokawa',
        name: { zh: '丰川悦司', en: 'Etsushi Toyokawa' },
        latinName: 'Etsushi Toyokawa',
        role: 'Shigeru Akiba',
        photos: [
          {
            src: '/media/taste/love-letter/etsushi-toyokawa-1.jpg',
            alt: {
              zh: '丰川悦司写真，棕色外套，中长发，浅色背景',
              en: 'Portrait of Etsushi Toyokawa in a brown jacket with medium-length hair',
            },
            credit: 'Douban',
            note: {
              zh: '中长发，棕色外套，背景很浅，样子比电影里的秋叶更沉稳。',
              en: 'Medium-long hair and a brown jacket against a pale backdrop, steadier than Akiba on screen.',
            },
          },
          {
            src: '/media/taste/love-letter/etsushi-toyokawa-2.jpg',
            alt: {
              zh: '丰川悦司活动照，黑色西装，深色背景',
              en: 'Etsushi Toyokawa in a black suit against a dark backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '活动照里他穿黑色西装，头发梳得整齐，是另一种大人模样。',
              en: 'At an event in a black suit with his hair neatly combed, he looks like a different kind of grown-up.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'your-name',
    kind: 'screen',
    format: 'film',
    title: { zh: '你的名字', en: 'Your Name.' },
    originalTitle: '君の名は。',
    year: 2016,
    creator: { zh: '新海诚', en: 'Makoto Shinkai' },
    country: { zh: '日本', en: 'Japan' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '爱情', en: 'Romance' },
      { zh: '动画', en: 'Animation' },
    ],
    runtimeMinutes: 106,
    cover: '/media/taste/your-name/cover.jpg',
    coverAlt: {
      zh: '《你的名字》英文版官方海报，彗星划过天空',
      en: 'Official English poster for Your Name., with a comet crossing the sky',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '新海诚把灾难、时间差和一句「我好像在哪里见过你」放进同一片彗星天空。画面当然好看，更打动我的是两个人隔着生死与岁月，还在努力叫出对方的名字。',
      en: 'Makoto Shinkai folds a disaster, a time gap and one line, “I feel I’ve met you somewhere”, under the same comet sky. The imagery is beautiful, but what moves me most is two people separated by death and years, still trying to call each other by name.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '动画', en: 'Animation' },
    ],
    cast: [
      {
        id: 'ryunosuke-kamiki',
        name: { zh: '神木隆之介', en: 'Ryunosuke Kamiki' },
        latinName: 'Ryunosuke Kamiki',
        role: 'Taki Tachibana (voice)',
        photos: [
          {
            src: '/media/taste/your-name/ryunosuke-kamiki-1.jpg',
            alt: {
              zh: '神木隆之介侧脸写真，户外绿色背景',
              en: 'Profile portrait of Ryunosuke Kamiki outdoors against green foliage',
            },
            credit: 'Douban',
            note: {
              zh: '户外光下的侧脸，背景是一片绿，眼神很亮，带着少年人的笃定。',
              en: 'A profile in daylight with green behind him, eyes bright and certain the way teenagers can be.',
            },
          },
          {
            src: '/media/taste/your-name/ryunosuke-kamiki-2.jpg',
            alt: {
              zh: '神木隆之介写真，米色毛衣，靠墙看向镜头',
              en: 'Portrait of Ryunosuke Kamiki in a cream sweater leaning against a wall',
            },
            credit: 'Douban',
            note: {
              zh: '米色毛衣，靠墙站着，样子干净，跟他配音时清亮的少年声线很搭。',
              en: 'A cream sweater, standing against a wall, clean-looking and a good match for his clear young voice.',
            },
          },
        ],
      },
      {
        id: 'mone-kamishiraishi',
        name: { zh: '上白石萌音', en: 'Mone Kamishiraishi' },
        latinName: 'Mone Kamishiraishi',
        role: 'Mitsuha Miyamizu (voice)',
        photos: [
          {
            src: '/media/taste/your-name/mone-kamishiraishi-1.jpg',
            alt: {
              zh: '上白石萌音写真，白色上衣，浅色背景',
              en: 'Portrait of Mone Kamishiraishi in a white top against a pale backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '白色上衣，浅色背景，微微回头看向镜头，神情和三叶初到东京时差不多。',
              en: 'White top, pale backdrop, a slight turn toward the camera, much like Mitsuha on her first mornings in Tokyo.',
            },
          },
          {
            src: '/media/taste/your-name/mone-kamishiraishi-2.jpg',
            alt: {
              zh: '上白石萌音写真，白色 T 恤配深色背带裙',
              en: 'Portrait of Mone Kamishiraishi in a white tee and dark pinafore',
            },
            credit: 'Douban',
            note: {
              zh: '白色 T 恤配深色背带裙，深色背景把眼神衬得很定，和银幕里那个倔强的女孩对得上。',
              en: 'A white tee under a dark pinafore, the dark backdrop steadying her gaze; it matches the stubborn girl on screen.',
            },
          },
        ],
      },
      {
        id: 'masami-nagasawa',
        name: { zh: '长泽雅美', en: 'Masami Nagasawa' },
        latinName: 'Masami Nagasawa',
        role: 'Miki Okudera (voice)',
        photos: [
          {
            src: '/media/taste/your-name/masami-nagasawa-1.jpg',
            alt: { zh: '长泽雅美面部特写，深色长发', en: 'Close-up portrait of Masami Nagasawa with dark hair' },
            credit: 'Douban',
            note: {
              zh: '面部特写，深色长发，几乎看不到背景，眼神里有些温柔的倦意。',
              en: 'A close-up with dark hair and almost no background, a gentle tiredness in her eyes.',
            },
          },
          {
            src: '/media/taste/your-name/masami-nagasawa-2.jpg',
            alt: {
              zh: '长泽雅美侧脸特写，浅色背景',
              en: 'Side-profile close-up of Masami Nagasawa against a light background',
            },
            credit: 'Douban',
            note: {
              zh: '侧脸特写，浅色背景，光落在轮廓上，神情很静。',
              en: 'A profile close-up against a pale background, light along the outline, very still.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'better-call-saul',
    kind: 'screen',
    format: 'series',
    title: { zh: '风骚律师', en: 'Better Call Saul' },
    originalTitle: 'Better Call Saul',
    year: 2015,
    creator: { zh: '文斯·吉利根 / 彼得·古尔德', en: 'Vince Gilligan / Peter Gould' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '喜剧', en: 'Comedy' },
      { zh: '犯罪', en: 'Crime' },
    ],
    seasons: 6,
    episodes: 63,
    cover: '/media/taste/better-call-saul/cover.jpg',
    coverAlt: {
      zh: '《风骚律师》英文版官方海报，穿红色外套的 Jimmy 侧身回望',
      en: 'Official English poster for Better Call Saul, Jimmy in a red jacket looking back',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '一个想证明自己是好人的小律师，一步步把自己走成了 Saul Goodman。剧集从《绝命毒师》里那个最吵闹的角色写起，讲自尊、妥协，还有一个人怎样慢慢往下掉。每一集都拍得极有耐心。',
      en: 'A small-time lawyer who wants to prove he is a good man walks himself step by step into becoming Saul Goodman. Starting from the loudest character in Breaking Bad, the show writes about pride, compromise and a man sliding slowly downhill, with extraordinary patience in every episode.',
    },
    tags: [
      { zh: '美剧', en: 'TV series' },
      { zh: '律政', en: 'Legal' },
    ],
    cast: [
      {
        id: 'bob-odenkirk',
        name: { zh: '鲍勃·奥登科克', en: 'Bob Odenkirk' },
        latinName: 'Bob Odenkirk',
        role: 'Jimmy McGill',
        photos: [
          {
            src: '/media/taste/better-call-saul/bob-odenkirk-1.jpg',
            alt: {
              zh: '鲍勃·奥登科克黑白肖像，穿西装打领带',
              en: 'Black-and-white portrait of Bob Odenkirk in a suit and tie',
            },
            credit: 'Douban',
            note: {
              zh: '黑白正装照，西装领带都穿得规整，眼神里带着 Jimmy 那种随时准备说服你的笃定。',
              en: 'A black-and-white suit portrait, properly buttoned up, with the steady look of Jimmy about to talk you into something.',
            },
          },
          {
            src: '/media/taste/better-call-saul/bob-odenkirk-2.jpg',
            alt: {
              zh: '鲍勃·奥登科克生活照，坐在户外餐桌旁',
              en: 'Candid photo of Bob Odenkirk sitting at an outdoor café table',
            },
            credit: 'Douban',
            note: {
              zh: '坐在户外餐桌旁的一张生活照，姿态随意，还没开始说服谁。',
              en: 'A candid at an outdoor table, relaxed and not yet trying to persuade anyone of anything.',
            },
          },
        ],
      },
      {
        id: 'rhea-seehorn',
        name: { zh: '蕾亚·塞洪', en: 'Rhea Seehorn' },
        latinName: 'Rhea Seehorn',
        role: 'Kim Wexler',
        photos: [
          {
            src: '/media/taste/better-call-saul/rhea-seehorn-1.jpg',
            alt: {
              zh: '蕾亚·塞洪写真，金色卷发，坐在暖光里看向一侧',
              en: 'Portrait of Rhea Seehorn with blonde curls seated in warm light, looking off to one side',
            },
            credit: 'Douban',
            note: {
              zh: '金色卷发，坐在暖光里侧身看向一边。没有穿正装，人松下来，眼神还是很清醒。',
              en: 'Curly blonde hair, sitting in warm light and looking to one side. Out of costume and at ease, her eyes still sharp.',
            },
          },
          {
            src: '/media/taste/better-call-saul/rhea-seehorn-2.jpg',
            alt: {
              zh: '蕾亚·塞洪写真，白色碎花裙，浅色背景',
              en: 'Portrait of Rhea Seehorn in a white floral dress against a pale background',
            },
            credit: 'Douban',
            note: {
              zh: '白色碎花裙，浅色背景，穿得比上一张明快，眼神里那点不服输还在。',
              en: 'A white floral dress against a pale background, lighter than the other shot; the refusal to back down is still there.',
            },
          },
        ],
      },
      {
        id: 'jonathan-banks',
        name: { zh: '乔纳森·班克斯', en: 'Jonathan Banks' },
        latinName: 'Jonathan Banks',
        role: 'Mike Ehrmantraut',
        photos: [
          {
            src: '/media/taste/better-call-saul/jonathan-banks-1.jpg',
            alt: {
              zh: '乔纳森·班克斯写真，戴黑色礼帽和眼镜，微笑',
              en: 'Portrait of Jonathan Banks in a black hat and glasses, smiling',
            },
            credit: 'Douban',
            note: {
              zh: '黑色礼帽配眼镜，笑了一下。Mike 少有的松弛。',
              en: 'A black hat and glasses, and an actual smile. A rare easy moment for Mike.',
            },
          },
          {
            src: '/media/taste/better-call-saul/jonathan-banks-2.jpg',
            alt: {
              zh: '乔纳森·班克斯肖像，深色外套，神情严肃',
              en: 'Solemn portrait of Jonathan Banks in a dark jacket',
            },
            credit: 'Douban',
            note: {
              zh: '深色外套，表情严肃。他演 Mike 时大多数时候也是这样，话不多，每一句都算数。',
              en: 'A dark jacket and a stern face. That is Mike most of the time: few words, every one of them counting.',
            },
          },
        ],
      },
      {
        id: 'michael-mckean',
        name: { zh: '迈克尔·麦基恩', en: 'Michael McKean' },
        latinName: 'Michael McKean',
        role: 'Chuck McGill',
        photos: [
          {
            src: '/media/taste/better-call-saul/michael-mckean-1.jpg',
            alt: {
              zh: '迈克尔·麦基恩面部特写，浅色背景',
              en: 'Close-up portrait of Michael McKean against a light background',
            },
            credit: 'Douban',
            note: {
              zh: '浅色背景前的面部特写，脸很温和。演 Chuck 那种讲道理的残忍，这张脸正合适。',
              en: 'A close-up against a pale backdrop, a gentle face. It suits Chuck’s reasoned cruelty perfectly.',
            },
          },
          {
            src: '/media/taste/better-call-saul/michael-mckean-2.jpg',
            alt: {
              zh: '迈克尔·麦基恩活动照，深色西装，红色背景',
              en: 'Michael McKean in a dark suit on a red-carpet backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '活动照，深色西装配红色背景，穿得很正式，站在规则那一边的人大概就是这个样子。',
              en: 'At an event in a dark suit against red, dressed formally, the way someone always on the side of the rules would dress.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'breaking-bad',
    kind: 'screen',
    format: 'series',
    title: { zh: '绝命毒师', en: 'Breaking Bad' },
    originalTitle: 'Breaking Bad',
    year: 2008,
    creator: { zh: '文斯·吉利根', en: 'Vince Gilligan' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '犯罪', en: 'Crime' },
    ],
    seasons: 5,
    episodes: 62,
    cover: '/media/taste/breaking-bad/cover.jpg',
    coverAlt: {
      zh: '《绝命毒师》英文版官方海报，身穿黄色防护服的 Walter 坐在堆满钞票的仓库里',
      en: 'Official English poster for Breaking Bad, Walter in a yellow hazmat suit sitting in a warehouse of cash',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '一个高中化学老师知道自己只剩两年，于是决定把一辈子没拿到的尊严一次挣回来。它最好看的地方是每一步都讲得通：每一次妥协都有理由，等理由用完，人已经变成了另一个人。',
      en: 'A high-school chemistry teacher learns he has two years left and decides to collect, in one go, all the dignity life never gave him. What makes it great is that every step makes sense: each compromise has a reason, and by the time the reasons run out, he is someone else.',
    },
    tags: [
      { zh: '美剧', en: 'TV series' },
      { zh: '犯罪', en: 'Crime' },
    ],
    cast: [
      {
        id: 'bryan-cranston',
        name: { zh: '布莱恩·克兰斯顿', en: 'Bryan Cranston' },
        latinName: 'Bryan Cranston',
        role: 'Walter White',
        photos: [
          {
            src: '/media/taste/breaking-bad/bryan-cranston-1.jpg',
            alt: {
              zh: '布莱恩·克兰斯顿写真，深色外套，抬头看向远处',
              en: 'Portrait of Bryan Cranston in a dark jacket looking up into the distance',
            },
            credit: 'Douban',
            note: {
              zh: '深色外套，抬头看向远处。表情里有种犹豫，像 Walter 拿主意前的样子。',
              en: 'A dark jacket, head turned up and away, a hesitation in the face: Walter before he decides.',
            },
          },
          {
            src: '/media/taste/breaking-bad/bryan-cranston-2.jpg',
            alt: {
              zh: '布莱恩·克兰斯顿生活照，橙色衬衫，坐在吧台边',
              en: 'Candid photo of Bryan Cranston in an orange shirt sitting at a bar',
            },
            credit: 'Douban',
            note: {
              zh: '橙色衬衫，坐在吧台边，带一点笑意。这时候他还叫 Walter，还没变成 Heisenberg。',
              en: 'An orange shirt, a seat at the bar, a slight smile. This is Walter, before Heisenberg.',
            },
          },
        ],
      },
      {
        id: 'aaron-paul',
        name: { zh: '亚伦·保尔', en: 'Aaron Paul' },
        latinName: 'Aaron Paul',
        role: 'Jesse Pinkman',
        photos: [
          {
            src: '/media/taste/breaking-bad/aaron-paul-1.jpg',
            alt: {
              zh: '亚伦·保尔写真，白衬衫配深色领带，手扶额头',
              en: 'Portrait of Aaron Paul in a white shirt and dark tie, hand raised to his temple',
            },
            credit: 'Douban',
            note: {
              zh: '白衬衫配深色领带，手扶着额头，眼神有点无措，Jesse 那种没准备好的天真全在这里。',
              en: 'A white shirt and dark tie, hand to his forehead, a lost look: all of Jesse’s unprepared innocence.',
            },
          },
          {
            src: '/media/taste/breaking-bad/aaron-paul-2.jpg',
            alt: {
              zh: '亚伦·保尔面部特写，深色外套，浅色背景',
              en: 'Close-up of Aaron Paul in a dark jacket against a light background',
            },
            credit: 'Douban',
            note: {
              zh: '深色外套，浅色背景，一张安静得多的特写。',
              en: 'A much quieter close-up in a dark jacket against a pale backdrop.',
            },
          },
        ],
      },
      {
        id: 'anna-gunn',
        name: { zh: '安娜·冈', en: 'Anna Gunn' },
        latinName: 'Anna Gunn',
        role: 'Skyler White',
        photos: [
          {
            src: '/media/taste/breaking-bad/anna-gunn-1.jpg',
            alt: { zh: '安娜·冈剧照，低头在桌前写字', en: 'Still of Anna Gunn looking down and writing at a desk' },
            credit: 'Douban',
            note: {
              zh: '剧照，低头在桌前写字。Skyler 的疲惫和强硬都在这个姿势里。',
              en: 'A still of her head down, writing at a desk. Skyler’s exhaustion and steel are both in the pose.',
            },
          },
          {
            src: '/media/taste/breaking-bad/anna-gunn-2.jpg',
            alt: { zh: '安娜·冈活动照，黑色礼服，红色地毯', en: 'Anna Gunn in a black dress on a red carpet' },
            credit: 'Douban',
            note: {
              zh: '黑色礼服，红毯上她笑了起来，和剧里那个替全家算账的女人判若两人。',
              en: 'A black gown and a smile on the red carpet, almost nothing like the woman keeping the family’s books.',
            },
          },
        ],
      },
      {
        id: 'dean-norris',
        name: { zh: '迪恩·诺里斯', en: 'Dean Norris' },
        latinName: 'Dean Norris',
        role: 'Hank Schrader',
        photos: [
          {
            src: '/media/taste/breaking-bad/dean-norris-1.jpg',
            alt: { zh: '迪恩·诺里斯肖像，光头，深色衬衫', en: 'Headshot of Dean Norris, bald, in a dark shirt' },
            credit: 'Douban',
            note: {
              zh: '光头，深色衬衫，一张干净的头像，眼神里已经有 Hank 那种较真。',
              en: 'A clean headshot, bald in a dark shirt, with Hank’s stubbornness already in the eyes.',
            },
          },
          {
            src: '/media/taste/breaking-bad/dean-norris-2.jpg',
            alt: { zh: '迪恩·诺里斯在台上发言，手持麦克风', en: 'Dean Norris speaking into a microphone on stage' },
            credit: 'Douban',
            note: {
              zh: '在台上拿着麦克风讲话，架势很足，正适合一个停不下来讲话的 DEA 探员。',
              en: 'On stage with a microphone, full of conviction: just right for a DEA agent who cannot stop talking.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'fellowship-of-the-ring',
    kind: 'screen',
    format: 'film',
    title: { zh: '指环王1：护戒使者', en: 'The Lord of the Rings: The Fellowship of the Ring' },
    originalTitle: 'The Lord of the Rings: The Fellowship of the Ring',
    year: 2001,
    creator: { zh: '彼得·杰克逊', en: 'Peter Jackson' },
    country: { zh: '新西兰 / 美国 / 英国', en: 'New Zealand / United States / United Kingdom' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '动作', en: 'Action' },
      { zh: '奇幻', en: 'Fantasy' },
    ],
    runtimeMinutes: 179,
    cover: '/media/taste/fellowship-of-the-ring/cover.jpg',
    coverAlt: {
      zh: '《指环王1：护戒使者》官方海报，金色片名下方是护戒小队成员的头像，弗罗多居中，底部一队骑马的人穿过薄雾',
      en: 'Official poster for The Lord of the Rings: The Fellowship of the Ring, the company’s faces beneath a gold title, Frodo at the centre and riders crossing the mist below',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '第一次看是在电脑小屏幕上，夏尔到摩瑞亚那段路长得像永远走不完。后来重看，最喜欢的反倒是那些慢下来的段落：比尔博的生日、袋底洞的厨房、甘道夫在矿坑前的犹豫。一个把戒指送到末日火山的故事，最后留在心里的是这一路上大家怎么互相照看。',
      en: 'The first time I watched it on a small screen, the road from the Shire to Moria felt endless. On rewatches my favourite parts are the slower ones: Bilbo’s birthday, the kitchen at Bag End, Gandalf hesitating at the entrance to the mines. The story is about carrying a ring to Mount Doom, and what stays with me is how the company looks after one another along the way.',
    },
    tags: [
      { zh: '奇幻', en: 'Fantasy' },
      { zh: '冒险', en: 'Adventure' },
      { zh: '史诗', en: 'Epic' },
    ],
    cast: [
      {
        id: 'elijah-wood',
        name: { zh: '伊利亚·伍德', en: 'Elijah Wood' },
        latinName: 'Elijah Wood',
        role: 'Frodo Baggins',
        photos: [
          {
            src: '/media/taste/fellowship-of-the-ring/elijah-wood-1.jpg',
            alt: {
              zh: '伊利亚·伍德写真，穿细格纹衬衫系深色领带，正面看向镜头',
              en: 'Portrait of Elijah Wood in a fine-check shirt and dark tie, looking straight at the camera',
            },
            credit: 'Douban',
            note: {
              zh: '细格纹衬衫配深色领带，头发剪得很短，和弗罗多时期的造型差别很大，更像个刚毕业的年轻人。',
              en: 'A fine-check shirt and dark tie, closely cropped hair, a long way from Frodo: he looks more like a recent graduate.',
            },
          },
          {
            src: '/media/taste/fellowship-of-the-ring/elijah-wood-2.jpg',
            alt: {
              zh: '伊利亚·伍德写真，穿亮蓝色短袖，单膝蹲在蓝色背景前',
              en: 'Portrait of Elijah Wood in a bright blue T-shirt crouching against a blue backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '亮蓝色短袖，单膝蹲在蓝色背景前，眼神很亮。弗罗多出发前大概也是这个样子，心里没底，还是把包背上了。',
              en: 'A bright blue T-shirt, one knee down against the blue backdrop, eyes alert. This could be Frodo before he sets out: unsure, and already reaching for his pack.',
            },
          },
        ],
      },
      {
        id: 'sean-astin',
        name: { zh: '西恩·奥斯汀', en: 'Sean Astin' },
        latinName: 'Sean Astin',
        role: 'Samwise Gamgee',
        photos: [
          {
            src: '/media/taste/fellowship-of-the-ring/sean-astin-1.jpg',
            alt: {
              zh: '西恩·奥斯汀棕褐色调肖像，穿深色高领外套，一手扶着衣领，背景墙上有半截红色字母',
              en: 'Sepia-toned portrait of Sean Astin in a dark high collar, one hand at the collar, part of a red letter on the wall behind',
            },
            credit: 'Douban',
            note: {
              zh: '棕褐色调里，他一手扶着衣领，表情认真。山姆一路上总在担心，这张脸很贴。',
              en: 'In warm sepia, a hand at his collar and a serious face. Sam spends most of the journey worrying, and this portrait fits.',
            },
          },
          {
            src: '/media/taste/fellowship-of-the-ring/sean-astin-2.jpg',
            alt: {
              zh: '西恩·奥斯汀黑白肖像，穿深色上衣，俯身托着脸看向下方',
              en: 'Black-and-white portrait of Sean Astin in dark clothes, leaning forward with a hand at his face, looking down',
            },
            credit: 'Douban',
            note: {
              zh: '黑白照片里，他俯身托着脸，目光朝下，比红毯上的样子安静许多。',
              en: 'A black-and-white frame of him leaning forward, hand at his face, eyes lowered: far quieter than a red-carpet photo.',
            },
          },
        ],
      },
      {
        id: 'ian-mckellen',
        name: { zh: '伊恩·麦克莱恩', en: 'Ian McKellen' },
        latinName: 'Ian McKellen',
        role: 'Gandalf',
        photos: [
          {
            src: '/media/taste/fellowship-of-the-ring/ian-mckellen-1.jpg',
            alt: {
              zh: '伊恩·麦克莱恩肖像，银白头发，披深色长袍与暗红披肩，侧身站在暗色背景前',
              en: 'Portrait of Ian McKellen with silver hair, a dark robe and a deep red drape, standing in profile against a dark background',
            },
            credit: 'Douban',
            note: {
              zh: '银发，深色长袍配一截暗红披肩，站姿很稳。到了这个年纪，他往那儿一站就有甘道夫的分量。',
              en: 'Silver hair, a dark robe with a strip of deep red, an easy upright stance. At this age he carries Gandalf’s weight just by standing there.',
            },
          },
          {
            src: '/media/taste/fellowship-of-the-ring/ian-mckellen-2.jpg',
            alt: {
              zh: '年轻时的伊恩·麦克莱恩黑白肖像，穿深色高领毛衣，手臂搭在桌边，桌上摊着写满字的纸',
              en: 'Black-and-white portrait of a young Ian McKellen in a dark turtleneck, arms at a table with handwritten paper in front of him',
            },
            credit: 'Douban',
            note: {
              zh: '年轻时的黑白照片，头发浓密，手臂搭在桌边，眼神里已经有点后来甘道夫的倔。',
              en: 'A young black-and-white portrait, thick hair, arms resting on the table, with a hint of the stubbornness Gandalf would later have.',
            },
          },
        ],
      },
      {
        id: 'viggo-mortensen',
        name: { zh: '维果·莫腾森', en: 'Viggo Mortensen' },
        latinName: 'Viggo Mortensen',
        role: 'Aragorn',
        photos: [
          {
            src: '/media/taste/fellowship-of-the-ring/viggo-mortensen-1.jpg',
            alt: {
              zh: '维果·莫腾森写真，浅色大衣罩在头上，暖米色背景，微微侧身看向镜头',
              en: 'Portrait of Viggo Mortensen with a light coat draped over his head against a warm beige backdrop, looking toward the camera',
            },
            credit: 'Douban',
            note: {
              zh: '浅色大衣罩在头上，暖米色背景，眼神比阿拉贡松弛得多。这是意大利《GQ》里的一张时装照。',
              en: 'A pale coat draped over his head, a warm beige backdrop, a much more relaxed look than Aragorn. This is from an Italian GQ shoot.',
            },
          },
          {
            src: '/media/taste/fellowship-of-the-ring/viggo-mortensen-2.jpg',
            alt: {
              zh: '维果·莫腾森肖像，深色长发蓄须，颈间戴一枚吊坠，身旁竖着一把剑的剑柄',
              en: 'Portrait of Viggo Mortensen with long dark hair and a beard, a pendant at his neck and a sword hilt standing beside him',
            },
            credit: 'Douban',
            note: {
              zh: '长发、胡须和旧吊坠，手边竖着一把剑的剑柄，阿拉贡那种风尘仆仆的感觉一下就回来了。',
              en: 'Long hair, a beard, an old pendant and a sword hilt beside him: Aragorn’s road-worn look comes straight back.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'we-made-a-beautiful-bouquet',
    kind: 'screen',
    format: 'film',
    title: { zh: '花束般的恋爱', en: 'We Made a Beautiful Bouquet' },
    originalTitle: '花束みたいな恋をした',
    year: 2021,
    creator: { zh: '土井裕泰', en: 'Nobuhiro Doi' },
    country: { zh: '日本', en: 'Japan' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '爱情', en: 'Romance' },
    ],
    runtimeMinutes: 124,
    cover: '/media/taste/we-made-a-beautiful-bouquet/cover.jpg',
    coverAlt: {
      zh: '《花束般的恋爱》英文版官方海报，白底上下两张彩色剧照：两人凑近分吃点心，以及穿着黄色外套靠在他肩头',
      en: 'Official English poster for We Made a Beautiful Bouquet, two colour stills on white: the pair sharing a bite, and her in a yellow coat leaning on his shoulder',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '因为错过末班车而认识的两个人，发现彼此的书架、歌单和奇怪的小癖好几乎一模一样。片子里没有背叛，也没有意外，只是看着这份合拍被工作、房租和各自长大的方向慢慢磨掉。有些恋爱之所以难忘，是因为它真的发生过，哪怕最后没有结果。',
      en: 'Two people who meet because they missed the last train discover that their bookshelves, playlists and odd little habits almost perfectly match. The film has no betrayal and no dramatic accident; it simply watches a perfect fit wear down under work, rent and growing in different directions. Some loves stay with us because they really did happen, even if nothing comes of them in the end.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '爱情', en: 'Romance' },
    ],
    cast: [
      {
        id: 'masaki-suda',
        name: { zh: '菅田将晖', en: 'Masaki Suda' },
        latinName: 'Masaki Suda',
        role: 'Mugi Yamane',
        photos: [
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/masaki-suda-1.jpg',
            alt: {
              zh: '菅田将晖黑白写真，穿宽松白衬衫与宽腿裤站在巷子里，画面带杂志排版文字',
              en: 'Black-and-white portrait of Masaki Suda in an oversized white shirt and wide trousers standing in an alley, with magazine typography',
            },
            credit: 'Douban',
            note: {
              zh: '黑白全身照，宽松白衬衫配宽腿裤，站在巷子里，画面带着杂志排版文字。他演的那些还没被生活收编的年轻人，差不多就是这个样子。',
              en: 'A black-and-white full-body shot in an alley, oversized white shirt and wide trousers, with magazine type laid over the frame. It looks like the young men he plays who have not yet been tamed by life.',
            },
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/masaki-suda-2.jpg',
            alt: {
              zh: '菅田将晖写真，穿深色三件套西装站在铁丝网前，抬手做手势',
              en: 'Portrait of Masaki Suda in a dark three-piece suit before a chain-link fence, raising one hand',
            },
            credit: 'Douban',
            note: {
              zh: '深色三件套，站在铁丝网前抬手做手势。戏外的他比山音麦锋利一些。',
              en: 'A dark three-piece suit against chain-link wire, one hand raised mid-gesture. Off screen he is sharper-edged than Mugi.',
            },
          },
        ],
      },
      {
        id: 'kasumi-arimura',
        name: { zh: '有村架纯', en: 'Kasumi Arimura' },
        latinName: 'Kasumi Arimura',
        role: 'Kinu Hachiya',
        photos: [
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/kasumi-arimura-1.jpg',
            alt: {
              zh: '有村架纯写真，齐肩短发，穿白衬衫在柔和光线下侧头微笑',
              en: 'Portrait of Kasumi Arimura with shoulder-length hair in a white shirt, smiling softly in warm light',
            },
            credit: 'Douban',
            note: {
              zh: '齐肩发，白衬衫，柔和光线从侧后方打过来，侧头微笑。八谷绢身上最让人放下戒备的部分，这张照片里也有。',
              en: 'Shoulder-length hair, a white shirt, soft light from behind and a slight turn of the head. The part of Kinu that makes people lower their guard is here too.',
            },
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/kasumi-arimura-2.jpg',
            alt: {
              zh: '有村架纯写真，穿花纹浴衣坐在木廊上，侧头看向一边',
              en: 'Portrait of Kasumi Arimura in a floral yukata sitting on a wooden veranda, looking off to one side',
            },
            credit: 'Douban',
            note: {
              zh: '花纹浴衣，坐在木廊上侧头看向一边，画面有种假期里的停顿感。',
              en: 'A patterned yukata, sitting on a wooden veranda and looking aside; the frame has the stillness of a holiday.',
            },
          },
        ],
      },
      {
        id: 'kaya-kiyohara',
        name: { zh: '清原果耶', en: 'Kaya Kiyohara' },
        latinName: 'Kaya Kiyohara',
        role: 'Rin Hada',
        photos: [
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/kaya-kiyohara-1.jpg',
            alt: {
              zh: '清原果耶写真，低马尾侧脸特写，穿白色无袖上衣',
              en: 'Profile portrait of Kaya Kiyohara with a low ponytail in a white sleeveless top',
            },
            credit: 'Douban',
            note: {
              zh: '低马尾，侧脸特写，白色无袖上衣，画面很安静。',
              en: 'A low ponytail, a profile close-up, a white sleeveless top; the frame is very quiet.',
            },
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/kaya-kiyohara-2.jpg',
            alt: {
              zh: '清原果耶写真，穿深色校服系红色领结，正面微笑',
              en: 'Portrait of Kaya Kiyohara in a dark school uniform with a red bow, smiling at the camera',
            },
            credit: 'Douban',
            note: {
              zh: '深色校服，红色领结，正对镜头微笑，年纪一下子小了好几岁。',
              en: 'A dark school uniform and a red bow, smiling straight at the camera; she suddenly looks years younger.',
            },
          },
        ],
      },
      {
        id: 'joe-odagiri',
        name: { zh: '小田切让', en: 'Joe Odagiri' },
        latinName: 'Joe Odagiri',
        role: 'Kohei Kaji',
        photos: [
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/joe-odagiri-1.jpg',
            alt: {
              zh: '小田切让写真，浅金色卷发，穿米色外套与牛仔衬衫',
              en: 'Portrait of Joe Odagiri with light-blond curls in a beige jacket over a denim shirt',
            },
            credit: 'Douban',
            note: {
              zh: '浅金色卷发，米色外套配牛仔衬衫，样子比片子里那些年轻人松弛得多。',
              en: 'Light blond curls, a beige jacket over a denim shirt, far more at ease than the young leads in the film.',
            },
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/joe-odagiri-2.jpg',
            alt: {
              zh: '小田切让黑白写真，卷发，穿格纹衬衫、领带与深色西装',
              en: 'Black-and-white portrait of Joe Odagiri with wavy hair in a patterned shirt, tie and dark suit',
            },
            credit: 'Douban',
            note: {
              zh: '黑白西装照，卷发，格纹衬衫配领带，正装也压不住那点玩心。',
              en: 'A black-and-white suit portrait: curls, a checked shirt and a tie, with the mischief still showing through.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'garden-of-words',
    kind: 'screen',
    format: 'film',
    title: { zh: '言叶之庭', en: 'The Garden of Words' },
    originalTitle: '言の葉の庭',
    year: 2013,
    creator: { zh: '新海诚', en: 'Makoto Shinkai' },
    country: { zh: '日本', en: 'Japan' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '爱情', en: 'Romance' },
      { zh: '动画', en: 'Animation' },
    ],
    runtimeMinutes: 46,
    cover: '/media/taste/garden-of-words/cover.jpg',
    coverAlt: {
      zh: '《言叶之庭》英文版官方海报，雨后绿色庭园与凉亭里的两个人影',
      en: 'Official English poster for The Garden of Words, a rain-soaked green garden with two figures in a pavilion',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '四十六分钟，几乎所有的雨都下在同一座庭园里。一个想当鞋匠的高中生，和一个总在逃避的成年女性，在雨天早晨的凉亭里遇见彼此；新海诚把两人还没准备好面对生活的那段日子，拍进了连绵的雨、树叶和凉亭里。',
      en: 'Forty-six minutes, and almost all of its rain falls on one garden. A high-school boy who wants to make shoes and a woman who keeps avoiding her own life meet in a pavilion on rainy mornings; Makoto Shinkai turns the stretch when neither of them is ready for life into rain, leaves and that pavilion.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '动画', en: 'Animation' },
    ],
    cast: [
      {
        id: 'miyu-irino',
        name: { zh: '入野自由', en: 'Miyu Irino' },
        latinName: 'Miyu Irino',
        role: 'Takao Akizuki (voice)',
        photos: [
          {
            src: '/media/taste/garden-of-words/miyu-irino-1.jpg',
            alt: {
              zh: '入野自由写真，穿深色长外套站在暗色背景前',
              en: 'Portrait of Miyu Irino standing in a long dark coat against a dark backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '深色长外套，站在暗色背景前，人很安静，身上有秋月孝雄那种不肯认输的劲。',
              en: 'A dark long coat against a dark backdrop, quiet, with the same stubbornness as Takao.',
            },
          },
          {
            src: '/media/taste/garden-of-words/miyu-irino-2.jpg',
            alt: {
              zh: '入野自由写真，穿蓝色花纹西装外套，浅色背景',
              en: 'Portrait of Miyu Irino in a blue patterned blazer against a light background',
            },
            credit: 'Douban',
            note: {
              zh: '蓝色花纹西装外套，浅色背景，笑起来比动画里的少年明亮得多。',
              en: 'A blue patterned jacket on a pale backdrop; his smile is much brighter than the boy he voices.',
            },
          },
        ],
      },
      {
        id: 'kana-hanazawa',
        name: { zh: '花泽香菜', en: 'Kana Hanazawa' },
        latinName: 'Kana Hanazawa',
        role: 'Yukari Yukino (voice)',
        photos: [
          {
            src: '/media/taste/garden-of-words/kana-hanazawa-1.jpg',
            alt: {
              zh: '花泽香菜写真，短发齐刘海，穿红色露肩上衣',
              en: 'Portrait of Kana Hanazawa with a short bob and bangs in a red off-the-shoulder top',
            },
            credit: 'Douban',
            note: {
              zh: '齐刘海，红色露肩上衣，很鲜艳，和为雪野老师配音时那种克制的声音反差很大。',
              en: 'A neat fringe and a red off-the-shoulder top, bright enough to set off the restraint she gives Ms. Yukino.',
            },
          },
          {
            src: '/media/taste/garden-of-words/kana-hanazawa-2.jpg',
            alt: {
              zh: '花泽香菜写真，穿白色连衣裙与黑色高跟鞋坐在蓝色背景前',
              en: 'Portrait of Kana Hanazawa in a white dress and black heels seated against a blue backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '白色连衣裙，黑色高跟鞋，整片蓝色背景，画面很清爽。',
              en: 'A white dress and black heels against a full field of blue, very clean and bright.',
            },
          },
        ],
      },
      {
        id: 'fumi-hirano',
        name: { zh: '平野文', en: 'Fumi Hirano' },
        latinName: 'Fumi Hirano',
        role: 'Takao’s Mother (voice)',
        photos: [
          {
            src: '/media/taste/garden-of-words/fumi-hirano-1.jpg',
            alt: {
              zh: '平野文写真，暖色柔光中卷发、穿米色针织衫微笑',
              en: 'Warm, soft-focus portrait of Fumi Hirano with curled hair in a beige knit sweater, smiling',
            },
            credit: 'Douban',
            note: {
              zh: '暖光，卷发，米色针织衫，笑起来很亲切，有八十年代声优杂志里的那种温度。',
              en: 'Warm light, curls, a beige knit and a friendly smile, carrying the particular warmth of a 1980s voice-actor magazine.',
            },
          },
          {
            src: '/media/taste/garden-of-words/fumi-hirano-2.jpg',
            alt: {
              zh: '平野文唱片封面，穿蓝色西装外套与白 T 恤，封面印着 Step 与平野文',
              en: 'Album jacket of Fumi Hirano in a blue blazer and white T-shirt, printed with “Step” and her name',
            },
            credit: 'Douban',
            note: {
              zh: '她也发过唱片，这是那张唱片的封套，蓝色西装配白 T 恤，封面上印着 Step 和平野文。',
              en: 'She released records too; this is the sleeve, a blue blazer over a white tee, with “Step” and her name printed on the front.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'the-glory',
    kind: 'screen',
    format: 'series',
    title: { zh: '黑暗荣耀', en: 'The Glory' },
    originalTitle: '더 글로리',
    year: 2022,
    creator: { zh: '安吉镐 / 金恩淑', en: 'Ahn Gil-ho / Kim Eun-sook' },
    country: { zh: '韩国', en: 'South Korea' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '犯罪', en: 'Crime' },
    ],
    seasons: 1,
    episodes: 16,
    cover: '/media/taste/the-glory/cover.jpg',
    coverAlt: {
      zh: '《黑暗荣耀》英文版官方海报，宋慧乔侧脸与身后的枯枝',
      en: 'Official English poster for The Glory, Song Hye-kyo in profile before bare branches',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '被校园暴力毁掉整个青春的文东恩，用漫长的岁月把自己活成一份周密的复仇计划。剧集没有停在复仇的爽感上，它耐心地写伤害怎样改变了每一个人：施害者早已过上正常生活，受害者却要用一生去取回那个下午。',
      en: 'Moon Dong-eun, whose youth was destroyed by school violence, spends years shaping herself into a meticulous revenge plan. The series does not stop at the pleasure of payback; it is patient about how damage changes everyone: the perpetrators get on with their lives while the victim spends a lifetime trying to take that afternoon back.',
    },
    tags: [
      { zh: '韩剧', en: 'Korean drama' },
      { zh: '复仇', en: 'Revenge' },
    ],
    cast: [
      {
        id: 'song-hye-kyo',
        name: { zh: '宋慧乔', en: 'Song Hye-kyo' },
        latinName: 'Song Hye-kyo',
        role: 'Moon Dong-eun',
        photos: [
          {
            src: '/media/taste/the-glory/song-hye-kyo-1.jpg',
            alt: {
              zh: '宋慧乔写真，穿浅粉色抹胸长裙站在红色背景前',
              en: 'Portrait of Song Hye-kyo in a pale pink strapless gown against a red backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '浅粉色抹胸长裙，站在红色背景前。文东恩身上几乎不会出现这种明媚的颜色。',
              en: 'A pale pink strapless gown against red. Moon Dong-eun almost never gets to wear anything this bright.',
            },
          },
          {
            src: '/media/taste/the-glory/song-hye-kyo-2.jpg',
            alt: {
              zh: '宋慧乔近景肖像，穿粉色花纹上衣，直视镜头',
              en: 'Close-up portrait of Song Hye-kyo in a pink patterned top, looking straight at the camera',
            },
            credit: 'Douban',
            note: {
              zh: '近景，粉色花纹上衣，直视镜头，没有笑意，所有的恨都压在这一眼里。',
              en: 'Close up, pink patterned top, looking straight at the lens without a smile. All the hatred is held in that one look.',
            },
          },
        ],
      },
      {
        id: 'lee-do-hyun',
        name: { zh: '李到晛', en: 'Lee Do-hyun' },
        latinName: 'Lee Do-hyun',
        role: 'Joo Yeo-jeong',
        photos: [
          {
            src: '/media/taste/the-glory/lee-do-hyun-1.jpg',
            alt: {
              zh: '李到晛写真，穿深青绿色针织衫，暗色背景中的正面肖像',
              en: 'Portrait of Lee Do-hyun in a dark teal knit sweater against a dark backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '深青绿色针织衫，暗色背景，正面的脸和眼神都很冷，和汝正那种安静的危险感对得上。',
              en: 'A dark teal knit against a dark backdrop; the face is frontal and the eyes are cool, matching Yeo-jeong’s quiet sense of danger.',
            },
          },
          {
            src: '/media/taste/the-glory/lee-do-hyun-2.jpg',
            alt: {
              zh: '李到晛写真，穿浅蓝色宽松衬衫与黑裤，仰头看向镜头',
              en: 'Portrait of Lee Do-hyun in an oversized light-blue shirt and dark trousers, head tilted toward the camera',
            },
            credit: 'Douban',
            note: {
              zh: '浅蓝色宽松衬衫，黑裤，站在白墙前仰头看镜头，像个还没决定要不要长大的医生。',
              en: 'A loose light-blue shirt and black trousers against a white wall, chin up, looking like a doctor who has not decided whether to grow up.',
            },
          },
        ],
      },
      {
        id: 'lim-ji-yeon',
        name: { zh: '林智妍', en: 'Lim Ji-yeon' },
        latinName: 'Lim Ji-yeon',
        role: 'Park Yeon-jin',
        photos: [
          {
            src: '/media/taste/the-glory/lim-ji-yeon-1.jpg',
            alt: {
              zh: '林智妍写真，穿绿色针织衫，发丝被风吹散，直视镜头',
              en: 'Close-up portrait of Lim Ji-yeon in a green knit sweater, hair windblown, looking at the camera',
            },
            credit: 'Douban',
            note: {
              zh: '绿色针织衫，头发被风吹乱，直视镜头。这是最不像朴妍珍的一张，也最容易看出她的脆弱。',
              en: 'A green sweater and windblown hair, looking straight at the camera. The least Yeon-jin-like image, and the one that shows her fragility most.',
            },
          },
          {
            src: '/media/taste/the-glory/lim-ji-yeon-2.jpg',
            alt: {
              zh: '林智妍活动照，黑色露肩礼服，长发披肩，微笑',
              en: 'Event portrait of Lim Ji-yeon in a black off-the-shoulder dress with long dark waves, smiling',
            },
            credit: 'Douban',
            note: {
              zh: '长发披肩，黑色露肩礼服，笑得很明亮，正好和妍珍的傲慢形成反差。',
              en: 'Long hair, a black off-the-shoulder gown and a bright smile, a clean contrast to Yeon-jin’s arrogance.',
            },
          },
        ],
      },
      {
        id: 'yeom-hye-ran',
        name: { zh: '廉惠兰', en: 'Yeom Hye-ran' },
        latinName: 'Yeom Hye-ran',
        role: 'Kang Hyeon-nam',
        photos: [
          {
            src: '/media/taste/the-glory/yeom-hye-ran-1.jpg',
            alt: {
              zh: '廉惠兰写真，白底前穿黑色开衫与白衬衫，低头微笑',
              en: 'Studio portrait of Yeom Hye-ran in a black cardigan and white shirt against a white backdrop, smiling',
            },
            credit: 'Douban',
            note: {
              zh: '白色背景，黑色开衫配白衬衫，低头轻轻笑了一下。姜贤南卸下伪装之后，大概就是这个样子。',
              en: 'A white backdrop, black cardigan over a white shirt, head slightly lowered with a light smile. Kang Hyeon-nam with every disguise put down.',
            },
          },
          {
            src: '/media/taste/the-glory/yeom-hye-ran-2.jpg',
            alt: {
              zh: '廉惠兰写真，黑色燕尾西装与领结，暗色背景',
              en: 'Portrait of Yeom Hye-ran in a black tuxedo and bow tie against a dark background',
            },
            credit: 'Douban',
            note: {
              zh: '黑色燕尾西装，领结，暗色背景，像一位把台词都藏在眼神里的老派演员。',
              en: 'A black tailcoat and bow tie on a dark backdrop, like an old-school actress who keeps her lines in her eyes.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'parasite',
    kind: 'screen',
    format: 'film',
    title: { zh: '寄生虫', en: 'Parasite' },
    originalTitle: '기생충',
    year: 2019,
    creator: { zh: '奉俊昊', en: 'Bong Joon-ho' },
    country: { zh: '韩国', en: 'South Korea' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '惊悚', en: 'Thriller' },
      { zh: '喜剧', en: 'Comedy' },
    ],
    runtimeMinutes: 132,
    cover: '/media/taste/parasite/cover.jpg',
    coverAlt: {
      zh: '《寄生虫》英文版官方海报，绿色草坪上被遮住眼睛的男子与躺卧的人',
      en: 'Official English poster for Parasite, a man with his eyes blacked out standing on a green lawn among reclining figures',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '住半地下室的一家人，一个接一个走进山顶的豪宅。奉俊昊把阶级拍成一场调度精准的黑色喜剧：雨、石头、气味和那道楼梯反复出现；人越往上爬，越怕掉下去。',
      en: 'One by one, a family living in a semi-basement makes its way into a hillside mansion. Bong Joon-ho turns class into a precisely staged black comedy: rain, a scholar’s rock, smell and one staircase keep returning, and the higher people climb, the more afraid they are of falling.',
    },
    tags: [
      { zh: '韩国电影', en: 'Korean film' },
      { zh: '黑色幽默', en: 'Black comedy' },
    ],
    cast: [
      {
        id: 'song-kang-ho',
        name: { zh: '宋康昊', en: 'Song Kang-ho' },
        latinName: 'Song Kang-ho',
        role: 'Kim Ki-taek',
        photos: [
          {
            src: '/media/taste/parasite/song-kang-ho-1.jpg',
            alt: {
              zh: '宋康昊黑白肖像，蓬松乱发，穿深色西装外套与白衬衫，抬头看向镜头',
              en: 'Black-and-white portrait of Song Kang-ho with tousled hair in a dark blazer and white shirt, looking up at the camera',
            },
            credit: 'Douban',
            note: {
              zh: '黑白肖像，蓬松的乱发，深色外套配白衬衫，抬头看镜头，脸上有疲惫的温柔。',
              en: 'A black-and-white portrait: tousled hair, a dark jacket over a white shirt, looking up with a weary gentleness.',
            },
          },
          {
            src: '/media/taste/parasite/song-kang-ho-2.jpg',
            alt: {
              zh: '宋康昊活动照，穿全黑西装在话筒前手持金色奖杯',
              en: 'Event photo of Song Kang-ho in an all-black suit holding a golden award statuette at a microphone',
            },
            credit: 'Douban',
            note: {
              zh: '全黑西装，站在话筒前，手里拿着金色奖杯，还是那个看起来最镇定的父亲。',
              en: 'In all black at a microphone, a golden trophy in his hand, he still looks like the calmest father in the room.',
            },
          },
        ],
      },
      {
        id: 'lee-sun-kyun',
        name: { zh: '李善均', en: 'Lee Sun-kyun' },
        latinName: 'Lee Sun-kyun',
        role: 'Park Dong-ik',
        photos: [
          {
            src: '/media/taste/parasite/lee-sun-kyun-1.jpg',
            alt: {
              zh: '李善均写真，穿深色翻毛领外套与蓝色衬衫，手放在腰间，右上角有 Esquire 字样',
              en: 'Portrait of Lee Sun-kyun in a dark shearling-collar coat over a blue shirt, hand at his hip, with the Esquire masthead',
            },
            credit: 'Douban',
            note: {
              zh: 'Esquire 封面写真，深色翻毛领外套配蓝衬衫，一只手放在腰间，比朴东益松弛得多。',
              en: 'An Esquire cover portrait: a dark jacket with a shearling collar over a blue shirt, one hand at his waist, far more at ease than Park Dong-ik.',
            },
          },
          {
            src: '/media/taste/parasite/lee-sun-kyun-2.jpg',
            alt: {
              zh: '李善均写真，穿棕色外套坐在红砖墙前',
              en: 'Portrait of Lee Sun-kyun in a brown jacket seated in front of a red brick wall',
            },
            credit: 'Douban',
            note: {
              zh: '棕色外套，坐在红砖墙前，坐姿很端正，那份体面像是全靠礼貌撑着。',
              en: 'A brown jacket, sitting very upright against red brick, the dignity held up by politeness alone.',
            },
          },
        ],
      },
      {
        id: 'cho-yeo-jeong',
        name: { zh: '赵汝贞', en: 'Cho Yeo-jeong' },
        latinName: 'Cho Yeo-jeong',
        role: 'Choi Yeon-gyo',
        photos: [
          {
            src: '/media/taste/parasite/cho-yeo-jeong-1.jpg',
            alt: {
              zh: '赵汝贞写真，穿白色衬衫配红色领结与黑色伞裙，站在金色铁艺门前',
              en: 'Portrait of Cho Yeo-jeong in a white blouse with a red bow and dark flared skirt, standing before an ornate golden gate',
            },
            credit: 'Douban',
            note: {
              zh: '金色铁艺门前，白衬衫配红色领结和黑色伞裙，一身黑白红，正是朴太太那种被精致生活圈起来的体面。',
              en: 'In front of a golden iron gate, a white shirt with a red bow and a black skirt: black, white and red, the polish of a woman kept inside a very pretty enclosure.',
            },
          },
          {
            src: '/media/taste/parasite/cho-yeo-jeong-2.jpg',
            alt: {
              zh: '赵汝贞黑白写真，穿条纹上衣坐在长椅上，光脚微笑',
              en: 'Black-and-white portrait of Cho Yeo-jeong in a striped top sitting barefoot on a bench, smiling',
            },
            credit: 'Douban',
            note: {
              zh: '黑白写真，条纹上衣，光脚坐在长椅上，笑得很放松。',
              en: 'A black-and-white portrait, striped top, barefoot on a bench and smiling without any guard.',
            },
          },
        ],
      },
      {
        id: 'choi-woo-shik',
        name: { zh: '崔宇植', en: 'Choi Woo-shik' },
        latinName: 'Choi Woo-shik',
        role: 'Kim Ki-woo',
        photos: [
          {
            src: '/media/taste/parasite/choi-woo-shik-1.jpg',
            alt: {
              zh: '崔宇植写真，穿棕色西装外套与绿色条纹衫，浅色背景前微笑',
              en: 'Portrait of Choi Woo-shik in a brown blazer and green striped shirt, smiling against a warm backdrop',
            },
            credit: 'Douban',
            note: {
              zh: '棕色外套配绿色条纹衫，笑得很温和，看起来不像会撒谎的人。基宇最会用的正是这一点。',
              en: 'A brown jacket over a green striped shirt, an easy smile, a face that does not look like it lies. That is exactly Ki-woo’s best trick.',
            },
          },
          {
            src: '/media/taste/parasite/choi-woo-shik-2.jpg',
            alt: {
              zh: '崔宇植写真，穿灰色棉服与高领毛衣站在户外',
              en: 'Portrait of Choi Woo-shik outdoors in a grey padded coat and turtleneck',
            },
            credit: 'Douban',
            note: {
              zh: '灰色棉服配高领毛衣，站在户外，就是一个再普通不过的年轻人，普通得让人有点心软。',
              en: 'A grey padded coat and a turtleneck in daylight, an ordinary young man again, ordinary enough to soften you.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'reply-1988',
    kind: 'screen',
    format: 'series',
    title: { zh: '请回答1988', en: 'Reply 1988' },
    originalTitle: '응답하라 1988',
    year: 2015,
    creator: { zh: '申元浩 / 李祐汀', en: 'Shin Won-ho / Lee Woo-jung' },
    country: { zh: '韩国', en: 'South Korea' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '喜剧', en: 'Comedy' },
      { zh: '爱情', en: 'Romance' },
    ],
    seasons: 1,
    episodes: 20,
    cover: '/media/taste/reply-1988/cover.jpg',
    coverAlt: {
      zh: '《请回答1988》英文版官方海报，双门洞的邻里们坐在台阶上的合影',
      en: 'Official English poster for Reply 1988, the neighbourhood gathered on a staircase',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '双门洞的五家人挤在同一条巷子里，日子过得没什么秘密。剧里没发生什么大事，多的是端来端去的饭菜、共用的一间房、父母在门口等孩子回家。看的时候会想起自己长大的那条街，还有那些当时没觉得特别的晚饭。',
      en: 'Five families on Ssangmun-dong’s one alley live without secrets from one another. Not much happens in the show: dishes travel from house to house, rooms are shared, parents wait at the gate for their children. Watching it brings back the street you grew up on, and the dinners you did not know were worth remembering.',
    },
    tags: [
      { zh: '韩剧', en: 'Korean drama' },
      { zh: '家庭', en: 'Family' },
    ],
    cast: [
      {
        id: 'lee-hye-ri',
        name: { zh: '李惠利', en: 'Lee Hye-ri' },
        latinName: 'Lee Hye-ri',
        role: 'Sung Deok-sun',
        photos: [
          {
            src: '/media/taste/reply-1988/lee-hye-ri-1.jpg',
            alt: {
              zh: '李惠利写真，浅棕色长发，穿卡其色外套，暖色逆光',
              en: 'Portrait of Lee Hye-ri with long light-brown hair in a khaki jacket, warm backlight',
            },
            credit: 'Douban',
            note: {
              zh: '暖色逆光里，浅棕长发配卡其外套，德善还没被生活催着懂事的时候大概就是这样。',
              en: 'Warm backlight, light brown hair, a khaki jacket: Deok-sun before life asks her to grow up.',
            },
          },
          {
            src: '/media/taste/reply-1988/lee-hye-ri-2.jpg',
            alt: {
              zh: '李惠利写真，穿白色宽松衬衫，长发披肩，侧头看向镜头',
              en: 'Portrait of Lee Hye-ri in a loose white shirt, long hair down, looking toward the camera',
            },
            credit: 'Douban',
            note: {
              zh: '白色宽松衬衫，长发披在肩上，侧头看镜头，是德善少见安静的一面。',
              en: 'A loose white shirt, hair down, head turned toward the camera: a rare quiet side of Deok-sun.',
            },
          },
        ],
      },
      {
        id: 'park-bo-gum',
        name: { zh: '朴宝剑', en: 'Park Bo-gum' },
        latinName: 'Park Bo-gum',
        role: 'Choi Taek',
        photos: [
          {
            src: '/media/taste/reply-1988/park-bo-gum-1.jpg',
            alt: {
              zh: '朴宝剑写真，穿牛仔夹克，双臂交叉，露出灿烂笑容',
              en: 'Portrait of Park Bo-gum in a denim jacket with arms folded, grinning',
            },
            credit: 'Douban',
            note: {
              zh: '牛仔夹克，双臂交叉，笑得毫无防备，是崔泽身上最像普通少年的一刻。',
              en: 'A denim jacket, arms crossed, a completely unguarded grin: the most ordinary-teenager moment of Choi Taek.',
            },
          },
          {
            src: '/media/taste/reply-1988/park-bo-gum-2.jpg',
            alt: {
              zh: '朴宝剑写真，穿米白色双排扣大衣与高领毛衣',
              en: 'Portrait of Park Bo-gum in a cream double-breasted coat and turtleneck',
            },
            credit: 'Douban',
            note: {
              zh: '米白色双排扣大衣配高领毛衣，看起来就是胡同里那个话不多、却让人放心的孩子。',
              en: 'A cream double-breasted coat and a turtleneck: the quiet kid on the alley everyone trusts.',
            },
          },
        ],
      },
      {
        id: 'ryu-jun-yeol',
        name: { zh: '柳俊烈', en: 'Ryu Jun-yeol' },
        latinName: 'Ryu Jun-yeol',
        role: 'Kim Jung-hwan',
        photos: [
          {
            src: '/media/taste/reply-1988/ryu-jun-yeol-1.jpg',
            alt: {
              zh: '柳俊烈黑白肖像，深色外套的帽檐遮住半张脸，眼神直视镜头',
              en: 'Black-and-white close-up of Ryu Jun-yeol with a dark hood shadowing half his face, eyes on the camera',
            },
            credit: 'Douban',
            note: {
              zh: '黑白肖像，深色外套的帽檐遮住半张脸，眼神直直看过来，正学金正焕那种嘴硬心软、什么都往里咽的别扭。',
              en: 'A black-and-white portrait, a brim shading half his face, eyes straight ahead: pure Jung-hwan, sharp-tongued, soft-hearted, swallowing everything unsaid.',
            },
          },
          {
            src: '/media/taste/reply-1988/ryu-jun-yeol-2.jpg',
            alt: {
              zh: '柳俊烈写真，暖橙色光线下穿棕色大衣的侧脸',
              en: 'Portrait of Ryu Jun-yeol in a brown coat in profile under warm amber light',
            },
            credit: 'Douban',
            note: {
              zh: '暖橙色灯光落在棕色大衣的侧脸上，神情柔和许多。',
              en: 'Amber light on the profile of a brown coat, his expression much softer.',
            },
          },
        ],
      },
      {
        id: 'go-kyung-pyo',
        name: { zh: '高庚杓', en: 'Go Kyung-pyo' },
        latinName: 'Go Kyung-pyo',
        role: 'Sung Sun-woo',
        photos: [
          {
            src: '/media/taste/reply-1988/go-kyung-pyo-1.jpg',
            alt: {
              zh: '高庚杓写真，穿深蓝色衬衫，微笑，底部有 InStyle 字样',
              en: 'Portrait of Go Kyung-pyo in a dark blue shirt, smiling, with the InStyle masthead',
            },
            credit: 'Douban',
            note: {
              zh: '深蓝色衬衫，笑得很明亮，底部还有 InStyle 字样。善宇不常这样笑，但他本来就是让人安心的长子。',
              en: 'A dark blue shirt and a bright smile, with InStyle printed along the bottom. Sun-woo rarely smiles like this, though he was always the dependable eldest son.',
            },
          },
          {
            src: '/media/taste/reply-1988/go-kyung-pyo-2.jpg',
            alt: {
              zh: '高庚杓写真，穿驼色针织开衫与黑色高领，半躺在白色背景前',
              en: 'Portrait of Go Kyung-pyo in a camel knit cardigan and black turtleneck, reclining against white',
            },
            credit: 'Douban',
            note: {
              zh: '驼色针织开衫配黑色高领，半躺在白色背景前，比胡同里的善宇多了几分大人的从容。',
              en: 'A camel cardigan over a black turtleneck, half reclining against white, with more grown-up ease than the Sun-woo of the alley.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'robot-dreams',
    kind: 'screen',
    format: 'film',
    title: { zh: '机器人之梦', en: 'Robot Dreams' },
    originalTitle: 'Robot Dreams',
    year: 2023,
    creator: { zh: '巴勃罗·贝格尔', en: 'Pablo Berger' },
    country: { zh: '西班牙 / 法国', en: 'Spain / France' },
    genres: [
      { zh: '动画', en: 'Animation' },
      { zh: '剧情', en: 'Drama' },
      { zh: '音乐', en: 'Music' },
    ],
    runtimeMinutes: 102,
    cover: '/media/taste/robot-dreams/cover.jpg',
    coverAlt: {
      zh: '《机器人之梦》官方海报，剧院灯牌下，粉色小狗牵着蓝色机器人的手走过纽约街头',
      en: 'Official poster for Robot Dreams: a pink dog and a blue robot walk hand in hand past a theatre marquee on a New York street',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '一只住在纽约的小狗买了个机器人做伴，两个人在海边、游乐场和街上度过了很普通的一个夏天。后来他们被分开，各自遇见新的生活，也各自留着对方的影子。全片没有一句台词，音乐和动作已经把那些说不出口的话讲完了。',
      en: 'A dog living in New York buys a robot for company, and the two spend an ordinary summer by the sea, at the funfair and on the street. Then they are separated, find new lives, and keep carrying traces of each other. The film has no dialogue; the music and movement say the things neither of them can put into words.',
    },
    tags: [
      { zh: '动画电影', en: 'Animated film' },
      { zh: '友谊', en: 'Friendship' },
      { zh: '音乐', en: 'Music' },
    ],
    cast: [],
  },
  {
    slug: 'data-intensive-applications',
    kind: 'book',
    title: { zh: '数据密集型应用系统设计', en: 'Designing Data-Intensive Applications' },
    originalTitle: 'Designing Data-Intensive Applications',
    year: 2018,
    author: { zh: 'Martin Kleppmann', en: 'Martin Kleppmann' },
    publisher: { zh: '中国电力出版社', en: 'China Electric Power Press' },
    pages: 519,
    cover: '/media/taste/data-intensive-applications/cover.jpg',
    coverAlt: {
      zh: '《数据密集型应用系统设计》中文版封面，白底上方印着红色书名，下方是一头奔跑的野牛',
      en: 'Chinese cover of Designing Data-Intensive Applications, a red title on white above a running buffalo',
    },
    coverCredit: 'Douban',
    note: {
      zh: '工作里碰到数据库选型、分片或者一致性问题，我常会翻回这本书。它从存储引擎、复制、分区一路讲到批处理和流处理，把不同系统为什么这样设计摆在一起比较。读完以后再看 Redis、Kafka、Postgres 这些名字，脑子里多了一张能互相连起来的图。',
      en: 'When database choices, sharding or consistency problems come up at work, I go back to this book. It moves from storage engines and replication to partitioning, batch processing and stream processing, comparing why different systems are built the way they are. After reading it, names like Redis, Kafka and Postgres fit into one connected picture.',
    },
    tags: [
      { zh: '计算机', en: 'Computing' },
      { zh: '系统设计', en: 'Systems design' },
      { zh: '分布式系统', en: 'Distributed systems' },
    ],
  },
  {
    slug: 'huo-zhe',
    kind: 'book',
    title: { zh: '活着', en: 'To Live' },
    originalTitle: '活着',
    year: 2017,
    author: { zh: '余华', en: 'Yu Hua' },
    publisher: { zh: '北京十月文艺出版社', en: 'Beijing October Arts & Literature Publishing House' },
    pages: 224,
    cover: '/media/taste/huo-zhe/cover.jpg',
    coverAlt: {
      zh: '《活着》2017 年北京十月文艺出版社版封面，白底上竖排书名，下方是淡墨山峦和蓝色水纹',
      en: 'Cover of the 2017 Beijing October Arts & Literature edition of To Live: vertical black title on white above ink-wash mountains and blue water',
    },
    coverCredit: 'Douban',
    note: {
      zh: '福贵年轻时把家底输光，后来被抓壮丁、送走亲人，事情一件接着一件。余华写这些事时语气很平，像在讲别人家的旧账，读完反而记得那些安静的时刻。书不厚，放在架上总想再拿下来翻两页。',
      en: 'Fu Gui loses the family fortune as a young man, gets pressed into the army, and buries the people he loves one after another. Yu Hua tells all of it in a flat, unhurried voice, like an old family account, and what stays with me are the quiet stretches in between. It is a short book, and I still take it down from the shelf to read a few pages.',
    },
    tags: [
      { zh: '小说', en: 'Fiction' },
      { zh: '中国文学', en: 'Chinese literature' },
      { zh: '当代文学', en: 'Contemporary literature' },
    ],
  },
  {
    slug: 'c-primer-plus',
    kind: 'book',
    title: { zh: 'C Primer Plus（第 6 版）', en: 'C Primer Plus (6th Edition)' },
    year: 2016,
    author: { zh: '斯蒂芬·普拉达', en: 'Stephen Prata' },
    publisher: { zh: '人民邮电出版社', en: 'Posts & Telecom Press' },
    pages: 730,
    cover: '/media/taste/c-primer-plus/cover.jpg',
    coverAlt: {
      zh: '《C Primer Plus（第 6 版）》中文版封面，白底上方是蓝黑双色书名，下方是国际象棋棋子和橙色弧线',
      en: 'Chinese cover of C Primer Plus, Sixth Edition: blue and black title on white above chess pieces and an orange arc',
    },
    coverCredit: 'Douban',
    note: {
      zh: '学 C 语言时买的教材，厚得像块砖，从头翻完的章节却不少。指针、数组和文件操作讲得很慢，例子能直接照着敲，后面的编程练习也够多。现在遇到 C 的边角问题，我还是会先查它的目录。',
      en: 'The textbook I bought when learning C, thick enough to prop a door open, and I still worked through most of it from the first chapter. Pointers, arrays and file handling move at a patient pace, the examples can be typed in as written, and the programming exercises at the end of each chapter are plentiful. When an odd C question comes up now, I check its table of contents first.',
    },
    tags: [
      { zh: '编程', en: 'Programming' },
      { zh: 'C 语言', en: 'C' },
      { zh: '教材', en: 'Textbook' },
    ],
  },
  {
    slug: 'ban-sheng-yuan',
    kind: 'book',
    title: { zh: '半生缘', en: 'Half a Lifelong Romance' },
    originalTitle: '半生缘',
    year: 2012,
    author: { zh: '张爱玲', en: 'Eileen Chang' },
    publisher: { zh: '北京十月文艺出版社', en: 'Beijing October Arts & Literature Publishing House' },
    pages: 345,
    cover: '/media/taste/ban-sheng-yuan/cover.jpg',
    coverAlt: {
      zh: '张爱玲《半生缘》封面，橄榄绿底色上一块明黄色，右上角白色方框里印着书名',
      en: 'Cover of Eileen Chang’s Half a Lifelong Romance: a bright yellow shape on olive green, with the title in a white box at the upper right',
    },
    coverCredit: 'Douban',
    note: {
      zh: '曼桢和世钧隔了十几年再见面，中间是家里人的算计、战乱和一次次错过。张爱玲把每个人的心思都写得很细，没有人存心害谁，日子还是一点点偏到了别处。结尾那句“我们回不去了”很轻，读完却记了很久。',
      en: 'Manzhen and Shijun meet again after more than ten years, with family scheming, war and one missed chance after another between them. Eileen Chang follows every private calculation and hesitation; nobody sets out to hurt anyone, and life still drifts off course little by little. The last line, “We can never go back,” is quiet, and it stayed with me long after I closed the book.',
    },
    tags: [
      { zh: '小说', en: 'Fiction' },
      { zh: '中国文学', en: 'Chinese literature' },
      { zh: '爱情', en: 'Romance' },
    ],
  },
]
