import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Server Function 校验器源码级测试
 *
 * 扫描 apps/web/src/features/**\/server-functions/*.ts，确保每个 createServerFn
 * 都配有 .validator(...) 且校验器引用命名解析器（如 parseLocaleInput），
 * 而不是 (data) => data 形式的直通。只读取源码，不依赖运行时环境。
 */

const CREATE_SERVER_FN_PATTERN = /createServerFn\(/g
const VALIDATOR_PATTERN = /\.validator\(/g
const NAMED_PARSER_PATTERN = /\bparse[A-Z]\w*\b/
const REQUIRED_FEATURES = ['engagement', 'posts', 'home', 'news', 'taste'] as const
const MIN_SERVER_FN_COUNT = 16

interface ServerFunctionSource {
  file: string
  feature: string
  createServerFnCount: number
  validatorCount: number
  validators: string[]
}

/** 定位 apps/web/src/features：兼容 vitest 工作目录为 apps/web 或仓库根目录。 */
function resolveFeaturesDir(): string {
  const candidates = [path.resolve(process.cwd(), 'src/features'), path.resolve(process.cwd(), 'apps/web/src/features')]
  const found = candidates.find((candidate) => fs.existsSync(candidate))
  if (!found) throw new Error('Cannot locate apps/web/src/features')
  return found
}

/** 递归查找目录名 server-functions 下的 .ts 文件。 */
function collectServerFunctionFiles(dir: string): string[] {
  const files: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'node_modules') continue
    const full = path.join(dir, entry.name)
    if (entry.name === 'server-functions') {
      for (const child of fs.readdirSync(full, { withFileTypes: true })) {
        if (child.isFile() && child.name.endsWith('.ts')) files.push(path.join(full, child.name))
      }
      continue
    }
    files.push(...collectServerFunctionFiles(full))
  }
  return files.sort()
}

/** 用括号深度扫描提取每个 .validator(...) 的完整参数文本（忽略字符串字面量内的括号）。 */
function extractValidatorArguments(source: string): string[] {
  const marker = '.validator('
  const args: string[] = []
  let cursor = 0
  while (cursor < source.length) {
    const start = source.indexOf(marker, cursor)
    if (start === -1) break
    let index = start + marker.length
    let depth = 1
    let quote: string | null = null
    let escaped = false
    while (index < source.length && depth > 0) {
      const char = source[index]
      if (quote) {
        if (escaped) escaped = false
        else if (char === '\\') escaped = true
        else if (char === quote) quote = null
      } else if (char === '"' || char === "'" || char === '`') {
        quote = char
      } else if (char === '(') {
        depth += 1
      } else if (char === ')') {
        depth -= 1
      }
      index += 1
    }
    if (depth !== 0) throw new Error('Unbalanced .validator( call in source')
    args.push(source.slice(start + marker.length, index - 1))
    cursor = index
  }
  return args
}

function analyzeFile(featuresDir: string, file: string): ServerFunctionSource {
  const source = fs.readFileSync(file, 'utf8')
  const segments = path.relative(featuresDir, file).split(path.sep)
  return {
    file: path.relative(process.cwd(), file),
    feature: segments[0],
    createServerFnCount: source.match(CREATE_SERVER_FN_PATTERN)?.length ?? 0,
    validatorCount: source.match(VALIDATOR_PATTERN)?.length ?? 0,
    validators: extractValidatorArguments(source),
  }
}

const featuresDir = resolveFeaturesDir()
const allSources = collectServerFunctionFiles(featuresDir).map((file) => analyzeFile(featuresDir, file))
const sourcesWithServerFn = allSources.filter((item) => item.createServerFnCount > 0)

describe('Server Function 校验器（源码级）', () => {
  it('扫描到所有 server-functions 文件并覆盖五个功能目录', () => {
    expect(sourcesWithServerFn.length).toBeGreaterThan(0)

    const features = new Set(sourcesWithServerFn.map((item) => item.feature))
    for (const feature of REQUIRED_FEATURES) {
      expect(features.has(feature), `缺少功能目录: ${feature}`).toBe(true)
    }

    const total = sourcesWithServerFn.reduce((sum, item) => sum + item.createServerFnCount, 0)
    expect(total).toBeGreaterThanOrEqual(MIN_SERVER_FN_COUNT)
  })

  it('每个 createServerFn 都有且仅有一个 .validator(...)', () => {
    for (const item of sourcesWithServerFn) {
      expect(item.validatorCount, item.file).toBe(item.createServerFnCount)
      expect(item.validators.length, item.file).toBe(item.createServerFnCount)
    }
  })

  it('校验器参数不是直通函数或裸 data，且引用命名解析器', () => {
    for (const item of sourcesWithServerFn) {
      for (const argument of item.validators) {
        const trimmed = argument.trim()
        const compact = trimmed.replace(/\s+/g, '')
        const context = `${item.file}: .validator(${trimmed})`

        expect(trimmed, context).not.toBe('')
        expect(trimmed, context).not.toBe('data')
        expect(compact, context).not.toBe('data')
        expect(trimmed, context).not.toMatch(/=>\s*data\s*$/)
        expect(compact, context).not.toMatch(/=>data$/)
        expect(trimmed, context).toMatch(NAMED_PARSER_PATTERN)
      }
    }
  })

  it('括号深度扫描能正确处理嵌套括号与字符串', () => {
    const source = [
      "createServerFn({ method: 'GET' })",
      "  .validator(wrap(() => parseThing({ note: ')' })))",
      '  .validator(parseLocaleInput)',
    ].join('\n')
    expect(extractValidatorArguments(source)).toEqual(["wrap(() => parseThing({ note: ')' }))", 'parseLocaleInput'])
  })
})
