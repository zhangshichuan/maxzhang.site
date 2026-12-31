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
      zh: '周杰伦的第八张录音室专辑，2007 年 11 月 2 日由杰威尔音乐发行，也是他成立自己的公司后推出的首张专辑。专辑名《我很忙》对应他当时电影宣传、演唱会、广告与新专辑同时进行的日程；全专 10 首歌曲均由周杰伦作曲并担任制作人，收录《牛仔很忙》《彩虹》《青花瓷》《蒲公英的约定》《我不配》等作品，其中《青花瓷》获得第 19 届台湾金曲奖最佳年度歌曲奖。',
      en: 'Jay Chou’s eighth studio album, released on 2 November 2007 by his newly founded label JVR Music. The title reflects a period when film promotion, concerts, commercials and a new record were all happening at once. Chou composed all ten tracks and produced the album, which includes “Cowboy on the Run”, “Rainbow”, “Blue and White Porcelain”, “Dandelion’s Promise” and “Bu Wo Pei”; “Blue and White Porcelain” won Best Song of the Year at the 19th Golden Melody Awards.',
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
      zh: '林俊杰的第二张录音室专辑，2004 年 6 月 4 日由海蝶音乐发行，在中国大陆发行时以《江南》为名。林俊杰包办全专作曲并参与编曲与制作，许环良担任制作总监，林秋离负责歌词概念；专辑收录《第二天堂》《江南》《豆浆油条》《精灵》等歌曲，其中《江南》的创作灵感来自他 2003 年在中国内地巡演途中的见闻。',
      en: 'JJ Lin’s second studio album, released on 4 June 2004 by Ocean Butterflies Music and titled Jiangnan for its mainland China release. Lin composed every track and co-produced the record, with Billy Koh as supervising producer and Lin Qiuli overseeing the lyrics and concept. The album includes “Heaven II”, “Jiang Nan”, “Dou Jiang You Tiao” and “Jing Ling”; “Jiang Nan” grew out of ideas Lin sketched while touring mainland China in 2003.',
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
      zh: '陶喆的第三张录音室专辑，2002 年 8 月发行，由陶喆担任制作人，娃娃参与大部分作词，专辑在洛杉矶录制。全专收录 13 首歌曲，创作受到 9·11 事件的冲击，陶喆由此重新思考人的存在与价值，并把“爱”与“希望”定为唱片主题；除同名曲《黑色柳丁》和《Dear God》外，还包括《蝴蝶》《Melody》《月亮代表谁的心》《宫保鸡丁》等歌曲。',
      en: 'David Tao’s third studio album, released in August 2002. Produced by Tao with lyrics largely by Wa Wa, it was recorded in Los Angeles. Its 13 tracks were shaped by the aftermath of the 11 September attacks, which led Tao to rethink human existence and make love and hope the album’s central theme. Alongside the title track and “Dear God”, it includes “Butterfly”, “Melody”, “Yue Liang Dai Biao Shui De Xin” and “Gong Bao Ji Ding”.',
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
      },
    ],
  },
  {
    slug: 'la-la-land-soundtrack',
    kind: 'music',
    title: { zh: '爱乐之城（电影原声带）', en: 'La La Land (Original Motion Picture Soundtrack)' },
    year: 2016,
    artist: { zh: '贾斯汀·赫维茨', en: 'Justin Hurwitz' },
    genre: { zh: '电影原声', en: 'Soundtrack' },
    cover: '/media/taste/la-la-land-soundtrack/cover.jpg',
    coverAlt: {
      zh: '《爱乐之城》电影原声带封面，夜空与路灯下米娅和塞巴斯汀牵手起舞',
      en: 'Cover of the La La Land soundtrack, Mia and Sebastian dancing hand in hand beneath a streetlamp under a night sky',
    },
    coverCredit: 'Apple Music',
    note: {
      zh: '《爱乐之城》的电影原声带，2016 年 12 月 9 日由 Interscope Records 发行。配乐由贾斯汀·赫维茨创作，歌词由本杰·帕塞克与贾斯汀·保罗撰写，收录瑞恩·高斯林与艾玛·斯通演唱的《City of Stars》等歌曲；该曲获得第 89 届奥斯卡最佳原创歌曲奖，原声带也在第 60 届格莱美获得最佳影视媒体原声合辑奖。',
      en: 'The soundtrack album for La La Land, released on 9 December 2016 by Interscope Records. With music by Justin Hurwitz and lyrics by Benj Pasek and Justin Paul, it features “City of Stars” performed by Ryan Gosling and Emma Stone; the song won Best Original Song at the 89th Academy Awards, and the album won Best Compilation Soundtrack for Visual Media at the 60th Grammy Awards.',
    },
    tags: [
      { zh: '电影原声', en: 'Soundtrack' },
      { zh: '爵士', en: 'Jazz' },
    ],
    tracks: [
      {
        id: 'city-of-stars',
        title: { zh: 'City of Stars', en: 'City of Stars' },
        trackNo: 9,
        durationSeconds: 150,
        preview: '/media/taste/la-la-land-soundtrack/city-of-stars.m4a',
        lyric: {
          zh: 'City of Stars，你是否只为我闪耀？City of Stars，有太多我看不清的事。',
          en: 'City of stars, are you shining just for me? City of stars, there’s so much that I can’t see.',
        },
      },
    ],
  },
  {
    slug: 'fantasy',
    kind: 'music',
    title: { zh: '范特西', en: 'Fantasy' },
    year: 2001,
    artist: { zh: '周杰伦', en: 'Jay Chou' },
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/fantasy/cover.jpg',
    coverAlt: {
      zh: '周杰伦《范特西》专辑封面，红色连帽衫下的近景肖像',
      en: 'Album cover of Jay Chou’s Fantasy, a close-up portrait in a red hoodie',
    },
    coverCredit: 'Apple Music',
    note: {
      zh: '周杰伦的第二张录音室专辑，2001 年 9 月 14 日由阿尔发唱片发行。专辑收录《爱在西元前》《简单爱》《开不了口》《双截棍》《安静》等十首歌曲，全专作曲与制作均由周杰伦完成，并在第 13 届台湾金曲奖获得最佳国语专辑奖。',
      en: 'Jay Chou’s second studio album, released on 14 September 2001 by Alfa Music. Its ten tracks include “Love Before BC”, “Simple Love”, “Kai Bu Liao Kou”, “Nunchucks” and “Silence”; Chou composed and produced the entire album, which won Best Mandarin Album at the 13th Golden Melody Awards.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: '流行', en: 'Pop' },
    ],
    tracks: [
      {
        id: 'kai-bu-liao-kou',
        title: { zh: '开不了口', en: 'Kai Bu Liao Kou' },
        trackNo: 5,
        durationSeconds: 285,
        preview: '/media/taste/fantasy/kai-bu-liao-kou.m4a',
        lyric: {
          zh: '就是开不了口让她知道，我一定会呵护着你也逗你笑。',
          en: 'I just can’t bring myself to tell her that I would care for her and make her smile.',
        },
      },
    ],
  },
  {
    slug: 'eight-dimensions',
    kind: 'music',
    title: { zh: '八度空间', en: 'The Eight Dimensions' },
    year: 2002,
    artist: { zh: '周杰伦', en: 'Jay Chou' },
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/eight-dimensions/cover.jpg',
    coverAlt: {
      zh: '周杰伦《八度空间》专辑封面，人脸特写与几何线条拼贴',
      en: 'Album cover of Jay Chou’s The Eight Dimensions, a split close-up face with a typographic collage',
    },
    coverCredit: 'Apple Music',
    note: {
      zh: '周杰伦的第三张录音室专辑，2002 年 7 月 18 日由阿尔发唱片发行。全专十首歌曲由周杰伦作曲并担任制作人，收录《半兽人》《半岛铁盒》《暗号》《龙拳》《回到过去》《最后的战役》等作品。',
      en: 'Jay Chou’s third studio album, released on 18 July 2002 by Alfa Music. Chou composed and produced all ten tracks, including “Half-Beast”, “Ban Dao Tie He”, “An Hao”, “Dragon Fist”, “Back to the Past” and “The Final Battle”.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: 'R&B', en: 'R&B' },
    ],
    tracks: [
      {
        id: 'ban-dao-tie-he',
        title: { zh: '半岛铁盒', en: 'Ban Dao Tie He' },
        trackNo: 2,
        durationSeconds: 317,
        preview: '/media/taste/eight-dimensions/ban-dao-tie-he.m4a',
        lyric: {
          zh: '为什么这样子，你拉着我说你有些犹豫。',
          en: 'Why is it like this? You hold me and say you’re a little hesitant.',
        },
      },
      {
        id: 'an-hao',
        title: { zh: '暗号', en: 'An Hao' },
        trackNo: 3,
        durationSeconds: 270,
        preview: '/media/taste/eight-dimensions/an-hao.m4a',
        lyric: {
          zh: '我想要的想做的，你比谁都了；你想说的想给的，我全都知道。',
          en: 'You understand what I want and what I do better than anyone; I know everything you want to say and give.',
        },
      },
    ],
  },
  {
    slug: 'ye-hui-mei',
    kind: 'music',
    title: { zh: '叶惠美', en: 'Ye Hui Mei' },
    year: 2003,
    artist: { zh: '周杰伦', en: 'Jay Chou' },
    genre: { zh: '华语流行', en: 'Mandopop' },
    cover: '/media/taste/ye-hui-mei/cover.jpg',
    coverAlt: {
      zh: '周杰伦《叶惠美》专辑封面，他坐在复古扶手椅里，背景是暖色调的房间',
      en: 'Album cover of Jay Chou’s Ye Hui Mei, him seated in a vintage armchair in a warmly lit room',
    },
    coverCredit: 'Apple Music',
    note: {
      zh: '周杰伦的第四张录音室专辑，2003 年 7 月 31 日由阿尔发唱片发行，专辑名取自他母亲的名字。全专十一首歌曲由周杰伦作曲并制作，收录《以父之名》《晴天》《三年二班》《东风破》等作品，其中《东风破》后来成为华语流行乐坛中国风的代表曲目之一。',
      en: 'Jay Chou’s fourth studio album, released on 31 July 2003 by Alfa Music and named after his mother. Chou composed and produced all eleven tracks, including “Yi Fu Zhi Ming”, “Sunny Day”, “Class 3-2” and “Dong Feng Po”, the last of which became a defining example of the Chinese-style pop sound.',
    },
    tags: [
      { zh: '华语流行', en: 'Mandopop' },
      { zh: '中国风', en: 'Chinese style' },
    ],
    tracks: [
      {
        id: 'yi-fu-zhi-ming',
        title: { zh: '以父之名', en: 'Yi Fu Zhi Ming' },
        trackNo: 1,
        durationSeconds: 342,
        preview: '/media/taste/ye-hui-mei/yi-fu-zhi-ming.m4a',
        lyric: {
          zh: '仁慈的父我已坠入，看不见罪的国度；请原谅我的自负。',
          en: 'Merciful Father, I have fallen into a kingdom where sin cannot be seen; please forgive my arrogance.',
        },
      },
    ],
  },
  {
    slug: 'made',
    kind: 'music',
    title: { zh: 'MADE', en: 'MADE' },
    year: 2016,
    artist: { zh: 'BIGBANG', en: 'BIGBANG' },
    genre: { zh: 'K-pop', en: 'K-Pop' },
    cover: '/media/taste/made/cover.jpg',
    coverAlt: {
      zh: 'BIGBANG《MADE》专辑封面，黑白笔触背景上是粗粝的白色 MADE 字样',
      en: 'Album cover of BIGBANG’s MADE, rough white MADE lettering on black-and-white brush strokes',
    },
    coverCredit: 'Apple Music',
    note: {
      zh: '韩国组合 BIGBANG 的第三张韩语录音室专辑，2016 年 12 月 13 日由 YG Entertainment 发行，共收录 11 首歌曲。专辑汇集 MADE 系列企划的单曲《Loser》《Bang Bang Bang》《Sober》《If You》以及《Fxxk It》《Last Dance》等新歌，其中《If You》最早收录于 2015 年 7 月发行的单曲专辑《D》。',
      en: 'BIGBANG’s third Korean studio album, released on 13 December 2016 by YG Entertainment with eleven tracks. It gathers singles from the MADE series such as “Loser”, “Bang Bang Bang”, “Sober” and “If You” alongside new songs including “Fxxk It” and “Last Dance”; “If You” had first appeared on the single album D in July 2015.',
    },
    tags: [
      { zh: 'K-pop', en: 'K-Pop' },
      { zh: '流行', en: 'Pop' },
    ],
    tracks: [
      {
        id: 'if-you',
        title: { zh: 'IF YOU', en: 'IF YOU' },
        trackNo: 9,
        durationSeconds: 264,
        preview: '/media/taste/made/if-you.m4a',
        lyric: {
          zh: 'If you，If you，如果还不算太迟，我们是否能回到从前。',
          en: 'If you, if you, if it’s not too late, could we go back to the way we were?',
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
      zh: '中情局反恐特工凯莉·马蒂森（Carrie Mathison）在中东执行任务时，从线人处得知一名被俘的美军士兵已经变节，正为基地组织效力，并准备在美国本土发动恐怖袭击。几个月后，海军陆战队在阿富汗找到了被俘近九年的中士尼古拉斯·布罗迪（Nicholas Brody），荣归故里的他被视为英雄。与此同时，凯莉被调回中情局总部，她坚信布罗迪就是那名变节士兵，开始暗中调查。布罗迪发现妻子杰西卡已与好友迈克相恋，他与凯莉也产生了感情，但凯莉始终无法放下对他的怀疑。',
      en: 'CIA officer Carrie Mathison is tops in her field despite being bipolar, which makes her volatile and unpredictable. With the help of her long-time mentor Saul Berenson, Carrie fearlessly risks everything, including her personal well-being and even sanity, at every turn.',
    },
    tags: [
      { zh: '美剧', en: 'TV series' },
      { zh: '谍战', en: 'Espionage' },
    ],
    leads: [],
    cast: [
      {
        id: 'claire-danes',
        name: { zh: '克莱尔·丹尼斯', en: 'Claire Danes' },
        latinName: 'Claire Danes',
        role: 'Carrie Mathison',
        photos: [
          {
            src: '/media/taste/homeland/claire-danes-1.jpg',
            alt: { zh: '克莱尔·丹尼斯', en: 'Claire Danes' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/homeland/claire-danes-2.jpg',
            alt: { zh: '克莱尔·丹尼斯', en: 'Claire Danes' },
            credit: 'Douban',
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
            alt: { zh: '戴米恩·路易斯', en: 'Damian Lewis' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/homeland/damian-lewis-2.jpg',
            alt: { zh: '戴米恩·路易斯', en: 'Damian Lewis' },
            credit: 'Douban',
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
            alt: { zh: '曼迪·帕廷金', en: 'Mandy Patinkin' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/homeland/mandy-patinkin-2.jpg',
            alt: { zh: '曼迪·帕廷金', en: 'Mandy Patinkin' },
            credit: 'Douban',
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
            alt: { zh: '莫蕾娜·巴卡琳', en: 'Morena Baccarin' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/homeland/morena-baccarin-2.jpg',
            alt: { zh: '莫蕾娜·巴卡琳', en: 'Morena Baccarin' },
            credit: 'Douban',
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
            alt: { zh: '迪亚哥·克莱特霍夫', en: 'Diego Klattenhoff' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/homeland/diego-klattenhoff-2.jpg',
            alt: { zh: '迪亚哥·克莱特霍夫', en: 'Diego Klattenhoff' },
            credit: 'Douban',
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
      zh: '日本神户的一个冬日，渡边博子依然无法从前未婚夫藤井树去世的悲痛中走出来。在他去世两周年之际，博子从中学同学录中找到藤井树曾经居住在小樽的地址，并寄出一封本以为永远不会得到回应的信。没想到不久之后，她竟收到一封署名同样为“藤井树”的回信。经过进一步了解，博子发现回信的人是一位生活在小樽、与未婚夫同名同姓的女性，也是他中学时代的同班同学。为了了解已逝恋人曾经的青春岁月，博子开始与她持续通信，而一段被岁月尘封的往事，也在一次次回忆与书信中渐渐浮现……',
      en: 'Hiroko attends the memorial service of her fiancé, Itsuki Fujii, who died in a mountain-climbing incident. Although Itsuki’s mother says that their old house is gone, Hiroko records the address listed under his name in his yearbook and sends him a letter. Surprisingly, she receives a reply, and discovers it came from his old classmate, a girl who also happens to be called Itsuki Fujii.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '爱情', en: 'Romance' },
    ],
    leads: [],
    cast: [
      {
        id: 'miho-nakayama',
        name: { zh: '中山美穗', en: 'Miho Nakayama' },
        latinName: 'Miho Nakayama',
        role: 'Hiroko Watanabe / Itsuki Fujii',
        photos: [
          {
            src: '/media/taste/love-letter/miho-nakayama-1.jpg',
            alt: { zh: '中山美穗', en: 'Miho Nakayama' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/love-letter/miho-nakayama-2.jpg',
            alt: { zh: '中山美穗', en: 'Miho Nakayama' },
            credit: 'Douban',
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
            alt: { zh: '柏原崇', en: 'Takashi Kashiwabara' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/love-letter/takashi-kashiwabara-2.jpg',
            alt: { zh: '柏原崇', en: 'Takashi Kashiwabara' },
            credit: 'Douban',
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
            alt: { zh: '酒井美纪', en: 'Miki Sakai' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/love-letter/miki-sakai-2.jpg',
            alt: { zh: '酒井美纪', en: 'Miki Sakai' },
            credit: 'Douban',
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
            alt: { zh: '丰川悦司', en: 'Etsushi Toyokawa' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/love-letter/etsushi-toyokawa-2.jpg',
            alt: { zh: '丰川悦司', en: 'Etsushi Toyokawa' },
            credit: 'Douban',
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
      zh: '生活在深山小镇的高中女生宫水三叶一直向往着东京的生活，而住在东京的高中男生立花泷也过着属于自己的忙碌日常。某天，两人开始在梦中交换身体，以彼此的身份体验完全不同的人生。最初的困惑与争执过后，他们逐渐学会通过留言了解对方，并在一次次交换中建立起特殊的羁绊。然而就在两人越来越在意彼此时，身体交换却突然停止。为了找到那个从未真正见过、却早已深深影响自己的人，泷开始循着记忆中的线索寻找三叶，而隐藏在这场奇妙相遇背后的秘密也逐渐浮出水面……',
      en: 'High schoolers Mitsuha and Taki are complete strangers living separate lives. But one night, they suddenly switch places. Mitsuha wakes up in Taki’s body, and he in hers. This bizarre occurrence continues to happen randomly, and the two must adjust their lives around each other.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '动画', en: 'Animation' },
    ],
    leads: [],
    cast: [
      {
        id: 'ryunosuke-kamiki',
        name: { zh: '神木隆之介', en: 'Ryunosuke Kamiki' },
        latinName: 'Ryunosuke Kamiki',
        role: 'Taki Tachibana (voice)',
        photos: [
          {
            src: '/media/taste/your-name/ryunosuke-kamiki-1.jpg',
            alt: { zh: '神木隆之介', en: 'Ryunosuke Kamiki' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/your-name/ryunosuke-kamiki-2.jpg',
            alt: { zh: '神木隆之介', en: 'Ryunosuke Kamiki' },
            credit: 'Douban',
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
            alt: { zh: '上白石萌音', en: 'Mone Kamishiraishi' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/your-name/mone-kamishiraishi-2.jpg',
            alt: { zh: '上白石萌音', en: 'Mone Kamishiraishi' },
            credit: 'Douban',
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
            alt: { zh: '长泽雅美', en: 'Masami Nagasawa' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/your-name/masami-nagasawa-2.jpg',
            alt: { zh: '长泽雅美', en: 'Masami Nagasawa' },
            credit: 'Douban',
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
      zh: '故事发生在索尔·古德曼遇见沃尔特·怀特之前六年。此时他还叫吉米·麦吉尔，是个名不见经传的小律师，一边寻找自己的方向，一边勉强维持生计。与吉米共事、也常常和他对着干的是被称为“清道夫”的迈克·埃尔特劳特。剧集讲述吉米如何一步步变成索尔·古德曼，那个把“罪犯”两个字写进“刑事律师”的人。',
      en: 'Six years before Saul Goodman meets Walter White. We meet him when the man who will become Saul Goodman is known as Jimmy McGill, a small-time lawyer searching for his destiny, and, more immediately, hustling to make ends meet. Working alongside, and, often, against Jimmy, is “fixer” Mike Ehrmantraut. The series tracks Jimmy’s transformation into Saul Goodman, the man who puts “criminal” in “criminal lawyer”.',
    },
    tags: [
      { zh: '美剧', en: 'TV series' },
      { zh: '律政', en: 'Legal' },
    ],
    leads: [],
    cast: [
      {
        id: 'bob-odenkirk',
        name: { zh: '鲍勃·奥登科克', en: 'Bob Odenkirk' },
        latinName: 'Bob Odenkirk',
        role: 'Jimmy McGill',
        photos: [
          {
            src: '/media/taste/better-call-saul/bob-odenkirk-1.jpg',
            alt: { zh: '鲍勃·奥登科克', en: 'Bob Odenkirk' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/better-call-saul/bob-odenkirk-2.jpg',
            alt: { zh: '鲍勃·奥登科克', en: 'Bob Odenkirk' },
            credit: 'Douban',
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
            alt: { zh: '蕾亚·塞洪', en: 'Rhea Seehorn' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/better-call-saul/rhea-seehorn-2.jpg',
            alt: { zh: '蕾亚·塞洪', en: 'Rhea Seehorn' },
            credit: 'Douban',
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
            alt: { zh: '乔纳森·班克斯', en: 'Jonathan Banks' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/better-call-saul/jonathan-banks-2.jpg',
            alt: { zh: '乔纳森·班克斯', en: 'Jonathan Banks' },
            credit: 'Douban',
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
            alt: { zh: '迈克尔·麦基恩', en: 'Michael McKean' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/better-call-saul/michael-mckean-2.jpg',
            alt: { zh: '迈克尔·麦基恩', en: 'Michael McKean' },
            credit: 'Douban',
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
      zh: '高中化学教师沃尔特·怀特被诊断患有晚期癌症，为保障家人经济生活，他与学生杰西制毒贩毒，并逐渐坠落至万劫不复的深渊。',
      en: 'Walter White, a New Mexico chemistry teacher, is diagnosed with Stage III cancer and given a prognosis of only two years left to live. He becomes filled with a sense of fearlessness and an unrelenting desire to secure his family’s financial future at any cost as he enters the dangerous world of drugs and crime.',
    },
    tags: [
      { zh: '美剧', en: 'TV series' },
      { zh: '犯罪', en: 'Crime' },
    ],
    leads: [],
    cast: [
      {
        id: 'bryan-cranston',
        name: { zh: '布莱恩·克兰斯顿', en: 'Bryan Cranston' },
        latinName: 'Bryan Cranston',
        role: 'Walter White',
        photos: [
          {
            src: '/media/taste/breaking-bad/bryan-cranston-1.jpg',
            alt: { zh: '布莱恩·克兰斯顿', en: 'Bryan Cranston' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/breaking-bad/bryan-cranston-2.jpg',
            alt: { zh: '布莱恩·克兰斯顿', en: 'Bryan Cranston' },
            credit: 'Douban',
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
            alt: { zh: '亚伦·保尔', en: 'Aaron Paul' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/breaking-bad/aaron-paul-2.jpg',
            alt: { zh: '亚伦·保尔', en: 'Aaron Paul' },
            credit: 'Douban',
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
            alt: { zh: '安娜·冈', en: 'Anna Gunn' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/breaking-bad/anna-gunn-2.jpg',
            alt: { zh: '安娜·冈', en: 'Anna Gunn' },
            credit: 'Douban',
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
            alt: { zh: '迪恩·诺里斯', en: 'Dean Norris' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/breaking-bad/dean-norris-2.jpg',
            alt: { zh: '迪恩·诺里斯', en: 'Dean Norris' },
            credit: 'Douban',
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
      zh: '年轻的霍比特人弗罗多·巴金斯继承了一枚拥有强大力量的魔戒。为了阻止黑暗魔君索伦利用魔戒统治中土世界，弗罗多在甘道夫、阿拉贡及其他伙伴的陪伴下，踏上前往末日火山摧毁魔戒的旅程。改编自英国作家 J.R.R. 托尔金的奇幻小说《魔戒》三部曲第一部《护戒使者》。',
      en: 'Young hobbit Frodo Baggins, after inheriting a mysterious ring from his uncle Bilbo, must leave his home in order to keep it from falling into the hands of its evil creator. Along the way, a fellowship is formed to protect the ringbearer and make sure that the ring arrives at its final destination: Mt. Doom, the only place where it can be destroyed.',
    },
    tags: [
      { zh: '奇幻', en: 'Fantasy' },
      { zh: '冒险', en: 'Adventure' },
      { zh: '史诗', en: 'Epic' },
    ],
    leads: [],
    cast: [
      {
        id: 'elijah-wood',
        name: { zh: '伊利亚·伍德', en: 'Elijah Wood' },
        latinName: 'Elijah Wood',
        role: 'Frodo Baggins',
        photos: [
          {
            src: '/media/taste/fellowship-of-the-ring/elijah-wood-1.jpg',
            alt: { zh: '伊利亚·伍德', en: 'Elijah Wood' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/fellowship-of-the-ring/elijah-wood-2.jpg',
            alt: { zh: '伊利亚·伍德', en: 'Elijah Wood' },
            credit: 'Douban',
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
            alt: { zh: '西恩·奥斯汀', en: 'Sean Astin' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/fellowship-of-the-ring/sean-astin-2.jpg',
            alt: { zh: '西恩·奥斯汀', en: 'Sean Astin' },
            credit: 'Douban',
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
            alt: { zh: '伊恩·麦克莱恩', en: 'Ian McKellen' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/fellowship-of-the-ring/ian-mckellen-2.jpg',
            alt: { zh: '伊恩·麦克莱恩', en: 'Ian McKellen' },
            credit: 'Douban',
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
            alt: { zh: '维果·莫腾森', en: 'Viggo Mortensen' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/fellowship-of-the-ring/viggo-mortensen-2.jpg',
            alt: { zh: '维果·莫腾森', en: 'Viggo Mortensen' },
            credit: 'Douban',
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
      zh: '深夜的地铁站，因错过末班车让山音麦（菅田将晖 饰）和八谷绢（有村架纯 饰）两个年轻人不期而遇。他们相约前往附近的咖啡店，并且畅聊文学、电影和各自的爱好。令他们感到惊喜的是，两个人无论是习惯、爱好还是理念居然极其相似，仿佛就是另一个自己，因此他们对对方渐渐产生好感。在此之后，他们相约再次见面，顺理成章成为了情侣。大学毕业，步入社会，小麦和小绢痴心相守。只不过现实生活磨砺着年轻人的意志和爱情。小麦被迫暂时放弃自己绘画的梦想，成为一名上班族，日渐拮据的生活也让他们减弱了对理想生活的要求。不知不觉，曾经如此合拍的两个人渐行渐远，变成了最熟悉的陌生人……',
      en: 'Two people meet each other after missing the last train home, leading to a beautiful relationship over five years.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '爱情', en: 'Romance' },
    ],
    leads: [],
    cast: [
      {
        id: 'masaki-suda',
        name: { zh: '菅田将晖', en: 'Masaki Suda' },
        latinName: 'Masaki Suda',
        role: 'Mugi Yamane',
        photos: [
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/masaki-suda-1.jpg',
            alt: { zh: '菅田将晖', en: 'Masaki Suda' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/masaki-suda-2.jpg',
            alt: { zh: '菅田将晖', en: 'Masaki Suda' },
            credit: 'Douban',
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
            alt: { zh: '有村架纯', en: 'Kasumi Arimura' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/kasumi-arimura-2.jpg',
            alt: { zh: '有村架纯', en: 'Kasumi Arimura' },
            credit: 'Douban',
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
            alt: { zh: '清原果耶', en: 'Kaya Kiyohara' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/kaya-kiyohara-2.jpg',
            alt: { zh: '清原果耶', en: 'Kaya Kiyohara' },
            credit: 'Douban',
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
            alt: { zh: '小田切让', en: 'Joe Odagiri' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/we-made-a-beautiful-bouquet/joe-odagiri-2.jpg',
            alt: { zh: '小田切让', en: 'Joe Odagiri' },
            credit: 'Douban',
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
      zh: '年方 15 岁的高中生秋月孝雄（入野自由 配音），专心学业的过程中不得不为了生计打工赚钱。母亲离家出走，他与哥哥过着看不到前方的生活。入梅之日，孝雄逃课来到日本庭园。在一座安静的小亭子里，27 岁的职场女性雪野百香里（花泽香菜 配音）边吃巧克力边饮啤酒的样子引起了孝雄的注意。似曾相识的二人，仿佛约定好了一般，每到落雨之日便从世俗的烦恼中逃脱出来，相会于这座钢筋铁骨都市丛林中宛若世外桃源的幽静角落。在梅雨季节的日子里，他们的心渐渐向彼此靠拢。志愿成为手工鞋匠的秋月，决心以雪野为模特做一双鞋。雨过天晴，艳阳高照，庭园中久久不见秋月和雪野的身影，相会无期亦有期……',
      en: 'Takao, who is training to become a shoemaker, skipped school and is sketching shoes in a Japanese-style garden. He meets a mysterious woman, Yukino, who is older than him. Then, without arranging the times, the two start to see each other again and again, but only on rainy days. They deepen their relationship and open up to each other. But the end of the rainy season soon approaches.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '动画', en: 'Animation' },
    ],
    leads: [],
    cast: [
      {
        id: 'miyu-irino',
        name: { zh: '入野自由', en: 'Miyu Irino' },
        latinName: 'Miyu Irino',
        role: 'Takao Akizuki (voice)',
        photos: [
          {
            src: '/media/taste/garden-of-words/miyu-irino-1.jpg',
            alt: { zh: '入野自由', en: 'Miyu Irino' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/garden-of-words/miyu-irino-2.jpg',
            alt: { zh: '入野自由', en: 'Miyu Irino' },
            credit: 'Douban',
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
            alt: { zh: '花泽香菜', en: 'Kana Hanazawa' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/garden-of-words/kana-hanazawa-2.jpg',
            alt: { zh: '花泽香菜', en: 'Kana Hanazawa' },
            credit: 'Douban',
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
            alt: { zh: '平野文', en: 'Fumi Hirano' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/garden-of-words/fumi-hirano-2.jpg',
            alt: { zh: '平野文', en: 'Fumi Hirano' },
            credit: 'Douban',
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
      zh: '一名女子上高中时遭受过可怕的虐待。时隔多年，她将精心制定的复仇计划付诸实施，要让施害者为自己的罪行付出代价。',
      en: 'Years after surviving horrific abuse in high school, a woman puts an elaborate revenge scheme in motion to make the perpetrators pay for their crimes.',
    },
    tags: [
      { zh: '韩剧', en: 'Korean drama' },
      { zh: '复仇', en: 'Revenge' },
    ],
    leads: [],
    cast: [
      {
        id: 'song-hye-kyo',
        name: { zh: '宋慧乔', en: 'Song Hye-kyo' },
        latinName: 'Song Hye-kyo',
        role: 'Moon Dong-eun',
        photos: [
          {
            src: '/media/taste/the-glory/song-hye-kyo-1.jpg',
            alt: { zh: '宋慧乔', en: 'Song Hye-kyo' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/the-glory/song-hye-kyo-2.jpg',
            alt: { zh: '宋慧乔', en: 'Song Hye-kyo' },
            credit: 'Douban',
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
            alt: { zh: '李到晛', en: 'Lee Do-hyun' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/the-glory/lee-do-hyun-2.jpg',
            alt: { zh: '李到晛', en: 'Lee Do-hyun' },
            credit: 'Douban',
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
            alt: { zh: '林智妍', en: 'Lim Ji-yeon' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/the-glory/lim-ji-yeon-2.jpg',
            alt: { zh: '林智妍', en: 'Lim Ji-yeon' },
            credit: 'Douban',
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
            alt: { zh: '廉惠兰', en: 'Yeom Hye-ran' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/the-glory/yeom-hye-ran-2.jpg',
            alt: { zh: '廉惠兰', en: 'Yeom Hye-ran' },
            credit: 'Douban',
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
      zh: '金基泽一家四口虽生活拮据、全员失业，却依然和睦。长子金基宇经朋友介绍，获得一份高薪家教工作，来到富豪朴社长家中。两个家庭由此相遇，一连串意想不到的事件也随之发生。',
      en: 'All unemployed, Ki-taek’s family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected incident.',
    },
    tags: [
      { zh: '韩国电影', en: 'Korean film' },
      { zh: '黑色幽默', en: 'Black comedy' },
    ],
    leads: [],
    cast: [
      {
        id: 'song-kang-ho',
        name: { zh: '宋康昊', en: 'Song Kang-ho' },
        latinName: 'Song Kang-ho',
        role: 'Kim Ki-taek',
        photos: [
          {
            src: '/media/taste/parasite/song-kang-ho-1.jpg',
            alt: { zh: '宋康昊', en: 'Song Kang-ho' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/parasite/song-kang-ho-2.jpg',
            alt: { zh: '宋康昊', en: 'Song Kang-ho' },
            credit: 'Douban',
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
            alt: { zh: '李善均', en: 'Lee Sun-kyun' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/parasite/lee-sun-kyun-2.jpg',
            alt: { zh: '李善均', en: 'Lee Sun-kyun' },
            credit: 'Douban',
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
            alt: { zh: '赵汝贞', en: 'Cho Yeo-jeong' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/parasite/cho-yeo-jeong-2.jpg',
            alt: { zh: '赵汝贞', en: 'Cho Yeo-jeong' },
            credit: 'Douban',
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
            alt: { zh: '崔宇植', en: 'Choi Woo-shik' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/parasite/choi-woo-shik-2.jpg',
            alt: { zh: '崔宇植', en: 'Choi Woo-shik' },
            credit: 'Douban',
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
      zh: '故事以 1988 年汉城（今首尔）奥运会为故事背景，讲述住在首尔市道峰区双门洞的五个家庭的故事。这五个家庭的孩子中，都生于 1971 年的德善、善宇、东龙、崔泽、正焕，是从小一起长大的好朋友；1988 年他们正处于 18 岁的青春年华，有共同的兴趣，也有共同崇拜的偶像，五人之间还萌生着暧昧的男女情愫。在那个纯真的年代，他们共谱了许多美好的记忆。',
      en: 'Take a nostalgic trip back to the late 1980s through the lives of five families and their five teenage kids living in a small neighbourhood in Seoul.',
    },
    tags: [
      { zh: '韩剧', en: 'Korean drama' },
      { zh: '家庭', en: 'Family' },
    ],
    leads: [],
    cast: [
      {
        id: 'lee-hye-ri',
        name: { zh: '李惠利', en: 'Lee Hye-ri' },
        latinName: 'Lee Hye-ri',
        role: 'Sung Deok-sun',
        photos: [
          {
            src: '/media/taste/reply-1988/lee-hye-ri-1.jpg',
            alt: { zh: '李惠利', en: 'Lee Hye-ri' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/reply-1988/lee-hye-ri-2.jpg',
            alt: { zh: '李惠利', en: 'Lee Hye-ri' },
            credit: 'Douban',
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
            alt: { zh: '朴宝剑', en: 'Park Bo-gum' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/reply-1988/park-bo-gum-2.jpg',
            alt: { zh: '朴宝剑', en: 'Park Bo-gum' },
            credit: 'Douban',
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
            alt: { zh: '柳俊烈', en: 'Ryu Jun-yeol' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/reply-1988/ryu-jun-yeol-2.jpg',
            alt: { zh: '柳俊烈', en: 'Ryu Jun-yeol' },
            credit: 'Douban',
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
            alt: { zh: '高庚杓', en: 'Go Kyung-pyo' },
            credit: 'Douban',
          },
          {
            src: '/media/taste/reply-1988/go-kyung-pyo-2.jpg',
            alt: { zh: '高庚杓', en: 'Go Kyung-pyo' },
            credit: 'Douban',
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
      zh: '20 世纪 80 年代的曼哈顿，一只独自生活的小狗厌倦了日复一日的孤单，于是通过电视广告订购并组装了一个机器人作为伙伴。两个原本孤独的生命很快成为形影不离的朋友，一起穿梭在纽约街头，分享生活中的快乐。夏天即将结束时，它们来到海滩游玩，机器人却因意外故障而无法动弹，小狗只能暂时将它留在那里，准备第二天带着工具回来修理。没想到海滩随后进入季节性关闭，小狗无法再回到机器人身边。突如其来的分离让两个好友只能各自在等待与思念中度过漫长的日子……',
      en: 'A lonely dog’s friendship with his robot companion takes a sad turn when an unexpected malfunction forces him to abandon Robot at the beach. Will Dog ever meet Robot again?',
    },
    tags: [
      { zh: '动画电影', en: 'Animated film' },
      { zh: '友谊', en: 'Friendship' },
      { zh: '音乐', en: 'Music' },
    ],
    leads: [],
    cast: [
      {
        id: 'ivan-labanda',
        name: { zh: '伊万·拉班达', en: 'Ivan Labanda' },
        latinName: 'Ivan Labanda',
        role: 'Dog / Robot / Various',
        photos: [
          {
            src: '/media/taste/robot-dreams/ivan-labanda-1.jpg',
            alt: { zh: '伊万·拉班达', en: 'Ivan Labanda' },
            credit: 'TMDB',
          },
        ],
      },
      {
        id: 'tito-trifol',
        name: { zh: '阿尔伯特·特里佛·塞加拉', en: 'Tito Trifol' },
        latinName: 'Tito Trifol',
        role: 'Various',
        photos: [
          {
            src: '/media/taste/robot-dreams/tito-trifol-1.jpg',
            alt: { zh: '阿尔伯特·特里佛·塞加拉', en: 'Tito Trifol' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'rafa-calvo',
        name: { zh: '拉法·卡尔沃', en: 'Rafa Calvo' },
        latinName: 'Rafa Calvo',
        role: 'Various',
        photos: [
          {
            src: '/media/taste/robot-dreams/rafa-calvo-1.jpg',
            alt: { zh: '拉法·卡尔沃', en: 'Rafa Calvo' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'jose-garcia-tos',
        name: { zh: '何塞·加西亚·托斯', en: 'José García Tos' },
        latinName: 'José García Tos',
        role: 'Various',
        photos: [
          {
            src: '/media/taste/robot-dreams/jose-garcia-tos-1.jpg',
            alt: { zh: '何塞·加西亚·托斯', en: 'José García Tos' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'la-la-land',
    kind: 'screen',
    format: 'film',
    title: { zh: '爱乐之城', en: 'La La Land' },
    originalTitle: 'La La Land',
    year: 2016,
    creator: { zh: '达米恩·查泽雷', en: 'Damien Chazelle' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '喜剧', en: 'Comedy' },
      { zh: '剧情', en: 'Drama' },
      { zh: '爱情', en: 'Romance' },
    ],
    runtimeMinutes: 128,
    cover: '/media/taste/la-la-land/cover.jpg',
    coverAlt: {
      zh: '《爱乐之城》英文版官方海报，夜色路灯下米娅与塞巴斯汀牵手起舞',
      en: 'Official English poster for La La Land, Mia and Sebastian dancing hand in hand beneath a streetlamp at night',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '心怀演员梦想的米娅在试镜间隙为电影明星端送拿铁，而执着于爵士乐的塞巴斯汀则在昏暗酒吧靠弹奏钢琴曲勉强度日。然而当事业渐有起色，两人不得不做出抉择，这些决定逐渐磨损着他们如薄纱般的恋情，那些曾奋力彼此守护的梦想，此刻却可能将彼此撕裂。',
      en: 'Mia, an aspiring actress, serves lattes to movie stars in between auditions and Sebastian, a jazz musician, scrapes by playing cocktail party gigs in dingy bars, but as success mounts they are faced with decisions that begin to fray the fragile fabric of their love affair, and the dreams they worked so hard to maintain in each other threaten to rip them apart.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '歌舞', en: 'Musical' },
    ],
    leads: [],
    cast: [
      {
        id: 'ryan-gosling',
        name: { zh: '瑞恩·高斯林', en: 'Ryan Gosling' },
        latinName: 'Ryan Gosling',
        role: 'Sebastian',
        photos: [
          {
            src: '/media/taste/la-la-land/ryan-gosling-1.jpg',
            alt: { zh: '瑞恩·高斯林', en: 'Ryan Gosling' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/la-la-land/ryan-gosling-2.jpg',
            alt: { zh: '瑞恩·高斯林', en: 'Ryan Gosling' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'emma-stone',
        name: { zh: '艾玛·斯通', en: 'Emma Stone' },
        latinName: 'Emma Stone',
        role: 'Mia',
        photos: [
          {
            src: '/media/taste/la-la-land/emma-stone-1.jpg',
            alt: { zh: '艾玛·斯通', en: 'Emma Stone' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/la-la-land/emma-stone-2.jpg',
            alt: { zh: '艾玛·斯通', en: 'Emma Stone' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'john-legend',
        name: { zh: '约翰·传奇', en: 'John Legend' },
        latinName: 'John Legend',
        role: 'Keith',
        photos: [
          {
            src: '/media/taste/la-la-land/john-legend-1.jpg',
            alt: { zh: '约翰·传奇', en: 'John Legend' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/la-la-land/john-legend-2.jpg',
            alt: { zh: '约翰·传奇', en: 'John Legend' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'rosemarie-dewitt',
        name: { zh: '罗丝玛丽·德薇特', en: 'Rosemarie DeWitt' },
        latinName: 'Rosemarie DeWitt',
        role: 'Laura',
        photos: [
          {
            src: '/media/taste/la-la-land/rosemarie-dewitt-1.jpg',
            alt: { zh: '罗丝玛丽·德薇特', en: 'Rosemarie DeWitt' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/la-la-land/rosemarie-dewitt-2.jpg',
            alt: { zh: '罗丝玛丽·德薇特', en: 'Rosemarie DeWitt' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'the-intouchables',
    kind: 'screen',
    format: 'film',
    title: { zh: '触不可及', en: 'The Intouchables' },
    originalTitle: 'Intouchables',
    year: 2011,
    creator: { zh: '埃里克·托莱达诺 / 奥利维埃·纳卡什', en: 'Éric Toledano / Olivier Nakache' },
    country: { zh: '法国', en: 'France' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '喜剧', en: 'Comedy' },
    ],
    runtimeMinutes: 112,
    cover: '/media/taste/the-intouchables/cover.jpg',
    coverAlt: {
      zh: '《触不可及》英文版官方海报，两位男主角并肩微笑的近景特写',
      en: 'Official English poster for The Intouchables, a close-up of the two leads smiling side by side',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '富有的菲利普因一场滑翔伞事故导致高位瘫痪，需要招聘一名全职陪护。前来应聘的人络绎不绝，却始终无法让他满意。直到刚刚出狱的德希斯出现，他本无意得到这份工作，只想拿到一张求职被拒的证明，却意外被菲利普选中，开始了一个月的试用期。一个生活优渥、行动不便，一个出身底层、自由不羁，两人的生活方式和价值观截然不同。在日复一日的相处中，德希斯用毫无顾忌的方式打破了菲利普沉闷的生活，而菲利普也让德希斯接触到一个从未了解过的世界。两个原本毫无交集的人，逐渐建立起一段超越身份与阶层的友谊……',
      en: 'A true story of two men who should never have met – a quadriplegic aristocrat who was injured in a paragliding accident and a young man from the projects.',
    },
    tags: [
      { zh: '法国电影', en: 'French film' },
      { zh: '友情', en: 'Friendship' },
    ],
    leads: [],
    cast: [
      {
        id: 'francois-cluzet',
        name: { zh: '弗朗索瓦·克鲁塞', en: 'François Cluzet' },
        latinName: 'François Cluzet',
        role: 'Philippe',
        photos: [
          {
            src: '/media/taste/the-intouchables/francois-cluzet-1.jpg',
            alt: { zh: '弗朗索瓦·克鲁塞', en: 'François Cluzet' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/the-intouchables/francois-cluzet-2.jpg',
            alt: { zh: '弗朗索瓦·克鲁塞', en: 'François Cluzet' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'omar-sy',
        name: { zh: '奥玛·希', en: 'Omar Sy' },
        latinName: 'Omar Sy',
        role: 'Driss',
        photos: [
          {
            src: '/media/taste/the-intouchables/omar-sy-1.jpg',
            alt: { zh: '奥玛·希', en: 'Omar Sy' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/the-intouchables/omar-sy-2.jpg',
            alt: { zh: '奥玛·希', en: 'Omar Sy' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'anne-le-ny',
        name: { zh: '安娜·勒尼', en: 'Anne Le Ny' },
        latinName: 'Anne Le Ny',
        role: 'Yvonne',
        photos: [
          {
            src: '/media/taste/the-intouchables/anne-le-ny-1.jpg',
            alt: { zh: '安娜·勒尼', en: 'Anne Le Ny' },
            credit: 'TMDB',
          },
        ],
      },
      {
        id: 'audrey-fleurot',
        name: { zh: '奥德雷·弗勒罗', en: 'Audrey Fleurot' },
        latinName: 'Audrey Fleurot',
        role: 'Magalie',
        photos: [
          {
            src: '/media/taste/the-intouchables/audrey-fleurot-1.jpg',
            alt: { zh: '奥德雷·弗勒罗', en: 'Audrey Fleurot' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/the-intouchables/audrey-fleurot-2.jpg',
            alt: { zh: '奥德雷·弗勒罗', en: 'Audrey Fleurot' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'green-book',
    kind: 'screen',
    format: 'film',
    title: { zh: '绿皮书', en: 'Green Book' },
    originalTitle: 'Green Book',
    year: 2018,
    creator: { zh: '彼得·法雷利', en: 'Peter Farrelly' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '喜剧', en: 'Comedy' },
      { zh: '历史', en: 'History' },
    ],
    runtimeMinutes: 130,
    cover: '/media/taste/green-book/cover.jpg',
    coverAlt: {
      zh: '《绿皮书》英文版官方海报，青绿色背景中托尼驾驶轿车，唐坐在后排',
      en: 'Official English poster for Green Book, Tony driving a car with Don in the back seat against a turquoise background',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '1962年，纽约。夜总会因装修暂时停业后，托尼·利普急需寻找一份新工作，并受雇成为知名黑人钢琴家唐·雪利的司机兼保镖。唐·雪利即将展开为期八周的美国南方巡演，而在当时种族隔离与歧视依然严重的南部地区，两人不得不依靠一本为黑人旅行者提供安全食宿信息的“绿皮书”一路前行。性格、出身和生活方式截然不同的两人在旅途中冲突不断，却也在共同面对偏见与危险的过程中逐渐了解彼此，建立起一段跨越种族与阶层的友谊……',
      en: 'Tony Lip, a bouncer in 1962, is hired to drive pianist Don Shirley on a tour through the Deep South in the days when African Americans, forced to find alternate accommodations and services due to segregation laws below the Mason-Dixon Line, relied on a guide called The Negro Motorist Green Book.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '公路', en: 'Road movie' },
    ],
    leads: [],
    cast: [
      {
        id: 'viggo-mortensen',
        name: { zh: '维果·莫腾森', en: 'Viggo Mortensen' },
        latinName: 'Viggo Mortensen',
        role: 'Tony Lip',
        photos: [
          {
            src: '/media/taste/green-book/viggo-mortensen-1.jpg',
            alt: { zh: '维果·莫腾森', en: 'Viggo Mortensen' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/green-book/viggo-mortensen-2.jpg',
            alt: { zh: '维果·莫腾森', en: 'Viggo Mortensen' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'mahershala-ali',
        name: { zh: '马赫沙拉·阿里', en: 'Mahershala Ali' },
        latinName: 'Mahershala Ali',
        role: 'Dr. Don Shirley',
        photos: [
          {
            src: '/media/taste/green-book/mahershala-ali-1.jpg',
            alt: { zh: '马赫沙拉·阿里', en: 'Mahershala Ali' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/green-book/mahershala-ali-2.jpg',
            alt: { zh: '马赫沙拉·阿里', en: 'Mahershala Ali' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'linda-cardellini',
        name: { zh: '琳达·卡德里尼', en: 'Linda Cardellini' },
        latinName: 'Linda Cardellini',
        role: 'Dolores',
        photos: [
          {
            src: '/media/taste/green-book/linda-cardellini-1.jpg',
            alt: { zh: '琳达·卡德里尼', en: 'Linda Cardellini' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/green-book/linda-cardellini-2.jpg',
            alt: { zh: '琳达·卡德里尼', en: 'Linda Cardellini' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'sebastian-maniscalco',
        name: { zh: '塞巴斯蒂安·马尼斯科', en: 'Sebastian Maniscalco' },
        latinName: 'Sebastian Maniscalco',
        role: 'Johnny Venere',
        photos: [
          {
            src: '/media/taste/green-book/sebastian-maniscalco-1.jpg',
            alt: { zh: '塞巴斯蒂安·马尼斯科', en: 'Sebastian Maniscalco' },
            credit: 'TMDB',
          },
        ],
      },
    ],
  },
  {
    slug: 'dangal',
    kind: 'screen',
    format: 'film',
    title: { zh: '摔跤吧！爸爸', en: 'Dangal' },
    originalTitle: 'दंगल',
    year: 2016,
    creator: { zh: '尼特什·提瓦瑞', en: 'Nitesh Tiwari' },
    country: { zh: '印度', en: 'India' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '家庭', en: 'Family' },
      { zh: '喜剧', en: 'Comedy' },
    ],
    runtimeMinutes: 161,
    cover: '/media/taste/dangal/cover.jpg',
    coverAlt: {
      zh: '《摔跤吧！爸爸》英文版官方海报，马哈维亚与女儿们站在土黄色巷道中',
      en: 'Official English poster for Dangal, Mahavir and his daughters standing together in a dusty lane',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '马哈维亚·辛格·珀尕曾是印度国家摔跤冠军，因生活所迫放弃摔跤。他希望让儿子可以帮他完成梦想——赢得世界级金牌。结果生了四个女儿，本以为梦想就此破碎的辛格却意外发现女儿身上的惊人天赋，看到冠军希望的他决定不能让女儿的天赋浪费，像其他女孩一样只能洗衣做饭过一生。再三考虑之后，他与妻子约定一年时间按照摔跤手的标准训练两个女儿：换掉裙子、剪掉长发，让她们练习摔跤，并赢得一个又一个冠军，最终赢来了成为榜样激励千千万万女性的机会……',
      en: 'Dangal is an extraordinary true story based on the life of Mahavir Singh and his two daughters, Geeta and Babita Phogat. The film traces the inspirational journey of a father who trains his daughters to become world class wrestlers.',
    },
    tags: [
      { zh: '印度电影', en: 'Indian film' },
      { zh: '运动', en: 'Sports' },
    ],
    leads: [],
    cast: [
      {
        id: 'aamir-khan',
        name: { zh: '阿米尔·汗', en: 'Aamir Khan' },
        latinName: 'Aamir Khan',
        role: 'Mahavir Singh Phogat',
        photos: [
          {
            src: '/media/taste/dangal/aamir-khan-1.jpg',
            alt: { zh: '阿米尔·汗', en: 'Aamir Khan' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dangal/aamir-khan-2.jpg',
            alt: { zh: '阿米尔·汗', en: 'Aamir Khan' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'fatima-sana-shaikh',
        name: { zh: '法缇玛·萨那·纱卡', en: 'Fatima Sana Shaikh' },
        latinName: 'Fatima Sana Shaikh',
        role: 'Geeta Phogat',
        photos: [
          {
            src: '/media/taste/dangal/fatima-sana-shaikh-1.jpg',
            alt: { zh: '法缇玛·萨那·纱卡', en: 'Fatima Sana Shaikh' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dangal/fatima-sana-shaikh-2.jpg',
            alt: { zh: '法缇玛·萨那·纱卡', en: 'Fatima Sana Shaikh' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'sanya-malhotra',
        name: { zh: '桑亚·玛荷塔', en: 'Sanya Malhotra' },
        latinName: 'Sanya Malhotra',
        role: 'Babita Kumari',
        photos: [
          {
            src: '/media/taste/dangal/sanya-malhotra-1.jpg',
            alt: { zh: '桑亚·玛荷塔', en: 'Sanya Malhotra' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dangal/sanya-malhotra-2.jpg',
            alt: { zh: '桑亚·玛荷塔', en: 'Sanya Malhotra' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'zaira-wasim',
        name: { zh: '塞伊拉·沃西', en: 'Zaira Wasim' },
        latinName: 'Zaira Wasim',
        role: 'Young Geeta',
        photos: [
          {
            src: '/media/taste/dangal/zaira-wasim-1.jpg',
            alt: { zh: '塞伊拉·沃西', en: 'Zaira Wasim' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dangal/zaira-wasim-2.jpg',
            alt: { zh: '塞伊拉·沃西', en: 'Zaira Wasim' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'howls-moving-castle',
    kind: 'screen',
    format: 'film',
    title: { zh: '哈尔的移动城堡', en: 'Howl’s Moving Castle' },
    originalTitle: 'ハウルの動く城',
    year: 2004,
    creator: { zh: '宫崎骏', en: 'Hayao Miyazaki' },
    country: { zh: '日本', en: 'Japan' },
    genres: [
      { zh: '奇幻', en: 'Fantasy' },
      { zh: '动画', en: 'Animation' },
      { zh: '冒险', en: 'Adventure' },
    ],
    runtimeMinutes: 119,
    cover: '/media/taste/howls-moving-castle/cover.jpg',
    coverAlt: {
      zh: '《哈尔的移动城堡》英文版官方海报，暮色云层中行走的巨大城堡',
      en: 'Official English poster for Howl’s Moving Castle, the giant walking castle amid dusky clouds',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '18岁少女苏菲在街上遇到神秘青年霍尔，霍尔忽然抱起苏菲一同飞上天空，苏菲的心从此深深地被霍尔吸引。然而那天晚上，苏菲被名叫荒地魔女的女巫施了魔法，外表变成了90岁的老婆婆。心灰意冷的苏菲只好整理行李，远离人群，前往霍尔在荒郊野外的城堡……',
      en: 'Sophie, a young milliner, is turned into an elderly woman by a witch who enters her shop and curses her. She encounters a wizard named Howl and gets caught up in his resistance to fighting for the king.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '动画', en: 'Animation' },
    ],
    leads: [],
    cast: [
      {
        id: 'chieko-baisho',
        name: { zh: '倍赏千惠子', en: 'Chieko Baisho' },
        latinName: 'Chieko Baisho',
        role: 'Sophie',
        photos: [
          {
            src: '/media/taste/howls-moving-castle/chieko-baisho-1.jpg',
            alt: { zh: '倍赏千惠子', en: 'Chieko Baisho' },
            credit: 'TMDB',
          },
        ],
      },
      {
        id: 'takuya-kimura',
        name: { zh: '木村拓哉', en: 'Takuya Kimura' },
        latinName: 'Takuya Kimura',
        role: 'Howl',
        photos: [
          {
            src: '/media/taste/howls-moving-castle/takuya-kimura-1.jpg',
            alt: { zh: '木村拓哉', en: 'Takuya Kimura' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/howls-moving-castle/takuya-kimura-2.jpg',
            alt: { zh: '木村拓哉', en: 'Takuya Kimura' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'akihiro-miwa',
        name: { zh: '美轮明宏', en: 'Akihiro Miwa' },
        latinName: 'Akihiro Miwa',
        role: 'Witch of the Waste',
        photos: [
          {
            src: '/media/taste/howls-moving-castle/akihiro-miwa-1.jpg',
            alt: { zh: '美轮明宏', en: 'Akihiro Miwa' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/howls-moving-castle/akihiro-miwa-2.jpg',
            alt: { zh: '美轮明宏', en: 'Akihiro Miwa' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'tatsuya-gashuin',
        name: { zh: '我修院达也', en: 'Tatsuya Gashuin' },
        latinName: 'Tatsuya Gashuin',
        role: 'Calcifer',
        photos: [
          {
            src: '/media/taste/howls-moving-castle/tatsuya-gashuin-1.jpg',
            alt: { zh: '我修院达也', en: 'Tatsuya Gashuin' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/howls-moving-castle/tatsuya-gashuin-2.jpg',
            alt: { zh: '我修院达也', en: 'Tatsuya Gashuin' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'dying-to-survive',
    kind: 'screen',
    format: 'film',
    title: { zh: '我不是药神', en: 'Dying to Survive' },
    originalTitle: '我不是药神',
    year: 2018,
    creator: { zh: '文牧野', en: 'Wen Muye' },
    country: { zh: '中国', en: 'China' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '喜剧', en: 'Comedy' },
    ],
    runtimeMinutes: 117,
    cover: '/media/taste/dying-to-survive/cover.jpg',
    coverAlt: {
      zh: '《我不是药神》英文版官方海报，程勇与病友群像站在暖色背景前',
      en: 'Official English poster for Dying to Survive, Cheng Yong and a group of patients standing against a warm background',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '经营保健品店的程勇生活窘迫，生意冷清，连房租都难以维持。一天，慢粒白血病患者吕受益找到他，希望他能从印度带回价格远低于国内正版药的仿制抗癌药“格列宁”。原本只想借机赚钱的程勇由此踏上了往返印度的买药之路，也逐渐认识了一群被高昂药价逼入困境的病患和家属。随着越来越多人向他求助，这门原本单纯为了谋生的生意开始有了完全不同的意义，而程勇也不得不在利益、法律与一个个等待救命的普通人之间作出选择……',
      en: 'A Chinese leukaemia patient smuggles cheap but untested pharmaceuticals from India to help hundreds of Chinese people suffering from cancer.',
    },
    tags: [
      { zh: '中国电影', en: 'Chinese film' },
      { zh: '现实题材', en: 'Social realism' },
    ],
    leads: [],
    cast: [
      {
        id: 'xu-zheng',
        name: { zh: '徐峥', en: 'Xu Zheng' },
        latinName: 'Xu Zheng',
        role: 'Cheng Yong',
        photos: [
          {
            src: '/media/taste/dying-to-survive/xu-zheng-1.jpg',
            alt: { zh: '徐峥', en: 'Xu Zheng' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dying-to-survive/xu-zheng-2.jpg',
            alt: { zh: '徐峥', en: 'Xu Zheng' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'zhou-yiwei',
        name: { zh: '周一围', en: 'Zhou Yiwei' },
        latinName: 'Zhou Yiwei',
        role: 'Cao Bin',
        photos: [
          {
            src: '/media/taste/dying-to-survive/zhou-yiwei-1.jpg',
            alt: { zh: '周一围', en: 'Zhou Yiwei' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dying-to-survive/zhou-yiwei-2.jpg',
            alt: { zh: '周一围', en: 'Zhou Yiwei' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'wang-chuanjun',
        name: { zh: '王传君', en: 'Wang Chuanjun' },
        latinName: 'Wang Chuanjun',
        role: 'Lü Shouyi',
        photos: [
          {
            src: '/media/taste/dying-to-survive/wang-chuanjun-1.jpg',
            alt: { zh: '王传君', en: 'Wang Chuanjun' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dying-to-survive/wang-chuanjun-2.jpg',
            alt: { zh: '王传君', en: 'Wang Chuanjun' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'tan-zhuo',
        name: { zh: '谭卓', en: 'Tan Zhuo' },
        latinName: 'Tan Zhuo',
        role: 'Liu Sihui',
        photos: [
          {
            src: '/media/taste/dying-to-survive/tan-zhuo-1.jpg',
            alt: { zh: '谭卓', en: 'Tan Zhuo' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/dying-to-survive/tan-zhuo-2.jpg',
            alt: { zh: '谭卓', en: 'Tan Zhuo' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'flipped',
    kind: 'screen',
    format: 'film',
    title: { zh: '怦然心动', en: 'Flipped' },
    originalTitle: 'Flipped',
    year: 2010,
    creator: { zh: '罗伯·莱纳', en: 'Rob Reiner' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '爱情', en: 'Romance' },
      { zh: '剧情', en: 'Drama' },
    ],
    runtimeMinutes: 90,
    cover: '/media/taste/flipped/cover.jpg',
    coverAlt: {
      zh: '《怦然心动》英文版官方海报，朱丽与布莱斯并肩坐在黄昏的梧桐树枝上',
      en: 'Official English poster for Flipped, Juli and Bryce sitting side by side on a sycamore branch at dusk',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '1957年，布莱斯·罗斯基一家搬到小镇，与邻家女孩朱丽·贝克成为邻居。第一次见到布莱斯，朱丽便对他怦然心动，此后总想方设法接近他，而布莱斯却一直对这个过分热情的女孩避之不及。随着两人渐渐长大，一棵朱丽深爱的梧桐树以及生活中接连发生的小事，让他们开始用不同的眼光重新认识彼此。曾经深信布莱斯就是自己心中那个特别之人的朱丽逐渐产生动摇，而一直想要摆脱她的布莱斯，却开始发现这个邻家女孩身上从未留意过的美好。两颗原本错开方向的心，也在成长中悄然发生着变化……',
      en: 'When Juli meets Bryce in the second grade, she knows it’s true love. After spending six years trying to convince Bryce the same, she’s ready to give up - until he starts to reconsider.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '青春', en: 'Coming of age' },
    ],
    leads: [],
    cast: [
      {
        id: 'madeline-carroll',
        name: { zh: '玛德琳·卡罗尔', en: 'Madeline Carroll' },
        latinName: 'Madeline Carroll',
        role: 'Juli Baker',
        photos: [
          {
            src: '/media/taste/flipped/madeline-carroll-1.jpg',
            alt: { zh: '玛德琳·卡罗尔', en: 'Madeline Carroll' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/flipped/madeline-carroll-2.jpg',
            alt: { zh: '玛德琳·卡罗尔', en: 'Madeline Carroll' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'callan-mcauliffe',
        name: { zh: '卡兰·麦克奥利菲', en: 'Callan McAuliffe' },
        latinName: 'Callan McAuliffe',
        role: 'Bryce Loski',
        photos: [
          {
            src: '/media/taste/flipped/callan-mcauliffe-1.jpg',
            alt: { zh: '卡兰·麦克奥利菲', en: 'Callan McAuliffe' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/flipped/callan-mcauliffe-2.jpg',
            alt: { zh: '卡兰·麦克奥利菲', en: 'Callan McAuliffe' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'rebecca-de-mornay',
        name: { zh: '瑞贝卡·德·莫妮', en: 'Rebecca De Mornay' },
        latinName: 'Rebecca De Mornay',
        role: 'Patsy Loski',
        photos: [
          {
            src: '/media/taste/flipped/rebecca-de-mornay-1.jpg',
            alt: { zh: '瑞贝卡·德·莫妮', en: 'Rebecca De Mornay' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/flipped/rebecca-de-mornay-2.jpg',
            alt: { zh: '瑞贝卡·德·莫妮', en: 'Rebecca De Mornay' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'anthony-edwards',
        name: { zh: '安东尼·爱德华兹', en: 'Anthony Edwards' },
        latinName: 'Anthony Edwards',
        role: 'Steven Loski',
        photos: [
          {
            src: '/media/taste/flipped/anthony-edwards-1.jpg',
            alt: { zh: '安东尼·爱德华兹', en: 'Anthony Edwards' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/flipped/anthony-edwards-2.jpg',
            alt: { zh: '安东尼·爱德华兹', en: 'Anthony Edwards' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'good-will-hunting',
    kind: 'screen',
    format: 'film',
    title: { zh: '心灵捕手', en: 'Good Will Hunting' },
    originalTitle: 'Good Will Hunting',
    year: 1997,
    creator: { zh: '格斯·范桑特', en: 'Gus Van Sant' },
    country: { zh: '美国', en: 'United States' },
    genres: [{ zh: '剧情', en: 'Drama' }],
    runtimeMinutes: 126,
    cover: '/media/taste/good-will-hunting/cover.jpg',
    coverAlt: {
      zh: '《心灵捕手》英文版官方海报，威尔与肖恩坐在公园长椅上交谈，身后是秋日黄叶',
      en: 'Official English poster for Good Will Hunting, Will and Sean talking on a park bench before autumn trees',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '凭借这部斩获奥斯卡奖的佳作，演员兼编剧马特·达蒙和本·阿弗莱克共同创作了一部探讨人际联结之美，以及人在世间寻找自我定位之艰难的剧情片。影片的核心人物是威尔·亨廷，一位来自波士顿工薪阶层、身世坎坷的年轻清洁工，却恰好是一位数学天才。因一次触犯法律而面临牢狱之灾时，他在两位男士的帮助下，直面自己巨大的潜能与深藏的心理创伤：一位是发现威尔非凡才华的麻省理工学院教授，另一位则是看透他竭力掩饰的内心创伤、不拘一格的心理咨询师。在情感洞察力敏锐的导演格斯·范·桑特执导下，本片成就了一项难得的壮举——既是一部深受大众喜爱的娱乐作品，其内核又极具个人色彩、真挚动人。',
      en: 'Will Hunting is a headstrong, working-class genius who is failing the lessons of life. After one too many run-ins with the law, Will’s last chance is a psychology professor, who might be the only man who can reach him.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '成长', en: 'Coming of age' },
    ],
    leads: [],
    cast: [
      {
        id: 'matt-damon',
        name: { zh: '马特·达蒙', en: 'Matt Damon' },
        latinName: 'Matt Damon',
        role: 'Will Hunting',
        photos: [
          {
            src: '/media/taste/good-will-hunting/matt-damon-1.jpg',
            alt: { zh: '马特·达蒙', en: 'Matt Damon' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/good-will-hunting/matt-damon-2.jpg',
            alt: { zh: '马特·达蒙', en: 'Matt Damon' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'robin-williams',
        name: { zh: '罗宾·威廉姆斯', en: 'Robin Williams' },
        latinName: 'Robin Williams',
        role: 'Sean Maguire',
        photos: [
          {
            src: '/media/taste/good-will-hunting/robin-williams-1.jpg',
            alt: { zh: '罗宾·威廉姆斯', en: 'Robin Williams' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/good-will-hunting/robin-williams-2.jpg',
            alt: { zh: '罗宾·威廉姆斯', en: 'Robin Williams' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'ben-affleck',
        name: { zh: '本·阿弗莱克', en: 'Ben Affleck' },
        latinName: 'Ben Affleck',
        role: 'Chuckie Sullivan',
        photos: [
          {
            src: '/media/taste/good-will-hunting/ben-affleck-1.jpg',
            alt: { zh: '本·阿弗莱克', en: 'Ben Affleck' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/good-will-hunting/ben-affleck-2.jpg',
            alt: { zh: '本·阿弗莱克', en: 'Ben Affleck' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'stellan-skarsgard',
        name: { zh: '斯特兰·斯卡斯加德', en: 'Stellan Skarsgård' },
        latinName: 'Stellan Skarsgård',
        role: 'Gerald Lambeau',
        photos: [
          {
            src: '/media/taste/good-will-hunting/stellan-skarsgard-1.jpg',
            alt: { zh: '斯特兰·斯卡斯加德', en: 'Stellan Skarsgård' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/good-will-hunting/stellan-skarsgard-2.jpg',
            alt: { zh: '斯特兰·斯卡斯加德', en: 'Stellan Skarsgård' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'the-boy-in-the-striped-pyjamas',
    kind: 'screen',
    format: 'film',
    title: { zh: '穿条纹睡衣的男孩', en: 'The Boy in the Striped Pyjamas' },
    originalTitle: 'The Boy in the Striped Pyjamas',
    year: 2008,
    creator: { zh: '马克·赫尔曼', en: 'Mark Herman' },
    country: { zh: '英国', en: 'United Kingdom' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '战争', en: 'War' },
      { zh: '历史', en: 'History' },
    ],
    runtimeMinutes: 94,
    cover: '/media/taste/the-boy-in-the-striped-pyjamas/cover.jpg',
    coverAlt: {
      zh: '《穿条纹睡衣的男孩》英文版官方海报，布鲁诺与施穆尔隔着铁丝网相对而坐',
      en: 'Official English poster for The Boy in the Striped Pyjamas, Bruno and Shmuel sitting on opposite sides of a wire fence',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '八岁的布鲁诺随身为纳粹军官的父亲从柏林搬到乡下。离开熟悉的朋友后，孤独的布鲁诺很快注意到新家附近一片被铁丝网围住的地方，那里的人终日穿着相似的“条纹睡衣”，这让他充满好奇。一次偷偷探索中，布鲁诺结识了铁丝网另一边的同龄男孩施穆尔，并时常带食物给他。尽管两人身处截然不同的世界，他们仍逐渐成为彼此重要的朋友。随着家庭中的紧张气氛不断加剧，布鲁诺也开始透过这段纯真的友情，接触到一个他尚无法理解的残酷现实……',
      en: 'When his family moves from their home in Berlin to a strange new house in Poland, young Bruno befriends Shmuel, a boy who lives on the other side of the fence where everyone seems to be wearing striped pajamas. Unaware of Shmuel’s fate as a Jewish prisoner or the role his own Nazi father plays in his imprisonment, Bruno embarks on a dangerous journey inside the camp’s walls.',
    },
    tags: [
      { zh: '英国电影', en: 'British film' },
      { zh: '战争', en: 'War' },
    ],
    leads: [],
    cast: [
      {
        id: 'asa-butterfield',
        name: { zh: '阿萨·巴特菲尔德', en: 'Asa Butterfield' },
        latinName: 'Asa Butterfield',
        role: 'Bruno',
        photos: [
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/asa-butterfield-1.jpg',
            alt: { zh: '阿萨·巴特菲尔德', en: 'Asa Butterfield' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/asa-butterfield-2.jpg',
            alt: { zh: '阿萨·巴特菲尔德', en: 'Asa Butterfield' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'vera-farmiga',
        name: { zh: '维拉·法米加', en: 'Vera Farmiga' },
        latinName: 'Vera Farmiga',
        role: 'Mother',
        photos: [
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/vera-farmiga-1.jpg',
            alt: { zh: '维拉·法米加', en: 'Vera Farmiga' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/vera-farmiga-2.jpg',
            alt: { zh: '维拉·法米加', en: 'Vera Farmiga' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'david-thewlis',
        name: { zh: '大卫·休里斯', en: 'David Thewlis' },
        latinName: 'David Thewlis',
        role: 'Father',
        photos: [
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/david-thewlis-1.jpg',
            alt: { zh: '大卫·休里斯', en: 'David Thewlis' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/david-thewlis-2.jpg',
            alt: { zh: '大卫·休里斯', en: 'David Thewlis' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'rupert-friend',
        name: { zh: '鲁伯特·弗兰德', en: 'Rupert Friend' },
        latinName: 'Rupert Friend',
        role: 'Lieutenant Kotler',
        photos: [
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/rupert-friend-1.jpg',
            alt: { zh: '鲁伯特·弗兰德', en: 'Rupert Friend' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/the-boy-in-the-striped-pyjamas/rupert-friend-2.jpg',
            alt: { zh: '鲁伯特·弗兰德', en: 'Rupert Friend' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'kung-fu-hustle',
    kind: 'screen',
    format: 'film',
    title: { zh: '功夫', en: 'Kung Fu Hustle' },
    originalTitle: '功夫',
    year: 2004,
    creator: { zh: '周星驰', en: 'Stephen Chow' },
    country: { zh: '中国香港', en: 'Hong Kong' },
    genres: [
      { zh: '动作', en: 'Action' },
      { zh: '喜剧', en: 'Comedy' },
      { zh: '犯罪', en: 'Crime' },
      { zh: '奇幻', en: 'Fantasy' },
    ],
    runtimeMinutes: 99,
    cover: '/media/taste/kung-fu-hustle/cover.jpg',
    coverAlt: {
      zh: '《功夫》英文版官方海报，阿星腾空飞踢，斧头帮群像与片名环绕四周',
      en: 'Official English poster for Kung Fu Hustle, Sing delivering a flying kick surrounded by the Axe Gang and the title',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '在这部由香港喜剧传奇人物周星驰执导的荒诞搞笑大片中，武术混战与《乐一通》式的奇思妙想碰撞出火花。周星驰以其亲和力十足的普通人魅力，饰演了阿星——一个游手好闲、梦想加入黑帮的小混混。故事发生在革命前的上海，当阿星卷入斧头帮与一栋廉租公寓楼里古怪居民之间的战争后，他的命运逐渐揭晓。而这些居民竟是深藏不露的强大对手。影片中有跳着踢踏舞的黑帮分子、众多武术偶像，以及一场直冲云霄的高潮大战。周星驰与传奇动作指导袁和平联手，将所有这些元素乃至更多惊喜融入这部令人拍案叫绝的作品中，使其在香港及国际上都取得了巨大成功。',
      en: 'It’s the 1940s, and the notorious Axe Gang terrorizes Shanghai. Small-time criminals Sing and Bone hope to join, but they only manage to make lots of very dangerous enemies. Fortunately for them, kung fu masters and hidden strength can be found in unlikely places. Now they just have to take on the entire Axe Gang.',
    },
    tags: [
      { zh: '中国香港电影', en: 'Hong Kong film' },
      { zh: '功夫', en: 'Kung fu' },
    ],
    leads: [],
    cast: [
      {
        id: 'stephen-chow',
        name: { zh: '周星驰', en: 'Stephen Chow' },
        latinName: 'Stephen Chow',
        role: 'Sing',
        photos: [
          {
            src: '/media/taste/kung-fu-hustle/stephen-chow-1.jpg',
            alt: { zh: '周星驰', en: 'Stephen Chow' },
            credit: 'TMDB',
          },
        ],
      },
      {
        id: 'yuen-qiu',
        name: { zh: '元秋', en: 'Yuen Qiu' },
        latinName: 'Yuen Qiu',
        role: 'Landlady',
        photos: [
          {
            src: '/media/taste/kung-fu-hustle/yuen-qiu-1.jpg',
            alt: { zh: '元秋', en: 'Yuen Qiu' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/kung-fu-hustle/yuen-qiu-2.jpg',
            alt: { zh: '元秋', en: 'Yuen Qiu' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'yuen-wah',
        name: { zh: '元华', en: 'Yuen Wah' },
        latinName: 'Yuen Wah',
        role: 'Landlord',
        photos: [
          {
            src: '/media/taste/kung-fu-hustle/yuen-wah-1.jpg',
            alt: { zh: '元华', en: 'Yuen Wah' },
            credit: 'TMDB',
          },
        ],
      },
      {
        id: 'lam-tze-chung',
        name: { zh: '林子聪', en: 'Lam Tze-chung' },
        latinName: 'Lam Tze-chung',
        role: 'Sing’s Sidekick',
        photos: [
          {
            src: '/media/taste/kung-fu-hustle/lam-tze-chung-1.jpg',
            alt: { zh: '林子聪', en: 'Lam Tze-chung' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/kung-fu-hustle/lam-tze-chung-2.jpg',
            alt: { zh: '林子聪', en: 'Lam Tze-chung' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'titanic',
    kind: 'screen',
    format: 'film',
    title: { zh: '泰坦尼克号', en: 'Titanic' },
    originalTitle: 'Titanic',
    year: 1997,
    creator: { zh: '詹姆斯·卡梅隆', en: 'James Cameron' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '爱情', en: 'Romance' },
    ],
    runtimeMinutes: 194,
    cover: '/media/taste/titanic/cover.jpg',
    coverAlt: {
      zh: '《泰坦尼克号》英文版官方海报，杰克与露丝依偎在泰坦尼克号船头',
      en: 'Official English poster for Titanic, Jack and Rose together at the bow of the ship',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '以1912年泰坦尼克号首航沉没事件为背景。少女露丝与年轻画家杰克在泰坦尼克号的首航途中相遇相恋。然而，当巨轮撞上冰山，这段爱情也迎来了生死考验。',
      en: '101-year-old Rose DeWitt Bukater tells the story of her life aboard the Titanic, 84 years later. A young Rose boards the ship with her mother and fiancé. Meanwhile, Jack Dawson and Fabrizio De Rossi win third-class tickets aboard the ship. Rose tells the whole story from Titanic’s departure through to its death—on its first and last voyage—on April 15, 1912.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '爱情', en: 'Romance' },
    ],
    leads: [],
    cast: [
      {
        id: 'leonardo-dicaprio',
        name: { zh: '莱昂纳多·迪卡普里奥', en: 'Leonardo DiCaprio' },
        latinName: 'Leonardo DiCaprio',
        role: 'Jack Dawson',
        photos: [
          {
            src: '/media/taste/titanic/leonardo-dicaprio-1.jpg',
            alt: { zh: '莱昂纳多·迪卡普里奥', en: 'Leonardo DiCaprio' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/titanic/leonardo-dicaprio-2.jpg',
            alt: { zh: '莱昂纳多·迪卡普里奥', en: 'Leonardo DiCaprio' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'kate-winslet',
        name: { zh: '凯特·温斯莱特', en: 'Kate Winslet' },
        latinName: 'Kate Winslet',
        role: 'Rose DeWitt Bukater',
        photos: [
          {
            src: '/media/taste/titanic/kate-winslet-1.jpg',
            alt: { zh: '凯特·温斯莱特', en: 'Kate Winslet' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/titanic/kate-winslet-2.jpg',
            alt: { zh: '凯特·温斯莱特', en: 'Kate Winslet' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'billy-zane',
        name: { zh: '比利·赞恩', en: 'Billy Zane' },
        latinName: 'Billy Zane',
        role: 'Cal Hockley',
        photos: [
          {
            src: '/media/taste/titanic/billy-zane-1.jpg',
            alt: { zh: '比利·赞恩', en: 'Billy Zane' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/titanic/billy-zane-2.jpg',
            alt: { zh: '比利·赞恩', en: 'Billy Zane' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'kathy-bates',
        name: { zh: '凯西·贝茨', en: 'Kathy Bates' },
        latinName: 'Kathy Bates',
        role: 'Molly Brown',
        photos: [
          {
            src: '/media/taste/titanic/kathy-bates-1.jpg',
            alt: { zh: '凯西·贝茨', en: 'Kathy Bates' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/titanic/kathy-bates-2.jpg',
            alt: { zh: '凯西·贝茨', en: 'Kathy Bates' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'spirited-away',
    kind: 'screen',
    format: 'film',
    title: { zh: '千与千寻', en: 'Spirited Away' },
    originalTitle: '千と千尋の神隠し',
    year: 2001,
    creator: { zh: '宫崎骏', en: 'Hayao Miyazaki' },
    country: { zh: '日本', en: 'Japan' },
    genres: [
      { zh: '动画', en: 'Animation' },
      { zh: '家庭', en: 'Family' },
      { zh: '奇幻', en: 'Fantasy' },
      { zh: '冒险', en: 'Adventure' },
    ],
    runtimeMinutes: 125,
    cover: '/media/taste/spirited-away/cover.jpg',
    coverAlt: {
      zh: '《千与千寻》英文版官方海报，千寻与白龙在蓝天绿野间相拥飞行',
      en: 'Official English poster for Spirited Away, Chihiro and Haku flying together above green hills and blue sky',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '十岁少女荻野千寻随父母搬家途中，误入神秘的神灵世界。父母因擅自取食而被变成猪，为了救回父母，千寻不得不在魔女汤婆婆经营的澡堂“油屋”工作，并在这个奇异世界中寻找回家的方法。',
      en: 'A young girl, Chihiro, becomes trapped in a strange new world of spirits. When her parents undergo a mysterious transformation, she must call upon the courage she never knew she had to free her family.',
    },
    tags: [
      { zh: '日本电影', en: 'Japanese film' },
      { zh: '动画', en: 'Animation' },
    ],
    leads: [],
    cast: [
      {
        id: 'rumi-hiiragi',
        name: { zh: '柊瑠美', en: 'Rumi Hiiragi' },
        latinName: 'Rumi Hiiragi',
        role: 'Chihiro',
        photos: [
          {
            src: '/media/taste/spirited-away/rumi-hiiragi-1.jpg',
            alt: { zh: '柊瑠美', en: 'Rumi Hiiragi' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/spirited-away/rumi-hiiragi-2.jpg',
            alt: { zh: '柊瑠美', en: 'Rumi Hiiragi' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'miyu-irino',
        name: { zh: '入野自由', en: 'Miyu Irino' },
        latinName: 'Miyu Irino',
        role: 'Haku',
        photos: [
          {
            src: '/media/taste/spirited-away/miyu-irino-1.jpg',
            alt: { zh: '入野自由', en: 'Miyu Irino' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/spirited-away/miyu-irino-2.jpg',
            alt: { zh: '入野自由', en: 'Miyu Irino' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'mari-natsuki',
        name: { zh: '夏木真理', en: 'Mari Natsuki' },
        latinName: 'Mari Natsuki',
        role: 'Yubaba / Zeniba',
        photos: [
          {
            src: '/media/taste/spirited-away/mari-natsuki-1.jpg',
            alt: { zh: '夏木真理', en: 'Mari Natsuki' },
            credit: 'TMDB',
          },
        ],
      },
      {
        id: 'takashi-naito',
        name: { zh: '内藤刚志', en: 'Takashi Naito' },
        latinName: 'Takashi Naito',
        role: 'Father',
        photos: [
          {
            src: '/media/taste/spirited-away/takashi-naito-1.jpg',
            alt: { zh: '内藤刚志', en: 'Takashi Naito' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/spirited-away/takashi-naito-2.jpg',
            alt: { zh: '内藤刚志', en: 'Takashi Naito' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'interstellar',
    kind: 'screen',
    format: 'film',
    title: { zh: '星际穿越', en: 'Interstellar' },
    originalTitle: 'Interstellar',
    year: 2014,
    creator: { zh: '克里斯托弗·诺兰', en: 'Christopher Nolan' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '冒险', en: 'Adventure' },
      { zh: '剧情', en: 'Drama' },
      { zh: '科幻', en: 'Science Fiction' },
    ],
    runtimeMinutes: 169,
    cover: '/media/taste/interstellar/cover.jpg',
    coverAlt: {
      zh: '《星际穿越》英文版官方海报，宇航员站在浅水中，远处是飞船与地平线',
      en: 'Official English poster for Interstellar, an astronaut standing in shallow water with a spacecraft and horizon beyond',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '一支先驱者团队肩负人类历史上最重要的使命。前飞行员、如今务农的库珀不得不离开家人和濒临崩溃的地球，率领探险队前往银河系之外，寻找人类在星辰间延续未来的可能。',
      en: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '科幻', en: 'Science Fiction' },
    ],
    leads: [],
    cast: [
      {
        id: 'matthew-mcconaughey',
        name: { zh: '马修·麦康纳', en: 'Matthew McConaughey' },
        latinName: 'Matthew McConaughey',
        role: 'Cooper',
        photos: [
          {
            src: '/media/taste/interstellar/matthew-mcconaughey-1.jpg',
            alt: { zh: '马修·麦康纳', en: 'Matthew McConaughey' },
            credit: 'TMDB',
          },
        ],
      },
      {
        id: 'anne-hathaway',
        name: { zh: '安妮·海瑟薇', en: 'Anne Hathaway' },
        latinName: 'Anne Hathaway',
        role: 'Brand',
        photos: [
          {
            src: '/media/taste/interstellar/anne-hathaway-1.jpg',
            alt: { zh: '安妮·海瑟薇', en: 'Anne Hathaway' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/interstellar/anne-hathaway-2.jpg',
            alt: { zh: '安妮·海瑟薇', en: 'Anne Hathaway' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'michael-caine',
        name: { zh: '迈克尔·凯恩', en: 'Michael Caine' },
        latinName: 'Michael Caine',
        role: 'Professor Brand',
        photos: [
          {
            src: '/media/taste/interstellar/michael-caine-1.jpg',
            alt: { zh: '迈克尔·凯恩', en: 'Michael Caine' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/interstellar/michael-caine-2.jpg',
            alt: { zh: '迈克尔·凯恩', en: 'Michael Caine' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'jessica-chastain',
        name: { zh: '杰西卡·查斯坦', en: 'Jessica Chastain' },
        latinName: 'Jessica Chastain',
        role: 'Murph',
        photos: [
          {
            src: '/media/taste/interstellar/jessica-chastain-1.jpg',
            alt: { zh: '杰西卡·查斯坦', en: 'Jessica Chastain' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/interstellar/jessica-chastain-2.jpg',
            alt: { zh: '杰西卡·查斯坦', en: 'Jessica Chastain' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'inception',
    kind: 'screen',
    format: 'film',
    title: { zh: '盗梦空间', en: 'Inception' },
    originalTitle: 'Inception',
    year: 2010,
    creator: { zh: '克里斯托弗·诺兰', en: 'Christopher Nolan' },
    country: { zh: '美国 / 英国', en: 'United States / United Kingdom' },
    genres: [
      { zh: '动作', en: 'Action' },
      { zh: '科幻', en: 'Science Fiction' },
      { zh: '犯罪', en: 'Crime' },
    ],
    runtimeMinutes: 148,
    cover: '/media/taste/inception/cover.jpg',
    coverAlt: {
      zh: '《盗梦空间》英文版官方海报，西装革履的人物行走在折叠的城市楼宇之间',
      en: 'Official English poster for Inception, suited figures walking between folding city buildings',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '道姆·柯布与同事阿瑟和纳什在一次针对日本能源大亨齐藤（渡边谦 饰）的盗梦行动中失败，反被齐藤利用。齐藤威逼利诱因遭通缉而流亡海外的柯布帮他拆分他竞争对手的公司，采取极端措施在其唯一继承人罗伯特·费希尔的深层潜意识中种下放弃家族公司、自立门户的想法。为了重返美国，柯布偷偷求助于岳父迈尔斯，吸收了年轻的梦境设计师艾里阿德妮、梦境演员艾姆斯和药剂师约瑟夫加入行动。在一层层递进的梦境中，柯布不仅要对付费希尔潜意识的本能反抗，还必须直面已逝妻子梅尔的处处破坏，实际情况远比预想危险得多……',
      en: 'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: “inception”, the implantation of another person’s idea into a target’s subconscious.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '科幻', en: 'Science Fiction' },
    ],
    leads: [],
    cast: [
      {
        id: 'leonardo-dicaprio',
        name: { zh: '莱昂纳多·迪卡普里奥', en: 'Leonardo DiCaprio' },
        latinName: 'Leonardo DiCaprio',
        role: 'Dom Cobb',
        photos: [
          {
            src: '/media/taste/inception/leonardo-dicaprio-1.jpg',
            alt: { zh: '莱昂纳多·迪卡普里奥', en: 'Leonardo DiCaprio' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/inception/leonardo-dicaprio-2.jpg',
            alt: { zh: '莱昂纳多·迪卡普里奥', en: 'Leonardo DiCaprio' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'joseph-gordon-levitt',
        name: { zh: '约瑟夫·高登-莱维特', en: 'Joseph Gordon-Levitt' },
        latinName: 'Joseph Gordon-Levitt',
        role: 'Arthur',
        photos: [
          {
            src: '/media/taste/inception/joseph-gordon-levitt-1.jpg',
            alt: { zh: '约瑟夫·高登-莱维特', en: 'Joseph Gordon-Levitt' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/inception/joseph-gordon-levitt-2.jpg',
            alt: { zh: '约瑟夫·高登-莱维特', en: 'Joseph Gordon-Levitt' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'ken-watanabe',
        name: { zh: '渡边谦', en: 'Ken Watanabe' },
        latinName: 'Ken Watanabe',
        role: 'Saito',
        photos: [
          {
            src: '/media/taste/inception/ken-watanabe-1.jpg',
            alt: { zh: '渡边谦', en: 'Ken Watanabe' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/inception/ken-watanabe-2.jpg',
            alt: { zh: '渡边谦', en: 'Ken Watanabe' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'tom-hardy',
        name: { zh: '汤姆·哈迪', en: 'Tom Hardy' },
        latinName: 'Tom Hardy',
        role: 'Eames',
        photos: [
          {
            src: '/media/taste/inception/tom-hardy-1.jpg',
            alt: { zh: '汤姆·哈迪', en: 'Tom Hardy' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/inception/tom-hardy-2.jpg',
            alt: { zh: '汤姆·哈迪', en: 'Tom Hardy' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'life-is-beautiful',
    kind: 'screen',
    format: 'film',
    title: { zh: '美丽人生', en: 'Life Is Beautiful' },
    originalTitle: 'La vita è bella',
    year: 1997,
    creator: { zh: '罗伯托·贝尼尼', en: 'Roberto Benigni' },
    country: { zh: '意大利', en: 'Italy' },
    genres: [
      { zh: '喜剧', en: 'Comedy' },
      { zh: '剧情', en: 'Drama' },
    ],
    runtimeMinutes: 116,
    cover: '/media/taste/life-is-beautiful/cover.jpg',
    coverAlt: {
      zh: '《美丽人生》英文版官方海报，圭多骑着自行车载着乔舒亚穿过街道',
      en: 'Official English poster for Life Is Beautiful, Guido riding a bicycle through the street with Giosuè',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '1939年的意大利，乐观幽默的犹太青年圭多邂逅了女教师多拉。经过一连串阴差阳错，两人相爱成家，并有了儿子乔舒亚。然而随着战争的阴影逼近，圭多和儿子因犹太身份被强行送往集中营，没有犹太血统的多拉也毅然选择同行。为了保护年幼的乔舒亚免受残酷现实的伤害，圭多把集中营里的生活编成一场游戏，并告诉他获胜的奖品是一辆真正的坦克。在恐惧与苦难之中，圭多用幽默、想象和父爱守护着儿子的童真，也始终怀抱着一家人再次团聚的希望……',
      en: 'A touching story of an Italian book seller of Jewish ancestry who lives in his own little fairy tale. His creative and happy life would come to an abrupt halt when his entire family is deported to a concentration camp during World War II. While locked up he tries to convince his son that the whole thing is just a game.',
    },
    tags: [
      { zh: '意大利电影', en: 'Italian film' },
      { zh: '亲情', en: 'Family' },
    ],
    leads: [],
    cast: [
      {
        id: 'roberto-benigni',
        name: { zh: '罗伯托·贝尼尼', en: 'Roberto Benigni' },
        latinName: 'Roberto Benigni',
        role: 'Guido',
        photos: [
          {
            src: '/media/taste/life-is-beautiful/roberto-benigni-1.jpg',
            alt: { zh: '罗伯托·贝尼尼', en: 'Roberto Benigni' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/life-is-beautiful/roberto-benigni-2.jpg',
            alt: { zh: '罗伯托·贝尼尼', en: 'Roberto Benigni' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'nicoletta-braschi',
        name: { zh: '尼可莱塔·布拉斯基', en: 'Nicoletta Braschi' },
        latinName: 'Nicoletta Braschi',
        role: 'Dora',
        photos: [
          {
            src: '/media/taste/life-is-beautiful/nicoletta-braschi-1.jpg',
            alt: { zh: '尼可莱塔·布拉斯基', en: 'Nicoletta Braschi' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/life-is-beautiful/nicoletta-braschi-2.jpg',
            alt: { zh: '尼可莱塔·布拉斯基', en: 'Nicoletta Braschi' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'giorgio-cantarini',
        name: { zh: '乔治·坎塔里尼', en: 'Giorgio Cantarini' },
        latinName: 'Giorgio Cantarini',
        role: 'Giosué',
        photos: [
          {
            src: '/media/taste/life-is-beautiful/giorgio-cantarini-1.jpg',
            alt: { zh: '乔治·坎塔里尼', en: 'Giorgio Cantarini' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/life-is-beautiful/giorgio-cantarini-2.jpg',
            alt: { zh: '乔治·坎塔里尼', en: 'Giorgio Cantarini' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'giustino-durano',
        name: { zh: '朱斯蒂诺·杜拉诺', en: 'Giustino Durano' },
        latinName: 'Giustino Durano',
        role: 'Zio',
        photos: [
          {
            src: '/media/taste/life-is-beautiful/giustino-durano-1.jpg',
            alt: { zh: '朱斯蒂诺·杜拉诺', en: 'Giustino Durano' },
            credit: 'TMDB',
          },
        ],
      },
    ],
  },
  {
    slug: 'schindlers-list',
    kind: 'screen',
    format: 'film',
    title: { zh: '辛德勒的名单', en: 'Schindler’s List' },
    originalTitle: 'Schindler’s List',
    year: 1993,
    creator: { zh: '史蒂文·斯皮尔伯格', en: 'Steven Spielberg' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '历史', en: 'History' },
      { zh: '战争', en: 'War' },
    ],
    runtimeMinutes: 195,
    cover: '/media/taste/schindlers-list/cover.jpg',
    coverAlt: {
      zh: '《辛德勒的名单》英文版官方海报，黑白画面中一只大手牵着小孩的手，右下角一抹红色',
      en: 'Official English poster for Schindler’s List, an adult’s hand holding a child’s hand in black and white with a touch of red',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '1939年，纳粹德国入侵波兰。德国商人奥斯卡·辛德勒来到被占领的克拉科夫，利用自己的人脉和金钱开办了一家搪瓷厂，并雇用被迫劳动的犹太人生产军需用品，希望借战争获取财富。随着纳粹对犹太人的迫害不断升级，辛德勒亲眼目睹了克拉科夫犹太区遭到清剿，以及无数普通人被驱逐和杀害。曾经只关心生意与利益的他开始发生改变，并利用自己的工厂、财富以及与纳粹官员之间的关系，尽可能保护身边的犹太工人。在愈发疯狂的屠杀与战争阴影下，一场以生命为代价的救援也由此悄然展开……',
      en: 'The true story of how businessman Oskar Schindler saved over a thousand Jewish lives from the Nazis while they worked as slaves in his factory during World War II.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '历史', en: 'History' },
    ],
    leads: [],
    cast: [
      {
        id: 'liam-neeson',
        name: { zh: '连姆·尼森', en: 'Liam Neeson' },
        latinName: 'Liam Neeson',
        role: 'Oskar Schindler',
        photos: [
          {
            src: '/media/taste/schindlers-list/liam-neeson-1.jpg',
            alt: { zh: '连姆·尼森', en: 'Liam Neeson' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/schindlers-list/liam-neeson-2.jpg',
            alt: { zh: '连姆·尼森', en: 'Liam Neeson' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'ben-kingsley',
        name: { zh: '本·金斯利', en: 'Ben Kingsley' },
        latinName: 'Ben Kingsley',
        role: 'Itzhak Stern',
        photos: [
          {
            src: '/media/taste/schindlers-list/ben-kingsley-1.jpg',
            alt: { zh: '本·金斯利', en: 'Ben Kingsley' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/schindlers-list/ben-kingsley-2.jpg',
            alt: { zh: '本·金斯利', en: 'Ben Kingsley' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'ralph-fiennes',
        name: { zh: '拉尔夫·费因斯', en: 'Ralph Fiennes' },
        latinName: 'Ralph Fiennes',
        role: 'Amon Goeth',
        photos: [
          {
            src: '/media/taste/schindlers-list/ralph-fiennes-1.jpg',
            alt: { zh: '拉尔夫·费因斯', en: 'Ralph Fiennes' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/schindlers-list/ralph-fiennes-2.jpg',
            alt: { zh: '拉尔夫·费因斯', en: 'Ralph Fiennes' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'caroline-goodall',
        name: { zh: '卡罗琳·古多尔', en: 'Caroline Goodall' },
        latinName: 'Caroline Goodall',
        role: 'Emilie Schindler',
        photos: [
          {
            src: '/media/taste/schindlers-list/caroline-goodall-1.jpg',
            alt: { zh: '卡罗琳·古多尔', en: 'Caroline Goodall' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/schindlers-list/caroline-goodall-2.jpg',
            alt: { zh: '卡罗琳·古多尔', en: 'Caroline Goodall' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'zootopia',
    kind: 'screen',
    format: 'film',
    title: { zh: '疯狂动物城', en: 'Zootopia' },
    originalTitle: 'Zootopia',
    year: 2016,
    creator: { zh: '拜恩·霍华德 / 里奇·摩尔', en: 'Byron Howard / Rich Moore' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '动画', en: 'Animation' },
      { zh: '冒险', en: 'Adventure' },
      { zh: '家庭', en: 'Family' },
      { zh: '喜剧', en: 'Comedy' },
    ],
    runtimeMinutes: 109,
    cover: '/media/taste/zootopia/cover.jpg',
    coverAlt: {
      zh: '《疯狂动物城》英文版官方海报，朱迪与尼克站在动物群像前方，身后是城市招牌',
      en: 'Official English poster for Zootopia, Judy and Nick in front of a crowd of animals beneath a city sign',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '在所有哺乳动物共同生活的现代都市“疯狂动物城”，兔子朱迪从小就梦想成为一名警察。凭借自己的努力，她终于从警校毕业，成为疯狂动物城警察局第一只兔子警官。然而初来乍到的朱迪并没有得到重用，而是被安排负责街头停车执法。与此同时，城中接连发生动物失踪事件，一心想证明自己的朱迪主动接下寻找失踪水獭的案件，并必须在48小时内查出线索，否则便要离开警局。调查过程中，她不得不与精明狡猾的狐狸尼克合作。原本互不信任的一兔一狐由此成为临时搭档，而这起看似普通的失踪案，也逐渐牵出隐藏在疯狂动物城背后的秘密……',
      en: 'Determined to prove herself, Officer Judy Hopps, the first bunny on Zootopia’s police force, jumps at the chance to crack her first case - even if it means partnering with scam-artist fox Nick Wilde to solve the mystery.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '动画', en: 'Animation' },
    ],
    leads: [],
    cast: [
      {
        id: 'ginnifer-goodwin',
        name: { zh: '金妮弗·古德温', en: 'Ginnifer Goodwin' },
        latinName: 'Ginnifer Goodwin',
        role: 'Judy Hopps',
        photos: [
          {
            src: '/media/taste/zootopia/ginnifer-goodwin-1.jpg',
            alt: { zh: '金妮弗·古德温', en: 'Ginnifer Goodwin' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/zootopia/ginnifer-goodwin-2.jpg',
            alt: { zh: '金妮弗·古德温', en: 'Ginnifer Goodwin' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'jason-bateman',
        name: { zh: '杰森·贝特曼', en: 'Jason Bateman' },
        latinName: 'Jason Bateman',
        role: 'Nick Wilde',
        photos: [
          {
            src: '/media/taste/zootopia/jason-bateman-1.jpg',
            alt: { zh: '杰森·贝特曼', en: 'Jason Bateman' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/zootopia/jason-bateman-2.jpg',
            alt: { zh: '杰森·贝特曼', en: 'Jason Bateman' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'idris-elba',
        name: { zh: '伊德瑞斯·艾尔巴', en: 'Idris Elba' },
        latinName: 'Idris Elba',
        role: 'Chief Bogo',
        photos: [
          {
            src: '/media/taste/zootopia/idris-elba-1.jpg',
            alt: { zh: '伊德瑞斯·艾尔巴', en: 'Idris Elba' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/zootopia/idris-elba-2.jpg',
            alt: { zh: '伊德瑞斯·艾尔巴', en: 'Idris Elba' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'jenny-slate',
        name: { zh: '珍妮·斯蕾特', en: 'Jenny Slate' },
        latinName: 'Jenny Slate',
        role: 'Bellwether',
        photos: [
          {
            src: '/media/taste/zootopia/jenny-slate-1.jpg',
            alt: { zh: '珍妮·斯蕾特', en: 'Jenny Slate' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/zootopia/jenny-slate-2.jpg',
            alt: { zh: '珍妮·斯蕾特', en: 'Jenny Slate' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: '3-idiots',
    kind: 'screen',
    format: 'film',
    title: { zh: '三傻大闹宝莱坞', en: '3 Idiots' },
    originalTitle: '3 Idiots',
    year: 2009,
    creator: { zh: '拉吉库马尔·希拉尼', en: 'Rajkumar Hirani' },
    country: { zh: '印度', en: 'India' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '喜剧', en: 'Comedy' },
    ],
    runtimeMinutes: 171,
    cover: '/media/taste/3-idiots/cover.jpg',
    coverAlt: {
      zh: '《三傻大闹宝莱坞》英文版官方海报，兰乔、法兰和拉杜坐在彩色油桶上，黄色背景上写着片名',
      en: 'Official English poster for 3 Idiots, Rancho, Farhan and Raju sitting on colourful oil drums against a yellow background',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '十年前，法兰、拉杜与兰乔在印度顶尖的皇家工程学院相识并成为好友。面对竞争激烈、崇尚成绩与服从的教育环境，特立独行的兰乔始终坚持真正的学习来自兴趣与理解，并一次次挑战校长“病毒”的教育理念。他的想法也逐渐影响着背负家庭期待的法兰和拉杜，鼓励两人重新思考自己真正想要的人生。与此同时，兰乔与信奉死记硬背的模范生“消音器”针锋相对，两人甚至立下十年后再论成败的约定。十年过去，当法兰和拉杜再次踏上寻找这位昔日好友的旅程，那段关于友情、梦想与选择的大学往事也随之重新浮现……',
      en: 'Rascal. Joker. Dreamer. Genius... You’ve never met a college student quite like “Rancho.” From the moment he arrives at India’s most prestigious university, Rancho’s outlandish schemes turn the campus upside down—along with the lives of his two newfound best friends. Together, they make life miserable for “Virus,” the school’s uptight and heartless dean. But when Rancho catches the eye of the dean’s daughter, Virus sets his sights on flunking out the “3 idiots” once and for all.',
    },
    tags: [
      { zh: '印度电影', en: 'Indian film' },
      { zh: '教育', en: 'Education' },
    ],
    leads: [],
    cast: [
      {
        id: 'aamir-khan',
        name: { zh: '阿米尔·汗', en: 'Aamir Khan' },
        latinName: 'Aamir Khan',
        role: 'Ranchoddas “Rancho” Chanchad',
        photos: [
          {
            src: '/media/taste/3-idiots/aamir-khan-1.jpg',
            alt: { zh: '阿米尔·汗', en: 'Aamir Khan' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/3-idiots/aamir-khan-2.jpg',
            alt: { zh: '阿米尔·汗', en: 'Aamir Khan' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'r-madhavan',
        name: { zh: '马达范', en: 'R. Madhavan' },
        latinName: 'R. Madhavan',
        role: 'Farhan Qureshi',
        photos: [
          {
            src: '/media/taste/3-idiots/r-madhavan-1.jpg',
            alt: { zh: '马达范', en: 'R. Madhavan' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/3-idiots/r-madhavan-2.jpg',
            alt: { zh: '马达范', en: 'R. Madhavan' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'sharman-joshi',
        name: { zh: '沙尔曼·乔希', en: 'Sharman Joshi' },
        latinName: 'Sharman Joshi',
        role: 'Raju Rastogi',
        photos: [
          {
            src: '/media/taste/3-idiots/sharman-joshi-1.jpg',
            alt: { zh: '沙尔曼·乔希', en: 'Sharman Joshi' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'kareena-kapoor-khan',
        name: { zh: '卡琳娜·卡普尔', en: 'Kareena Kapoor Khan' },
        latinName: 'Kareena Kapoor Khan',
        role: 'Pia Sahastrabudhhe',
        photos: [
          {
            src: '/media/taste/3-idiots/kareena-kapoor-khan-1.jpg',
            alt: { zh: '卡琳娜·卡普尔', en: 'Kareena Kapoor Khan' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/3-idiots/kareena-kapoor-khan-2.jpg',
            alt: { zh: '卡琳娜·卡普尔', en: 'Kareena Kapoor Khan' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'les-choristes',
    kind: 'screen',
    format: 'film',
    title: { zh: '放牛班的春天', en: 'The Chorus' },
    originalTitle: 'Les Choristes',
    year: 2004,
    creator: { zh: '克里斯托夫·巴哈蒂', en: 'Christophe Barratier' },
    country: { zh: '法国', en: 'France' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '喜剧', en: 'Comedy' },
      { zh: '音乐', en: 'Music' },
    ],
    runtimeMinutes: 97,
    cover: '/media/taste/les-choristes/cover.jpg',
    coverAlt: {
      zh: '《放牛班的春天》英文版官方海报，马修老师与合唱团男孩们站在校门前',
      en: 'Official English poster for The Chorus, teacher Mathieu and the choir boys standing before the school',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '1949年的法国乡村，音乐家克莱门特·马修来到一所名为“池塘之底”的男子寄宿学校担任助理教师。这里的学生大多顽皮难管，体罚和高压管教更是司空见惯。性格温和的马修不认同校长的教育方式，决定尝试用音乐改变这些孩子。他重新创作合唱曲，组织起一支合唱团，希望用歌声打开学生们封闭的心灵。在这个过程中，马修发现性格敏感孤僻的皮埃尔拥有非同一般的歌唱天赋，也开始尝试引导这个难以接近的少年找到属于自己的声音。随着歌声在校园中响起，这群曾被视为“问题儿童”的孩子，也逐渐发生着意想不到的变化……',
      en: 'In 1940s France, a new teacher at a school for disruptive boys gives hope and inspiration.',
    },
    tags: [
      { zh: '法国电影', en: 'French film' },
      { zh: '音乐', en: 'Music' },
    ],
    leads: [],
    cast: [
      {
        id: 'gerard-jugnot',
        name: { zh: '热拉尔·朱尼奥', en: 'Gérard Jugnot' },
        latinName: 'Gérard Jugnot',
        role: 'Clément Mathieu',
        photos: [
          {
            src: '/media/taste/les-choristes/gerard-jugnot-1.jpg',
            alt: { zh: '热拉尔·朱尼奥', en: 'Gérard Jugnot' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/les-choristes/gerard-jugnot-2.jpg',
            alt: { zh: '热拉尔·朱尼奥', en: 'Gérard Jugnot' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'francois-berleand',
        name: { zh: '弗朗索瓦·贝莱昂', en: 'François Berléand' },
        latinName: 'François Berléand',
        role: 'Rachin',
        photos: [
          {
            src: '/media/taste/les-choristes/francois-berleand-1.jpg',
            alt: { zh: '弗朗索瓦·贝莱昂', en: 'François Berléand' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/les-choristes/francois-berleand-2.jpg',
            alt: { zh: '弗朗索瓦·贝莱昂', en: 'François Berléand' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'kad-merad',
        name: { zh: '凯德·麦拉德', en: 'Kad Merad' },
        latinName: 'Kad Merad',
        role: 'Chabert',
        photos: [
          {
            src: '/media/taste/les-choristes/kad-merad-1.jpg',
            alt: { zh: '凯德·麦拉德', en: 'Kad Merad' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/les-choristes/kad-merad-2.jpg',
            alt: { zh: '凯德·麦拉德', en: 'Kad Merad' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'jean-paul-bonnaire',
        name: { zh: '让-保罗·博奈雷', en: 'Jean-Paul Bonnaire' },
        latinName: 'Jean-Paul Bonnaire',
        role: 'Father Maxence',
        photos: [
          {
            src: '/media/taste/les-choristes/jean-paul-bonnaire-1.jpg',
            alt: { zh: '让-保罗·博奈雷', en: 'Jean-Paul Bonnaire' },
            credit: 'TMDB',
          },
        ],
      },
    ],
  },
  {
    slug: 'coco',
    kind: 'screen',
    format: 'film',
    title: { zh: '寻梦环游记', en: 'Coco' },
    originalTitle: 'Coco',
    year: 2017,
    creator: { zh: '李·昂克里奇', en: 'Lee Unkrich' },
    country: { zh: '美国', en: 'United States' },
    genres: [
      { zh: '家庭', en: 'Family' },
      { zh: '动画', en: 'Animation' },
      { zh: '音乐', en: 'Music' },
      { zh: '冒险', en: 'Adventure' },
    ],
    runtimeMinutes: 105,
    cover: '/media/taste/coco/cover.jpg',
    coverAlt: {
      zh: '《寻梦环游记》英文版官方海报，米格背着吉他站在灯火绚烂的亡灵世界街道上',
      en: 'Official English poster for Coco, Miguel with his guitar standing in a brightly lit street of the Land of the Dead',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '热爱音乐的少年米格出生在一个世代禁止族人接触音乐的家庭，却始终梦想成为偶像德拉库斯那样出色的音乐家。亡灵节当天，一连串意外让他闯入了绚丽神秘的亡灵世界。为了在天亮前回到家人身边，米格踏上寻找答案的旅程，并结识了落魄却机灵的乐手埃克托。两人在亡灵世界中一路同行，米格也逐渐接近家族尘封多年的往事，以及那条延续数代的音乐禁令背后的真正原因……',
      en: 'Despite his family’s baffling generations-old ban on music, Miguel dreams of becoming an accomplished musician like his idol, Ernesto de la Cruz. Desperate to prove his talent, Miguel finds himself in the stunning and colorful Land of the Dead following a mysterious chain of events. Along the way, he meets charming trickster Hector, and together, they set off on an extraordinary journey to unlock the real story behind Miguel’s family history.',
    },
    tags: [
      { zh: '美国电影', en: 'American film' },
      { zh: '动画', en: 'Animation' },
    ],
    leads: [],
    cast: [
      {
        id: 'anthony-gonzalez',
        name: { zh: '安东尼·冈萨雷斯', en: 'Anthony Gonzalez' },
        latinName: 'Anthony Gonzalez',
        role: 'Miguel Rivera',
        photos: [
          {
            src: '/media/taste/coco/anthony-gonzalez-1.jpg',
            alt: { zh: '安东尼·冈萨雷斯', en: 'Anthony Gonzalez' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/coco/anthony-gonzalez-2.jpg',
            alt: { zh: '安东尼·冈萨雷斯', en: 'Anthony Gonzalez' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'gael-garcia-bernal',
        name: { zh: '盖尔·加西亚·贝纳尔', en: 'Gael García Bernal' },
        latinName: 'Gael García Bernal',
        role: 'Héctor',
        photos: [
          {
            src: '/media/taste/coco/gael-garcia-bernal-1.jpg',
            alt: { zh: '盖尔·加西亚·贝纳尔', en: 'Gael García Bernal' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/coco/gael-garcia-bernal-2.jpg',
            alt: { zh: '盖尔·加西亚·贝纳尔', en: 'Gael García Bernal' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'benjamin-bratt',
        name: { zh: '本杰明·布拉特', en: 'Benjamin Bratt' },
        latinName: 'Benjamin Bratt',
        role: 'Ernesto de la Cruz',
        photos: [
          {
            src: '/media/taste/coco/benjamin-bratt-1.jpg',
            alt: { zh: '本杰明·布拉特', en: 'Benjamin Bratt' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/coco/benjamin-bratt-2.jpg',
            alt: { zh: '本杰明·布拉特', en: 'Benjamin Bratt' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'alanna-ubach',
        name: { zh: '阿兰娜·乌巴赫', en: 'Alanna Ubach' },
        latinName: 'Alanna Ubach',
        role: 'Mamá Imelda',
        photos: [
          {
            src: '/media/taste/coco/alanna-ubach-1.jpg',
            alt: { zh: '阿兰娜·乌巴赫', en: 'Alanna Ubach' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/coco/alanna-ubach-2.jpg',
            alt: { zh: '阿兰娜·乌巴赫', en: 'Alanna Ubach' },
            credit: 'Douban',
          },
        ],
      },
    ],
  },
  {
    slug: 'infernal-affairs',
    kind: 'screen',
    format: 'film',
    title: { zh: '无间道', en: 'Infernal Affairs' },
    originalTitle: '無間道',
    year: 2002,
    creator: { zh: '刘伟强 / 麦兆辉', en: 'Andrew Lau / Alan Mak' },
    country: { zh: '中国香港', en: 'Hong Kong' },
    genres: [
      { zh: '剧情', en: 'Drama' },
      { zh: '惊悚', en: 'Thriller' },
      { zh: '犯罪', en: 'Crime' },
    ],
    runtimeMinutes: 101,
    cover: '/media/taste/infernal-affairs/cover.jpg',
    coverAlt: {
      zh: '《无间道》英文版官方海报，蓝调光影中刘建明与陈永仁侧脸相望',
      en: 'Official English poster for Infernal Affairs, Lau and Chan facing each other in profile under blue light',
    },
    coverCredit: 'TMDB',
    note: {
      zh: '多年前，黑帮成员刘建明奉韩琛之命进入警队，逐渐成为一名真正的警察；与此同时，警校学员陈永仁则接受秘密任务，被安排潜入韩琛的犯罪集团。多年过去，两个人都在各自的身份中越陷越深：陈永仁渴望结束漫长的卧底生涯，重新以警察身份生活，而刘建明也开始对自己一直以来的选择产生动摇。一次警方针对韩琛的行动意外泄密，让警察与黑帮同时意识到自己的内部藏有卧底。为了保住身份，也为了找到潜伏在另一边的那个人，刘建明和陈永仁开始在彼此毫不知情的情况下展开一场危险的追查……',
      en: 'Chan Wing Yan, a young police officer, has been sent undercover as a mole in the local mafia. Lau Kin Ming, a young mafia member, infiltrates the police force. Years later, their older counterparts, Chen Wing Yan and Inspector Lau Kin Ming, respectively, race against time to expose the mole within their midst.',
    },
    tags: [
      { zh: '中国香港电影', en: 'Hong Kong film' },
      { zh: '警匪', en: 'Crime thriller' },
    ],
    leads: [],
    cast: [
      {
        id: 'andy-lau-tak-wah',
        name: { zh: '刘德华', en: 'Andy Lau Tak-wah' },
        latinName: 'Andy Lau Tak-wah',
        role: 'Senior Inspector Lau Kin-ming',
        photos: [
          {
            src: '/media/taste/infernal-affairs/andy-lau-tak-wah-1.jpg',
            alt: { zh: '刘德华', en: 'Andy Lau Tak-wah' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/infernal-affairs/andy-lau-tak-wah-2.jpg',
            alt: { zh: '刘德华', en: 'Andy Lau Tak-wah' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'tony-leung-chiu-wai',
        name: { zh: '梁朝伟', en: 'Tony Leung Chiu-wai' },
        latinName: 'Tony Leung Chiu-wai',
        role: 'Chan Wing-yan',
        photos: [
          {
            src: '/media/taste/infernal-affairs/tony-leung-chiu-wai-1.jpg',
            alt: { zh: '梁朝伟', en: 'Tony Leung Chiu-wai' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/infernal-affairs/tony-leung-chiu-wai-2.jpg',
            alt: { zh: '梁朝伟', en: 'Tony Leung Chiu-wai' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'anthony-wong-chau-sang',
        name: { zh: '黄秋生', en: 'Anthony Wong Chau-sang' },
        latinName: 'Anthony Wong Chau-sang',
        role: 'Superintendent Wong Chi-shing',
        photos: [
          {
            src: '/media/taste/infernal-affairs/anthony-wong-chau-sang-1.jpg',
            alt: { zh: '黄秋生', en: 'Anthony Wong Chau-sang' },
            credit: 'TMDB',
          },
          {
            src: '/media/taste/infernal-affairs/anthony-wong-chau-sang-2.jpg',
            alt: { zh: '黄秋生', en: 'Anthony Wong Chau-sang' },
            credit: 'Douban',
          },
        ],
      },
      {
        id: 'eric-tsang-chi-wai',
        name: { zh: '曾志伟', en: 'Eric Tsang Chi-wai' },
        latinName: 'Eric Tsang Chi-wai',
        role: 'Hon Sam',
        photos: [
          {
            src: '/media/taste/infernal-affairs/eric-tsang-chi-wai-1.jpg',
            alt: { zh: '曾志伟', en: 'Eric Tsang Chi-wai' },
            credit: 'TMDB',
          },
        ],
      },
    ],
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
      zh: 'Martin Kleppmann 的系统设计著作，2017 年由 O’Reilly Media 出版，中文版 2018 年由中国电力出版社出版。全书分三部分：第一部分讨论数据系统的可靠性、可扩展性与可维护性，比较不同数据模型与查询语言，并介绍存储引擎与数据编码；第二部分转向分布式数据，涵盖复制、分区、事务、一致性与共识；第三部分讨论批处理、流处理等派生数据系统，以及如何组合多种组件构建可靠的数据密集型应用。',
      en: 'Martin Kleppmann’s guide to the principles and trade-offs behind data systems, originally published by O’Reilly Media in 2017. The book is organised in three parts: foundations of data systems, covering reliability, scalability, maintainability, data models, storage engines and encoding; distributed data, covering replication, partitioning, transactions, consistency and consensus; and derived data, covering batch processing, stream processing and the assembly of reliable, scalable systems from multiple components.',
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
      zh: '余华的长篇小说，讲述主人公福贵的一生：年轻时嗜赌输光家业，此后经历内战、土地改革、大跃进与文化大革命等历史变动，亲人相继离世，晚年只剩他与一头老牛相依为命。小说由采风人“我”引出福贵的第一人称讲述，以克制的笔触写出一个人承受苦难的过程，也写出“人是为活着本身而活着”的生命态度。',
      en: 'Yu Hua’s novel follows Fu Gui, the son of a wealthy landlord who gambles away his family’s fortune and becomes a farmer. Forced into the Nationalist army during the Chinese Civil War, he returns to face one hardship after another through the Great Leap Forward and the Cultural Revolution, losing his family one by one and spending his last years with an ox as his only companion. Told largely in Fu Gui’s own voice, the novel is a spare account of endurance and of living for life itself.',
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
      zh: 'Stephen Prata 编写的 C 语言入门教材第 6 版，英文原版 2013 年由 Addison-Wesley 出版，中文版 2016 年由人民邮电出版社出版。全书共 17 章，从数据类型、运算符、控制语句、函数、数组与指针讲到字符串、内存管理、文件输入输出、结构、位操作、C 预处理器与 C 库，并覆盖 C11 标准的新特性；每章附有复习题和编程练习，书末附答案，适合初学者、自学者以及需要巩固 C 语言基础的程序员。',
      en: 'Stephen Prata’s introductory C textbook, sixth edition. The English edition was published by Addison-Wesley in 2013; the Chinese edition appeared in 2016. Across 17 chapters it covers data types, operators, control statements, functions, arrays and pointers, strings, memory management, file input/output, structures, bit manipulation, the C preprocessor and the C library, with coverage of C11. Review questions and programming exercises close each chapter, and answers are included at the back.',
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
      zh: '张爱玲的长篇小说，故事发生在二十世纪三四十年代的上海与南京。顾曼桢与沈世钧相识相恋，却因家庭阻挠、姐姐与姐夫的算计以及时代动荡而被迫分离；多年后两人重逢，过往已无法挽回。小说最初于 1950 年以《十八春》为名连载，张爱玲在 1960 年代将其改写为《半生缘》，1969 年由台湾皇冠出版社出版。',
      en: 'Eileen Chang’s novel, set in Shanghai and Nanjing in the 1930s and 1940s. Gu Manzhen and Shen Shijun meet as young colleagues, fall in love and plan a life together, but family objections and a betrayal by Manzhen’s sister force them apart. When they meet again years later, the past can no longer be recovered. First serialised as Eighteen Springs in 1950, the novel was rewritten by Chang in the 1960s as Half a Lifelong Romance and published in 1969.',
    },
    tags: [
      { zh: '小说', en: 'Fiction' },
      { zh: '中国文学', en: 'Chinese literature' },
      { zh: '爱情', en: 'Romance' },
    ],
  },
]
