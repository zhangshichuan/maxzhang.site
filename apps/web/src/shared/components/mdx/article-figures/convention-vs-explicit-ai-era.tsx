import { ArrowDefs, FIGURE_COLOR, FigureFrame, SvgArrow, tr, type FigureLang, type FigureTone } from './frame'

/**
 * Article figures for convention-vs-explicit-ai-era.
 *
 * 1. ConventionPositioningFigure — four options on default convention strength and verifiability (FIG. 1.1).
 * 2. ConventionRulePlacementFigure — where five rules of the same /orders page live in each implementation (FIG. 7.1).
 * 3. ConventionCostLedgerFigure — the two worked examples: route-tree generation hours and cache-fault hours (FIG. 9.1).
 */

export function ConventionPositioningFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '选型定位',
      title: '四个方案在约定强度与可验证性上的默认位置',
      label:
        '坐标系中 Next.js App Router 位于约定强度 0.85、可验证性 0.6，React Router 7 位于 0.4、0.75，TanStack Router 位于 0.45、0.88，自建路由表位于 0.12、0.5，并标注各自的机制与补齐方向',
      caption:
        '横轴是框架默认替团队决定了多少路由组织方式，纵轴是规则能被类型检查、构建、测试与运行时断言验证的程度。四个坐标是按机制评估的相对位置，示意而非基准测试：Next.js App Router 约定最强，类型与缓存要显式补齐；React Router 7 与 TanStack Router 把规则写进路由入口，可验证性较高；自建路由表最显式，验证设施全部由团队建设。虚线箭头表示补齐 schema、类型与测试后，可验证性向上移动。',
      xLabel: '约定强度（高）→',
      yLabel: '↑ 可验证性（高）',
      axisNote: '虚线箭头：补齐 schema、类型与测试后的提升方向（示意）',
      items: [
        {
          x: 0.85,
          y: 0.6,
          title: 'Next.js App Router',
          note: 'app/ 目录 + page.tsx',
          note2: '类型与缓存需显式补齐',
          side: 'left',
          tone: 'amber' as FigureTone,
        },
        {
          x: 0.4,
          y: 0.75,
          title: 'React Router 7',
          note: 'app/routes.ts + ./+types',
          note2: 'loader 与 action 进路由模块',
          side: 'left',
          tone: 'mint' as FigureTone,
        },
        {
          x: 0.45,
          y: 0.88,
          title: 'TanStack Router',
          note: 'createFileRoute + validateSearch',
          note2: 'loaderDeps 与类型推导进路由对象',
          side: 'right',
          tone: 'mint' as FigureTone,
        },
        {
          x: 0.12,
          y: 0.5,
          title: '自建路由表',
          note: '类型与验证由团队自建',
          note2: '最显式的参照项',
          side: 'right',
          tone: 'amber' as FigureTone,
        },
      ],
      note: '横轴：框架默认替团队决定多少路由组织；纵轴：规则能被类型检查、构建、测试与运行时断言验证的程度。',
      note2: '坐标为按机制评估的相对位置（示意，非基准测试），两个维度独立评估；',
      note3: '约定强度高不推导出可验证性高。',
    },
    {
      kicker: 'Selection map',
      title: 'Where four options sit by default on convention strength and verifiability',
      label:
        'Coordinate plot placing Next.js App Router at convention 0.85 and verifiability 0.6, React Router 7 at 0.4 and 0.75, TanStack Router at 0.45 and 0.88, and a custom route table at 0.12 and 0.5, with mechanism notes and uplift arrows',
      caption:
        'The horizontal axis is how much routing organization the framework decides by default; the vertical axis is how far rules can be checked by types, builds, tests and runtime assertions. The four coordinates are mechanism-based relative positions, illustrative rather than benchmarked: Next.js App Router has the strongest conventions but needs explicit types and caching; React Router 7 and TanStack Router write rules into the route entry and score higher on verifiability; a custom route table is the most explicit, with all verification built by the team. Dashed arrows show verifiability moving up after adding schemas, types and tests.',
      xLabel: 'Convention strength (high) →',
      yLabel: '↑ Verifiability (high)',
      axisNote: 'Dashed arrow: uplift after adding schemas, types and tests (illustrative)',
      items: [
        {
          x: 0.85,
          y: 0.6,
          title: 'Next.js App Router',
          note: 'app/ directory + page.tsx',
          note2: 'types and caching added explicitly',
          side: 'left',
          tone: 'amber' as FigureTone,
        },
        {
          x: 0.4,
          y: 0.75,
          title: 'React Router 7',
          note: 'app/routes.ts + ./+types',
          note2: 'loader and action in the route module',
          side: 'left',
          tone: 'mint' as FigureTone,
        },
        {
          x: 0.45,
          y: 0.88,
          title: 'TanStack Router',
          note: 'createFileRoute + validateSearch',
          note2: 'loaderDeps and types in the route object',
          side: 'right',
          tone: 'mint' as FigureTone,
        },
        {
          x: 0.12,
          y: 0.5,
          title: 'Custom route table',
          note: 'types and validation built in-house',
          note2: 'the most explicit reference point',
          side: 'right',
          tone: 'amber' as FigureTone,
        },
      ],
      note: 'X axis: how much routing organization the framework decides by default; Y axis: how far rules can be verified by types, builds, tests and runtime assertions.',
      note2: 'Coordinates are mechanism-based relative positions, not measurements, assessed independently;',
      note3: 'high convention strength does not imply high verifiability.',
    },
  )

  const x0 = 96
  const x1 = 856
  const y0 = 54
  const y1 = 344
  const px = (value: number) => x0 + value * (x1 - x0)
  const py = (value: number) => y1 - value * (y1 - y0)

  return (
    <FigureFrame fig="FIG. 1.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={464}>
      <ArrowDefs id="convention-position" />

      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <line x1={px(0.5)} y1={y0} x2={px(0.5)} y2={y1} stroke="var(--ni-line-2)" strokeDasharray="3 5" />
      <line x1={x0} y1={py(0.5)} x2={x1} y2={py(0.5)} stroke="var(--ni-line-2)" strokeDasharray="3 5" />
      <text x={x0 + 10} y={y0 - 12} fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.yLabel}
      </text>
      <text x={x1} y={y1 + 22} textAnchor="end" fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.xLabel}
      </text>
      <text x={x1} y={y0 - 12} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)">
        {L.axisNote}
      </text>

      {L.items.map((item) => {
        const cx = px(item.x)
        const cy = py(item.y)
        const color = FIGURE_COLOR[item.tone]
        const right = item.side === 'right'
        const tx = right ? cx + 14 : cx - 14
        const anchor = right ? 'start' : 'end'
        return (
          <g key={item.title}>
            <SvgArrow
              id="convention-position"
              d={`M ${cx} ${cy - 9} L ${cx} ${cy - 30}`}
              tone={item.tone}
              dashed
              opacity={0.5}
            />
            <circle cx={cx} cy={cy} r={6} fill={color} fillOpacity={0.42} stroke={color} strokeOpacity={0.65} />
            <circle cx={cx} cy={cy} r={2} fill={color} />
            <text x={tx} y={cy - 3} textAnchor={anchor} fontSize={10.8} fontWeight={500} fill="var(--ni-ink)">
              {item.title}
            </text>
            <text x={tx} y={cy + 12} textAnchor={anchor} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {item.note}
            </text>
            <text x={tx} y={cy + 26} textAnchor={anchor} fontSize={9.4} fill="var(--ni-muted)">
              {item.note2}
            </text>
          </g>
        )
      })}

      <text x={20} y={400} fontSize={9.8} fill="var(--ni-muted)">
        {L.note}
      </text>
      <text x={20} y={420} fontSize={9.8} fill="var(--ni-muted)">
        {L.note2}
      </text>
      <text x={20} y={440} fontSize={9.8} fill="var(--ni-muted)">
        {L.note3}
      </text>
    </FigureFrame>
  )
}

export function ConventionRulePlacementFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '同一页面的两种写法',
      title: '同一个 /orders 页面：五条规则分别落在哪里',
      label:
        '对照表：同一个订单列表页在约定式 Next.js App Router 与显式 TanStack Router 中，路径映射、参数校验、缓存新鲜期、加载依赖与新增 sort 参数五条规则各自写在哪个文件与 API 上',
      caption:
        '左列是约定式实现，右列是显式实现，每行给出同一需求在两边的落点。路径映射、参数校验、30 秒新鲜期、加载依赖与新增 sort 参数的改动位置都写进了路由对象或 schema；约定式实现依赖目录推导，校验与缓存声明没有固定归属，补齐时要调用 use cache、cacheLife、cacheTag 等显式 API。',
      cols: ['规则', '约定式 · Next.js App Router', '显式 · TanStack Router'],
      rows: [
        {
          label: '路径映射',
          sub: 'URL ↔ 文件',
          convTitle: 'app/orders/page.tsx → /orders',
          convNote: '目录位置推导路由，不需要登记',
          expTitle: "createFileRoute('/orders/')",
          expNote: '路由对象声明路径与组件',
        },
        {
          label: '参数校验',
          sub: 'status · page',
          convTitle: "Number('abc') 得到非数字；status 是任意 string",
          convNote: '校验位置由开发者决定，可能散落在页面或查询函数',
          expTitle: "z.enum(['all','paid','shipped']).catch('all')",
          expNote: 'page：整数 ≥ 1，.catch(1) 回退；schema 同时给出类型',
        },
        {
          label: '缓存新鲜期',
          sub: '30 秒 · staleTime',
          convTitle: '页面没有表达 30 秒新鲜期',
          convNote: '需补 use cache · cacheLife · cacheTag 与失效调用',
          expTitle: 'staleTime: 30_000',
          expNote: '过期后先渲染旧值，后台重验证',
        },
        {
          label: '加载依赖',
          sub: 'loaderDeps',
          convTitle: '页面 await searchParams 后调用 listOrders',
          convNote: '缓存键与查询字段靠开发者自行对齐',
          expTitle: 'loaderDeps: ({ search }) => ({ status, page })',
          expNote: 'loader 只收到实际使用的字段',
        },
        {
          label: '新增 sort 参数',
          sub: '改动范围',
          convTitle: '改页面读取、查询函数与校验回退',
          convNote: '文件数接近，规则位置分散，靠评审与自查',
          expTitle: '改 searchSchema、loaderDeps 与查询函数',
          expNote: '漏改 loaderDeps 时，参数变化可能命中旧缓存',
        },
      ],
      foot1:
        '验证四步：TypeScript 类型检查 → schema 单元测试 → 冷构建 → 带非法参数的 URL 集成测试；生成步骤排在类型检查之前。',
      foot2:
        '假设算例：每季度 60 次参数改动，评审与自查从 18 分钟降到 9 分钟，(18 − 9) × 60 = 540 分钟，季度差额 9 小时。',
    },
    {
      kicker: 'One page, two spellings',
      title: 'The same /orders page: where its five rules live',
      label:
        'Side-by-side ledger for one orders page showing where path mapping, parameter validation, 30-second freshness, load dependencies and an added sort parameter live in Next.js App Router versus TanStack Router',
      caption:
        'The left column is the convention-based build and the right column the explicit one; each row shows where the same requirement lands. Path mapping, validation, the 30-second freshness window, load dependencies and an added sort parameter live in the schema or route object; the convention-based version derives the path from the directory, leaves validation and caching without a fixed home, and needs explicit APIs such as use cache, cacheLife and cacheTag to fill the gap.',
      cols: ['Rule', 'Convention · Next.js App Router', 'Explicit · TanStack Router'],
      rows: [
        {
          label: 'Path mapping',
          sub: 'URL ↔ file',
          convTitle: 'app/orders/page.tsx → /orders',
          convNote: 'derived from the directory; no registration needed',
          expTitle: "createFileRoute('/orders/')",
          expNote: 'the route object declares path and component',
        },
        {
          label: 'Parameter checks',
          sub: 'status · page',
          convTitle: "Number('abc') yields a non-number; status is any string",
          convNote: 'validation location is up to the developer, page or query',
          expTitle: "z.enum(['all','paid','shipped']).catch('all')",
          expNote: 'page: int ≥ 1 via .catch(1); the schema also yields types',
        },
        {
          label: 'Cache freshness',
          sub: '30 s · staleTime',
          convTitle: 'the page never states the 30-second window',
          convNote: 'add use cache, cacheLife, cacheTag + invalidation',
          expTitle: 'staleTime: 30_000',
          expNote: 'serves stale data first, revalidates in background',
        },
        {
          label: 'Load dependencies',
          sub: 'loaderDeps',
          convTitle: 'await searchParams in the page, then call listOrders',
          convNote: 'cache keys and query fields are aligned by hand',
          expTitle: 'loaderDeps: ({ search }) => ({ status, page })',
          expNote: 'the loader receives only the fields actually used',
        },
        {
          label: 'Add a sort param',
          sub: 'change scope',
          convTitle: 'edit page reads, the query function and validation',
          convNote: 'similar file count; rules are scattered across review',
          expTitle: 'edit searchSchema, loaderDeps and the query function',
          expNote: 'forgetting loaderDeps can hit a stale cache on a new sort',
        },
      ],
      foot1:
        'Four verification steps: type check → schema unit tests → cold build → invalid-URL integration test; run generation first.',
      foot2:
        'Assumed example: 60 parameter changes per quarter, review dropping from 18 to 9 minutes, (18 − 9) × 60 = 540 minutes, or 9 hours saved per quarter.',
    },
  )

  return (
    <FigureFrame fig="FIG. 7.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={446}>
      <text x={30} y={40} fontSize={9.8} fill="var(--ni-muted)" className="art-fig-mono">
        {L.cols[0]}
      </text>
      <rect x={162} y={18} width={350} height={34} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
      <text x={176} y={40} fontSize={10.2} fill="var(--ni-ink)">
        {L.cols[1]}
      </text>
      <rect
        x={524}
        y={18}
        width={360}
        height={34}
        fill="var(--ni-mint)"
        fillOpacity={0.16}
        stroke="var(--ni-mint)"
        strokeOpacity={0.5}
      />
      <text x={538} y={40} fontSize={10.2} fill="var(--ni-mint)">
        {L.cols[2]}
      </text>

      {L.rows.map((row, index) => {
        const y = 58 + index * 62
        return (
          <g key={row.label}>
            <rect x={20} y={y} width={864} height={56} fill="var(--ni-panel-2)" stroke="var(--ni-line)" />
            <text x={32} y={y + 22} fontSize={10.6} fontWeight={500} fill="var(--ni-ink)">
              {row.label}
            </text>
            <text x={32} y={y + 39} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {row.sub}
            </text>
            <line x1={152} y1={y + 8} x2={152} y2={y + 48} stroke="var(--ni-line-2)" />
            <text x={176} y={y + 22} fontSize={10} fill="var(--ni-muted)" className="art-fig-mono">
              {row.convTitle}
            </text>
            <text x={176} y={y + 39} fontSize={9.6} fill="var(--ni-muted)">
              {row.convNote}
            </text>
            <line x1={514} y1={y + 8} x2={514} y2={y + 48} stroke="var(--ni-line-2)" />
            <text x={538} y={y + 22} fontSize={9.7} fill="var(--ni-ink)" className="art-fig-mono">
              {row.expTitle}
            </text>
            <text x={538} y={y + 39} fontSize={9.6} fill={index === 4 ? 'var(--ni-amber)' : 'var(--ni-muted)'}>
              {row.expNote}
            </text>
          </g>
        )
      })}

      <text x={20} y={388} fontSize={9.7} fill="var(--ni-muted)">
        {L.foot1}
      </text>
      <text x={20} y={410} fontSize={9.7} fill="var(--ni-muted)">
        {L.foot2}
      </text>
    </FigureFrame>
  )
}

export function ConventionCostLedgerFigure({ lang = 'zh' }: { lang?: FigureLang }) {
  const L = tr(
    lang,
    {
      kicker: '两个算例',
      title: '路由树生成与缓存故障：两组假设参数的账',
      label:
        '上半部分为 1,200 条文件路由的路由树生成年耗时：6.81、2.92 与 2.43 小时；下半部分为 150 条缓存路由在 2% 与 0.5% 故障率、2 小时与 4 小时修复耗时下的季度故障小时',
      caption:
        '两组算例使用不同项目参数，只用于展示公式与敏感性。上方三条是 1,200 条文件路由的年生成耗时：每天 70 次构建、每次 1.4 秒为 6.81 小时，降到 30 次为 2.92 小时，生成器优化到 0.5 秒为 2.43 小时。下方是 150 条缓存路由的季度故障耗时：2% 故障率、每条 2 小时为 6 小时，降到 0.5% 后为 1.5 小时；每条 2 小时升到 4 小时时，两组分别为 12 小时与 3 小时。',
      p1Title: '算例一 · 代码生成（小时/年）',
      p1Sub: '1,200 路由 × 1.4 秒 × 70 次/天 × 250 天 → 24,500 秒 ≈ 6.81 小时',
      genRows: [
        { title: '70 次/天 · 1.4 秒/次', sub: '98 秒/天 → 24,500 秒/年', value: 6.81, tone: 'amber' as FigureTone },
        { title: '30 次/天 · 1.4 秒/次', sub: '42 秒/天 → 10,500 秒/年', value: 2.92, tone: 'mint' as FigureTone },
        { title: '70 次/天 · 0.5 秒/次', sub: '35 秒/天 → 8,750 秒/年', value: 2.43, tone: 'mint' as FigureTone },
      ],
      p2Title: '算例二 · 缓存失效故障（小时/季度）',
      p2Sub: '150 条缓存路由 · 2% 对比 0.5% · 每条 2 小时对比 4 小时',
      faultRows: [
        {
          title: '基线 2% · 每条 2 小时',
          sub: '150 × 2% = 3 条 → 6 小时',
          value: 6,
          note: '',
          tone: 'amber' as FigureTone,
        },
        {
          title: '规范 0.5% · 每条 2 小时',
          sub: '150 × 0.5% = 0.75 条 → 1.5 小时',
          value: 1.5,
          note: '节省 4.5 小时',
          tone: 'mint' as FigureTone,
        },
        {
          title: '基线 2% · 每条 4 小时',
          sub: '3 条 × 4 小时 = 12 小时',
          value: 12,
          note: '',
          tone: 'amber' as FigureTone,
        },
        {
          title: '规范 0.5% · 每条 4 小时',
          sub: '0.75 条 × 4 小时 = 3 小时',
          value: 3,
          note: '节省 9 小时',
          tone: 'mint' as FigureTone,
        },
      ],
      val6: '6.81 h',
      val292: '2.92 h',
      val243: '2.43 h',
      faultVals: ['6 h', '1.5 h', '12 h', '3 h'],
      note: '两组算例使用不同项目参数：1,200 条文件路由与 150 条缓存路由不能直接相减；',
      note2: '生成耗时、故障比例与修复耗时应按实际仓库替换后复算。',
    },
    {
      kicker: 'Two worked examples',
      title: 'Route-tree generation and cache faults: two ledgers of assumed numbers',
      label:
        'Top panel: annual route-tree generation hours for 1,200 file routes at 6.81, 2.92 and 2.43 hours; bottom panel: quarterly cache-fault hours for 150 cached routes at 2% versus 0.5% failure rates and 2 versus 4 hours per fault',
      caption:
        'The two examples use different project parameters and only illustrate the formulas and their sensitivity. The top three bars are annual generation time for 1,200 file routes: 70 builds a day at 1.4 seconds each gives 6.81 hours, 30 builds give 2.92 hours, and a generator at 0.5 seconds gives 2.43 hours. The bottom group covers 150 cached routes per quarter: 2% at 2 hours per fault costs 6 hours, and 0.5% costs 1.5 hours; at 4 hours per fault the same pairs cost 12 hours and 3 hours.',
      p1Title: 'Example 1 · Code generation (hours/year)',
      p1Sub: '1,200 routes × 1.4 s × 70 builds/day × 250 days → 24,500 s ≈ 6.81 h',
      genRows: [
        {
          title: '70 builds/day · 1.4 s each',
          sub: '98 s/day → 24,500 s/year',
          value: 6.81,
          tone: 'amber' as FigureTone,
        },
        {
          title: '30 builds/day · 1.4 s each',
          sub: '42 s/day → 10,500 s/year',
          value: 2.92,
          tone: 'mint' as FigureTone,
        },
        {
          title: '70 builds/day · 0.5 s each',
          sub: '35 s/day → 8,750 s/year',
          value: 2.43,
          tone: 'mint' as FigureTone,
        },
      ],
      p2Title: 'Example 2 · Cache invalidation faults (hours/quarter)',
      p2Sub: '150 cached routes · 2% vs 0.5% · 2 h vs 4 h per fault',
      faultRows: [
        {
          title: 'Baseline 2% · 2 h per fault',
          sub: '150 × 2% = 3 faults → 6 h',
          value: 6,
          note: '',
          tone: 'amber' as FigureTone,
        },
        {
          title: 'Cleanup 0.5% · 2 h per fault',
          sub: '150 × 0.5% = 0.75 faults → 1.5 h',
          value: 1.5,
          note: 'saves 4.5 h',
          tone: 'mint' as FigureTone,
        },
        {
          title: 'Baseline 2% · 4 h per fault',
          sub: '3 faults × 4 h = 12 h',
          value: 12,
          note: '',
          tone: 'amber' as FigureTone,
        },
        {
          title: 'Cleanup 0.5% · 4 h per fault',
          sub: '0.75 × 4 h = 3 h',
          value: 3,
          note: 'saves 9 h',
          tone: 'mint' as FigureTone,
        },
      ],
      val6: '6.81 h',
      val292: '2.92 h',
      val243: '2.43 h',
      faultVals: ['6 h', '1.5 h', '12 h', '3 h'],
      note: 'The two examples use different project parameters: 1,200 file routes and 150 cached routes',
      note2: 'cannot be subtracted from each other; replace generation, fault and repair numbers with measurements.',
    },
  )

  const barX = 300
  const genW = 540
  const genMax = 7
  const faultW = 540
  const faultMax = 12
  const values = [L.val6, L.val292, L.val243]

  return (
    <FigureFrame fig="FIG. 9.1" kicker={L.kicker} title={L.title} caption={L.caption} label={L.label} height={480}>
      <text x={20} y={34} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.p1Title}
      </text>
      <text x={884} y={34} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.p1Sub}
      </text>

      {L.genRows.map((row, index) => {
        const top = 44 + index * 36
        const width = (row.value / genMax) * genW
        const color = FIGURE_COLOR[row.tone]
        return (
          <g key={row.title}>
            <text x={20} y={top + 10} fontSize={10.2} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={20} y={top + 25} fontSize={9.2} fill="var(--ni-muted)" className="art-fig-mono">
              {row.sub}
            </text>
            <rect
              x={barX}
              y={top}
              width={width}
              height={22}
              fill={color}
              fillOpacity={0.22}
              stroke={color}
              strokeOpacity={0.6}
            />
            <text x={barX + width + 8} y={top + 15.5} fontSize={10.2} fill={color} className="art-fig-mono">
              {values[index]}
            </text>
          </g>
        )
      })}

      <line x1={barX} y1={190} x2={barX + genW} y2={190} stroke="var(--ni-line)" strokeOpacity={0.6} />
      {[0, 2, 4, 6].map((tickValue) => {
        const x = barX + (tickValue / genMax) * genW
        return (
          <g key={tickValue}>
            <line x1={x} y1={186} x2={x} y2={192} stroke="var(--ni-line)" strokeOpacity={0.6} />
            <text x={x} y={206} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
              {tickValue}
            </text>
          </g>
        )
      })}

      <line x1={20} y1={218} x2={884} y2={218} stroke="var(--ni-line-2)" />

      <text x={20} y={242} fontSize={11.2} fontWeight={500} fill="var(--ni-ink)">
        {L.p2Title}
      </text>
      <text x={884} y={242} textAnchor="end" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
        {L.p2Sub}
      </text>

      {L.faultRows.map((row, index) => {
        const top = 258 + index * 34
        const width = (row.value / faultMax) * faultW
        const color = FIGURE_COLOR[row.tone]
        const value = L.faultVals[index]
        return (
          <g key={row.title}>
            <text x={20} y={top + 9} fontSize={10.2} fill="var(--ni-ink)">
              {row.title}
            </text>
            <text x={20} y={top + 23} fontSize={9.1} fill="var(--ni-muted)" className="art-fig-mono">
              {row.sub}
            </text>
            <rect
              x={barX}
              y={top}
              width={width}
              height={22}
              fill={color}
              fillOpacity={0.22}
              stroke={color}
              strokeOpacity={0.6}
            />
            <text x={barX + width + 8} y={top + 15.5} fontSize={10.2} fill={color} className="art-fig-mono">
              {value}
            </text>
            {row.note ? (
              <text x={barX + width + 54} y={top + 15.5} fontSize={9.4} fill="var(--ni-mint)">
                {row.note}
              </text>
            ) : null}
          </g>
        )
      })}

      <line x1={barX} y1={402} x2={barX + faultW} y2={402} stroke="var(--ni-line)" strokeOpacity={0.6} />
      {[0, 3, 6, 9, 12].map((tickValue) => {
        const x = barX + (tickValue / faultMax) * faultW
        return (
          <g key={tickValue}>
            <line x1={x} y1={398} x2={x} y2={404} stroke="var(--ni-line)" strokeOpacity={0.6} />
            <text x={x} y={420} textAnchor="middle" fontSize={9.4} fill="var(--ni-muted)" className="art-fig-mono">
              {tickValue}
            </text>
          </g>
        )
      })}

      <text x={20} y={442} fontSize={9.7} fill="var(--ni-muted)">
        {L.note}
      </text>
      <text x={20} y={460} fontSize={9.7} fill="var(--ni-muted)">
        {L.note2}
      </text>
    </FigureFrame>
  )
}
