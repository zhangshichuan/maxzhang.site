import { createServerFn } from '@tanstack/react-start'
import type { ChatWireMessage } from '@/src/features/chat/model/message'
import { streamChat } from '@/src/features/chat/services/chat-stream.server'
import type { ChatErrorCode } from '@/src/features/chat/services/chat-stream.server'

/**
 * 圆桌流式传输服务端操作
 *
 * 接收完整消息历史与浏览器指纹，返回流式事件或错误。
 * 由 Go 服务的主持人决定这一轮谁接话，客户端不再传宾客名单。
 *
 * @param messages - 完整消息历史（用户 + 圆桌宾客）
 * @param fingerprint - 浏览器指纹，用于频率限制和验证
 * @returns 圆桌事件异步生成器或错误对象
 */
export const chatStream = createServerFn({ method: 'POST', strict: false })
  .validator((data: { messages: ChatWireMessage[]; fingerprint: string }) => data)
  .handler(async ({ data }): Promise<AsyncGenerator<string> | { error: ChatErrorCode }> =>
    streamChat(data.messages, data.fingerprint),
  )
