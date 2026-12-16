#!/usr/bin/env node
/**
 * Check rewritten articles against docs/article-rewrite/spec.md.
 *
 * Usage:
 *   node scripts/check-articles.mjs --slug ai-product-evaluation
 *   node scripts/check-articles.mjs --slug a,b
 *   node scripts/check-articles.mjs --batch batch-01
 *   node scripts/check-articles.mjs --all
 *
 * Exit code 0 when all selected articles pass (errors === 0).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MANIFEST_PATH = path.join(ROOT, 'docs/article-rewrite/manifest.json')
const BASELINES_PATH = path.join(ROOT, 'docs/article-rewrite/baselines.json')
const ARTICLES_DIR = path.join(ROOT, 'apps/web/articles/zh')

const HARD_BANNED = [
  '文档定位',
  '先给出结论',
  '本文面向',
  '具体要回答六个问题',
  '示意算例',
  '六个问题',
  '<!--CHUNK-->',
  '<!-- CHUNK -->',
  'PLACEHOLDER',
  'TODO',
  '待核实',
  '待补',
]

const STYLE_PATTERNS = {
  而不是: /而不是/g,
  '，不是': /，不是/g,
  不等于: /不等于/g,
  '越…越': /越[^。；\n]{1,12}越/g,
  真正的: /真正的/g,
  前者: /前者/g,
  后者: /后者/g,
  必须: /必须/g,
  不要: /不要/g,
  只: /只/g,
  才: /才/g,
  换句话说: /换句话说/g,
  也就是说: /也就是说/g,
  这意味着: /这意味着/g,
  值得注意的是: /值得(注意|一提)的是/g,
  首先: /首先/g,
  其次: /其次/g,
  最后: /最后/g,
  '不是…而是': /不是[^。；\n]{2,25}，?而是/g,
}

const CHILD_TAGS = new Set(['FlowStep', 'Layer', 'MatrixItem', 'LoopNode', 'TreeNode'])
const ALLOWED_EXTRA_H2 = new Set(['参考资料'])
const MIN_REFERENCES = 3

function parseArgs(argv) {
  const opts = { slugs: [], batch: null, all: false, duplicates: false, help: false }
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (a === '--slug') {
      const value = argv[i + 1]
      if (!value) throw new Error('--slug needs a value')
      opts.slugs.push(
        ...value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      )
      i += 1
    } else if (a === '--batch') {
      opts.batch = argv[i + 1]
      if (!opts.batch) throw new Error('--batch needs a value')
      i += 1
    } else if (a === '--all') {
      opts.all = true
    } else if (a === '--duplicates') {
      opts.duplicates = true
    } else if (a === '--help' || a === '-h') {
      opts.help = true
    } else {
      throw new Error('Unknown argument: ' + a)
    }
  }
  return opts
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function read(file) {
  return fs.readFileSync(file, 'utf8')
}

function stripFences(text) {
  const out = []
  let fence = null
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(\x60{3,}|~{3,})/)
    if (m) {
      const marker = m[1][0]
      if (!fence) fence = marker
      else if (fence === marker) fence = null
      out.push('')
      continue
    }
    out.push(fence ? '' : line)
  }
  return out.join('\n')
}

function parseFrontmatter(text) {
  if (!text.startsWith('---\n')) return { data: {}, body: text }
  const end = text.indexOf('\n---', 4)
  if (end === -1) return { data: {}, body: text }
  const raw = text.slice(4, end)
  const data = {}
  for (const line of raw.split('\n')) {
    const m = line.match(/^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/)
    if (!m) continue
    let value = m[2].trim()
    if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
      value = value.slice(1, -1)
    }
    data[m[1]] = value
  }
  let bodyStart = end + 5
  if (text[bodyStart] === '\n') bodyStart += 1
  return { data, body: text.slice(bodyStart) }
}

function headings(text) {
  const noFence = stripFences(text)
  const h2 = []
  const h3 = []
  for (const line of noFence.split('\n')) {
    let m = line.match(/^##\s+(.+?)\s*$/)
    if (m) h2.push(m[1])
    m = line.match(/^###\s+(.+?)\s*$/)
    if (m) h3.push(m[1])
  }
  return { h2, h3 }
}

function components(text) {
  const noFence = stripFences(text)
  const tags = new Set()
  for (const m of noFence.matchAll(/<([A-Z][A-Za-z0-9]*)(?=[\s/>])/g)) {
    if (!CHILD_TAGS.has(m[1])) tags.add(m[1])
  }
  return [...tags].sort()
}

function parseReferences(body) {
  const lines = body.split('\n')
  const start = lines.findIndex((l) => /^##\s+参考资料\s*$/.test(l))
  if (start === -1) return { start: -1, end: -1, entries: [], raw: '' }
  let end = lines.length
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^##\s+/.test(lines[i])) {
      end = i
      break
    }
  }
  const raw = lines.slice(start + 1, end).join('\n')
  const entries = []
  for (const line of raw.split('\n')) {
    const m = line.match(/^(\d+)\.\s+(.+)$/)
    if (m) entries.push({ n: Number(m[1]), text: m[2] })
  }
  return { start, end, entries, raw }
}

function styleMetrics(text) {
  const result = {}
  for (const [name, re] of Object.entries(STYLE_PATTERNS)) {
    const count = (text.match(re) || []).length
    result[name] = { count, rate: (count / Math.max(text.length, 1)) * 1000 }
  }
  return result
}

function paragraphStats(body) {
  const noFence = stripFences(body)
  const paragraphs = []
  for (const block of noFence.split(/\n\s*\n/)) {
    const p = block.trim()
    if (!p || p.length < 25) continue
    if (/^(#|\||<|>|-\s|\*\s)/.test(p)) continue
    if (/^\d+\.\s/.test(p)) continue
    if (/^\[[^\]]+\]\(https?:/.test(p)) continue
    paragraphs.push(p.replace(/\s+/g, ' '))
  }
  const lengths = paragraphs.map((p) => p.length)
  if (!lengths.length) return { count: 0, mean: 0, median: 0, cv: 0 }
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length
  const sorted = [...lengths].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
  const variance = lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / lengths.length
  return { count: lengths.length, mean, median, cv: mean ? Math.sqrt(variance) / mean : 0 }
}

function isMarkdownLinkOnly(line) {
  return /^[-*]?\s*\[[^\]]+\]\(https?:\/\/[^)]+\)\s*$/.test(line.trim())
}

function checkArticle(slug, manifest, baselines, exemplarText, exemplarStyle, exemplarParas) {
  const errors = []
  const warnings = []
  const file = path.join(ARTICLES_DIR, slug + '.mdx')
  if (!fs.existsSync(file)) {
    return { slug, errors: ['文件不存在: ' + path.relative(ROOT, file)], warnings, stats: null }
  }
  const text = read(file)
  const baseline = baselines.articles[slug]
  const manifestEntry = manifest.articles[slug]
  if (!baseline) errors.push('baselines.json 缺少该文章基线')
  if (!manifestEntry) errors.push('manifest.json 缺少该文章条目')

  const { data: fm, body } = parseFrontmatter(text)
  for (const key of ['title', 'summary', 'category', 'tags', 'author', 'date']) {
    if (!fm[key]) errors.push('frontmatter 缺少字段: ' + key)
  }
  if (fm.tags && /^\[\s*\]$/.test(fm.tags)) errors.push('frontmatter tags 不能为空')
  if (baseline) {
    for (const key of ['title', 'category', 'date']) {
      if (fm[key] && baseline[key] && fm[key] !== baseline[key]) {
        errors.push(`frontmatter ${key} 与基线不一致: "${fm[key]}" != "${baseline[key]}"`)
      }
    }
  }
  if (manifestEntry) {
    for (const key of ['title', 'category', 'date']) {
      if (fm[key] && manifestEntry[key] && fm[key] !== manifestEntry[key]) {
        errors.push(`frontmatter ${key} 与 manifest 不一致: "${fm[key]}" != "${manifestEntry[key]}"`)
      }
    }
  }

  for (const phrase of HARD_BANNED) {
    if (stripFences(body).includes(phrase)) errors.push('出现禁用占位/模板短语: ' + phrase)
  }
  if (/^##\s+0\.\s+文档定位\s*$/m.test(stripFences(body))) errors.push('第 0 章仍是“文档定位”')

  const { h2, h3 } = headings(body)
  if (baseline) {
    const expectedH2 = baseline.h2.filter((h) => h !== '参考资料').map((h) => (h === '0. 文档定位' ? '0. 引言' : h))
    const actualH2 = h2.filter((h) => h !== '参考资料')
    if (JSON.stringify(actualH2) !== JSON.stringify(expectedH2)) {
      errors.push('H2 章节与基线不一致')
      const missing = expectedH2.filter((h) => !actualH2.includes(h))
      const extra = actualH2.filter((h) => !expectedH2.includes(h))
      if (missing.length) errors.push('  缺少 H2: ' + missing.join(' / '))
      if (extra.length) errors.push('  多出 H2: ' + extra.join(' / '))
      if (!missing.length && !extra.length) errors.push('  H2 顺序或数量与基线不一致')
    }
    if (!h2.includes('12. 结语') && !h2.includes('11. 结语')) {
      // no-op placeholder to keep numbering informative
    }
    const refCount = h2.filter((h) => h === '参考资料').length
    if (refCount !== 1) errors.push('必须有且只有一个“## 参考资料”章节，当前数量: ' + refCount)
    const refIdx = h2.indexOf('参考资料')
    const appendixIdx = h2.findIndex((h) => h.startsWith('附录'))
    if (refIdx !== -1 && appendixIdx !== -1 && refIdx > appendixIdx) {
      errors.push('“参考资料”应位于附录之前')
    }
    for (const extra of actualH2) {
      if (!expectedH2.includes(extra)) errors.push('不允许新增 H2 章节: ' + extra)
    }
    if (JSON.stringify(h3) !== JSON.stringify(baseline.h3)) {
      errors.push('H3 小节与基线不一致（必须保留全部原小节与顺序）')
      const missing = baseline.h3.filter((h) => !h3.includes(h))
      const extra = h3.filter((h) => !baseline.h3.includes(h))
      if (missing.length)
        errors.push('  缺少 H3: ' + missing.slice(0, 8).join(' / ') + (missing.length > 8 ? ' …' : ''))
      if (extra.length) errors.push('  多出 H3: ' + extra.slice(0, 8).join(' / ') + (extra.length > 8 ? ' …' : ''))
      if (!missing.length && !extra.length) errors.push('  H3 顺序与基线不一致')
    }
    const tags = components(body)
    for (const comp of baseline.components || []) {
      if (!tags.includes(comp)) errors.push('缺少原文章 MDX 组件: <' + comp + '>')
    }
  }

  const refs = parseReferences(body)
  const bodyWithoutRefs =
    refs.start >= 0
      ? body
          .split('\n')
          .filter((_, i) => i < refs.start || i >= refs.end)
          .join('\n')
      : body
  const cited = [...new Set([...bodyWithoutRefs.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])))]
  if (refs.entries.length < MIN_REFERENCES) {
    errors.push(`参考资料少于 ${MIN_REFERENCES} 条，当前 ${refs.entries.length} 条`)
  }
  const refNums = refs.entries.map((e) => e.n)
  for (let i = 0; i < refNums.length; i += 1) {
    if (refNums[i] !== i + 1) errors.push('参考资料编号应从 1 连续递增，实际为: ' + refNums.join(','))
  }
  const refSet = new Set(refNums)
  for (const n of cited) if (!refSet.has(n)) errors.push(`文内引用 [${n}] 没有对应参考条目`)
  for (const e of refs.entries) {
    if (!cited.includes(e.n)) errors.push(`参考资料 [${e.n}] 未在正文中被引用`)
    if (!/\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(e.text)) {
      errors.push(`参考资料 [${e.n}] 缺少 Markdown 链接`)
    }
  }
  const urlStripped = body.replace(/\[[^\]]*\]\(https?:\/\/[^)]+\)/g, '').replace(/<https?:\/\/[^>]+>/g, '')
  if (/https?:\/\//.test(urlStripped)) errors.push('正文存在裸 URL，请改为 Markdown 链接')
  const internalLinks = [...body.matchAll(/\]\((\/zh\/posts\/[A-Za-z0-9-]+)\)/g)].map((m) => m[1])
  for (const link of [...new Set(internalLinks)]) {
    const target = link.split('/').pop()
    if (!fs.existsSync(path.join(ARTICLES_DIR, target + '.mdx'))) {
      errors.push(`内部链接指向不存在的文章: ${link}`)
    }
  }

  const metrics = styleMetrics(body)
  const styleRows = []
  for (const [name, cur] of Object.entries(metrics)) {
    const base = exemplarStyle[name]
    const warnLimit = base.rate * 1.2 + 0.05
    const errorLimit = base.rate * 1.5 + 0.1
    if (cur.rate > errorLimit) {
      errors.push(
        `限用表达“${name}”密度 ${cur.rate.toFixed(2)}/千字，超过基线 ${base.rate.toFixed(2)} 的报错阈值 ${errorLimit.toFixed(2)}`,
      )
      styleRows.push({ name, ...cur, base: base.rate, level: 'error' })
    } else if (cur.rate > warnLimit) {
      warnings.push(
        `限用表达“${name}”密度 ${cur.rate.toFixed(2)}/千字，高于基线 ${base.rate.toFixed(2)}（参考上限 ${errorLimit.toFixed(2)}）`,
      )
      styleRows.push({ name, ...cur, base: base.rate, level: 'warn' })
    }
  }
  if (/不是[^。；\n]{2,25}，?而是/.test(body) && styleMetrics(body)['不是…而是'].rate > 0.5) {
    // detailed threshold is handled above; this branch documents the pattern for readers
  }

  const paras = paragraphStats(body)
  if (paras.count && exemplarParas.cv && paras.cv < exemplarParas.cv * 0.45) {
    warnings.push(
      `段落长度变异系数 ${paras.cv.toFixed(2)} 明显低于范文 ${exemplarParas.cv.toFixed(2)}，注意段落节奏是否过于均匀`,
    )
  }

  const stats = {
    chars: text.length,
    h2: h2.length,
    h3: h3.length,
    refs: refs.entries.length,
    cited: cited.length,
    paragraphs: paras.count,
    paragraphMean: Math.round(paras.mean),
    paragraphCv: Number(paras.cv.toFixed(2)),
    components: components(body),
  }
  return { slug, errors, warnings, stats, styleRows }
}

function checkDuplicates(slugs, manifest, baselines) {
  const seen = new Map()
  const files = new Set(slugs)
  for (const [slug, entry] of Object.entries(manifest.articles)) {
    if (entry.status === 'accepted' || files.has(slug)) files.add(slug)
  }
  for (const slug of files) {
    const file = path.join(ARTICLES_DIR, slug + '.mdx')
    if (!fs.existsSync(file)) continue
    const { body } = parseFrontmatter(read(file))
    const noFence = stripFences(body)
    for (const block of noFence.split(/\n\s*\n/)) {
      const p = block.replace(/\s+/g, ' ').trim()
      if (p.length < 60) continue
      if (/^(#|\||<|>|\d+\.\s)/.test(p)) continue
      if (!seen.has(p)) seen.set(p, new Set())
      seen.get(p).add(slug)
    }
  }
  const findings = []
  for (const [p, set] of seen) {
    if (set.size > 1) findings.push([...set].join(', ') + ' :: ' + p.slice(0, 80))
  }
  return findings
}

function printHelp() {
  console.log(`用法:
  node scripts/check-articles.mjs --slug <slug[,slug...]>
  node scripts/check-articles.mjs --batch <batch-id>
  node scripts/check-articles.mjs --all
  node scripts/check-articles.mjs --slug <slug> --duplicates

说明:
  --slug         检查一篇或多篇文章（逗号分隔或重复传参）
  --batch        检查 manifest.json 中某个批次的全部文章
  --all          检查所有 status=accepted 的文章
  --duplicates   跨已接受/选中文章检查重复段落
`)
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    return
  }
  const manifest = readJson(MANIFEST_PATH)
  const baselines = readJson(BASELINES_PATH)
  let slugs = [...opts.slugs]
  if (opts.batch) {
    const batch = (manifest.batches || []).find((b) => b.id === opts.batch)
    if (!batch) throw new Error('Unknown batch: ' + opts.batch)
    slugs = [...new Set([...slugs, ...batch.articles])]
  }
  if (opts.all) {
    slugs = [
      ...new Set([
        ...slugs,
        ...Object.keys(manifest.articles).filter((s) => manifest.articles[s].status === 'accepted'),
      ]),
    ]
  }
  if (!slugs.length) {
    printHelp()
    process.exitCode = 1
    return
  }
  const exemplarPath = path.join(ROOT, manifest.exemplar)
  const exemplarText = read(exemplarPath)
  const exemplarBody = parseFrontmatter(exemplarText).body
  const exemplarStyle = styleMetrics(exemplarBody)
  const exemplarParas = paragraphStats(exemplarBody)

  let passed = 0
  let failed = 0
  const allWarnings = []
  for (const slug of slugs) {
    const result = checkArticle(slug, manifest, baselines, exemplarText, exemplarStyle, exemplarParas)
    if (result.errors.length) failed += 1
    else passed += 1
    const status = result.errors.length ? 'FAIL' : 'PASS'
    if (result.stats) {
      console.log(
        `[${status}] ${slug} | ${result.stats.chars} 字 | H2 ${result.stats.h2} / H3 ${result.stats.h3} | 参考 ${result.stats.refs} 条 | 错误 ${result.errors.length} / 警告 ${result.warnings.length}`,
      )
    } else {
      console.log(`[${status}] ${slug} | 错误 ${result.errors.length} / 警告 ${result.warnings.length}`)
    }
    for (const e of result.errors) console.log('  ERROR: ' + e)
    for (const w of result.warnings) console.log('  WARN:  ' + w)
    for (const w of result.warnings) allWarnings.push(slug + ': ' + w)
  }
  if (opts.duplicates || opts.batch || opts.all) {
    const dup = checkDuplicates(slugs, manifest, baselines)
    if (dup.length) {
      console.log('重复段落告警:')
      for (const d of dup.slice(0, 20)) console.log('  DUP: ' + d)
    } else {
      console.log('重复段落检查: 未发现跨文章重复段落')
    }
  }
  console.log(`汇总: ${passed} 通过 / ${failed} 失败（共 ${slugs.length} 篇）`)
  if (failed > 0) process.exitCode = 1
}

try {
  main()
} catch (err) {
  console.error('检查失败:', err.message)
  process.exitCode = 2
}
