import { notFound } from 'next/navigation'
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { resolveQuoteAccess } from '@/lib/quotes/access'
import { QUOTE_NOT_FOUND, QUOTE_NOT_PUBLIC } from '@/lib/quotes/get-quote'
import type { Quote, QuoteItem } from '@/lib/quotes/types'

const source = vi.hoisted(() => ({ getQuoteByToken: vi.fn() }))
vi.mock('@/lib/quotes/get-quote', async importOriginal => ({
  ...(await importOriginal<typeof import('@/lib/quotes/get-quote')>()),
  getQuoteByToken: source.getQuoteByToken,
}))

// 한눈에 가짜임을 알 수 있는 값만 쓴다.
const token = 'test-share-token-0000000000000000'

const quote: Quote = {
  id: 'quote-id',
  quoteNumber: 'Q-TEST-001',
  clientName: '예시 고객사',
  status: '발송',
  issueDate: '2020-01-01',
  validUntil: '2020-01-31',
  notes: null,
  subtotal: 1000,
  tax: 100,
  total: 1100,
}
const items: QuoteItem[] = [
  { id: 'item-id', name: '항목', quantity: 1, unitPrice: 1000, amount: 1000 },
]

// 캐시 함수가 던지는 "공개할 수 없음" 예외를 흉내 낸다.
const errorNamed = (name: string) => Object.assign(new Error('test'), { name })

let warn: MockInstance

beforeEach(() => {
  vi.restoreAllMocks()
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  source.getQuoteByToken.mockReset().mockResolvedValue({ quote, items })
})

describe('resolveQuoteAccess', () => {
  // 유효기간이 지난 견적서도 접근은 허용한다(만료는 화면에서 표시).
  it('공개 견적서와 항목을 돌려준다', async () => {
    await expect(resolveQuoteAccess(token)).resolves.toEqual({
      status: 'ok',
      quote,
      items,
    })
    expect(source.getQuoteByToken).toHaveBeenCalledWith(token)
    expect(warn).not.toHaveBeenCalled()
  })

  it.each(['', 'short', `${token}!`, 'a'.repeat(129)])(
    '형식이 잘못된 토큰(%j)은 조회하지 않고 거부한다',
    async invalid => {
      await expect(resolveQuoteAccess(invalid)).resolves.toStrictEqual({
        status: 'unavailable',
      })
      expect(source.getQuoteByToken).not.toHaveBeenCalled()
    }
  )

  it.each<[string, () => void, string]>([
    [
      '없는 토큰',
      () =>
        source.getQuoteByToken.mockRejectedValue(errorNamed(QUOTE_NOT_FOUND)),
      'not_found',
    ],
    [
      '미공개 상태',
      () =>
        source.getQuoteByToken.mockRejectedValue(errorNamed(QUOTE_NOT_PUBLIC)),
      'not_public',
    ],
    [
      '조회 예외',
      () =>
        source.getQuoteByToken.mockRejectedValue(new Error(`fail ${token}`)),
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

  describe('금액 검증', () => {
    it.each<[string, Quote, QuoteItem[], string]>([
      ['항목 금액', quote, [{ ...items[0], amount: 999 }], 'itemAmount'],
      ['소계', { ...quote, subtotal: 1001 }, items, 'subtotal'],
      ['세금', { ...quote, tax: 99 }, items, 'tax'],
      ['합계', { ...quote, total: 1101 }, items, 'total'],
    ])(
      '%s이 다르면 unavailable이고 견적번호와 불일치 항목만 기록한다',
      async (_label, badQuote, badItems, field) => {
        source.getQuoteByToken.mockResolvedValue({
          quote: badQuote,
          items: badItems,
        })

        await expect(resolveQuoteAccess(token)).resolves.toStrictEqual({
          status: 'unavailable',
        })
        expect(warn).toHaveBeenCalledWith(
          '[quote-access] 접근 불가',
          expect.objectContaining({
            reason: 'amount_mismatch',
            quoteNumber: 'Q-TEST-001',
            mismatches: expect.arrayContaining([
              expect.objectContaining({ field }),
            ]),
          })
        )
        expect(JSON.stringify(warn.mock.calls)).not.toContain(token.slice(0, 4))
      }
    )

    it('금액 계산이 불가능한 값(NaN)도 예외 없이 unavailable로 처리한다', async () => {
      source.getQuoteByToken.mockResolvedValue({
        quote,
        items: [{ ...items[0], quantity: Number.NaN }],
      })

      await expect(resolveQuoteAccess(token)).resolves.toStrictEqual({
        status: 'unavailable',
      })
      expect(warn).toHaveBeenCalledWith(
        '[quote-access] 접근 불가',
        expect.objectContaining({ reason: 'lookup_failed' })
      )
    })
  })

  it('Next.js 내부 예외는 삼키지 않고 다시 던진다', async () => {
    source.getQuoteByToken.mockImplementation(async () => notFound())

    await expect(resolveQuoteAccess(token)).rejects.toThrow()
    expect(warn).not.toHaveBeenCalled()
  })
})
