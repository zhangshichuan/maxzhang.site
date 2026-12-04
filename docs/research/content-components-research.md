# 内容组件地图

> 顶级内容/博客产品都在用什么，以及你的 MDX 该做哪几个
> 调研时间：2026-12-04 · 样本：5 类产品、20+ 站点 · 目的：自定义 MDX 组件选型

---

## 0. 摘要

1. 顶级产品的正文组件收敛在 **5 层、40+ 个**；真正跨产品重复出现的只有十几个原语。
2. 所有平台都有的，是「叙事基础设施」：图片/图注、代码块、引用、表格、嵌入、折叠、CTA。差异不在这里。
3. 平台的分水岭只有两条：**变现件**（paywall / subscribe / poll）和**布局件**（columns / synced block / database / file tree / 参数表）。
4. 编辑型产品的招牌组件通常只有 **1–2 个**（Pudding 的 scrollytelling、Josh 的 playground、Stripe 的代码组），其余靠排版和写作。
5. 对你的站：**先做 8 个正文组件 + 3 个页面级组件**。其中 TOC 和系列导航的优先级，高于任何炫技组件。

---

## 1. 样本与方法

| 类别         | 样本                                                                                                              | 具体看什么                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 发布平台     | Ghost、Notion、WordPress、Substack、Medium                                                                        | 编辑器内置的 block / card 清单，以及它们的语法与限制 |
| 文档平台     | Mintlify、Docusaurus、Astro Starlight、Fumadocs、Nextra、GitBook、Stripe Docs                                     | MDX 组件原语、命名、语法、跨页同步等机制             |
| 编辑型内容   | The Pudding、Stripe Increment、Josh W. Comeau、overreacted、Vercel、Linear、Raycast、Observable、Parametric Press | 真实文章里出现的自定义组件与版式，不看营销页         |
| 个人技术博客 | 你的站（maxzhang.site）                                                                                           | 现有 MDX 管线、文章形态、缺口                        |

方法：2026-12 抓取，只记录页面上**真实存在**的结构；官方文档优先；打不开或无法确认的标注「未核实」，不写进矩阵。

一个例外：**Distill.pub 目前全站返回占位页**（"Coming Soon / We're under construction"），`d-cite`、`d-footnote`、`d-appendix` 无法现场核实，因此不纳入矩阵；科学出版的可交互模式由 Observable 与 Parametric Press 覆盖。

---

## 2. 全量清单：五层 40+ 个

### L0 排版与语义（正文的基础件，8 个）

- **标题锚点（Heading anchor）** — 悬停出现 `#`，可复制小节链接；Vercel、Josh、文档平台都有。
- **首字下沉（Drop cap）** — Medium 的招牌，长文开场用；技术博客慎用。
- **引用 / 大引号（Pull quote）** — Stripe Increment 会把正文一句话在段落间重新放大排一遍。
- **表格** — 所有平台原生；Stripe 的 API 参数表是表格的极端形态。
- **分隔线 / 场景分隔（Divider / Dinkus）** — Ghost divider、Medium 的三点分隔。
- **行内语义** — `<mark>` 高亮、`<kbd>` 按键、上下标、缩写（`<abbr>`）。
- **脚注 / 边注（Footnote / Sidenote）** — Ghost 的 Markdown 脚注、WordPress 的 Footnotes 块、Josh 的边注。
- **图注 / 版权（Caption / Credit）** — 所有图片型产品的标配。

### L1 结构块（把复杂内容分组，11 个）

- **Callout（提示块）** — note / tip / warning / danger；Ghost、Notion、Mintlify、Docusaurus 都有，只是叫法不同。
- **Tabs（标签页）** — Stripe 的语言切换、WordPress 的 `core/tabs`、Mintlify 的 Tabs。
- **Steps（步骤）** — Starlight / Nextra 直接包住 Markdown 有序列表；Mintlify 用显式 `<Step>`。
- **Accordion / Toggle / Details（折叠）** — Ghost toggle、Notion toggle、WordPress details/accordion。
- **Card / CardGrid / LinkCard / Bookmark（卡片）** — Ghost bookmark、Notion bookmark、Mintlify Card。
- **Columns（分栏）** — Notion columns、WordPress columns、Mintlify Columns。
- **FileTree（文件树）** — Starlight、Fumadocs、Nextra 的文档标配。
- **Timeline / Changelog（时间线）** — Mintlify 的 `<Update>`、Linear 的 changelog 分组。
- **TOC（目录）** — Notion、WordPress、所有文档平台、The Pudding。
- **Series / Chapter（系列导航）** — Stripe 文章顶部的 "Part of …"、Linear 按产品域分组。
- **TLDR / Key takeaways / Prerequisites（叙述块）** — overreacted 开头的五个问题；技术文档的 "Before you begin"。

### L2 媒体（让读者看见，9 个）

- **Figure（图 + 说明 + 版权 + 缩放）**
- **Gallery / 图片网格** — Ghost 9 图、Medium grids、WordPress gallery。
- **Video** — Ghost / Notion / WordPress / Substack 原生；Josh 的循环 demo。
- **Audio / Podcast + 转录** — Ghost audio、Substack、以及你已有的 TTS。
- **Embed** — Tweet、YouTube、CodeSandbox、Figma、GitHub Gist；Notion 500+、Medium 300+。
- **Chart** — Substack 的 Datawrapper、The Pudding、Observable。
- **Diagram** — Mermaid；Mintlify 原生支持。
- **Math** — KaTeX；Notion、Substack、Mintlify、WordPress 都有。
- **Before / After（前后对比）** — Ghost 的 before-after 卡、The Pudding 的双地图并置。

### L3 交互（让读者动手，6 个）

- **Code Playground** — Josh 的 HTML/CSS/JS 三栏 + 实时 Result；CodeSandbox 嵌入。
- **Slider Demo（单参数控制）** — Josh 的 flexbox 滑块、Parametric Press 的 JPEG 子采样滑块。
- **Scrollytelling** — 固定图表 + 滚动步骤；The Pudding 的看家本领。
- **Quiz / Poll** — Substack 帖内投票；教学文的「先猜再揭晓」。
- **Calculator（估算器）** — 采样率、错误预算、成本估算。
- **Interactive Table / Explorer** — Observable、Parametric Press 的点选联动。

### L4 页面级（正文之外，10 个）

- **TOC + scrollspy**
- **阅读进度**
- **作者卡 / byline**
- **系列 / 上一篇 / 下一篇**
- **相关阅读**
- **分享 / 引用 / 复制链接**
- **订阅 / newsletter / paywall**
- **评论 / reactions**
- **朗读（TTS）**
- **更新记录 / last updated / edit on GitHub**

---

## 3. 收敛矩阵：真正值得关心的 14 个

图例：**✓** 原生或一等公民；**△** 需要组合、插件或主题；**—** 未见。

| 组件                 | Ghost | Notion | WP  | Substack | Medium | 文档平台 | 编辑型 | 你的优先级 |
| -------------------- | ----- | ------ | --- | -------- | ------ | -------- | ------ | ---------- |
| Callout              | ✓     | ✓      | △   | —        | —      | ✓        | ✓      | **P0**     |
| Tabs                 | —     | —      | ✓   | —        | —      | ✓        | ✓      | **P0**     |
| Steps                | —     | △      | △   | —        | △      | ✓        | △      | **P0**     |
| Accordion / Details  | ✓     | ✓      | ✓   | —        | —      | ✓        | △      | **P0**     |
| Card / LinkCard      | ✓     | ✓      | △   | △        | △      | ✓        | △      | P1         |
| Code block           | ✓     | ✓      | ✓   | ✓        | ✓      | ✓        | ✓      | **P0**     |
| Figure               | ✓     | ✓      | ✓   | ✓        | ✓      | △        | ✓      | **P0**     |
| Embed                | ✓     | ✓      | ✓   | ✓        | ✓      | △        | ✓      | P1         |
| Footnote / Sidenote  | ✓     | —      | ✓   | △        | —      | △        | ✓      | P1         |
| Math                 | —     | ✓      | ✓   | ✓        | —      | △        | △      | P1         |
| TOC                  | —     | ✓      | ✓   | —        | —      | ✓        | ✓      | **P0**     |
| FileTree             | —     | —      | —   | —        | —      | ✓        | —      | P1         |
| Timeline / Changelog | —     | —      | —   | —        | —      | ✓        | ✓      | P2         |
| Chart                | —     | —      | —   | ✓        | —      | △        | ✓      | P2         |

> 说明：文档平台的 Math 只有 Mintlify / GitBook 原生，Docusaurus / Starlight 需要插件，故标 △；WordPress 的 TOC 目前是 experimental；Substack 的 footnote 在编辑器 "More" 菜单里，官方帮助页反爬，标为 △。

**矩阵读法**：横着看是「谁有」，竖着看是「这个组件到底是不是通用需求」。凡是只在 1–2 列出现的（FileTree、参数表、paywall、poll），都不是内容组件的通用件，而是平台定位件。

---

## 4. 组件按「读者任务」分，而不是按 UI 分

顶级产品做组件时，想的不是「我们缺一个 Tab」，而是「读者此刻要干什么」。五个任务，对应五组组件：

| 读者任务      | 组件                                                   | 做得最好的                                  |
| ------------- | ------------------------------------------------------ | ------------------------------------------- |
| 决定要不要读  | TLDR、Key takeaways、Prerequisites、阅读时长、系列位置 | overreacted 的五个问题、Stripe 的 "Part of" |
| 不迷路        | TOC、标题锚点、阅读进度、系列、上一篇/下一篇           | 文档平台、Josh、The Pudding                 |
| 跟得上        | Steps、代码块、Tabs、Kbd、FileTree、Callout            | Stripe、Mintlify、Starlight                 |
| 看得见        | Figure、Gallery、Video、Chart、Diagram、Math、Embed    | The Pudding、Josh、Observable               |
| 信得过 / 行动 | 脚注、边注、引用、作者卡、分享、订阅、评论             | Ghost、Substack、NYT 式编辑产品             |

一条经验：**每个任务有 1–2 个组件就够**。缺一个任务，文章就会在某处「断裂」——读者要么迷路，要么跟丢，要么不信。

---

## 5. 平台盘点：证据与差异

### 5.1 发布平台：块是内容，不是布局

**Ghost** — 20+ 张卡：image、gallery（最多 9 图）、bookmark、embed、code、markdown（含脚注）、html、divider、header、button、callout、toggle、audio、video、file、GIF、email、email-cta、call-to-action、paywall（public preview）、signup、product、before-after。
特点：卡片偏「内容」而非「布局」，没有 tabs / columns；**HTML 卡是逃生舱**，可以接任意组件。
来源：[Ghost editor cards](https://ghost.org/help/cards/)

**Notion** — 基础块（page、heading、list、to-do、toggle、quote、callout、divider）、媒体块、数据库视图（table / board / calendar / gallery / list）、500+ 服务嵌入，加上 columns、synced block、TOC、breadcrumbs、equation、template button。
特点：块即数据，布局容器最强；没有 tabs。
来源：[Types of content blocks](https://www.notion.com/help/guides/types-of-content-blocks)、[Columns](https://www.notion.com/help/columns-headings-and-dividers)、[Synced blocks](https://www.notion.com/help/synced-blocks)

**WordPress** — 核心块 100+；已把 **tabs、accordion、footnotes、math** 收进核心，TOC 也以 experimental 形式存在；布局有 group / columns / cover / media-text，页面级有 query loop。
特点：最「全」，也最像一块块乐高；代价是每个块都要自己配样式。
来源：[Core Blocks Reference](https://developer.wordpress.org/block-editor/reference-guides/core-blocks/)

**Substack** — 图片、GIF、视频（上传或录制）、富媒体嵌入、Datawrapper 图表、Polymarket 赔率、LaTeX、poll、paywall。
特点：刻意窄，编辑器不提供自定义 HTML / CSS 块；变现件是原生能力。
来源：[Embed media](https://support.substack.com/hc/en-us/articles/360037832971-How-do-I-embed-media-in-my-post-e-g-images-video-GIFs-)、[Paywall](https://support.substack.com/hc/en-us/articles/4418620510100-Can-I-add-a-free-trial-offer-to-a-paywall-on-my-post)

**Medium** — kicker、drop cap、pull quote、image grid、embed（300+）、code block、TK 提醒。
特点：编辑工艺最强，结构能力最弱；没有 Tabs / Steps / 脚注。
来源：[Story editor](https://help.medium.com/hc/en-us/articles/215194537)、[Images](https://help.medium.com/hc/en-us/articles/215679797)、[Embeds](https://help.medium.com/hc/en-us/articles/214981378)

**交集**：图片/图注、视频、音频、代码块、引用、外链嵌入、按钮/CTA、折叠、paywall/订阅。**这些是「博客」这个词的最低配置。**

### 5.2 文档平台：收敛出的 9 个原语

| 原语             | 作用                 | 代表写法                                     | 差异化机制                                              |
| ---------------- | -------------------- | -------------------------------------------- | ------------------------------------------------------- |
| Callout          | 提示、警告、版本变更 | `<Note>`、`:::note`、`<Aside>`、`{% hint %}` | 类型名各不相同，结构完全一致                            |
| Tabs             | 多语言、多方案切换   | `<Tabs><Tab>`、`<TabItem>`                   | **跨页同步**（Mintlify 默认 sync、Starlight `syncKey`） |
| Steps            | 顺序步骤             | Starlight 包有序列表；Mintlify 显式 `<Step>` | 包 Markdown 列表更受作者欢迎                            |
| Code group       | 同段代码多语言       | `<CodeGroup>`                                | 与 Tabs 同构，只是语义更专                              |
| Cards / CardGrid | 导航、索引           | `<Card title href>`                          | 兼作 landing page 的排版件                              |
| Accordion        | 渐进披露             | `<Accordion>`                                | 与 Tabs 的差别是「同时只看一个」vs「逐个展开」          |
| FileTree         | 目录结构             | `<FileTree>` 包无序列表                      | 纯 CSS，无 JS                                           |
| Parameter table  | API 参数             | `<ParamField>`、Stripe 参数表                | **文档平台独有**，博客没有对应物                        |
| Badge / Update   | 版本、状态、变更     | `<Badge>`、`<Update>`                        | 文档的「时效性」语义                                    |

来源：[Mintlify Components](https://www.mintlify.com/docs/components)、[Docusaurus Admonitions](https://docusaurus.io/docs/markdown-features/admonitions)、[Starlight Asides](https://starlight.astro.build/components/asides/)、[Starlight Steps](https://starlight.astro.build/components/steps/)、[Fumadocs UI](https://fumadocs.dev/docs/ui/components)、[Nextra Callout](https://nextra.site/docs/built-ins/callout)、[GitBook Hint](https://gitbook.com/docs/create-content/blocks/hint)

两条语法路线：**JSX 组件**（Mintlify / Starlight / Nextra / Fumadocs）和**指令式**（Docusaurus `:::`、GitBook `{% %}`）。指令式更短，JSX 可传任意属性；MDX 天然属于前者，但可以用 remark 插件补一条 `:::note` 的捷径。

### 5.3 编辑型产品：每个只有 1–2 个招牌件

- **The Pudding** — 固定图表 + 滚动步骤（scrollytelling）、图内解释性标注、前后对比地图。来源：[scrollytelling 实现](https://pudding.cool/process/how-to-implement-scrollytelling/)、[EU Regions](https://pudding.cool/2019/04/eu-regions/)
- **Stripe** — 语言代码组、客户端/服务端 Tabs、参数表、pull quote、顶部 "Part of" 系列归属。来源：[Accept a payment](https://docs.stripe.com/payments/accept-a-payment)、[Increment: CSS variables](https://increment.com/frontend/a-users-guide-to-css-variables/)
- **Josh W. Comeau** — Code Playground、滑块 + 实时读数、拖拽 demo、时间轴 scrubber、行内边注、标题锚点、Last updated。来源：[Interactive guide to flexbox](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/)、[CSS transitions](https://www.joshwcomeau.com/animation/css-transitions/)
- **overreacted** — TLDR 五个问题、`Side note:` 旁注、带出处的引用、spoiler 挡板。来源：[A Complete Guide to useEffect](https://overreacted.io/a-complete-guide-to-useeffect/)
- **Vercel** — 作者署名行、标题 "Copy link to heading"；**Linear** — 按日期与产品域分组的 changelog；**Raycast** — "The small stuff" / "What's not in yet" 反向清单。来源：[Vercel](https://vercel.com/blog/vercels-response-to-the-nsa-guidance-on-post-quantum-cryptography)、[Linear changelog](https://linear.app/changelog)、[Raycast](https://www.raycast.com/blog/the-new-raycast)
- **Observable / Parametric Press** — 可执行单元格、JPEG 编辑器（改字节即时重解码）、滑块驱动子采样、点选图上像素高亮字节。来源：[Observable hello world](https://observablehq.com/@observablehq/hello-world)、[Unraveling the JPEG](https://parametric.press/issue-01/unraveling-the-jpeg/)

结论：**招牌件是记忆点，标准件是基本盘**。The Pudding 的招牌是 scrollytelling，但它 80% 的正文仍然是图注、引用和段落。

---

## 6. 七个观察

1. **交集是「叙事基础设施」，不是交互。** 图片、代码、引用、表格、嵌入、折叠、CTA——这些在所有平台都出现；交互件反而是少数。
2. **分水岭是变现件与布局件。** Ghost 和 Substack 的差异不在正文，而在 paywall / subscribe / poll；Notion 和 Ghost 的差异在 columns / synced block / database。你的博客不需要这两类。
3. **文档平台收敛出 9 个原语，命名不同、结构相同。** Callout = Aside = hint = Note；Tabs = TabItem = CodeGroup。这说明组件的「名字」不重要，「语义 + 降级」才重要。
4. **编辑型产品靠 1–2 个招牌件，不靠数量。** 30 个组件的博客通常一个都记不住；一个做得极好的 playground 能让人记住整个站。
5. **语法在收敛到「包裹 Markdown」。** Starlight 的 `<Steps>` 包有序列表、Nextra 的 `<Steps>` 包 `###` 标题——作者零成本，组件只负责样式和行为。Fumadocs 的 `<Files>` 走了另一条路（显式 `<Folder>` / `<File>`），换来控制力。前者更可持续。
6. **顶级产品的组件数量是克制的。** Ghost 约 20 张卡，Mintlify 约 30 个组件，Notion 约 30 种块 + 500 个 embed。**embed 不算组件**，它只是 iframe 的白名单。
7. **HTML / 组件逃生舱决定自由度。** Ghost、WordPress 允许 HTML 卡，Substack、Medium 不允许。自由度越高，一致性越难；你的 MDX 天然是逃生舱，所以更需要约束。

---

## 7. 给你的选型

### 7.1 取舍公式

> **频率 × 读者价值 ÷ 维护成本**

三个否决问题：

1. 这个组件会在**至少 3 篇文章**里重复出现吗？
2. Markdown / GFM 能表达吗？能，就不做组件。
3. 没有 JS、没有 CSS、进 RSS、打印出来，它还读得通吗？读不通，就重设计。

### 7.2 P0 / P1 / P2

| 优先级         | 组件                                        | 解决什么                             | 成本                   |
| -------------- | ------------------------------------------- | ------------------------------------ | ---------------------- |
| **P0**         | Callout                                     | 技术文最高频：注意、踩坑、版本差异   | 低，纯 CSS             |
| **P0**         | 代码块外壳（复制 / 语言 / 文件名 / 行高亮） | 代码是技术博客的主内容               | 低，复制按钮是唯一 JS  |
| **P0**         | Steps                                       | 教程、配置、排障步骤                 | 低，包 Markdown 列表   |
| **P0**         | Tabs                                        | 多语言、多方案、多环境               | 中，a11y + 状态        |
| **P0**         | Figure                                      | 图注、版权、宽度、防 CLS             | 低                     |
| **P0**         | Details                                     | 折叠答案、长附录、spoiler            | 极低，原生 `<details>` |
| **P0**         | Kbd                                         | 快捷键、命令                         | 极低                   |
| **P0**         | FileTree                                    | 仓库结构、部署目录                   | 低，纯 CSS             |
| **P0（页面）** | TOC + 锚点                                  | 长文导航；你现在的 INDEX 是空的      | 中，需要 heading id    |
| **P0（页面）** | 系列导航                                    | OpenTelemetry 三篇现在没有系列元数据 | 低，frontmatter        |
| **P0（页面）** | 上一篇 / 下一篇                             | 阅读连续性                           | 低                     |
| P1             | LinkCard                                    | 外部资源、引用文章                   | 中，构建期抓元数据     |
| P1             | Footnote / Aside                            | 旁支说明，不打断正文                 | 中，移动端降级         |
| P1             | Math（KaTeX）                               | 采样、错误预算、公式                 | 低，插件 + CSS         |
| P1             | Timeline                                    | 技术史、版本演进                     | 低，纯 CSS             |
| P1             | Compare（do / don't）                       | 代码对比、方案对比                   | 低                     |
| P2             | Chart                                       | 数据文；优先静态 SVG                 | 中高                   |
| P2             | Gallery                                     | 多图；技术博客低频                   | 低                     |
| P2             | Video / Audio                               | demo、播客；你有 TTS                 | 中                     |
| P2             | Playground / Slider                         | 教学 interactive；维护成本高         | 高                     |
| P2             | Quiz / Poll                                 | 教学互动；需要后端或存储             | 高                     |

**暂时不做**：paywall / subscribe（没有商业模式）、参数表（不是文档站）、独立 TLDR 组件（你的 `summary` 已经在做这件事）、每个 Callout 变体一个组件（用 `type` 枚举）、自研富文本编辑器。

### 7.3 P0 的 MDX API 草案

**注册表**（把 `post-mdx.tsx` 里的内联映射提出来，模块级常量，避免每次 render 重建导致代码块重挂载）：

```tsx
// src/features/posts/components/mdx/index.tsx
import type { MDXComponents } from 'mdx/types'

export const mdxComponents: MDXComponents = {
  Callout,
  Steps,
  Tabs,
  Tab,
  Figure,
  FileTree,
  Kbd,
  Details,
  pre: CodeBlock,
  table: ScrollTable,
}
```

**Callout** — children 里继续写 Markdown：

```mdx
<Callout type="warning" title="注意">

采样率是**父级**决定的，子级只继承。

</Callout>
```

```tsx
export function Callout({ type = 'note', title, children }: CalloutProps) {
  const labels = useMdxLabels() // 由 PostMdx 的 locale provider 提供
  return (
    <aside className={`mz-callout mz-callout--${type}`} role="note" aria-label={title ?? labels.callout[type]}>
      {title ? <p className="mz-callout__title">{title}</p> : null}
      <div className="mz-callout__body">{children}</div>
    </aside>
  )
}
```

默认标签（「注意 / 提示 / 警告」）从 `PostMdx` 注入的 locale context 里取，不要在组件里写死中英文。

**Steps** — 包住有序列表，零 JS，SEO 友好：

```mdx
<Steps>

1. 安装依赖：`pnpm add @opentelemetry/sdk-node`
2. 在入口文件初始化 SDK
3. 用 `OTEL_EXPORTER_OTLP_ENDPOINT` 指向 collector

</Steps>
```

CSS 用 counter 画步骤号即可，组件本体只是 `<div className="mz-steps">{children}</div>`。

**Tabs** — 推荐直接用 Radix Tabs（键盘、ARIA 都现成），MDX 侧保持声明式：

```mdx
<Tabs items={['npm', 'pnpm', 'yarn']}>
  <Tab>...</Tab>
  <Tab>...</Tab>
  <Tab>...</Tab>
</Tabs>
```

关键约束：**所有面板都 SSR 输出**，非激活面板用 `hidden` 而不是不渲染（Radix 需要 `forceMount`）；否则无 JS、RSS、打印都只剩第一屏。

**Figure** — 强制 `width` / `height`，从类型上消灭 CLS：

```mdx
<Figure
  src="/images/otel-span-tree.webp"
  width={1280}
  height={720}
  alt="一次下单请求的 Span 树"
  caption="父子 Span 通过 trace_id / span_id 关联"
/>
```

**Details / Kbd / FileTree** — 都是原生语义 + CSS：

```mdx
<Details title="参考答案">

把采样率理解为「父级决定、子级继承」……

</Details>

<FileTree>

- apps/web/src/
- packages/
- deploy/

</FileTree>

按 <Kbd>⌘</Kbd> + <Kbd>K</Kbd> 打开搜索。
```

### 7.4 页面级三件套

**TOC**：你现在的 `<aside>` 里 `INDEX` 只有一条返回链接。最省事的做法是在 `generate-mdx.mjs` 里顺手导出 headings：

```ts
// 生成 TSX 时前置一行
export const headings = [{ depth: 2, id: '可观测性是什么', text: '可观测性是什么' }, ...]
```

这样 `getMdxModule()` 拿到的模块自带 headings，SSR 直接渲染 TOC，客户端只加 IntersectionObserver 做 scrollspy。前提是补 `rehype-slug`——你现在的编译链只有 remark-frontmatter、remark-gfm、rehype-pretty-code，**标题没有 id**。

**系列**：frontmatter 加两个字段，页面按 `series` 分组：

```yaml
series: opentelemetry
seriesOrder: 1
```

**上一篇 / 下一篇**：从已排序的文章列表里取相邻项即可，不需要组件。

### 7.5 你的栈上的四个具体注意点

1. **你的应用没有启用 RSC，所以 `'use client'` 不是有效边界。** TanStack Start 是常规 SSR + hydration；真正的边界是 `lazy()` + `<Suspense>`，以及「只在 effect 里碰浏览器 API」。
2. **重组件继续 lazy。** Mermaid 已经是客户端组件；Chart、Playground 同理，不要静态 import 进 MDX 映射。
3. **代码块别重复造轮子。** `rehype-pretty-code` 已经支持 `title="path"`、`{1,3-4}` 行高亮、diff；你需要补的只是复制按钮和容器样式。
4. **i18n 走 context。** `PostMdx` 已经知道 `locale`，包一层 provider，Callout / Tabs / Details 的默认标签从 messages 里取。

---

## 8. 组件契约：上线前必须回答的 8 个问题

| 检查项          | 问题                               | 失败的样子                         | 最低要求                                   |
| --------------- | ---------------------------------- | ---------------------------------- | ------------------------------------------ |
| 无 JS           | 禁用 JS 后还能读吗？               | Tabs 只剩第一屏；Chart 一片空白    | 所有面板 SSR 输出；图表有表格兜底          |
| RSS / 邮件      | 脱离站点样式还读得通吗？           | 组件是 JS 组件，RSS 里直接消失     | 另建 HTML 管线，不复用组件树               |
| 打印            | 打印出来还像一篇文章吗？           | 深色背景、按钮、折叠内容丢失       | `@media print` 展开 details、去背景        |
| 暗色            | 图、表、代码在深色下可读吗？       | 白底截图刺眼、Mermaid 主题不跟     | 双主题 CSS 变量、图片用 `<picture>`        |
| 窄屏            | 390px 宽还成立吗？                 | Tabs 溢出、表格撑破、图注挤压      | 横向滚动容器、Tabs 可换行                  |
| i18n            | 组件里有没有写死中文？             | 英文站出现「注意」                 | 标签走 props / context                     |
| a11y            | 键盘能操作吗？读屏知道这是什么吗？ | `div` + `onClick`，无 role、无焦点 | APG Tabs / Accordion；`aria-live` 复制反馈 |
| CLS / hydration | 加载时会跳吗？会闪吗？             | 图片无尺寸、首屏读 `window`        | 强制 width/height；状态进 effect           |

**三条 API 规则**：

1. **children 放 Markdown，props 只放枚举和开关。** 不要把整段正文塞进 `content` 字符串。
2. **复合组件自动编号 / 索引。** 作者不写 `index={1}`；Steps 用 CSS counter，Tabs 用 children 顺序。
3. **能用 Markdown 表达就不造组件。** 表格、脚注、任务列表、引用已经有 GFM 语法；组件只解决 Markdown 做不到的「语义 + 结构 + 交互」。

---

## 9. 落地顺序

1. **地基**：补 `rehype-slug` + `rehype-autolink-headings`；生成 headings；TOC；代码复制；把 `components` 提到模块级。
2. **正文 P0**：Callout → Steps → Figure → Details → Kbd → FileTree → Tabs。
3. **导航**：series frontmatter、系列导航、上一篇/下一篇。
4. **增强**：LinkCard、Aside / 脚注、Math、Timeline、Compare。
5. **停手**：Chart、Playground、Scrollytelling 等「有一篇文章真的需要」再做。

一条 dogfood 规则：**每个组件上线时，必须有一篇文章真的用它；30 天内没有第二篇使用，就删掉。** 组件不是资产，是负债——每一个都要被维护、被翻译、被打印、被 RSS 吞进去。

---

## 10. 参考来源

**发布平台**

- [Ghost editor cards](https://ghost.org/help/cards/)
- [Notion: Types of content blocks](https://www.notion.com/help/guides/types-of-content-blocks)
- [WordPress Core Blocks Reference](https://developer.wordpress.org/block-editor/reference-guides/core-blocks/)
- [Substack: Embed media](https://support.substack.com/hc/en-us/articles/360037832971-How-do-I-embed-media-in-my-post-e-g-images-video-GIFs-)
- [Medium: Story editor](https://help.medium.com/hc/en-us/articles/215194537)

**文档平台**

- [Mintlify Components](https://www.mintlify.com/docs/components)
- [Docusaurus Admonitions](https://docusaurus.io/docs/markdown-features/admonitions)
- [Starlight: Asides](https://starlight.astro.build/components/asides/) / [Steps](https://starlight.astro.build/components/steps/) / [FileTree](https://starlight.astro.build/components/file-tree/)
- [Fumadocs UI](https://fumadocs.dev/docs/ui/components)
- [Nextra Callout](https://nextra.site/docs/built-ins/callout)
- [GitBook Hint](https://gitbook.com/docs/create-content/blocks/hint)
- [Stripe API reference](https://docs.stripe.com/api/charges/create)

**编辑型**

- [The Pudding: scrollytelling](https://pudding.cool/process/how-to-implement-scrollytelling/)
- [Josh W. Comeau: flexbox](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/)
- [overreacted: useEffect](https://overreacted.io/a-complete-guide-to-useeffect/)
- [Linear changelog](https://linear.app/changelog)
- [Raycast blog](https://www.raycast.com/blog/the-new-raycast)
- [Parametric Press: Unraveling the JPEG](https://parametric.press/issue-01/unraveling-the-jpeg/)

**工程**

- [mdxcn](https://www.mdxcn.dev/) · [shadcn mdx-components](https://github.com/shadcn-ui/ui/blob/main/apps/v4/mdx-components.tsx)
- [rehype-pretty-code](https://rehype-pretty.pages.dev/) · [rehype-slug](https://github.com/rehypejs/rehype-slug) · [rehype-autolink-headings](https://github.com/rehypejs/rehype-autolink-headings)
- [remark-gfm](https://github.com/remarkjs/remark-gfm) · [remark-math](https://github.com/remarkjs/remark-math)
- [Radix Tabs](https://www.radix-ui.com/primitives/docs/components/tabs) · [APG Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) · [APG Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)
- [TanStack Start: RSC comparison](https://tanstack.com/start/latest/docs/framework/react/comparison)
- [@tailwindcss/typography](https://github.com/tailwindlabs/tailwindcss-typography)
