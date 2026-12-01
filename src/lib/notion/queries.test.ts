import { APIErrorCode, APIResponseError } from '@notionhq/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import quoteItemFixture from '@/lib/notion/__fixtures__/quote-item-page.json'
import quoteFixture from '@/lib/notion/__fixtures__/quote-page.json'
import { queryQuoteByToken, queryQuoteItems } from '@/lib/notion/queries'

// 실제 Notion은 호출하지 않는다.
const { query, retrievePage, retrieveProperty } = vi.hoisted(() => ({
  query: vi.fn(),
  retrievePage: vi.fn(),
  retrieveProperty: vi.fn(),
}))
vi.mock('@/lib/notion/client', () => ({
  getNotionClient: () => ({
    dataSources: { query },
    pages: {
      retrieve: retrievePage,
      properties: { retrieve: retrieveProperty },
    },
  }),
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
  retrievePage.mockReset()
  retrieveProperty.mockReset()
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

const itemOf = (id: string) => ({ ...quoteItemFixture, id })
const quotePageWithRelation = (ids: string[], hasMore = false) => ({
  properties: {
    항목: {
      id: 'relation-property-id',
      type: 'relation',
      relation: ids.map(id => ({ id })),
      has_more: hasMore,
    },
  },
})
const relationList = (ids: string[], nextCursor: string | null = null) => ({
  object: 'list',
  results: ids.map(id => ({ type: 'relation', relation: { id } })),
  has_more: nextCursor !== null,
  next_cursor: nextCursor,
})
const idsOf = async (quoteId: string) =>
  (await queryQuoteItems(quoteId)).map(item => item.id)

describe('queryQuoteItems', () => {
  it('다음 커서가 없을 때까지 모두 모은다', async () => {
    query
      .mockResolvedValueOnce(page([itemOf('a')], 'cursor-2'))
      .mockResolvedValueOnce(page([itemOf('b')]))
    retrievePage.mockResolvedValue(quotePageWithRelation(['a', 'b']))

    await expect(idsOf('quote-page-id')).resolves.toEqual(['a', 'b'])
    expect(query).toHaveBeenCalledTimes(2)
    expect(query.mock.calls[1]?.[0]).toMatchObject({
      start_cursor: 'cursor-2',
      filter: { property: '견적서', relation: { contains: 'quote-page-id' } },
    })
  })

  it('조회 순서와 관계없이 relation 순서로 정렬한다', async () => {
    query.mockResolvedValue(page([itemOf('b'), itemOf('c'), itemOf('a')]))
    retrievePage.mockResolvedValue(quotePageWithRelation(['a', 'b', 'c']))

    await expect(idsOf('quote-page-id')).resolves.toEqual(['a', 'b', 'c'])
    expect(retrieveProperty).not.toHaveBeenCalled()
  })

  it('relation에 더 있으면 속성 항목을 끝까지 읽어 정렬한다', async () => {
    query.mockResolvedValue(page([itemOf('c'), itemOf('a'), itemOf('b')]))
    retrievePage.mockResolvedValue(quotePageWithRelation(['a'], true))
    retrieveProperty
      .mockResolvedValueOnce(relationList(['a', 'b'], 'cursor-2'))
      .mockResolvedValueOnce(relationList(['c']))

    await expect(idsOf('quote-page-id')).resolves.toEqual(['a', 'b', 'c'])
    expect(retrieveProperty.mock.calls.map(call => call[0])).toEqual([
      {
        page_id: 'quote-page-id',
        property_id: 'relation-property-id',
        page_size: 100,
      },
      {
        page_id: 'quote-page-id',
        property_id: 'relation-property-id',
        page_size: 100,
        start_cursor: 'cursor-2',
      },
    ])
  })

  it('relation에 없는 항목은 버리지 않고 뒤에 둔다', async () => {
    query.mockResolvedValue(page([itemOf('x'), itemOf('a')]))
    retrievePage.mockResolvedValue(quotePageWithRelation(['a']))

    await expect(idsOf('quote-page-id')).resolves.toEqual(['a', 'x'])
  })

  it('relation 응답 형식이 다르면 실패한다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    query.mockResolvedValue(page([itemOf('a')]))
    retrievePage.mockResolvedValue({ properties: {} })

    await expect(queryQuoteItems('quote-page-id')).rejects.toThrow('매핑 실패')
  })
})
