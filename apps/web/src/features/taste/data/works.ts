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
