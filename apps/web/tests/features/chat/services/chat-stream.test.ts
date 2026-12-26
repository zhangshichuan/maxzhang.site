import { beforeEach, describe, expect, it, vi } from 'vitest'

const { findFirstMock } = vi.hoisted(() => ({
  findFirstMock: vi.fn(),
}))

vi.mock('@/src/server/db', () => ({
  prisma: {
    viewLog: {
      findFirst: findFirstMock,
    },
  },
}))

const userMessage = (content: string) => [{ role: 'user' as const, content }]

const eventBody = (events: string) => {
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(events))
      controller.close()
    },
  })
}

const sse = (...events: unknown[]) => events.map((event) => 'data: ' + JSON.stringify(event) + '\n\n').join('')

const okStream = (events: unknown[] = [{ type: 'done' }]) => ({
  ok: true,
  body: eventBody(sse(...events)),
})

async function drain(result: AsyncGenerator<string> | { error: unknown }) {
  if ('error' in result) return
  for await (const chunk of result) {
    void chunk
  }
}

describe('圆桌流式服务', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
    const { chatStreamTestUtils } = await import('@/src/features/chat/services')
    chatStreamTestUtils.resetRateLimitState()
    chatStreamTestUtils.setDailyLimitForTest(100)
  })

  it('会在访问数据库前拒绝缺失的指纹', async () => {
    const { streamChat } = await import('@/src/features/chat/services')

    await expect(streamChat(userMessage('hello'), '')).resolves.toEqual({
      error: 'INVALID_FINGERPRINT',
    })
    expect(findFirstMock).not.toHaveBeenCalled()
  })

  it('会拒绝无效指纹', async () => {
    findFirstMock.mockResolvedValue(null)
    const { streamChat } = await import('@/src/features/chat/services')

    await expect(streamChat(userMessage('hello'), 'fp-1')).resolves.toEqual({
      error: 'INVALID_FINGERPRINT',
    })
    expect(findFirstMock).toHaveBeenCalledWith({
      where: { fingerprint: 'fp-1' },
    })
  })

  it('会在调用上游前拒绝空消息数组', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { streamChat } = await import('@/src/features/chat/services')

    await expect(streamChat([], 'fp-1')).resolves.toEqual({ error: 'INVALID_MESSAGE' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('会拒绝非法角色', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { streamChat } = await import('@/src/features/chat/services')

    await expect(streamChat([{ role: 'system', content: 'hi' }] as never, 'fp-1')).resolves.toEqual({
      error: 'INVALID_MESSAGE',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('会校验 assistant 消息的宾客是圆桌上的 20 人之一', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { streamChat } = await import('@/src/features/chat/services')

    await expect(streamChat([{ role: 'assistant', content: '你好' }] as never, 'fp-1')).resolves.toEqual({
      error: 'INVALID_MESSAGE',
    })
    await expect(
      streamChat([{ role: 'assistant', content: '你好', guest: 'nobody' }] as never, 'fp-1'),
    ).resolves.toEqual({ error: 'INVALID_MESSAGE' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('会拒绝超长用户消息、超长回复和超过 120 条的历史', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { streamChat } = await import('@/src/features/chat/services')

    await expect(streamChat(userMessage('a'.repeat(2001)), 'fp-1')).resolves.toEqual({
      error: 'MESSAGE_TOO_LONG',
    })

    const longReply = [
      { role: 'assistant' as const, content: 'a'.repeat(4001), guest: 'steve-jobs' as const },
      ...userMessage('hi'),
    ]
    await expect(streamChat(longReply, 'fp-1')).resolves.toEqual({ error: 'MESSAGE_TOO_LONG' })

    const tooMany = Array.from({ length: 121 }, (_, index) => ({
      role: 'user' as const,
      content: 'hi-' + index,
    }))
    await expect(streamChat(tooMany, 'fp-1')).resolves.toEqual({ error: 'INVALID_MESSAGE' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('会在上游响应失败时返回上游错误', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
    const { streamChat } = await import('@/src/features/chat/services')

    await expect(streamChat(userMessage('hello'), 'fp-1')).resolves.toEqual({ error: 'UPSTREAM_ERROR' })
  })

  it('会透传上游的错误码', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    for (const code of ['INVALID_GUEST', 'SERVICE_BUSY', 'SERVICE_DAILY_LIMIT'] as const) {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: false,
          json: () => Promise.resolve({ error: code }),
        }),
      )
      const { streamChat } = await import('@/src/features/chat/services')
      await expect(streamChat(userMessage('hello'), 'fp-1')).resolves.toEqual({ error: code })
    }
  })

  it('会将完整历史和事件流发送给上游，不再传宾客名单', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    const events = [
      { type: 'guest_start', guest: 'charlie-munger' },
      { type: 'delta', guest: 'charlie-munger', text: 'hello' },
      { type: 'delta', guest: 'charlie-munger', text: '中文' },
      { type: 'guest_end', guest: 'charlie-munger' },
      { type: 'done' },
    ]
    const fetchMock = vi.fn().mockResolvedValue(okStream(events))
    vi.stubGlobal('fetch', fetchMock)
    const { streamChat } = await import('@/src/features/chat/services')

    const history = [
      { role: 'user' as const, content: ' 帮我看运势  ' },
      { role: 'assistant' as const, content: '老夫观你印堂发亮', guest: 'charlie-munger' as const },
      { role: 'user' as const, content: ' 然后呢  ' },
    ]
    const result = await streamChat(history, 'fp-1')
    expect(result).not.toHaveProperty('error')

    const chunks: string[] = []
    if (!('error' in result)) {
      for await (const chunk of result) chunks.push(chunk)
    }
    expect(chunks).toEqual(events.map((event) => JSON.stringify(event) + '\n'))
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:9000/api/v1/chat/stream',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          messages: [
            { role: 'user', content: '帮我看运势' },
            { role: 'assistant', content: '老夫观你印堂发亮', guest: 'charlie-munger' },
            { role: 'user', content: '然后呢' },
          ],
        }),
      }),
    )
  })

  it('会按指纹执行内存中的小时频率限制', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    vi.stubGlobal('fetch', () => Promise.resolve(okStream()))
    const { streamChat } = await import('@/src/features/chat/services')

    for (let index = 0; index < 30; index += 1) {
      const result = await streamChat(userMessage('hello-' + index), 'fp-1')
      expect(result).not.toHaveProperty('error')
      await drain(result)
    }

    await expect(streamChat(userMessage('blocked'), 'fp-1')).resolves.toEqual({ error: 'RATE_LIMIT' })
  })

  it('会按 IP 执行内存中的小时频率限制', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    vi.stubGlobal('fetch', () => Promise.resolve(okStream()))
    const { streamChat } = await import('@/src/features/chat/services')

    for (let index = 0; index < 30; index += 1) {
      const result = await streamChat(userMessage('hello-' + index), 'fp-ip', '1.2.3.4')
      expect(result).not.toHaveProperty('error')
      await drain(result)
    }

    await expect(streamChat(userMessage('blocked'), 'fp-ip', '1.2.3.4')).resolves.toEqual({
      error: 'RATE_LIMIT',
    })
  })

  it('会按指纹执行每日额度上限，每轮固定扣 1 点', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    const twoGuests = [
      { type: 'guest_start', guest: 'charlie-munger' },
      { type: 'delta', guest: 'charlie-munger', text: 'a' },
      { type: 'guest_end', guest: 'charlie-munger' },
      { type: 'guest_start', guest: 'steve-jobs' },
      { type: 'delta', guest: 'steve-jobs', text: 'b' },
      { type: 'guest_end', guest: 'steve-jobs' },
      { type: 'done' },
    ]
    vi.stubGlobal('fetch', () => Promise.resolve(okStream(twoGuests)))
    const { chatStreamTestUtils, streamChat } = await import('@/src/features/chat/services')
    chatStreamTestUtils.setDailyLimitForTest(2)

    for (let index = 0; index < 2; index += 1) {
      const result = await streamChat(userMessage('hello-' + index), 'fp-1')
      expect(result).not.toHaveProperty('error')
      await drain(result)
    }

    await expect(streamChat(userMessage('blocked'), 'fp-1')).resolves.toEqual({ error: 'DAILY_LIMIT' })
  })

  it('会按 IP 执行每日额度上限', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    vi.stubGlobal('fetch', () => Promise.resolve(okStream()))
    const { chatStreamTestUtils, streamChat } = await import('@/src/features/chat/services')
    chatStreamTestUtils.setDailyLimitForTest(3)

    for (let index = 0; index < 3; index += 1) {
      const result = await streamChat(userMessage('hello-' + index), 'fp-ip-2', '2.3.4.5')
      expect(result).not.toHaveProperty('error')
      await drain(result)
    }

    await expect(streamChat(userMessage('blocked'), 'fp-ip-2', '2.3.4.5')).resolves.toEqual({
      error: 'DAILY_LIMIT',
    })
  })

  it('上游失败时不扣点', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
    const { chatStreamTestUtils, streamChat } = await import('@/src/features/chat/services')
    chatStreamTestUtils.setDailyLimitForTest(1)

    await expect(streamChat(userMessage('hello'), 'fp-fail', '4.5.6.7')).resolves.toEqual({
      error: 'UPSTREAM_ERROR',
    })
    vi.stubGlobal('fetch', () => Promise.resolve(okStream()))
    const result = await streamChat(userMessage('hello'), 'fp-fail', '4.5.6.7')
    expect(result).not.toHaveProperty('error')
    await drain(result)
  })

  it('同一指纹同时只能有一条流', async () => {
    findFirstMock.mockResolvedValue({ id: 1 })
    const encoder = new TextEncoder()
    let controller: ReadableStreamDefaultController<Uint8Array> | null = null
    const pendingBody = new ReadableStream<Uint8Array>({
      start(streamController) {
        controller = streamController
      },
    })
    const closedBody = new ReadableStream<Uint8Array>({
      start(streamController) {
        streamController.enqueue(encoder.encode('data: {"type":"done"}\n'))
        streamController.close()
      },
    })
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, body: pendingBody })
        .mockResolvedValueOnce({ ok: true, body: closedBody }),
    )
    const { streamChat } = await import('@/src/features/chat/services')

    const first = await streamChat(userMessage('第一条'), 'fp-busy', '7.8.9.10')
    expect(first).not.toHaveProperty('error')

    await expect(streamChat(userMessage('第二条'), 'fp-busy', '7.8.9.10')).resolves.toEqual({ error: 'BUSY' })

    controller!.enqueue(encoder.encode('data: {"type":"done"}\n'))
    controller!.close()
    await drain(first)

    const third = await streamChat(userMessage('第三条'), 'fp-busy', '7.8.9.10')
    expect(third).not.toHaveProperty('error')
    await drain(third)
  })
})
