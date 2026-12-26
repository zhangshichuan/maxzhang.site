import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { getGuest, GUESTS, GUEST_IDS, guestName, isGuestId } from '@/src/features/chat/model/guests'

describe('圆桌宾客名录', () => {
  it('固定 20 位，id 唯一且与 chat 服务的提示词文件一一对应', () => {
    expect(GUEST_IDS.length).toBe(20)
    expect(GUESTS.length).toBe(20)
    expect(new Set(GUEST_IDS).size).toBe(GUEST_IDS.length)
    const personaDir = path.resolve(process.cwd(), '../services/chat/personas')
    for (const guest of GUESTS) {
      const file = path.join(personaDir, guest.id + '.md')
      expect(fs.existsSync(file), 'missing persona file: ' + file).toBe(true)
      const content = fs.readFileSync(file, 'utf8')
      expect(content.startsWith('# ')).toBe(true)
      expect(content).toContain(guest.name.en)
      expect(isGuestId(guest.id)).toBe(true)
    }
  })

  it('每位宾客都有中英文名、领域和字母标牌', () => {
    for (const guest of GUESTS) {
      expect(guest.name.zh.length).toBeGreaterThan(0)
      expect(guest.name.en.length).toBeGreaterThan(0)
      expect(guest.short.zh.length).toBeGreaterThan(0)
      expect(guest.short.en.length).toBeGreaterThan(0)
      expect(guest.field.zh.length).toBeGreaterThan(0)
      expect(guest.field.en.length).toBeGreaterThan(0)
      expect(guest.initials.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('按语言返回姓名，短名用于标牌和消息头', () => {
    const jobs = getGuest('steve-jobs')
    expect(guestName(jobs, 'zh')).toBe('史蒂夫·乔布斯')
    expect(guestName(jobs, 'en')).toBe('Steve Jobs')
    expect(guestName(jobs, 'zh', true)).toBe('乔布斯')
    expect(guestName(jobs, 'en', true)).toBe('Jobs')
  })
})
