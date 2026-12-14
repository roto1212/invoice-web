import { APIErrorCode, APIResponseError } from '@notionhq/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { listAdminQuoteSources } from '@/lib/admin/list-quotes'
import { toAdminQuoteRows } from '@/lib/admin/link-state'
import itemFixture from '@/lib/notion/__fixtures__/quote-item-page.json'
import quoteFixture from '@/lib/notion/__fixtures__/quote-page.json'

// 실제 Notion은 호출하지 않는다.
const { query, retrievePage } = vi.hoisted(() => ({
  query: vi.fn(),
  retrievePage: vi.fn(),
}))
vi.mock('@/lib/notion/client', () => ({
  getNotionClient: () => ({
    dataSources: { query },
    pages: { retrieve: retrievePage },
  }),
}))
vi.mock('@/lib/env', () => ({
  getServerEnv: () => ({
    NOTION_QUOTES_DATA_SOURCE_ID: 'quotes-source',
    NOTION_QUOTE_ITEMS_DATA_SOURCE_ID: 'items-source',
  }),
}))

type Page = Record<string, unknown>

const text = (value: string) => [{ type: 'text', plain_text: value }]
const formula = (number: number) => ({
  type: 'formula',
  formula: { type: 'number', number },
})

// 항목 1개(1,000원)에 맞는 견적서.
function quotePage(
  id: string,
  {
    number = `Q-${id}`,
    token = `fake-token-${id}`.padEnd(40, 'x'),
    issueDate = '2026-12-01',
    status = '발송',
    total = 1100,
  } = {}
): Page {
  return {
    ...quoteFixture,
    id,
    properties: {
      ...quoteFixture.properties,
      견적번호: { type: 'title', title: text(number) },
      공유토큰: { type: 'rich_text', rich_text: text(token) },
      상태: { type: 'select', select: { name: status } },
      발행일: { type: 'date', date: { start: issueDate } },
      소계: { type: 'rollup', rollup: { type: 'number', number: 1000 } },
      세금: formula(100),
      합계: formula(total),
    },
  }
}

function itemPage(quoteId: string, id = `item-${quoteId}`): Page {
  return {
    ...itemFixture,
    id,
    properties: {
      ...itemFixture.properties,
      수량: { type: 'number', number: 1 },
      단가: { type: 'number', number: 1000 },
      금액: formula(1000),
      견적서: { type: 'relation', relation: [{ id: quoteId }] },
    },
  }
}

// data source별로 100건씩 나눠 돌려준다.
function serve(quotes: Page[], items: Page[]) {
  query.mockImplementation(
    async (args: { data_source_id: string; start_cursor?: string }) => {
      const all = args.data_source_id === 'quotes-source' ? quotes : items
      const from = Number(args.start_cursor ?? 0)
      const hasMore = from + 100 < all.length
      return {
        results: all.slice(from, from + 100),
        has_more: hasMore,
        next_cursor: hasMore ? String(from + 100) : null,
      }
    }
  )
}

const rows = async () =>
  toAdminQuoteRows(await listAdminQuoteSources(), {
    baseUrl: 'https://a.example',
    now: new Date('2026-12-14T00:00:00Z'),
  })

const states = async () =>
  (await rows()).map(row => [row.quoteNumber, row.linkState])

describe('listAdminQuoteSources', () => {
  const logs: unknown[][] = []

  beforeEach(() => {
    query.mockReset()
    retrievePage.mockReset()
    vi.restoreAllMocks()
    logs.length = 0
    for (const level of ['warn', 'error'] as const) {
      vi.spyOn(console, level).mockImplementation((...args) => {
        logs.push(args)
      })
    }
  })

  it('101건 이상도 누락 없이 모으고 견적서별 조회를 하지 않는다', async () => {
    const ids = Array.from({ length: 150 }, (_, i) => `p${i}`)
    serve(
      ids.map(id => quotePage(id)),
      ids.map(id => itemPage(id))
    )

    const result = await rows()

    expect(result).toHaveLength(150)
    expect(result.every(row => row.linkState === 'ready')).toBe(true)
    // 견적서 2쪽 + 항목 2쪽. 조건(filter) 없이 조회한다.
    expect(query).toHaveBeenCalledTimes(4)
    expect(query.mock.calls.every(([args]) => !('filter' in args))).toBe(true)
    expect(retrievePage).not.toHaveBeenCalled()
  })

  it('한 견적서 행이 깨지면 그 행만 mapping_error다', async () => {
    const broken = quotePage('bad')
    Object.assign(broken.properties as Page, {
      클라이언트명: { type: 'rich_text', rich_text: [] },
    })
    serve([quotePage('ok'), broken], [itemPage('ok'), itemPage('bad')])

    await expect(states()).resolves.toEqual([
      ['Q-ok', 'ready'],
      ['Q-bad', 'mapping_error'],
    ])
    expect(JSON.stringify(logs)).not.toContain('fake-token')
  })

  it('깨진 행의 토큰도 중복 판정에 넣는다', async () => {
    const token = 'fake-token-shared'.padEnd(40, 'x')
    const broken = quotePage('bad', { token })
    Object.assign(broken.properties as Page, {
      상태: { type: 'select', select: null },
    })
    serve([quotePage('ok', { token }), broken], [itemPage('ok')])

    await expect(states()).resolves.toEqual([
      ['Q-ok', 'duplicate_token'],
      ['Q-bad', 'mapping_error'],
    ])
  })

  it('읽지 못한 항목이 연결된 견적서는 mapping_error다', async () => {
    const brokenItem = itemPage('a', 'item-broken')
    Object.assign(brokenItem.properties as Page, {
      단가: { type: 'number', number: null },
    })
    serve(
      [quotePage('a'), quotePage('b')],
      [itemPage('a'), brokenItem, itemPage('b')]
    )

    await expect(states()).resolves.toEqual([
      ['Q-b', 'ready'],
      ['Q-a', 'mapping_error'],
    ])
  })

  it('금액 일치·불일치·항목 0건을 판정하고 불일치 필드만 기록한다', async () => {
    serve(
      [
        quotePage('match'),
        quotePage('diff', { total: 9999 }),
        quotePage('empty'),
      ],
      [itemPage('match'), itemPage('diff')]
    )

    await expect(states()).resolves.toEqual([
      ['Q-match', 'ready'],
      ['Q-empty', 'amount_mismatch'],
      ['Q-diff', 'amount_mismatch'],
    ])
    const output = JSON.stringify(logs)
    expect(output).toContain('Q-diff')
    expect(output).not.toContain('9999')
    expect(output).not.toContain('fake-token')
  })

  it('발행일 내림차순이고 읽지 못한 행은 뒤에 둔다', async () => {
    const broken = quotePage('bad', { number: 'Q-zzz' })
    Object.assign(broken.properties as Page, {
      발행일: { type: 'date', date: null },
    })
    serve(
      [
        quotePage('old', { issueDate: '2026-01-01' }),
        broken,
        quotePage('new', { issueDate: '2026-12-10' }),
      ],
      []
    )

    expect((await rows()).map(row => row.quoteNumber)).toEqual([
      'Q-new',
      'Q-old',
      'Q-zzz',
    ])
  })

  it('relation을 읽지 못하면 목록 전체가 실패한다', async () => {
    const item = itemPage('a')
    delete (item.properties as Page).견적서
    serve([quotePage('a')], [item])

    await expect(listAdminQuoteSources()).rejects.toThrow('매핑 실패')
  })

  it.each([
    [429, APIErrorCode.RateLimited],
    [503, APIErrorCode.ServiceUnavailable],
  ])(
    '%i 오류는 그대로 던지고 토큰·키를 남기지 않는다',
    async (status, code) => {
      query.mockRejectedValue(
        new APIResponseError({
          code,
          status,
          message: 'secret-message',
          headers: new Headers(),
          rawBodyText: 'secret-body',
          additional_data: undefined,
          request_id: undefined,
        })
      )

      await expect(listAdminQuoteSources()).rejects.toThrow()
      expect(JSON.stringify(logs)).not.toContain('secret')
    }
  )
})
