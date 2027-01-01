import { createServerFn } from '@tanstack/react-start'
import { incrementView as incrementViewService } from '@/src/features/engagement/services/views.server'
import { consumeRateLimit } from '@/src/server/rate-limit.server'
import { getClientIp } from '@/src/server/request-ip.server'
import { parseIncrementViewInput } from '@/src/server/validation.server'

/**
 * 阅读数 +1（TanStack Server Function）
 *
 * 客户端挂载后调用，POST 防缓存；指纹用于去重。
 */
export const incrementView = createServerFn({ method: 'POST' })
  .validator(parseIncrementViewInput)
  .handler(async ({ data }) => {
    if (!consumeRateLimit('incrementView', getClientIp())) return null

    return incrementViewService(data.slug, data.locale, data.fingerprint)
  })
