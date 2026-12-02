import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getQuoteByToken,
  QUOTE_NOT_FOUND,
  QUOTE_NOT_PUBLIC,
} from '@/lib/quotes/get-quote'
import type { Quote, QuoteItem } from '@/lib/quotes/types'

const queries = vi.hoisted(() => ({
  queryQuoteByToken: vi.fn(),
  queryQuoteItems: vi.fn(),
}))
vi.mock('@/lib/notion/queries', () => queries)

const cache = vi.hoisted(() => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }))
vi.mock('next/cache', () => cache)

const token = 'test-share-token-0000000000000000'
const quote: Quote = {
  id: 'quote-id',
  quoteNumber: 'Q-TEST-001',
  clientName: '예시 고객사',
  status: '발송',
  issueDate: '2020-01-01',
  validUntil: null,
  notes: null,
  subtotal: 1000,
  tax: 100,
  total: 1100,
}
const items: QuoteItem[] = [
  { id: 'item-id', name: '항목', quantity: 1, unitPrice: 1000, amount: 1000 },
]

beforeEach(() => {
  vi.stubEnv('NOTION_API_KEY', 'test-api-key')
  vi.stubEnv('NOTION_QUOTES_DATA_SOURCE_ID', '0'.repeat(32))
  vi.stubEnv('NOTION_QUOTE_ITEMS_DATA_SOURCE_ID', '1'.repeat(32))
  vi.stubEnv('QUOTE_CACHE_REVALIDATE_SECONDS', '')
  cache.cacheLife.mockReset()
  cache.cacheTag.mockReset()
  queries.queryQuoteByToken.mockReset().mockResolvedValue(quote)
  queries.queryQuoteItems.mockReset().mockResolvedValue(items)
})

describe('getQuoteByToken', () => {
  it('공개 견적서와 항목을 돌려주고 태그를 붙인다', async () => {
    await expect(getQuoteByToken(token)).resolves.toEqual({ quote, items })
    expect(queries.queryQuoteByToken).toHaveBeenCalledWith(token)
    expect(queries.queryQuoteItems).toHaveBeenCalledWith('quote-id')
    expect(cache.cacheTag).toHaveBeenCalledWith('quotes', 'quote:quote-id')
  })

  it('캐시 주기는 기본 300초(만료는 두 배)다', async () => {
    await getQuoteByToken(token)
    expect(cache.cacheLife).toHaveBeenCalledWith({
      stale: 60,
      revalidate: 300,
      expire: 600,
    })
  })

  it('환경변수로 캐시 주기를 바꾼다', async () => {
    vi.stubEnv('QUOTE_CACHE_REVALIDATE_SECONDS', '120')
    // getServerEnv는 처음 읽은 값을 보관하므로 모듈을 새로 불러온다.
    vi.resetModules()
    const fresh = await import('@/lib/quotes/get-quote')
    await fresh.getQuoteByToken(token)
    expect(cache.cacheLife).toHaveBeenCalledWith({
      stale: 60,
      revalidate: 120,
      expire: 240,
    })
  })

  it('없는 토큰은 던진다(캐시되지 않게)', async () => {
    queries.queryQuoteByToken.mockResolvedValue(null)
    await expect(getQuoteByToken(token)).rejects.toMatchObject({
      name: QUOTE_NOT_FOUND,
    })
    expect(queries.queryQuoteItems).not.toHaveBeenCalled()
    expect(cache.cacheTag).not.toHaveBeenCalled()
  })

  it.each(['작성중', '취소'] as const)(
    '%s 상태는 던진다(캐시되지 않게)',
    async status => {
      queries.queryQuoteByToken.mockResolvedValue({ ...quote, status })
      await expect(getQuoteByToken(token)).rejects.toMatchObject({
        name: QUOTE_NOT_PUBLIC,
      })
      expect(queries.queryQuoteItems).not.toHaveBeenCalled()
    }
  )

  it('조회 예외는 그대로 전파한다', async () => {
    queries.queryQuoteItems.mockRejectedValue(new Error('notion down'))
    await expect(getQuoteByToken(token)).rejects.toThrow('notion down')
  })
})
