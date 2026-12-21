#!/usr/bin/env node
/**
 * Check that every article has bespoke, bilingual figures and that figure
 * labels, prose references, exports, and MDX usage stay in sync.
 *
 * Rules live in docs/article-style-guide.md (Section 7) and
 * docs/article-figures.md.
 *
 * Usage:
 *   node scripts/check-article-figures.mjs
 *   node scripts/check-article-figures.mjs <slug> [slug...]
 *
 * Exit code 0 when no error remains, 1 otherwise.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ARTICLES = path.join(ROOT, 'apps/web/articles')
const FIGURES_DIR = path.join(ROOT, 'apps/web/src/shared/components/mdx/article-figures')
const BARREL = path.join(FIGURES_DIR, 'index.ts')

const STATIC_COMPONENTS = new Set([
  'Callout',
  'Compare',
  'CompareItem',
  'Details',
  'Figure',
  'LinkCard',
  'Stat',
  'Stats',
  'Steps',
  'Tab',
  'Tabs',
  'Takeaways',
  'Term',
  'Timeline',
  'TimelineItem',
])

const RETIRED_COMPONENTS = new Set([
  'Flow',
  'FlowStep',
  'Layers',
  'Layer',
  'Loop',
  'LoopNode',
  'Matrix',
  'MatrixItem',
  'Orbit',
  'OrbitItem',
  'Sequence',
  'SequenceItem',
  'Curve',
  'CurvePoint',
  'Bars',
  'Bar',
  'Tree',
  'TreeNode',
  'BeforeAfter',
  'Before',
  'After',
  'Sketch',
  'TokenBudget',
  'EvalScorecard',
  'AgentTrace',
  'CostLatency',
  'PromptDiff',
  'ClaimAudit',
  'ModelFrontier',
  'RAGInspector',
  'Predict',
  'Check',
  'ArticleFlow',
  'ArticleLayers',
  'ArticleLoop',
  'ScalingLawChart',
  'SignalFusionAnimation',
  'RagPipelineAnimation',
  'RagFailureModesAnimation',
  'RagEvaluationLoopAnimation',
  'Mermaid',
])

const args = process.argv.slice(2)

function read(file) {
  return fs.readFileSync(file, 'utf8')
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return listFiles(full)
    return full.endsWith('.tsx') || full.endsWith('.ts') ? [full] : []
  })
}

/** Collect exported names from a barrel file, following `export * from`. */
function collectExports(file, seen = new Set()) {
  if (seen.has(file) || !fs.existsSync(file)) return new Set()
  seen.add(file)
  const source = read(file)
  const names = new Set()

  for (const match of source.matchAll(/export\s*\*\s*from\s*['"]([^'"]+)['"]/g)) {
    const target = resolveModule(path.dirname(file), match[1])
    if (!target) continue
    for (const name of collectExports(target, seen)) names.add(name)
  }

  for (const match of source.matchAll(/export\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    for (const part of match[1].split(',')) {
      const piece = part.trim()
      if (!piece) continue
      const alias = piece.split(/\s+as\s+/)
      names.add((alias[1] ?? alias[0]).trim())
    }
  }

  return names
}

function resolveModule(fromDir, specifier) {
  if (!specifier.startsWith('.')) return null
  const base = path.resolve(fromDir, specifier)
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
  }
  return null
}

/** Map export name to its static figure label, parsed from the module source. */
function parseFigureModules() {
  const figures = new Map()
  const moduleExports = new Map()
  const errors = []

  for (const file of listFiles(FIGURES_DIR)) {
    const base = path.basename(file)
    if (base === 'frame.tsx' || base === 'frame.ts' || base === 'index.ts') continue
    const source = read(file)
    const blocks = source.split(/(?=^export function\s+[A-Z])/m)
    for (const block of blocks) {
      const fn = block.match(/^export function\s+([A-Z][A-Za-z0-9]*)\s*\(/)
      if (!fn) continue
      const name = fn[1]
      moduleExports.set(name, file)
      if (!name.endsWith('Figure')) {
        errors.push(`${path.relative(ROOT, file)}: exported figure component ${name} must end with "Figure"`)
      }
      const figs = [...block.matchAll(/<FigureFrame[^>]*?\bfig="([^"]+)"/gs)].map((m) => m[1])
      if (figs.length !== 1) {
        errors.push(
          `${path.relative(ROOT, file)}: ${name} must render exactly one FigureFrame with a static fig="FIG. N.M" label`,
        )
        continue
      }
      const fig = figs[0]
      if (!/^FIG\. \d+\.\d+$/.test(fig)) {
        errors.push(`${path.relative(ROOT, file)}: ${name} has fig="${fig}", expected "FIG. N.M"`)
        continue
      }
      if (figures.has(name)) {
        errors.push(
          `${name} is exported by both ${path.relative(ROOT, figures.get(name).file)} and ${path.relative(ROOT, file)}`,
        )
        continue
      }
      figures.set(name, { file, fig })
    }
  }

  const barrelExports = collectExports(BARREL)
  for (const name of barrelExports) {
    if (name.endsWith('Figure') && !figures.has(name)) {
      errors.push(`article-figures/index.ts exports ${name}, but no module defines it with a static figure label`)
    }
  }
  for (const [name, info] of figures) {
    if (!barrelExports.has(name)) {
      errors.push(`${path.relative(ROOT, info.file)}: ${name} is not exported from article-figures/index.ts`)
    }
  }

  return { figures, errors }
}

function stripCode(source) {
  let text = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  text = text.replace(/^\s*(```|~~~)[^\n]*\n[\s\S]*?^\s*\1[^\n]*$/gm, '')
  text = text.replace(/`[^`\n]+`/g, '')
  return text
}

function bodyWithoutJsx(source) {
  return stripCode(source)
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((line) => !/^\s*<[A-Z]/.test(line))
    .join('\n')
}

function parseArticle(source, locale, slug, errors) {
  const text = stripCode(source)
  const usages = []
  const figureTagRe = /<([A-Z][A-Za-z0-9]*)\b([^>]*)>/g
  let match
  while ((match = figureTagRe.exec(text)) !== null) {
    const [, name, attrs] = match
    const line = text.slice(0, match.index).split('\n').length
    if (STATIC_COMPONENTS.has(name)) continue
    if (RETIRED_COMPONENTS.has(name)) {
      errors.push(`${slug} [${locale}]: retired component <${name}> at line ${line}`)
      continue
    }
    if (!name.endsWith('Figure')) {
      errors.push(`${slug} [${locale}]: unknown MDX component <${name}> at line ${line}`)
      continue
    }
    const expectedLang = locale
    if (!new RegExp(`^\\s+lang="${expectedLang}"\\s*/$`).test(attrs)) {
      errors.push(`${slug} [${locale}]: <${name}> must be written as <${name} lang="${expectedLang}" />`)
    }
    usages.push({ name, line })
  }

  if (/^\s*(```|~~~)\s*mermaid\b/m.test(source)) {
    errors.push(`${slug} [${locale}]: Mermaid blocks are retired; write an article figure instead`)
  }

  return usages
}

function checkArticle(slug, figures, errors) {
  const files = { zh: path.join(ARTICLES, 'zh', `${slug}.mdx`), en: path.join(ARTICLES, 'en', `${slug}.mdx`) }
  for (const locale of ['zh', 'en']) {
    if (!fs.existsSync(files[locale])) {
      errors.push(`${slug}: missing ${locale} article`)
      return
    }
  }

  const result = {}
  for (const locale of ['zh', 'en']) {
    const source = read(files[locale])
    const usages = parseArticle(source, locale, slug, errors)
    const headings = [...source.matchAll(/^##\s+(\d+)\./gm)].map((m) => ({
      index: m.index ?? 0,
      section: Number(m[1]),
    }))

    const seenSections = new Map()
    const resolved = []
    for (const usage of usages) {
      const info = figures.get(usage.name)
      if (!info) {
        errors.push(`${slug} [${locale}]: <${usage.name}> is not exported from article-figures/index.ts`)
        continue
      }
      const figMatch = info.fig.match(/^FIG\. (\d+)\.(\d+)$/)
      const section = Number(figMatch[1])
      const position = Number(figMatch[2])
      const offset = source.indexOf(`<${usage.name}`)
      const nearest = headings.filter((h) => h.index < offset).at(-1)
      if (!nearest) {
        errors.push(`${slug} [${locale}]: ${usage.name} appears before the first numbered H2 heading`)
      } else if (nearest.section !== section) {
        errors.push(
          `${slug} [${locale}]: ${usage.name} is labelled ${info.fig} but appears in section ${nearest.section}`,
        )
      }
      const expected = (seenSections.get(section) ?? 0) + 1
      if (position !== expected) {
        errors.push(`${slug} [${locale}]: ${usage.name} is ${info.fig}, expected FIG. ${section}.${expected}`)
      }
      seenSections.set(section, Math.max(expected, seenSections.get(section) ?? 0))
      if (resolved.some((entry) => entry.name === usage.name)) {
        errors.push(`${slug} [${locale}]: ${usage.name} is used more than once`)
      }
      resolved.push({ ...usage, fig: info.fig })
    }

    if (resolved.length === 0) {
      errors.push(`${slug} [${locale}]: no article figure found`)
    }

    const body = bodyWithoutJsx(source)
    const figNumbers = new Set(resolved.map((entry) => entry.fig.replace('FIG. ', '')))
    const refPattern = locale === 'zh' ? /图\s*(\d+\.\d+)/g : /Figures?\s*(\d+\.\d+)/g
    const refs = new Set()
    for (const refMatch of body.matchAll(refPattern)) refs.add(refMatch[1])

    const legacyPattern = locale === 'zh' ? /图\s*\d+-\d+/g : /Figures?\s*\d+-\d+/g
    for (const legacy of body.matchAll(legacyPattern)) {
      errors.push(`${slug} [${locale}]: legacy figure reference "${legacy[0]}"`)
    }

    for (const number of figNumbers) {
      if (!refs.has(number)) {
        errors.push(
          `${slug} [${locale}]: ${locale === 'zh' ? '图' : 'Figure'} ${number} is never referenced in the prose`,
        )
      }
    }
    for (const ref of refs) {
      if (!figNumbers.has(ref)) {
        errors.push(
          `${slug} [${locale}]: prose references ${locale === 'zh' ? '图' : 'Figure'} ${ref}, but no such figure exists`,
        )
      }
    }

    result[locale] = resolved
  }

  if (result.zh && result.en) {
    const zhNames = result.zh.map((entry) => entry.name)
    const enNames = result.en.map((entry) => entry.name)
    if (zhNames.join('|') !== enNames.join('|')) {
      errors.push(
        `${slug}: Chinese figures [${zhNames.join(', ')}] do not match English figures [${enNames.join(', ')}]`,
      )
    }
  }

  return result.zh?.length ?? 0
}

const { figures, errors } = parseFigureModules()

const zhSlugs = fs
  .readdirSync(path.join(ARTICLES, 'zh'))
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => file.replace(/\.mdx$/, ''))
  .sort()
const enSlugs = fs
  .readdirSync(path.join(ARTICLES, 'en'))
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => file.replace(/\.mdx$/, ''))
  .sort()

for (const slug of zhSlugs) {
  if (!enSlugs.includes(slug)) errors.push(`${slug}: missing English article`)
}
for (const slug of enSlugs) {
  if (!zhSlugs.includes(slug)) errors.push(`${slug}: missing Chinese article`)
}

const slugs = args.length > 0 ? args : zhSlugs
let totalFigures = 0
let pairs = 0
for (const slug of slugs) {
  if (!zhSlugs.includes(slug)) {
    if (!fs.existsSync(path.join(ARTICLES, 'zh', `${slug}.mdx`))) {
      errors.push(`${slug}: article not found`)
      continue
    }
  }
  const before = errors.length
  const count = checkArticle(slug, figures, errors)
  if (errors.length === before) pairs += 1
  totalFigures += count
}

if (errors.length > 0) {
  for (const error of errors) console.error(`✗ ${error}`)
  console.error(`\nARTICLE FIGURES: ${errors.length} error(s)`)
  process.exit(1)
}

console.log(
  `✓ ${pairs} article pair(s), ${totalFigures} figure reference(s), ${figures.size} bespoke figure component(s)`,
)
