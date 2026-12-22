import { createFileRoute } from '@tanstack/react-router'
import {
  isPhotoHotlinkAllowed,
  readPhotoFile,
  resolvePhotosPublicDir,
} from '@/src/features/photos/services/photo-files.server'

/**
 * 摄影展示副本（生产环境同源伺服）
 *
 * 上传后的 WebP 由 storage 服务写入 photos_data 卷，公开地址为
 * /photos/photos/<uuid>/<index>-large.webp。Nitro 的静态资源清单在构建期固化，
 * 运行期新增的文件不会被静态处理（会落到旧的 /photos/$slug 重定向），
 * 所以这里按白名单从磁盘读取并补上防盗链校验。
 * dev 环境由 Vite 直接伺服 public/photos，不会走到这里。
 */
async function handlePhoto(request: Request, id: string, file: string, headOnly: boolean): Promise<Response> {
  if (!isPhotoHotlinkAllowed(request.headers)) {
    return new Response('Forbidden', { status: 403 })
  }
  const photo = await readPhotoFile(resolvePhotosPublicDir(), id, file)
  if (!photo) {
    return new Response('Not found', { status: 404 })
  }
  const etag = `"${photo.size.toString(16)}-${Math.floor(photo.mtimeMs).toString(16)}"`
  if (request.headers.get('if-none-match') === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag } })
  }
  const headers = {
    'Content-Type': 'image/webp',
    'Content-Length': String(photo.size),
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: etag,
    'X-Content-Type-Options': 'nosniff',
  }
  if (headOnly) {
    return new Response(null, { status: 200, headers })
  }
  return new Response(new Uint8Array(photo.data), { status: 200, headers })
}

export const Route = createFileRoute('/_en/photos/photos/$id/$file')({
  server: {
    handlers: {
      GET: ({ request, params }) => handlePhoto(request, params.id, params.file, false),
      HEAD: ({ request, params }) => handlePhoto(request, params.id, params.file, true),
    },
  },
})
