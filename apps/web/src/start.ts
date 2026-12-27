import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start'
import { scheduleRetentionCleanup } from '@/src/server/retention.server'

/**
 * Start 服务端实例
 *
 * 显式挂载 CSRF 中间件：Server Function 只接受同源请求，
 * 防止跨站伪造调用（评论、阅读数、聊天等写路径都走 Server Function）。
 */
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
})

/**
 * 每个请求顺带触发按小时节流的 SQLite 留存清理。
 * 日志/配额/队列表只在站点有流量时增长，因此清理也由请求驱动；
 * 清理只删除过期日志行，不改动评论、阅读量聚合和作品数据。
 */
const retentionMiddleware = createMiddleware({ type: 'request' }).server(({ next }) => {
  void scheduleRetentionCleanup()
  return next()
})

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, retentionMiddleware],
}))
