#!/usr/bin/env node
/**
 * Check Chinese articles for AI-style sentence patterns listed in
 * docs/article-style-guide.md.
 *
 * Usage:
 *   node scripts/check-ai-style.mjs
 *   node scripts/check-ai-style.mjs ai-validation-debt why-vue-doesnt-need-react-fiber
 *
 * Exit code 0 when no pattern remains, 1 otherwise.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ARTICLES_DIR = path.join(ROOT, 'apps/web/articles/zh')

const RULES = [
  ['R01 而是', /而是/],
  ['R02 而非', /而非/],
  ['R03 而不是', /而不是/],
  ['R04 不在…而在', /不在于[^。！？\n]{1,40}?而(?:在于|在)|不在[^。！？\n]{1,20}?而在/],
  ['R05 与其…不如', /与其[^。！？\n]{1,50}?不如/],
  [
    'R06 不只是…更是/也',
    /(?:不只是|不仅仅是|不仅是|不光)[^。！？\n]{1,40}?(?:而是|更是|还是|也是|[，,]\s*更|[，,]\s*也)/,
  ],
  ['R07 不仅…还/也/更', /不仅[^。！？\n]{1,40}?[，,]?\s*(?:还|也|更|而且|并且)/],
  ['R08 真正的', /真正的/],
  ['R09 真正…的是', /真正[^。！？\n]{1,12}?的是|真正(?:的)?是/],
  ['R10 这才是/这正是/恰恰是', /这才是|这正是|恰恰是|恰恰相反/],
  ['R11 核心/关键/问题/答案/要点在于', /(?:核心|关键|问题|答案|要点)在于/],
  ['R12 这意味着/这说明/这解释了/这表明', /这意味着|这说明|这解释了|这表明/],
  ['R13 也就是说/换句话说/简单来说/简而言之', /也就是说|换句话说|简单来说|简而言之/],
  [
    'R14 值得注意的是/值得一提的是/需要指出的是/需要注意的是/不难看出/由此可见',
    /值得注意的是|值得一提的是|需要指出的是|需要注意的是|不难看出|由此可见/,
  ],
  ['R15 更重要的是/更关键的是/更值得关注的是', /更重要的是|更关键的是|更值得关注的是/],
  ['R16 所谓', /(?<!无)所谓的?/],
  ['R17 本质上', /本质上/],
  ['R18 破折号——', /——/],
  ['R19 原因在于', /原因在于/],
  ['R20 更是', /(?<![变])更是/],
  ['R21 标题中的先…再…口号', /^\s*#{1,6}\s[^\n]*(?<![优首事预原率领抢争])先(?!验)[^。！？\n]{0,24}?再/],
]

function stripLine(line) {
  return line.replace(/`[^`]*`/g, ' ')
}

function analyze(raw) {
  const lines = raw.split('\n')
  let start = 0
  if (lines[0] === '---') {
    const end = lines.indexOf('---', 1)
    if (end !== -1) start = end + 1
  }
  let fence = false
  const hits = []
  for (let i = start; i < lines.length; i += 1) {
    const rawLine = lines[i]
    if (/^\s*(`{3,}|~{3,})/.test(rawLine)) {
      fence = !fence
      continue
    }
    if (fence) continue
    const line = stripLine(rawLine)
    for (const [name, pattern] of RULES) {
      const re = new RegExp(pattern.source, 'g')
      const matches = line.match(re)
      if (matches) {
        hits.push({ name, line: i + 1, count: matches.length, text: line.trim().slice(0, 120) })
      }
    }
  }
  return hits
}

const args = process.argv.slice(2)
const slugs = args.length
  ? args
  : fs
      .readdirSync(ARTICLES_DIR)
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => f.slice(0, -4))
      .sort()

let total = 0
for (const slug of slugs) {
  const file = path.join(ARTICLES_DIR, `${slug}.mdx`)
  if (!fs.existsSync(file)) {
    console.error(`[ERROR] missing article: ${slug}`)
    total += 1
    continue
  }
  const hits = analyze(fs.readFileSync(file, 'utf8'))
  if (hits.length === 0) {
    console.log(`[${slug}] OK (0)`)
    continue
  }
  const count = hits.reduce((sum, hit) => sum + hit.count, 0)
  total += count
  console.log(`[${slug}] ${count} remaining`)
  for (const hit of hits) {
    console.log(`  ${hit.name} L${hit.line}: ${hit.text}`)
  }
}

console.log(`TOTAL REMAINING: ${total}`)
process.exitCode = total > 0 ? 1 : 0
