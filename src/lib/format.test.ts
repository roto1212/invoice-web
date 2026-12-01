import { describe, expect, it } from 'vitest'
import {
  formatDate,
  formatQuantity,
  formatWon,
  toSeoulDate,
} from '@/lib/format'

describe('formatWon', () => {
  it.each([
    [0, '₩0'],
    [1000, '₩1,000'],
    [3520005, '₩3,520,005'],
    [499999.5, '₩499,999.5'],
    [-1000, '-₩1,000'],
  ])('%d → %s', (amount, expected) => {
    expect(formatWon(amount)).toBe(expected)
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY])(
    '%d는 예외를 던진다',
    amount => {
      expect(() => formatWon(amount)).toThrow(RangeError)
    }
  )
})

describe('toSeoulDate', () => {
  it('한국 자정 전후로 날짜가 바뀐다', () => {
    expect(toSeoulDate(new Date('2030-12-31T14:59:59.999Z'))).toBe('2030-12-31')
    expect(toSeoulDate(new Date('2030-12-31T15:00:00Z'))).toBe('2031-01-01')
  })
})

describe('formatDate', () => {
  it('YYYY.MM.DD로 바꾼다', () => {
    expect(formatDate('2030-01-05')).toBe('2030.01.05')
  })

  it.each(['2030-02-30', '2030-1-5', '2030-01-05T09:00:00+09:00', ''])(
    '날짜가 아닌 값(%j)은 예외를 던진다',
    value => {
      expect(() => formatDate(value)).toThrow()
    }
  )
})

describe('formatQuantity', () => {
  it.each([
    [1, '1'],
    [1234, '1,234'],
    [1.5, '1.5'],
    [0.000001, '0.000001'],
  ])('%s → %s', (quantity, expected) => {
    expect(formatQuantity(quantity)).toBe(expected)
  })

  it.each([NaN, Infinity])('유한하지 않은 값 %s은 거부한다', quantity => {
    expect(() => formatQuantity(quantity)).toThrow(RangeError)
  })
})
