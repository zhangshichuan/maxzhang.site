/**
 * 客户端 IP 解析
 *
 * 生产环境 nginx 通过 `proxy_set_header X-Real-IP $remote_addr` 覆盖客户端传入的
 * X-Real-IP（见 deploy/nginx/sites/maxzhang.site）；应用在 docker-compose 中只有
 * 单个容器并绑定 127.0.0.1，所以该头的值由 nginx 写入，可以作为限流键。
 *
 * 绝不信任客户端原始 X-Forwarded-For：读取 socket 地址时必须显式传入
 * `{ xForwardedFor: false }`，避免通过伪造 XFF 绕过限流。
 */

import { isIP } from 'node:net'
import { getRequestHeader, getRequestIP } from '@tanstack/react-start/server'

const IPV4_MAPPED_PREFIX = '::ffff:'

/**
 * 规范化并校验单个 IP 字符串：
 * - 去除首尾空白，空值返回 null；
 * - 去掉 IPv4-mapped IPv6 前缀（不区分大小写，如 `::ffff:203.0.113.5`）；
 * - 用 `node:net` 的 isIP 校验，合法时返回规范化字符串（十六进制统一小写），非法返回 null。
 */
export function normalizeClientIp(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (trimmed.length === 0) return null

  const candidate = trimmed.toLowerCase().startsWith(IPV4_MAPPED_PREFIX)
    ? trimmed.slice(IPV4_MAPPED_PREFIX.length)
    : trimmed

  if (isIP(candidate) === 0) return null
  return candidate.toLowerCase()
}

/**
 * 优先使用 nginx 写入的 X-Real-IP，其次回退到 socket 地址，都不可用时归为 'unknown'。
 */
export function resolveClientIp(input: { xRealIp?: string | null; socketIp?: string | null }): string {
  return normalizeClientIp(input.xRealIp) ?? normalizeClientIp(input.socketIp) ?? 'unknown'
}

// 无请求上下文（例如单元测试直接调用）时 getRequestHeader 会抛错，此时视为缺失。
function readRealIpHeader(): string | undefined {
  try {
    return getRequestHeader('x-real-ip')
  } catch {
    return undefined
  }
}

// 无请求上下文时 getRequestIP 会抛错，此时视为缺失。
function readSocketIp(): string | undefined {
  try {
    // 必须关闭 X-Forwarded-For 读取：只信任 socket 地址。
    return getRequestIP({ xForwardedFor: false })
  } catch {
    return undefined
  }
}

export function getClientIp(): string {
  return resolveClientIp({
    xRealIp: readRealIpHeader(),
    socketIp: readSocketIp(),
  })
}
