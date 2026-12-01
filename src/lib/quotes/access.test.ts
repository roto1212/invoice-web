import { notFound } from 'next/navigation'
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { resolveQuoteAccess } from '@/lib/quotes/access'
import type { Quote, QuoteItem, QuoteStatus } from '@/lib/quotes/types'

const queries = vi.hoisted(() => ({
  queryQuoteByToken: vi.fn(),
  queryQuoteItems: vi.fn(),
}))
vi.mock('@/lib/notion/queries', () => queries)

// 한눈에 가짜임을 알 수 있는 값만 쓴다.
const token = 'test-share-token-0000000000000000'

const quoteOf = (status: QuoteStatus): Quote => ({
  id: 'quote-id',
  quoteNumber: 'Q-TEST-001',
  clientName: '예시 고객사',
  status,
  issueDate: '2020-01-01',
  validUntil: '2020-01-31',
  notes: null,
  subtotal: 1000,
  tax: 100,
  total: 1100,
})
const items: QuoteItem[] = [
  { id: 'item-id', name: '항목', quantity: 1, unitPrice: 1000, amount: 1000 },
]

let warn: MockInstance

beforeEach(() => {
  vi.restoreAllMocks()
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  queries.queryQuoteByToken.mockReset()
  queries.queryQuoteItems.mockReset().mockResolvedValue(items)
})

describe('resolveQuoteAccess', () => {
  // 유효기간이 지난 견적서도 접근은 허용한다(만료는 화면에서 표시).
  it.each<QuoteStatus>(['발송', '확정'])(
    '%s 상태는 견적서와 항목을 돌려준다',
    async status => {
      queries.queryQuoteByToken.mockResolvedValue(quoteOf(status))

      await expect(resolveQuoteAccess(token)).resolves.toEqual({
        status: 'ok',
        quote: quoteOf(status),
        items,
      })
      expect(queries.queryQuoteByToken).toHaveBeenCalledWith(token)
      expect(queries.queryQuoteItems).toHaveBeenCalledWith('quote-id')
      expect(warn).not.toHaveBeenCalled()
    }
  )

  it.each(['', 'short', `${token}!`, 'a'.repeat(129)])(
    '형식이 잘못된 토큰(%j)은 조회하지 않고 거부한다',
    async invalid => {
      await expect(resolveQuoteAccess(invalid)).resolves.toStrictEqual({
        status: 'unavailable',
      })
      expect(queries.queryQuoteByToken).not.toHaveBeenCalled()
    }
  )

  it.each<[string, () => void, string]>([
    [
      '없는 토큰',
      () => queries.queryQuoteByToken.mockResolvedValue(null),
      'not_found',
    ],
    [
      '작성중',
      () => queries.queryQuoteByToken.mockResolvedValue(quoteOf('작성중')),
      'not_public',
    ],
    [
      '취소',
      () => queries.queryQuoteByToken.mockResolvedValue(quoteOf('취소')),
      'not_public',
    ],
    [
      '견적서 조회 예외',
      () =>
        queries.queryQuoteByToken.mockRejectedValue(new Error(`fail ${token}`)),
      'lookup_failed',
    ],
    [
      '항목 조회 예외',
      () => {
        queries.queryQuoteByToken.mockResolvedValue(quoteOf('발송'))
        queries.queryQuoteItems.mockRejectedValue(new Error(`fail ${token}`))
      },
      'lookup_failed',
    ],
  ])(
    '%s은 같은 unavailable이고 로그에 토큰이 없다',
    async (_label, arrange, reason) => {
      arrange()

      await expect(resolveQuoteAccess(token)).resolves.toStrictEqual({
        status: 'unavailable',
      })
      expect(warn).toHaveBeenCalledWith(
        '[quote-access] 접근 불가',
        expect.objectContaining({ reason })
      )
      // 토큰의 앞부분도 남기지 않는다.
      expect(JSON.stringify(warn.mock.calls)).not.toContain(token.slice(0, 4))
    }
  )

  it('Next.js 내부 예외는 삼키지 않고 다시 던진다', async () => {
    queries.queryQuoteByToken.mockImplementation(async () => notFound())

    await expect(resolveQuoteAccess(token)).rejects.toThrow()
    expect(warn).not.toHaveBeenCalled()
  })
})
