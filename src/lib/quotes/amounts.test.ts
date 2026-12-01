import { describe, expect, it } from 'vitest'
import { findAmountMismatches } from '@/lib/quotes/amounts'
import type { QuoteItem } from '@/lib/quotes/types'

const itemOf = (
  quantity: number,
  unitPrice: number,
  amount: number,
  id = 'item-1'
): QuoteItem => ({ id, name: '항목', quantity, unitPrice, amount })

const totalsOf = (subtotal: number, tax: number, total: number) => ({
  subtotal,
  tax,
  total,
})

describe('findAmountMismatches', () => {
  it('모든 값이 맞으면 빈 배열이다', () => {
    const items = [
      itemOf(1, 500000, 500000),
      itemOf(3, 800000, 2400000, 'item-2'),
      itemOf(2, 150000, 300000, 'item-3'),
    ]
    expect(
      findAmountMismatches(totalsOf(3200000, 320000, 3520000), items)
    ).toEqual([])
  })

  it('세금은 원 단위 미만을 버린다', () => {
    const items = [itemOf(1, 3200005, 3200005)]
    expect(
      findAmountMismatches(totalsOf(3200005, 320000, 3520005), items)
    ).toEqual([])
    // 반올림한 값은 불일치다.
    expect(
      findAmountMismatches(totalsOf(3200005, 320001, 3520006), items)
    ).toEqual([
      { field: 'tax', expected: 320000, actual: 320001 },
      { field: 'total', expected: 3520005, actual: 3520006 },
    ])
  })

  it('세금은 항목별이 아니라 소계에 한 번 적용한다', () => {
    // 항목별로 버리면 0 + 0 = 0원, 소계에 적용하면 1원이다.
    const items = [itemOf(1, 5, 5), itemOf(1, 5, 5, 'item-2')]
    expect(findAmountMismatches(totalsOf(10, 1, 11), items)).toEqual([])
  })

  it('항목 금액 불일치는 해당 항목을 알려준다', () => {
    const items = [itemOf(2, 1000, 2001)]
    expect(findAmountMismatches(totalsOf(2000, 200, 2200), items)).toEqual([
      { field: 'itemAmount', itemId: 'item-1', expected: 2000, actual: 2001 },
    ])
  })

  it('항목이 누락돼 소계가 다르면 불일치다', () => {
    const items = [itemOf(1, 1000, 1000)]
    expect(
      findAmountMismatches(totalsOf(2000, 200, 2200), items).map(m => m.field)
    ).toEqual(['subtotal', 'tax', 'total'])
  })

  it('합계만 다르면 합계 불일치다', () => {
    const items = [itemOf(1, 1000, 1000)]
    expect(findAmountMismatches(totalsOf(1000, 100, 1099), items)).toEqual([
      { field: 'total', expected: 1100, actual: 1099 },
    ])
  })

  it('항목이 없으면 모든 금액이 0이어야 한다', () => {
    expect(findAmountMismatches(totalsOf(0, 0, 0), [])).toEqual([])
    expect(findAmountMismatches(totalsOf(1, 0, 1), [])).not.toEqual([])
  })

  it('0원 항목을 처리한다', () => {
    expect(findAmountMismatches(totalsOf(0, 0, 0), [itemOf(3, 0, 0)])).toEqual(
      []
    )
  })

  it('소수 수량의 부동소수점 오차는 불일치로 보지 않는다', () => {
    // 0.1 × 3 === 0.30000000000000004, 0.1 + 0.2도 같은 오차가 난다.
    const items = [
      itemOf(0.1, 3, 0.1 * 3),
      itemOf(1.5, 333333, 499999.5, 'item-2'),
    ]
    const subtotal = 0.1 * 3 + 499999.5
    expect(
      findAmountMismatches(totalsOf(subtotal, 49999, subtotal + 49999), items)
    ).toEqual([])
  })

  it('큰 금액도 1원 차이를 잡아낸다', () => {
    const items = [itemOf(1000, 999999999, 999999999000)]
    const correct = totalsOf(999999999000, 99999999900, 1099999998900)
    expect(findAmountMismatches(correct, items)).toEqual([])
    expect(
      findAmountMismatches({ ...correct, total: correct.total + 1 }, items)
    ).toHaveLength(1)
  })

  it('안전한 정수 범위를 넘으면 예외를 던진다', () => {
    expect(() =>
      findAmountMismatches(totalsOf(0, 0, 0), [itemOf(1, 1e21, 1e21)])
    ).toThrow(RangeError)
  })
})
