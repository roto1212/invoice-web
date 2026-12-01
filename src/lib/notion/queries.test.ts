import { APIErrorCode, APIResponseError } from '@notionhq/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import quoteItemFixture from '@/lib/notion/__fixtures__/quote-item-page.json'
import quoteFixture from '@/lib/notion/__fixtures__/quote-page.json'
import { queryQuoteByToken, queryQuoteItems } from '@/lib/notion/queries'

// 실제 Notion은 호출하지 않는다.
const query = vi.hoisted(() => vi.fn())
vi.mock('@/lib/notion/client', () => ({
  getNotionClient: () => ({ dataSources: { query } }),
}))
vi.mock('@/lib/env', () => ({
  getServerEnv: () => ({
    NOTION_QUOTES_DATA_SOURCE_ID: 'quotes-source',
    NOTION_QUOTE_ITEMS_DATA_SOURCE_ID: 'items-source',
  }),
}))

const token = 'test-share-token-0000000000000000'
const page = (results: unknown[], nextCursor: string | null = null) => ({
  results,
  has_more: nextCursor !== null,
  next_cursor: nextCursor,
})

beforeEach(() => {
  query.mockReset()
  vi.restoreAllMocks()
})

describe('queryQuoteByToken', () => {
  it('토큰 일치와 공개 상태를 쿼리 조건으로 보낸다', async () => {
    query.mockResolvedValue(page([quoteFixture]))

    await expect(queryQuoteByToken(token)).resolves.toMatchObject({
      quoteNumber: 'Q-TEST-001',
    })
    expect(query).toHaveBeenCalledWith({
      data_source_id: 'quotes-source',
      filter: {
        and: [
          { property: '공유토큰', rich_text: { equals: token } },
          {
            or: [
              { property: '상태', select: { equals: '발송' } },
              { property: '상태', select: { equals: '확정' } },
            ],
          },
        ],
      },
      page_size: 2,
    })
  })

  it('결과가 없으면 null을 돌려준다', async () => {
    query.mockResolvedValue(page([]))
    await expect(queryQuoteByToken(token)).resolves.toBeNull()
  })

  it('공유토큰이 대소문자까지 같지 않으면 null을 돌려준다', async () => {
    query.mockResolvedValue(page([quoteFixture]))
    await expect(queryQuoteByToken(token.toUpperCase())).resolves.toBeNull()
  })

  it('같은 토큰이 2건이면 실패한다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    query.mockResolvedValue(page([quoteFixture, quoteFixture]))
    await expect(queryQuoteByToken(token)).rejects.toThrow('2건 이상')
  })

  it.each([
    [429, APIErrorCode.RateLimited, 'rate_limited'],
    [400, APIErrorCode.ValidationError, 'client_error'],
    [503, APIErrorCode.ServiceUnavailable, 'server_error'],
  ])(
    '%i 오류를 %s(%s)로 기록하고 토큰은 남기지 않는다',
    async (status, code, kind) => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {})
      const error = new APIResponseError({
        code,
        status,
        message: `invalid filter: ${token}`,
        headers: new Headers(),
        rawBodyText: token,
        additional_data: undefined,
        request_id: 'request-id',
      })
      query.mockRejectedValue(error)

      await expect(queryQuoteByToken(token)).rejects.toBe(error)
      expect(log).toHaveBeenCalledWith(
        '[notion] 요청 실패',
        expect.objectContaining({ kind, status, code })
      )
      expect(JSON.stringify(log.mock.calls)).not.toContain(token)
    }
  )
})

describe('queryQuoteItems', () => {
  it('다음 커서가 없을 때까지 모두 모은다', async () => {
    query
      .mockResolvedValueOnce(page([quoteItemFixture], 'cursor-2'))
      .mockResolvedValueOnce(page([quoteItemFixture]))

    await expect(queryQuoteItems('quote-page-id')).resolves.toHaveLength(2)
    expect(query).toHaveBeenCalledTimes(2)
    expect(query.mock.calls[1]?.[0]).toMatchObject({
      start_cursor: 'cursor-2',
      filter: { property: '견적서', relation: { contains: 'quote-page-id' } },
    })
  })
})
