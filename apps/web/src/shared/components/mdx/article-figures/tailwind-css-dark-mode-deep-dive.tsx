import { ArrowDefs, FigureFrame, SvgArrow, tr, type FigureLang } from './frame'

/**
 * Article figures for tailwind-css-dark-mode-deep-dive.
 *
 * 1. TailwindThemeTokenLayersFigure — primitive, semantic and component token layers, their downward references, naming and quantity controls, and forbidden cross-layer references.
 * 2. TailwindThemeBoundaryFigure — the scale × change-frequency crossover between dark: overrides and token layering, plus four qualitative boundary conditions.
 */

export function TailwindThemeTokenLayersFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '令牌分层',
      title: '三层令牌只向下引用：从原始值到语义令牌，再到组件令牌',
      label:
        '三层令牌引用图：底层原始值放在 :root，不随主题变化也不生成工具类；中层语义令牌在 :root 与 data-theme=dark 下映射到不同原始值，并经 @theme inline 暴露成语义工具类；顶层组件令牌引用语义令牌，仅在组件内部生效；右侧列出命名规则、作者建议的数量区间与禁止的跨层引用',
      caption:
        '箭头只向下：原始值不随主题变化，放在 :root 而不进入 Tailwind 颜色命名空间；语义令牌用同一组用途名在亮暗两套主题下指向不同原始值，经 @theme inline 生成 bg-surface 等工具类；组件令牌引用语义令牌，只处理单个组件的差异。右侧同时给出命名（用途 + 变体）、作者建议值（色板 11 档、后台 30–50 个语义令牌、每组件 3–5 个组件令牌）以及会破坏主题切换的跨层引用。图中的亮暗映射为示意值。',
      topNote: '✓ 允许的引用方向：只向下',
      layer3Tag: '03 / 组件层',
      layer3Title: '组件令牌',
      layer3Note: '每个组件 3–5 个',
      layer2Tag: '02 / 语义层',
      layer2Title: '语义令牌',
      layer2Note: ['随主题变化', '引用原始值', '暴露成语义工具类'],
      layer1Tag: '01 / 原始值层',
      layer1Title: '原始值',
      layer1Note: ['不随主题变化', '不生成工具类', '放在 :root'],
      lightHead: ':root',
      darkHead: "[data-theme='dark']",
      lightRows: ['--surface → var(--gray-0)', '--action → var(--blue-500)'],
      darkRows: ['--surface → var(--gray-1000)', '--action → var(--blue-600)'],
      themeRows: ['@theme inline → bg-surface', 'text-ink · border-line-strong'],
      primitiveChips: ['--blue-50 … --blue-950', '--gray-0 … --gray-1000'],
      rampLeft: '50',
      rampRight: '950',
      rampNote: '常见 11 档（作者建议）',
      namingHead: '命名：用途 + 变体',
      namingGood: ['✓ --surface · --surface-raised', '✓ --text-muted · --border-strong'],
      namingBad: [
        '✗ --primary-color-2：无用途，改色靠记忆',
        '✗ --c1 / --bg2：搜索难追踪引用',
        '✗ --text-dark：暗色下指向浅色文字',
      ],
      quantityHead: '数量控制（作者建议值）',
      quantityLines: [
        '色板 11 档：50 → 950',
        '语义：营销页 ≈10 个 · 后台 30–50 个',
        '组件：每个组件 3–5 个',
        '超出范围先查重复角色与混层',
      ],
      forbiddenHead: '禁止的跨层引用',
      forbidden1: '✗ 组件令牌引用原始色板',
      forbiddenCode: '--button-primary-bg: var(--blue-500)',
      forbidden2: '✗ 语义令牌引用组件令牌（循环依赖）',
      forbidden3: '✗ 组件直接用 bg-blue-500 或字面色值',
      effectLines: ['后果：主题切换变成追踪最终值，', '排查分不清值来自主题覆盖、语义映射还是组件变量'],
      impactLines: ['改语义层：波及所有引用该令牌的组件', '改组件层：只影响单个组件'],
    },
    {
      kicker: 'Token layers',
      title: 'Three token layers reference downward only: primitives to semantic to component',
      label:
        'Three-layer token reference diagram: primitives live in :root, do not change with the theme and generate no utility classes; semantic tokens map to different primitives under :root and data-theme=dark and are exposed as semantic utilities via @theme inline; component tokens reference semantic tokens and act only inside a component; the right column lists naming rules, suggested quantity ranges, and forbidden cross-layer references',
      caption:
        'Arrows point downward only: primitives do not change with the theme and stay in :root without entering Tailwind’s color namespace; semantic tokens use one set of usage names to point at different primitives in light and dark and generate utilities such as bg-surface via @theme inline; component tokens reference semantic tokens and handle only single-component differences. The right column gives naming (usage + variant), author-suggested quantities (11 palette steps, 30–50 semantic tokens for a back office, 3–5 component tokens per component), and the cross-layer references that break theme switching. The light and dark mappings shown are illustrative.',
      topNote: '✓ ALLOWED REFERENCES: DOWNWARD ONLY',
      layer3Tag: '03 / COMPONENT',
      layer3Title: 'Component',
      layer3Note: '3–5 per component',
      layer2Tag: '02 / SEMANTIC',
      layer2Title: 'Semantic tokens',
      layer2Note: ['changes by theme', 'reads primitives', 'exposed as utilities'],
      layer1Tag: '01 / PRIMITIVE',
      layer1Title: 'Primitives',
      layer1Note: ['fixed across themes', 'no utility classes', 'kept in :root'],
      lightHead: ':root',
      darkHead: "[data-theme='dark']",
      lightRows: ['--surface → var(--gray-0)', '--action → var(--blue-500)'],
      darkRows: ['--surface → var(--gray-1000)', '--action → var(--blue-600)'],
      themeRows: ['@theme inline → bg-surface', 'text-ink · border-line-strong'],
      primitiveChips: ['--blue-50 … --blue-950', '--gray-0 … --gray-1000'],
      rampLeft: '50',
      rampRight: '950',
      rampNote: 'common 11 steps (suggested)',
      namingHead: 'NAMING: USAGE + VARIANT',
      namingGood: ['✓ --surface · --surface-raised', '✓ --text-muted · --border-strong'],
      namingBad: [
        '✗ --primary-color-2: no usage, relies on memory',
        '✗ --c1 / --bg2: hard to trace by search',
        '✗ --text-dark: light text in dark mode',
      ],
      quantityHead: "QUANTITY (AUTHOR'S SUGGESTIONS)",
      quantityLines: [
        'palette: 11 steps, 50 → 950',
        'semantic: ≈10 marketing · 30–50 back office',
        'component: 3–5 per component',
        'beyond range: check duplicates and mixed layers',
      ],
      forbiddenHead: 'FORBIDDEN CROSS-LAYER REFERENCES',
      forbidden1: '✗ component token → primitive',
      forbiddenCode: '--button-primary-bg: var(--blue-500)',
      forbidden2: '✗ semantic → component (circular)',
      forbidden3: '✗ component uses bg-blue-500 / literal',
      effectLines: [
        'Effect: switching means tracing the final value,',
        'and debugging cannot tell override from mapping.',
      ],
      impactLines: ['semantic edit hits every consumer;', 'component edit hits one component'],
    },
  )

  const chips3 = [
    { x: 140, w: 140, text: '--button-primary-bg' },
    { x: 288, w: 105, text: '--card-border' },
    { x: 401, w: 134, text: '--input-focus-ring' },
  ]
  const rampTicks = Array.from({ length: 11 }, (_, index) => 176 + (index * 354) / 10)

  return (
    <FigureFrame fig="FIG. 3.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={530}>
      <ArrowDefs id="theme-layers" />

      <text x={24} y={34} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.topNote}
      </text>

      <rect x={24} y={48} width={524} height={88} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={38} y={68} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
        {L.layer3Tag}
      </text>
      <text x={38} y={88} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
        {L.layer3Title}
      </text>
      <text x={38} y={106} fontSize={10} fill="var(--ni-muted)">
        {L.layer3Note}
      </text>
      {chips3.map((chip) => (
        <g key={chip.text}>
          <rect
            x={chip.x}
            y={78}
            width={chip.w}
            height={28}
            fill="var(--ni-amber)"
            fillOpacity={0.12}
            stroke="var(--ni-amber)"
            strokeOpacity={0.5}
          />
          <text
            x={chip.x + chip.w / 2}
            y={96.5}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {chip.text}
          </text>
        </g>
      ))}

      <SvgArrow id="theme-layers" d="M 220 140 L 220 172" tone="mint" opacity={0.65} />
      <text x={228} y={161} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        var(--action)
      </text>
      <SvgArrow id="theme-layers" d="M 380 140 L 380 172" tone="mint" opacity={0.65} />
      <text x={388} y={161} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        var(--border-subtle)
      </text>

      <rect
        x={24}
        y={178}
        width={524}
        height={152}
        fill="var(--ni-panel-2)"
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={38} y={198} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.layer2Tag}
      </text>
      <text x={38} y={220} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
        {L.layer2Title}
      </text>
      {L.layer2Note.map((line, index) => (
        <text key={line} x={38} y={240 + index * 16} fontSize={10} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      <text x={184} y={198} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.lightHead}
      </text>
      <text x={364} y={198} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
        {L.darkHead}
      </text>
      <line x1={354} y1={188} x2={354} y2={258} stroke="var(--ni-line-2)" />
      {L.lightRows.map((line, index) => (
        <text key={line} x={184} y={226 + index * 24} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
          {line}
        </text>
      ))}
      {L.darkRows.map((line, index) => (
        <text key={line} x={364} y={226 + index * 24} fontSize={9.5} fill="var(--ni-ink)" className="art-fig-mono">
          {line}
        </text>
      ))}
      <line x1={176} y1={264} x2={528} y2={264} stroke="var(--ni-line-2)" />
      {L.themeRows.map((line, index) => (
        <text key={line} x={184} y={284 + index * 18} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
          {line}
        </text>
      ))}

      <SvgArrow id="theme-layers" d="M 220 334 L 220 368" tone="mint" opacity={0.65} />
      <text x={228} y={357} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        var(--gray-0)
      </text>
      <SvgArrow id="theme-layers" d="M 380 334 L 380 368" tone="mint" opacity={0.65} />
      <text x={388} y={357} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        var(--gray-1000)
      </text>

      <rect x={24} y={374} width={524} height={112} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={38} y={394} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.layer1Tag}
      </text>
      <text x={38} y={416} fontSize={12.5} fontWeight={500} fill="var(--ni-ink)">
        {L.layer1Title}
      </text>
      {L.layer1Note.map((line, index) => (
        <text key={line} x={38} y={436 + index * 16} fontSize={10} fill="var(--ni-muted)">
          {line}
        </text>
      ))}

      {L.primitiveChips.map((chip, index) => (
        <g key={chip}>
          <rect
            x={176 + index * 166}
            y={386}
            width={158}
            height={28}
            fill="var(--ni-muted)"
            fillOpacity={0.12}
            stroke="var(--ni-muted)"
            strokeOpacity={0.5}
          />
          <text
            x={176 + index * 166 + 79}
            y={404.5}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--ni-ink)"
            className="art-fig-mono"
          >
            {chip}
          </text>
        </g>
      ))}
      <line x1={176} y1={446} x2={530} y2={446} stroke="var(--ni-line)" />
      {rampTicks.map((x) => (
        <line key={x} x1={x} y1={440} x2={x} y2={452} stroke="var(--ni-line)" />
      ))}
      <text x={176} y={468} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rampLeft}
      </text>
      <text x={353} y={468} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
        {L.rampNote}
      </text>
      <text x={530} y={468} textAnchor="end" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.rampRight}
      </text>

      <text x={564} y={48} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.namingHead}
      </text>
      {L.namingGood.map((line, index) => (
        <text key={line} x={564} y={70 + index * 16} fontSize={10} fill="var(--ni-mint)">
          {line}
        </text>
      ))}
      {L.namingBad.map((line, index) => (
        <text key={line} x={564} y={106 + index * 16} fontSize={10} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
      <line x1={564} y1={158} x2={884} y2={158} stroke="var(--ni-line-2)" />

      <text x={564} y={180} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.quantityHead}
      </text>
      {L.quantityLines.map((line, index) => (
        <text key={line} x={564} y={202 + index * 18} fontSize={10} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
      <line x1={564} y1={276} x2={884} y2={276} stroke="var(--ni-line-2)" />

      <rect
        x={564}
        y={290}
        width={320}
        height={206}
        fill="var(--ni-red)"
        fillOpacity={0.12}
        stroke="var(--ni-red)"
        strokeOpacity={0.5}
      />
      <text x={578} y={314} fontSize={9.5} fill="var(--ni-red)" className="art-fig-mono">
        {L.forbiddenHead}
      </text>
      <text x={578} y={335} fontSize={10} fill="var(--ni-ink)">
        {L.forbidden1}
      </text>
      <text x={578} y={350} fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
        {L.forbiddenCode}
      </text>
      <text x={578} y={372} fontSize={10} fill="var(--ni-ink)">
        {L.forbidden2}
      </text>
      <text x={578} y={393} fontSize={10} fill="var(--ni-ink)">
        {L.forbidden3}
      </text>
      <line x1={578} y1={407} x2={870} y2={407} stroke="var(--ni-red)" strokeOpacity={0.4} />
      {L.effectLines.map((line, index) => (
        <text key={line} x={578} y={425 + index * 16} fontSize={10} fill="var(--ni-muted)">
          {line}
        </text>
      ))}
      {L.impactLines.map((line, index) => (
        <text key={line} x={578} y={463 + index * 16} fontSize={10} fill="var(--ni-ink)">
          {line}
        </text>
      ))}
    </FigureFrame>
  )
}

export function TailwindThemeBoundaryFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '适用边界',
      title: '组件数量增长时，两条维护成本曲线在哪里交叉',
      label:
        '左侧为组件数量由 0 到 40 时 dark: 前缀加少量覆盖与令牌分层两种维护成本的定性曲线，两者在 20 个组件附近交叉；右侧列出四条定性边界：单主题无暗色需求、邮件模板与老式嵌入页、没有明确维护者、需要兼容旧浏览器',
      caption:
        '左侧两条曲线是定性示意，并非测量：组件少、配色每年只调整一两次时，dark: 前缀加少量覆盖的固定投入更低；组件增多、主题增加或改色频繁时，令牌分层在减少重复声明与跨组件同步上的收益上升，交叉点在 20 个组件附近（启发式参数，并非行业标准）。右侧四条边界无法靠曲线判断：单主题产品直接用工具类，邮件与老式页面依赖内联颜色，缺少维护者时新颜色会绕过令牌，旧浏览器需要停留在 v3.4。',
      header: '规模与变更频率的交叉点',
      legendDark: 'dark: 前缀 + 少量覆盖',
      legendToken: '令牌分层 + 命名评审 + 视觉回归',
      yLabel: '维护成本（定性）',
      xTitle: '组件数量 →',
      threshold: '≈ 20 个组件',
      winDark: '前缀 + 少量覆盖更省',
      winToken: '令牌分层回本',
      foot1: '定性示意，非测量；阈值与交叉点用于团队讨论。',
      foot2: '改色越频繁、主题越多，令牌曲线越平，交叉点越靠左。',
      cardsHead: '其他边界条件',
      cards: [
        {
          tag: '边界 01',
          title: '无暗色需求，只维护一套主题',
          detail: '直接使用工具类；等明确的多主题需求出现再重构',
        },
        {
          tag: '边界 02',
          title: '邮件模板与老式嵌入页面',
          detail: 'CSS 自定义属性与 oklch() 支持不稳定，内联颜色更可靠',
        },
        {
          tag: '边界 03',
          title: '没有明确的维护者',
          detail: '新颜色会以字面色值或原始色板绕过令牌，系统只剩形式',
        },
        {
          tag: '边界 04',
          title: '需要兼容旧浏览器',
          detail: 'v4 面向现代浏览器，需要兼容旧浏览器时停留在 v3.4',
        },
      ],
    },
    {
      kicker: 'Boundaries',
      title: 'Where the two maintenance-cost curves cross as components grow',
      label:
        'Left: qualitative maintenance cost curves for the dark: prefix plus a few overrides and for token layering as component count runs from 0 to 40, crossing near 20 components; right: four qualitative boundaries — single theme with no dark mode, email templates and legacy embeds, no clear maintainer, and older browser support',
      caption:
        'The two curves on the left are a qualitative sketch, not measurements: with few components and one or two recolors a year, the dark: prefix plus a few overrides needs less fixed investment; as components multiply, themes increase, or colors change often, token layering gains on fewer duplicate declarations and cross-component sync, and the crossover sits near 20 components (a heuristic parameter, not an industry standard). The four boundaries on the right cannot be read off a curve: single-theme products use utilities directly, email and legacy pages rely on inline colors, a missing maintainer lets new colors bypass tokens, and older browsers need to stay on v3.4.',
      header: 'CROSSOVER OF SCALE AND CHANGE FREQUENCY',
      legendDark: 'dark: prefix + a few overrides',
      legendToken: 'token layers + naming review + visual regression',
      yLabel: 'maintenance cost (qualitative)',
      xTitle: 'component count →',
      threshold: '≈ 20 components',
      winDark: 'prefix + few overrides wins',
      winToken: 'token layers pay off',
      foot1: 'Qualitative sketch, not measured; thresholds are for team discussion.',
      foot2: 'More themes or frequent recoloring shift the crossover left.',
      cardsHead: 'OTHER BOUNDARY CONDITIONS',
      cards: [
        {
          tag: 'BOUNDARY 01',
          title: 'Single theme, no dark mode',
          detail: 'use utilities directly; refactor once themes are needed',
        },
        {
          tag: 'BOUNDARY 02',
          title: 'Email templates & legacy embeds',
          detail: 'CSS variables and oklch() are unstable; inline colors hold',
        },
        {
          tag: 'BOUNDARY 03',
          title: 'No clear maintainer',
          detail: 'new colors bypass tokens; the system remains in name only',
        },
        {
          tag: 'BOUNDARY 04',
          title: 'Older browser support',
          detail: 'v4 targets modern browsers; stay on v3.4 for older ones',
        },
      ],
    },
  )

  return (
    <FigureFrame fig="FIG. 9.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={470}>
      <ArrowDefs id="theme-boundary" />

      <text x={24} y={38} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.header}
      </text>

      <line x1={24} y1={60} x2={48} y2={60} stroke="var(--ni-amber)" strokeWidth={2} />
      <text x={56} y={64} fontSize={10} fill="var(--ni-ink)">
        {L.legendDark}
      </text>
      <line x1={24} y1={78} x2={48} y2={78} stroke="var(--ni-mint)" strokeWidth={2} />
      <text x={56} y={82} fontSize={10} fill="var(--ni-ink)">
        {L.legendToken}
      </text>

      <text x={24} y={108} fontSize={10} fill="var(--ni-muted)">
        {L.yLabel}
      </text>
      <text x={255} y={108} textAnchor="middle" fontSize={10} fill="var(--ni-amber)">
        {L.threshold}
      </text>

      <line x1={70} y1={350} x2={70} y2={118} stroke="var(--ni-line)" />
      <line x1={70} y1={350} x2={452} y2={350} stroke="var(--ni-line)" />
      <line x1={255} y1={118} x2={255} y2={350} stroke="var(--ni-amber)" strokeDasharray="4 4" strokeOpacity={0.5} />

      {[
        { x: 70, label: '0' },
        { x: 255, label: '20' },
        { x: 440, label: '40' },
      ].map((tick) => (
        <g key={tick.label}>
          <line x1={tick.x} y1={350} x2={tick.x} y2={356} stroke="var(--ni-line)" />
          <text x={tick.x} y={368} textAnchor="middle" fontSize={9.5} fill="var(--ni-muted)" className="art-fig-mono">
            {tick.label}
          </text>
        </g>
      ))}
      <text x={255} y={388} textAnchor="middle" fontSize={10} fill="var(--ni-muted)">
        {L.xTitle}
      </text>

      <path
        d="M 70 326.2 L 144 297.6 L 255 231 L 329 178.6 L 440 121.5"
        fill="none"
        stroke="var(--ni-amber)"
        strokeWidth={2}
      />
      <path d="M 70 240.5 L 255 228.6 L 440 202.4" fill="none" stroke="var(--ni-mint)" strokeWidth={2} />
      <circle cx={258} cy={229} r={4.5} fill="var(--ni-bg)" stroke="var(--ni-ink)" strokeWidth={1.2} />

      <text x={84} y={140} fontSize={10} fill="var(--ni-muted)">
        {L.winDark}
      </text>
      <text x={436} y={330} textAnchor="end" fontSize={10} fill="var(--ni-mint)">
        {L.winToken}
      </text>

      <text x={24} y={416} fontSize={10} fill="var(--ni-muted)">
        {L.foot1}
      </text>
      <text x={24} y={434} fontSize={10} fill="var(--ni-muted)">
        {L.foot2}
      </text>

      <text x={488} y={38} fontSize={9.5} fill="var(--ni-mint)" className="art-fig-mono">
        {L.cardsHead}
      </text>
      {L.cards.map((card, index) => {
        const y = 50 + index * 92
        return (
          <g key={card.tag}>
            <rect x={488} y={y} width={396} height={82} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <rect x={488} y={y} width={3} height={82} fill="var(--ni-amber)" />
            <text x={504} y={y + 23} fontSize={9.5} fill="var(--ni-amber)" className="art-fig-mono">
              {card.tag}
            </text>
            <text x={504} y={y + 44} fontSize={11.5} fontWeight={500} fill="var(--ni-ink)">
              {card.title}
            </text>
            <text x={504} y={y + 65} fontSize={10} fill="var(--ni-muted)">
              {card.detail}
            </text>
          </g>
        )
      })}
    </FigureFrame>
  )
}
