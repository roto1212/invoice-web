import { describe, expect, it } from 'vitest'
import { findAmountMismatches } from '@/lib/quotes/amounts'
import {
  expiredQuoteView,
  manyItemsQuoteView,
  noNotesQuoteView,
  quoteViewFixtures,
} from '@/lib/quotes/fixtures'
import { quoteItemSchema, quoteSchema } from '@/lib/quotes/types'

describe('quoteViewFixtures', () => {
  it.each(quoteViewFixtures.map(view => [view.quote.quoteNumber, view]))(
    '%s는 도메인 스키마와 금액 규칙을 통과한다',
    (_label, view) => {
      expect(quoteSchema.parse(view.quote)).toEqual(view.quote)
      for (const item of view.items) quoteItemSchema.parse(item)
      expect(findAmountMismatches(view.quote, view.items)).toEqual([])
    }
  )

  it('만료, 비고 없음, 30행 이상 사례를 담는다', () => {
    expect(expiredQuoteView.isExpired).toBe(true)
    expect(noNotesQuoteView.quote.notes).toBeNull()
    expect(manyItemsQuoteView.items.length).toBeGreaterThanOrEqual(30)
  })
})
