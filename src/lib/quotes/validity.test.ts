import { describe, expect, it } from 'vitest'
import { isQuoteExpired } from '@/lib/quotes/validity'

// 한국 시각은 +09:00으로 적는다.
const kst = (dateTime: string) => new Date(`${dateTime}+09:00`)

describe('isQuoteExpired', () => {
  const validUntil = '2030-03-15'

  it.each([
    ['전날', '2030-03-14T12:00:00', false],
    ['당일 시작', '2030-03-15T00:00:00', false],
    ['당일 마지막 순간', '2030-03-15T23:59:59.999', false],
    ['다음날 시작', '2030-03-16T00:00:00', true],
    ['다음날', '2030-03-16T12:00:00', true],
  ])('유효기간 %s', (_label, dateTime, expired) => {
    expect(isQuoteExpired(validUntil, kst(dateTime))).toBe(expired)
  })

  it('UTC 날짜가 아니라 한국 날짜로 판정한다', () => {
    // UTC로는 아직 3월 15일이지만 한국은 16일 00:30이다.
    expect(isQuoteExpired(validUntil, new Date('2030-03-15T15:30:00Z'))).toBe(
      true
    )
    // UTC로는 3월 15일 14:59, 한국은 같은 날 23:59다.
    expect(isQuoteExpired(validUntil, new Date('2030-03-15T14:59:00Z'))).toBe(
      false
    )
  })

  it('연도가 바뀌는 경계를 판정한다', () => {
    expect(isQuoteExpired('2030-12-31', kst('2031-01-01T00:00:00'))).toBe(true)
  })

  it('유효기간이 없으면 만료로 보지 않는다', () => {
    expect(isQuoteExpired(null, kst('2099-01-01T00:00:00'))).toBe(false)
  })

  it('잘못된 기준 시각은 예외를 던진다', () => {
    expect(() => isQuoteExpired(validUntil, new Date('invalid'))).toThrow(
      RangeError
    )
  })
})
