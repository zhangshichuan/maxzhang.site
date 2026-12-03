import type { ReactNode } from 'react'
import { localizePath } from '@/i18n/routing'
import { Link, useLocale } from '@/src/i18n/client'
import {
  Callout,
  Compare,
  CompareItem,
  Details,
  Figure,
  LinkCard,
  Stat,
  Stats,
  Steps,
  Tab,
  Tabs,
  Takeaways,
  Term,
  Timeline,
  TimelineItem,
} from '@/src/shared/components/mdx'
import ComponentMap from '../component-map.svg'

const zh = {
  kicker: '实验室 / 组件陈列',
  title: '把长文写得更好读',
  intro: '这页不是文章，是十一个 MDX 内容组件的交互样本。它们由 PostMdx 注入，写文章时直接使用标签，不需要 import。',
  meta: ['2026.12', '约 6 分钟', 'Night Instrument'],
  indexLabel: '本页组件',
  callout: {
    heading: 'Callout',
    lead: '补充说明、产品判断和失败模式。四种语气共用同一条视觉规则，只改变强调色和标签。',
    noteTitle: '为什么是组件',
    noteBody: 'Markdown 引用块只能表达“这是引用”，无法区分说明、提示、警告和危险。Callout 把语气变成结构。',
    tipBody: '在 MDX 里直接写 <Callout>，不需要 import。标签会自动跟随当前语言。',
    warningTitle: '不要把 Demo 当验证',
    warningBody: '组件让文章更好读，但不能替代真实数据。可行性验证看的是真实分布上的失败率。',
    dangerTitle: '不要嵌套交互组件',
    dangerBody: 'Tabs 里放 Figure，Details 里放 Tabs，键盘和焦点会变得不可预测。交互组件只放在正文层级。',
  },
  takeaways: {
    heading: 'Takeaways',
    lead: '适合放在开头或结尾，收束读者真正需要记住的结论。',
    title: '这页想说明什么',
    items: [
      '十一个组件覆盖长文里最常见的结构需求。',
      '组件只放大信息层级，不替代文章本身的判断。',
      '标签跟随中英文自动切换，视觉始终属于 Night Instrument。',
      '所有交互都支持键盘，并尊重减少动态效果设置。',
    ],
  },
  steps: {
    heading: 'Steps',
    lead: '把过程写成可扫描的顺序。每一步只放一个动作，嵌套列表仍属于当前步骤。',
    items: [
      { title: '先写正文，找出真正需要结构的地方。', body: '不要为了用组件而用组件。' },
      { title: '选择最小的组件。', body: '一个 Callout 能说清，就不要用 Tabs。' },
      {
        title: '在 MDX 里直接使用。',
        body: '前后留空行，尤其是列表。',
        nested: ['列表前留空行', '列表后留空行', '否则 Prettier 会压平'],
      },
      { title: '用 lint 和 build 验证。', body: 'pnpm lint 只检查，pnpm format 才写文件。' },
    ],
  },
  tabs: {
    heading: 'Tabs',
    lead: '用于同一内容的等价表示：包管理器命令、前后配置、不同语言版本。读者一次只需要看一个。',
    label: '包管理器命令',
    panels: [
      { label: 'pnpm', code: 'pnpm lint\npnpm test\npnpm build' },
      { label: 'npm', code: 'npm run lint\nnpm test\nnpm run build' },
      { label: 'yarn', code: 'yarn lint\nyarn test\nyarn build' },
    ],
    note: '← → Home End 可切换标签页。',
  },
  compare: {
    heading: 'Compare',
    lead: '当对比本身就是重点时，把两个或三个选项并排放在一起。',
    items: [
      {
        label: 'Baseline',
        title: 'Markdown 列表',
        tone: 'neutral' as const,
        body: '适合并列信息，但没有边界、编号或语气。',
      },
      {
        label: 'Single note',
        title: 'Callout',
        tone: 'mint' as const,
        body: '补充一个判断。读者可以跳过，不会打断主线。',
      },
      {
        label: 'Summary',
        title: 'Takeaways',
        tone: 'amber' as const,
        body: '收束全文结论。适合放在开头或结尾。',
      },
    ],
    caption: '并排对比只用于定性差异；四个以上的数值请用表格。',
  },
  timeline: {
    heading: 'Timeline',
    lead: '当顺序本身携带信息时，用时间线而不是列表。',
    items: [
      {
        date: '2026.11',
        title: '调研',
        body: '对照 Docusaurus 与 Starlight，排除只服务文档站的组件。',
      },
      {
        date: '2026.11',
        title: '设计',
        body: '确定十一个组件族，并映射到 Night Instrument 的细线与等宽标签。',
      },
      {
        date: '2026.12',
        title: '实现',
        body: '组件、双语标签、样式、作者文档和回归测试一起落地。',
      },
      {
        date: '2026.12',
        title: '加固',
        body: 'lint-staged 只处理暂存文件，MDX 生成器拦截被压平的列表。',
      },
    ],
    caption: '日期为设计与实现阶段，不是发布时间。',
  },
  stats: {
    heading: 'Stats',
    lead: '两三个数字能说明问题时就别用表格。数字必须带来源或口径。',
    items: [
      { value: '11', label: '组件族', note: '覆盖常见长文结构' },
      { value: '4', label: 'Callout 语气', note: 'note / tip / warning / danger' },
      { value: '7', label: '回归测试', note: '内容、交互与可访问性' },
      { value: '2', label: '语言', note: '中文 / English' },
    ],
    caption: '数字来自当前实现，新增组件后需要同步更新。',
  },
  figure: {
    heading: 'Figure',
    lead: '图片需要说明、来源和全尺寸查看。点击图片打开原生 dialog 灯箱。',
    caption: '十一个组件族组成的文章结构工具箱。',
    credit: 'Night Instrument / 2026',
  },
  details: {
    heading: 'Details',
    lead: '把可选深度折叠起来：精确计算、边界情况、常见问题。不要隐藏核心论点的唯一解释。',
    first: {
      title: '为什么没有 FileTree / Badge / Icon？',
      body: '这些是文档站组件，不是长文组件。这个站写的是产品与技术文章，需要的是论证结构，不是 API 目录。',
    },
    second: {
      title: 'Markdown 列表为什么要留空行？',
      body: 'Prettier 会把紧贴 JSX 标签的列表压成一个段落。构建脚本会检测这种形状并直接失败，提示你补空行。',
      code: '<Takeaways>\n\n- first point\n- second point\n\n</Takeaways>',
    },
  },
  term: {
    heading: 'Term',
    lead: '行内术语解释。它不打断句子，定义对屏幕阅读器始终可见。',
    before: '把上下文窗口想成一个',
    word: '预算',
    after: '，而不是一个可以无限塞东西的桶。',
    note: '模型一次请求里能引用的全部文本，包括系统提示、工具定义、历史、检索内容和输出预留。',
  },
  linkCard: {
    heading: 'LinkCard',
    lead: '给一篇值得继续读的长文一个入口。普通行内链接仍应留在句子里。',
    external: {
      meta: 'Reference',
      title: 'MDX 官方文档',
      body: 'JSX in Markdown 的语法与编译选项。',
    },
    internal: {
      meta: 'Writing',
      title: '回到文章列表',
      body: '看看这些组件在真实长文里的用法。',
    },
  },
  outro: '这些组件不是模板，是写作时的工具箱。先用正文判断哪里需要结构，再选最小的组件。',
  back: '返回文章列表',
}

const en: typeof zh = {
  kicker: 'Lab / Component gallery',
  title: 'Make long essays easier to read',
  intro:
    'This is not an article. It is an interactive sample of eleven MDX content components. PostMdx injects them, so articles use the tags without imports.',
  meta: ['2026.12', '6 min read', 'Night Instrument'],
  indexLabel: 'On this page',
  callout: {
    heading: 'Callout',
    lead: 'Caveats, product judgments, and failure modes. Four tones share one visual rule; only the accent and label change.',
    noteTitle: 'Why a component',
    noteBody:
      'A Markdown blockquote only says “this is a quote.” It cannot distinguish note, tip, warning, and danger. Callout turns tone into structure.',
    tipBody: 'Write <Callout> directly in MDX. No import is needed, and labels follow the current locale.',
    warningTitle: 'Do not mistake a demo for validation',
    warningBody:
      'Components make an essay easier to read, but they cannot replace real data. Validation is about failure rates on the real distribution.',
    dangerTitle: 'Do not nest interactive components',
    dangerBody:
      'Figure inside Tabs, or Tabs inside Details, makes keyboard and focus behavior unpredictable. Keep interaction at the article level.',
  },
  takeaways: {
    heading: 'Takeaways',
    lead: 'Best at the start or end of an article, collecting the conclusions a reader should keep.',
    title: 'What this page shows',
    items: [
      'Eleven components cover the most common structures in long essays.',
      'Components amplify hierarchy; they do not replace the argument.',
      'Labels switch between Chinese and English while the visual system stays Night Instrument.',
      'Every interaction supports the keyboard and respects reduced motion.',
    ],
  },
  steps: {
    heading: 'Steps',
    lead: 'Turn a process into a scan-able sequence. One action per step; nested lists stay inside the current step.',
    items: [
      {
        title: 'Write the prose first, then find where structure is needed.',
        body: 'Do not use a component just to use one.',
      },
      { title: 'Choose the smallest component.', body: 'If one Callout says it, do not reach for Tabs.' },
      {
        title: 'Use it directly in MDX.',
        body: 'Leave blank lines around it, especially around lists.',
        nested: ['Blank line before the list', 'Blank line after the list', 'Otherwise Prettier collapses it'],
      },
      { title: 'Verify with lint and build.', body: 'pnpm lint only checks; pnpm format writes files.' },
    ],
  },
  tabs: {
    heading: 'Tabs',
    lead: 'For equivalent representations of the same content: package-manager commands, before/after config, or language variants.',
    label: 'Package manager commands',
    panels: [
      { label: 'pnpm', code: 'pnpm lint\npnpm test\npnpm build' },
      { label: 'npm', code: 'npm run lint\nnpm test\nnpm run build' },
      { label: 'yarn', code: 'yarn lint\nyarn test\nyarn build' },
    ],
    note: 'Arrow keys, Home, and End switch tabs.',
  },
  compare: {
    heading: 'Compare',
    lead: 'When the contrast itself is the point, place two or three alternatives side by side.',
    items: [
      {
        label: 'Baseline',
        title: 'Markdown list',
        tone: 'neutral' as const,
        body: 'Good for parallel items, but it has no boundary, numbering, or tone.',
      },
      {
        label: 'Single note',
        title: 'Callout',
        tone: 'mint' as const,
        body: 'Adds one judgment. Readers can skip it without losing the main thread.',
      },
      {
        label: 'Summary',
        title: 'Takeaways',
        tone: 'amber' as const,
        body: 'Collects the conclusions. Best at the start or end.',
      },
    ],
    caption: 'Use side-by-side contrast for qualitative differences; use a table for four or more numeric rows.',
  },
  timeline: {
    heading: 'Timeline',
    lead: 'When the order carries meaning, use a timeline instead of a list.',
    items: [
      {
        date: '2026.11',
        title: 'Research',
        body: 'Compared Docusaurus and Starlight, then excluded components that only serve documentation sites.',
      },
      {
        date: '2026.11',
        title: 'Design',
        body: 'Defined eleven component families and mapped them to Night Instrument hairlines and mono labels.',
      },
      {
        date: '2026.12',
        title: 'Build',
        body: 'Shipped components, bilingual labels, styles, authoring docs, and regression tests together.',
      },
      {
        date: '2026.12',
        title: 'Harden',
        body: 'lint-staged now touches only staged files, and the MDX generator rejects collapsed lists.',
      },
    ],
    caption: 'Dates mark design and implementation stages, not publication.',
  },
  stats: {
    heading: 'Stats',
    lead: 'When two or three numbers make the point, skip the table. Every number needs a source or a definition.',
    items: [
      { value: '11', label: 'Families', note: 'Common long-form structures' },
      { value: '4', label: 'Callout tones', note: 'note / tip / warning / danger' },
      { value: '7', label: 'Regression tests', note: 'Content, interaction, accessibility' },
      { value: '2', label: 'Locales', note: 'Chinese / English' },
    ],
    caption: 'Numbers describe the current implementation; update them when components change.',
  },
  figure: {
    heading: 'Figure',
    lead: 'An image needs a caption, a source, and a full-size view. Click to open the native dialog lightbox.',
    caption: 'A structural toolbox made of eleven component families.',
    credit: 'Night Instrument / 2026',
  },
  details: {
    heading: 'Details',
    lead: 'Collapse optional depth: exact calculations, edge cases, FAQs. Never hide the only explanation of a core claim.',
    first: {
      title: 'Why no FileTree / Badge / Icon?',
      body: 'Those are documentation-site components, not essay components. This site publishes product and engineering essays; it needs argument structure, not an API directory.',
    },
    second: {
      title: 'Why do Markdown lists need blank lines?',
      body: 'Prettier collapses a list that touches a JSX tag into one paragraph. The build script detects that shape and fails with a hint to add blank lines.',
      code: '<Takeaways>\n\n- first point\n- second point\n\n</Takeaways>',
    },
  },
  term: {
    heading: 'Term',
    lead: 'An inline glossary definition. It does not interrupt the sentence, and the note is always available to screen readers.',
    before: 'Think of the context window as a',
    word: 'budget',
    after: ', not a bucket that can hold anything.',
    note: 'All the text a model can reference in one request: system prompt, tool definitions, history, retrieved context, and the output reserve.',
  },
  linkCard: {
    heading: 'LinkCard',
    lead: 'Give a substantial follow-up reading a clear entry point. Ordinary inline links should stay in the sentence.',
    external: {
      meta: 'Reference',
      title: 'MDX documentation',
      body: 'Syntax and compiler options for JSX in Markdown.',
    },
    internal: {
      meta: 'Writing',
      title: 'Back to the writing index',
      body: 'See how these components behave inside real essays.',
    },
  },
  outro:
    'These components are a toolbox, not a template. Let the prose decide where structure is needed, then reach for the smallest component.',
  back: 'Back to writing',
}

function SectionLead({ children }: { children: ReactNode }) {
  return <p>{children}</p>
}

const demoComponents = [
  { label: 'Callout', id: 'callout' },
  { label: 'Takeaways', id: 'takeaways' },
  { label: 'Steps', id: 'steps' },
  { label: 'Tabs', id: 'tabs' },
  { label: 'Compare', id: 'compare' },
  { label: 'Timeline', id: 'timeline' },
  { label: 'Stats', id: 'stats' },
  { label: 'Figure', id: 'figure' },
  { label: 'Details', id: 'details' },
  { label: 'Term', id: 'term' },
  { label: 'LinkCard', id: 'link-card' },
] as const

/**
 * A single-page gallery for the eleven MDX content components.
 *
 * The page is intentionally not linked from the site navigation. It exists
 * for design review and for checking the components in both locales and both
 * themes without publishing a demo article to the writing index.
 */
export function MdxDemoPage() {
  const locale = useLocale()
  const t = locale === 'zh' ? zh : en
  const writingHref = localizePath('/posts', locale)

  return (
    <div className="ni-page ni-article">
      <article>
        <header className="ni-article-head">
          <div className="ni-article-kicker">
            <span>{t.kicker}</span>
            <span>11 families</span>
          </div>
          <h1 className="ni-article-title">{t.title}</h1>
          <div className="ni-article-meta-row">
            <div className="ni-article-meta">
              {t.meta.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </header>

        <div className="ni-prose">
          <p>{t.intro}</p>
          <nav aria-label={t.indexLabel}>
            <strong>{t.indexLabel}:</strong>{' '}
            {demoComponents.map((component, index) => (
              <span key={component.id}>
                {index > 0 ? ' / ' : null}
                <a href={`#${component.id}`}>{component.label}</a>
              </span>
            ))}
          </nav>

          <h2 id="callout">{t.callout.heading}</h2>
          <SectionLead>{t.callout.lead}</SectionLead>
          <Callout type="note" title={t.callout.noteTitle}>
            <p>{t.callout.noteBody}</p>
          </Callout>
          <Callout type="tip">
            <p>{t.callout.tipBody}</p>
          </Callout>
          <Callout type="warning" title={t.callout.warningTitle}>
            <p>{t.callout.warningBody}</p>
          </Callout>
          <Callout type="danger" title={t.callout.dangerTitle}>
            <p>{t.callout.dangerBody}</p>
          </Callout>

          <h2 id="takeaways">{t.takeaways.heading}</h2>
          <SectionLead>{t.takeaways.lead}</SectionLead>
          <Takeaways title={t.takeaways.title}>
            <ul>
              {t.takeaways.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Takeaways>

          <h2 id="steps">{t.steps.heading}</h2>
          <SectionLead>{t.steps.lead}</SectionLead>
          <Steps>
            <ol>
              {t.steps.items.map((item) => (
                <li key={item.title}>
                  <p>
                    <strong>{item.title}</strong> {item.body}
                  </p>
                  {'nested' in item && item.nested ? (
                    <ul>
                      {item.nested.map((nested) => (
                        <li key={nested}>{nested}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
          </Steps>

          <h2 id="tabs">{t.tabs.heading}</h2>
          <SectionLead>{t.tabs.lead}</SectionLead>
          <Tabs label={t.tabs.label}>
            {t.tabs.panels.map((panel) => (
              <Tab key={panel.label} label={panel.label}>
                <pre>
                  <code>{panel.code}</code>
                </pre>
              </Tab>
            ))}
          </Tabs>
          <p>{t.tabs.note}</p>

          <h2 id="compare">{t.compare.heading}</h2>
          <SectionLead>{t.compare.lead}</SectionLead>
          <Compare caption={t.compare.caption}>
            {t.compare.items.map((item) => (
              <CompareItem key={item.title} label={item.label} title={item.title} tone={item.tone}>
                <p>{item.body}</p>
              </CompareItem>
            ))}
          </Compare>

          <h2 id="timeline">{t.timeline.heading}</h2>
          <SectionLead>{t.timeline.lead}</SectionLead>
          <Timeline caption={t.timeline.caption}>
            {t.timeline.items.map((item) => (
              <TimelineItem key={`${item.date}-${item.title}`} date={item.date} title={item.title}>
                <p>{item.body}</p>
              </TimelineItem>
            ))}
          </Timeline>

          <h2 id="stats">{t.stats.heading}</h2>
          <SectionLead>{t.stats.lead}</SectionLead>
          <Stats caption={t.stats.caption}>
            {t.stats.items.map((item) => (
              <Stat key={item.label} value={item.value} label={item.label} note={item.note} />
            ))}
          </Stats>

          <h2 id="figure">{t.figure.heading}</h2>
          <SectionLead>{t.figure.lead}</SectionLead>
          <Figure
            src={ComponentMap}
            alt={t.figure.caption}
            caption={t.figure.caption}
            credit={t.figure.credit}
            width={1200}
            height={675}
          />

          <h2 id="details">{t.details.heading}</h2>
          <SectionLead>{t.details.lead}</SectionLead>
          <Details title={t.details.first.title}>
            <p>{t.details.first.body}</p>
          </Details>
          <Details title={t.details.second.title} defaultOpen>
            <p>{t.details.second.body}</p>
            <pre>
              <code>{t.details.second.code}</code>
            </pre>
          </Details>

          <h2 id="term">{t.term.heading}</h2>
          <SectionLead>{t.term.lead}</SectionLead>
          <p>
            {t.term.before}
            <Term note={t.term.note}>{t.term.word}</Term>
            {t.term.after}
          </p>

          <h2 id="link-card">{t.linkCard.heading}</h2>
          <SectionLead>{t.linkCard.lead}</SectionLead>
          <LinkCard
            href="https://mdxjs.com/docs/"
            meta={t.linkCard.external.meta}
            title={t.linkCard.external.title}
            description={t.linkCard.external.body}
          />
          <LinkCard
            href={writingHref}
            meta={t.linkCard.internal.meta}
            title={t.linkCard.internal.title}
            description={t.linkCard.internal.body}
          />

          <hr />
          <p>{t.outro}</p>
          <p>
            <Link href="/posts">{t.back}</Link>
          </p>
        </div>
      </article>
    </div>
  )
}
