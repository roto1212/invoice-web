import { describe, expect, it } from 'vitest'
import { shareTokenSchema } from '@/lib/quotes/token'

const isValid = (token: string) => shareTokenSchema.safeParse(token).success

describe('shareTokenSchema', () => {
  it('base64url 문자로 된 32~128자 토큰을 허용한다', () => {
    expect(isValid('IFGemDJR1Ypfnr8VwH2jSfW_z_wIpZP3levOE0YYbjk')).toBe(true)
    expect(isValid('a'.repeat(32))).toBe(true)
    expect(isValid('a'.repeat(128))).toBe(true)
    expect(isValid('-_'.repeat(16))).toBe(true)
  })

  it('길이가 32자 미만이거나 128자 초과면 거부한다', () => {
    expect(isValid('')).toBe(false)
    expect(isValid('a'.repeat(31))).toBe(false)
    expect(isValid('a'.repeat(129))).toBe(false)
  })

  it('base64url 외 문자를 거부한다', () => {
    const base = 'a'.repeat(31)
    for (const ch of ['+', '/', '=', '.', '한', '\u0000']) {
      expect(isValid(base + ch)).toBe(false)
    }
  })

  it('공백과 줄바꿈이 섞인 토큰을 거부한다', () => {
    const token = 'a'.repeat(32)
    expect(isValid(` ${token}`)).toBe(false)
    expect(isValid(`${token} `)).toBe(false)
    expect(isValid(`${token}\n`)).toBe(false)
    expect(isValid('a'.repeat(16) + ' ' + 'a'.repeat(16))).toBe(false)
  })

  it('URL 인코딩된 문자를 거부한다', () => {
    expect(isValid('a'.repeat(30) + '%2F')).toBe(false)
    expect(isValid('a'.repeat(30) + '%20')).toBe(false)
  })

  it('문자열이 아닌 값을 거부한다', () => {
    expect(shareTokenSchema.safeParse(undefined).success).toBe(false)
    expect(shareTokenSchema.safeParse(12345).success).toBe(false)
  })
})
