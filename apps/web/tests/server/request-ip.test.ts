import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getRequestHeaderMock, getRequestIPMock } = vi.hoisted(() => ({
  getRequestHeaderMock: vi.fn(),
  getRequestIPMock: vi.fn(),
}))

vi.mock('@tanstack/react-start/server', () => ({
  getRequestHeader: getRequestHeaderMock,
  getRequestIP: getRequestIPMock,
}))

import { getClientIp, normalizeClientIp, resolveClientIp } from '@/src/server/request-ip.server'

describe('normalizeClientIp', () => {
  it('接受合法 IPv4 并去除首尾空白', () => {
    expect(normalizeClientIp('203.0.113.5')).toBe('203.0.113.5')
    expect(normalizeClientIp('  203.0.113.5  ')).toBe('203.0.113.5')
    expect(normalizeClientIp('\t198.51.100.7\n')).toBe('198.51.100.7')
  })

  it('接受合法 IPv6', () => {
    expect(normalizeClientIp('2001:db8::1')).toBe('2001:db8::1')
    expect(normalizeClientIp('::1')).toBe('::1')
    expect(normalizeClientIp('  2001:DB8::ABCD  ')).toBe('2001:db8::abcd')
  })

  it('将 IPv4-mapped IPv6 规范化成 IPv4（前缀不区分大小写）', () => {
    expect(normalizeClientIp('::ffff:203.0.113.5')).toBe('203.0.113.5')
    expect(normalizeClientIp('::FFFF:203.0.113.5')).toBe('203.0.113.5')
    expect(normalizeClientIp('  ::ffff:198.51.100.7  ')).toBe('198.51.100.7')
  })

  it('拒绝空值与非法格式', () => {
    const invalidValues: Array<string | null | undefined> = [
      '',
      '   ',
      null,
      undefined,
      'garbage',
      'evil',
      '1.2.3.4, 5.6.7.8',
      '1.2.3.4:80',
      '999.1.1.1',
      '::ffff:',
      '::ffff:not-an-ip',
      '[2001:db8::1]',
    ]

    for (const value of invalidValues) {
      expect(normalizeClientIp(value)).toBeNull()
    }
  })
})

describe('resolveClientIp', () => {
  it('优先使用合法的 X-Real-IP', () => {
    expect(resolveClientIp({ xRealIp: '203.0.113.5', socketIp: '10.0.0.1' })).toBe('203.0.113.5')
    expect(resolveClientIp({ xRealIp: '  ::ffff:203.0.113.6  ', socketIp: '10.0.0.1' })).toBe('203.0.113.6')
  })

  it('X-Real-IP 非法或缺失时回退到 socket IP', () => {
    expect(resolveClientIp({ xRealIp: 'evil', socketIp: '198.51.100.2' })).toBe('198.51.100.2')
    expect(resolveClientIp({ xRealIp: '1.2.3.4, 5.6.7.8', socketIp: '::ffff:198.51.100.3' })).toBe('198.51.100.3')
    expect(resolveClientIp({ xRealIp: null, socketIp: '::1' })).toBe('::1')
    expect(resolveClientIp({ socketIp: '  10.0.0.8 ' })).toBe('10.0.0.8')
  })

  it('socket 非法或两者都缺失时返回 unknown', () => {
    expect(resolveClientIp({ xRealIp: 'evil', socketIp: 'garbage' })).toBe('unknown')
    expect(resolveClientIp({ xRealIp: null, socketIp: null })).toBe('unknown')
    expect(resolveClientIp({})).toBe('unknown')
  })
})

describe('getClientIp', () => {
  beforeEach(() => {
    getRequestHeaderMock.mockReset()
    getRequestIPMock.mockReset()
  })

  it('优先使用合法的 X-Real-IP，且读取 socket IP 时关闭 XFF', () => {
    getRequestHeaderMock.mockReturnValue('203.0.113.9')
    getRequestIPMock.mockReturnValue('10.0.0.1')

    expect(getClientIp()).toBe('203.0.113.9')
    expect(getRequestHeaderMock).toHaveBeenCalledWith('x-real-ip')
    expect(getRequestHeaderMock).not.toHaveBeenCalledWith('x-forwarded-for')
    expect(getRequestIPMock).toHaveBeenCalledWith({ xForwardedFor: false })
  })

  it('X-Real-IP 非法时回退到 socket 地址', () => {
    getRequestHeaderMock.mockReturnValue('1.2.3.4, 5.6.7.8')
    getRequestIPMock.mockReturnValue('::ffff:198.51.100.8')

    expect(getClientIp()).toBe('198.51.100.8')
    expect(getRequestIPMock).toHaveBeenCalledWith({ xForwardedFor: false })
  })

  it('X-Real-IP 读取抛错但 socket 合法时回退到 socket 地址', () => {
    getRequestHeaderMock.mockImplementation(() => {
      throw new Error('no request context')
    })
    getRequestIPMock.mockReturnValue('198.51.100.9')

    expect(getClientIp()).toBe('198.51.100.9')
  })

  it('两者缺失时返回 unknown', () => {
    getRequestHeaderMock.mockReturnValue(undefined)
    getRequestIPMock.mockReturnValue(undefined)

    expect(getClientIp()).toBe('unknown')
  })

  it('两者都抛错（无请求上下文）时返回 unknown', () => {
    getRequestHeaderMock.mockImplementation(() => {
      throw new Error('no request context')
    })
    getRequestIPMock.mockImplementation(() => {
      throw new Error('no request context')
    })

    expect(getClientIp()).toBe('unknown')
  })
})
