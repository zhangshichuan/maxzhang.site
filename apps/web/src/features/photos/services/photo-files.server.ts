import { existsSync } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'

/** 与 storage 服务的对象 key 白名单一致：photos/<id>/<index>-(large|thumb).webp */
const ID_PATTERN = /^[a-zA-Z0-9-]+$/
const FILE_PATTERN = /^\d+-(large|thumb)\.webp$/

export interface HeaderReader {
  get(name: string): string | null
}

/**
 * 摄影展示副本防盗链：仅允许同源引用与直接打开（无 Referer / sec-fetch-site: none），
 * 跨站 Referer 与 sec-fetch-site: cross-site / same-site 一律拒绝。
 * 与 vite.config.ts 里 dev 插件的规则保持一致。
 */
export function isPhotoHotlinkAllowed(headers: HeaderReader): boolean {
  const secFetchSite = headers.get('sec-fetch-site')
  if (secFetchSite === 'same-origin' || secFetchSite === 'none') return true
  if (secFetchSite === 'same-site' || secFetchSite === 'cross-site') return false
  const referer = headers.get('referer')
  if (!referer) return true
  try {
    return new URL(referer).host === headers.get('host')
  } catch {
    return false
  }
}

/** 把 /photos/photos/{id}/{file} 解析成 photos 根目录下的真实路径；非法 key 返回 null。 */
export function resolvePhotoFilePath(photosDir: string, id: string, file: string): string | null {
  if (!ID_PATTERN.test(id) || !FILE_PATTERN.test(file)) return null
  const root = path.resolve(photosDir)
  const full = path.resolve(root, 'photos', id, file)
  if (!full.startsWith(`${root}${path.sep}`)) return null
  return full
}

/**
 * 定位展示副本根目录：显式配置 PHOTOS_PUBLIC_DIR 时优先使用；
 * 生产镜像里 photos_data 卷挂在 .output/public/photos；本地回退 public/photos。
 */
export function resolvePhotosPublicDir(
  cwd: string = process.cwd(),
  configured = process.env.PHOTOS_PUBLIC_DIR,
): string {
  const trimmed = configured?.trim()
  if (trimmed) return trimmed
  const outputDir = path.join(cwd, '.output/public/photos')
  if (existsSync(outputDir)) return outputDir
  return path.join(cwd, 'public/photos')
}

export interface PhotoFile {
  data: Buffer
  size: number
  mtimeMs: number
}

/** 读取展示副本；key 非法、文件不存在或不是普通文件时返回 null。 */
export async function readPhotoFile(photosDir: string, id: string, file: string): Promise<PhotoFile | null> {
  const full = resolvePhotoFilePath(photosDir, id, file)
  if (!full) return null
  try {
    const info = await stat(full)
    if (!info.isFile()) return null
    const data = await readFile(full)
    return { data, size: info.size, mtimeMs: info.mtimeMs }
  } catch {
    return null
  }
}
