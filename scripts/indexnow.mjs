#!/usr/bin/env node
/**
 * Notify IndexNow (Microsoft Bing, Yandex, Naver, Seznam.cz, Yep) about new or updated URLs.
 *
 * Usage:
 *   node scripts/indexnow.mjs all       # submit every URL in the live sitemap
 *   node scripts/indexnow.mjs changed   # submit URLs affected by the pushed commits
 *
 * The key is discovered from apps/web/public/<hex>.txt (the file name is the key,
 * and the file content must equal it). Google does not participate in IndexNow.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC_DIR = path.join(ROOT, 'apps/web/public')
const SITE = 'https://maxzhang.site'
const HOST = 'maxzhang.site'
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const CORE_PATHS = [
  '/',
  '/zh',
  '/posts',
  '/zh/posts',
  '/news',
  '/zh/news',
  '/about',
  '/zh/about',
  '/categories/ai',
  '/categories/backend',
  '/categories/frontend',
  '/categories/devops',
  '/zh/categories/ai',
  '/zh/categories/backend',
  '/zh/categories/frontend',
  '/zh/categories/devops',
]

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function readKey() {
  const candidates = fs.readdirSync(PUBLIC_DIR).filter((name) => /^[0-9a-f]{16,128}\.txt$/.test(name))
  for (const file of candidates) {
    const key = file.replace(/\.txt$/, '')
    if (fs.readFileSync(path.join(PUBLIC_DIR, file), 'utf8').trim() === key) return key
  }
  throw new Error('IndexNow key file not found in apps/web/public')
}

function mapChangedFiles(files) {
  const urls = new Set()
  let coreTouched = false
  for (const file of files) {
    const article = /^apps\/web\/articles\/(en|zh)\/([^/]+)\.mdx?$/.exec(file)
    if (article) {
      const [, locale, slug] = article
      urls.add(locale === 'zh' ? SITE + '/zh/posts/' + slug : SITE + '/posts/' + slug)
      continue
    }
    if (/^apps\/web\/src\/(routes|features|i18n)\//.test(file)) coreTouched = true
  }
  if (coreTouched) for (const p of CORE_PATHS) urls.add(SITE + p)
  return [...urls]
}

async function fetchWithRetry(url, options = {}, attempts = 8) {
  let lastError
  for (let i = 0; i < attempts; i += 1) {
    try {
      const response = await fetch(url, options)
      if (response.ok) return response
      lastError = new Error('HTTP ' + response.status + ' for ' + url)
    } catch (error) {
      lastError = error
    }
    await wait(10000)
  }
  throw lastError
}

async function allUrls(key) {
  const keyResponse = await fetchWithRetry(SITE + '/' + key + '.txt')
  const liveKey = (await keyResponse.text()).trim()
  if (liveKey !== key) throw new Error('Live key file mismatch: ' + liveKey)
  const sitemapResponse = await fetchWithRetry(SITE + '/sitemap.xml')
  const xml = await sitemapResponse.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim())
}

function changedUrls() {
  const before = process.env.BEFORE_SHA || ''
  const head = process.env.HEAD_SHA || 'HEAD'
  if (!before || /^0+$/.test(before)) return null
  try {
    const output = execFileSync('git', ['diff', '--name-only', before, head], { cwd: ROOT, encoding: 'utf8' })
    return mapChangedFiles(
      output
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    )
  } catch {
    // 浅克隆拿不到 before 提交时退回全量（sitemap 中的全部 URL）。
    return null
  }
}

async function submit(key, urls) {
  let accepted = 0
  for (let i = 0; i < urls.length; i += 10000) {
    const batch = urls.slice(i, i + 10000)
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation: SITE + '/' + key + '.txt', urlList: batch }),
    })
    console.log('IndexNow batch of ' + batch.length + ' -> HTTP ' + response.status)
    if (response.status !== 200 && response.status !== 202) {
      throw new Error(
        'IndexNow rejected batch with HTTP ' + response.status + ': ' + (await response.text()).slice(0, 300),
      )
    }
    accepted += batch.length
  }
  return accepted
}

async function main() {
  const mode = process.argv[2] === 'all' ? 'all' : 'changed'
  const key = readKey()
  let urls
  if (mode === 'all') {
    urls = await allUrls(key)
  } else {
    const mapped = changedUrls()
    urls = mapped === null ? await allUrls(key) : mapped
  }
  if (urls.length === 0) {
    console.log('IndexNow: no changed URLs to submit')
    return
  }
  const accepted = await submit(key, urls)
  console.log('IndexNow: submitted ' + accepted + ' URL(s)')
}

main().catch((error) => {
  console.error('IndexNow failed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
})
