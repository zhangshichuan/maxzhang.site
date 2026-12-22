import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  isPhotoHotlinkAllowed,
  readPhotoFile,
  resolvePhotoFilePath,
  resolvePhotosPublicDir,
} from '@/src/features/photos/services/photo-files.server'

function headers(values: Record<string, string>) {
  return { get: (name: string) => values[name.toLowerCase()] ?? null }
}

const tempDirs: string[] = []
function tempDir(): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'photo-files-'))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('isPhotoHotlinkAllowed', () => {
  it('allows same-origin and direct requests', () => {
    expect(isPhotoHotlinkAllowed(headers({ 'sec-fetch-site': 'same-origin' }))).toBe(true)
    expect(isPhotoHotlinkAllowed(headers({ 'sec-fetch-site': 'none' }))).toBe(true)
  })

  it('rejects cross-site and same-site requests', () => {
    expect(isPhotoHotlinkAllowed(headers({ 'sec-fetch-site': 'cross-site' }))).toBe(false)
    expect(isPhotoHotlinkAllowed(headers({ 'sec-fetch-site': 'same-site' }))).toBe(false)
  })

  it('compares the referer host when sec-fetch-site is absent', () => {
    expect(isPhotoHotlinkAllowed(headers({ referer: 'https://maxzhang.site/photos', host: 'maxzhang.site' }))).toBe(
      true,
    )
    expect(isPhotoHotlinkAllowed(headers({ referer: 'https://evil.example/steal', host: 'maxzhang.site' }))).toBe(false)
    expect(isPhotoHotlinkAllowed(headers({ referer: 'not a url', host: 'maxzhang.site' }))).toBe(false)
  })

  it('allows requests with no referer and no sec-fetch-site', () => {
    expect(isPhotoHotlinkAllowed(headers({ host: 'maxzhang.site' }))).toBe(true)
  })
})

describe('resolvePhotoFilePath', () => {
  const root = '/srv/photos'

  it('resolves valid large and thumb keys', () => {
    expect(resolvePhotoFilePath(root, 'abc-123', '0-large.webp')).toBe('/srv/photos/photos/abc-123/0-large.webp')
    expect(resolvePhotoFilePath(root, 'abc-123', '12-thumb.webp')).toBe('/srv/photos/photos/abc-123/12-thumb.webp')
  })

  it('rejects path traversal and unexpected names', () => {
    expect(resolvePhotoFilePath(root, '../etc', '0-large.webp')).toBeNull()
    expect(resolvePhotoFilePath(root, 'a/b', '0-large.webp')).toBeNull()
    expect(resolvePhotoFilePath(root, 'abc', '../0-large.webp')).toBeNull()
    expect(resolvePhotoFilePath(root, 'abc', '0-large.png')).toBeNull()
    expect(resolvePhotoFilePath(root, 'abc', 'large.webp')).toBeNull()
  })
})

describe('readPhotoFile', () => {
  it('reads an existing file and returns null for missing or invalid keys', async () => {
    const dir = tempDir()
    const target = path.join(dir, 'photos', 'abc-123')
    mkdirSync(target, { recursive: true })
    writeFileSync(path.join(target, '0-large.webp'), Buffer.from('RIFFxxxxWEBP'))

    const photo = await readPhotoFile(dir, 'abc-123', '0-large.webp')
    expect(photo?.data.toString()).toBe('RIFFxxxxWEBP')
    expect(photo?.size).toBe(12)
    expect(await readPhotoFile(dir, 'abc-123', '1-large.webp')).toBeNull()
    expect(await readPhotoFile(dir, '../abc-123', '0-large.webp')).toBeNull()
  })
})

describe('resolvePhotosPublicDir', () => {
  it('prefers the explicit override', () => {
    expect(resolvePhotosPublicDir('/tmp/cwd', '/custom/dir')).toBe('/custom/dir')
  })

  it('uses .output/public/photos when present and falls back to public/photos', () => {
    const cwd = tempDir()
    expect(resolvePhotosPublicDir(cwd, undefined)).toBe(path.join(cwd, 'public/photos'))
    mkdirSync(path.join(cwd, '.output/public/photos'), { recursive: true })
    expect(resolvePhotosPublicDir(cwd, undefined)).toBe(path.join(cwd, '.output/public/photos'))
  })
})
