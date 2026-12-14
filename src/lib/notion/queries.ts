import 'server-only'
import { collectPaginatedAPI } from '@notionhq/client'
import { getServerEnv } from '@/lib/env'
import { getNotionClient } from '@/lib/notion/client'
import { logNotionError } from '@/lib/notion/errors'
import {
  mapQuoteItemPage,
  mapQuotePage,
  NotionMappingError,
  readItemRelation,
  readRelationItemList,
  readShareToken,
} from '@/lib/notion/mapper'
import {
  PUBLIC_QUOTE_STATUSES,
  type Quote,
  type QuoteItem,
} from '@/lib/quotes/types'

async function runQuery<T>(
  operation: string,
  query: () => Promise<T>
): Promise<T> {
  try {
    return await query()
  } catch (error) {
    if (error instanceof NotionMappingError) {
      console.error('[notion] 응답 매핑 실패', {
        operation,
        issues: error.issues,
      })
    } else {
      logNotionError(operation, error)
    }
    throw error
  }
}

// 관리자 목록용. 조건 없이 전체 페이지를 모은다. 응답은 호출하는 쪽에서 매핑한다.
export async function queryAllQuotePages(): Promise<unknown[]> {
  return runQuery('queryAllQuotePages', () =>
    collectPaginatedAPI(getNotionClient().dataSources.query, {
      data_source_id: getServerEnv().NOTION_QUOTES_DATA_SOURCE_ID,
      page_size: 100,
    })
  )
}

// 견적서마다 조회하지 않고 항목 전체를 한 번에 모은다(N+1 방지).
export async function queryAllItemPages(): Promise<unknown[]> {
  return runQuery('queryAllItemPages', () =>
    collectPaginatedAPI(getNotionClient().dataSources.query, {
      data_source_id: getServerEnv().NOTION_QUOTE_ITEMS_DATA_SOURCE_ID,
      page_size: 100,
    })
  )
}

// 토큰이 일치하고 공개 상태인 견적서만 조회한다. 없으면 null.
export async function queryQuoteByToken(token: string): Promise<Quote | null> {
  return runQuery('queryQuoteByToken', async () => {
    const { results } = await getNotionClient().dataSources.query({
      data_source_id: getServerEnv().NOTION_QUOTES_DATA_SOURCE_ID,
      filter: {
        and: [
          { property: '공유토큰', rich_text: { equals: token } },
          {
            or: PUBLIC_QUOTE_STATUSES.map(status => ({
              property: '상태',
              select: { equals: status },
            })),
          },
        ],
      },
      page_size: 2,
    })

    if (results.length > 1) {
      // 어느 견적서를 보여줄지 정할 수 없으므로 실패시킨다.
      throw new Error('같은 공유토큰을 가진 견적서가 2건 이상입니다')
    }
    const [page] = results
    // 필터의 일치 규칙에 기대지 않고 대소문자까지 같은지 확인한다.
    if (!page || readShareToken(page) !== token) return null
    return mapQuotePage(page)
  })
}

// 견적서의 `항목` relation에 담긴 순서대로 항목 ID를 모은다.
async function readItemOrder(quoteId: string): Promise<string[]> {
  const { pages } = getNotionClient()
  const relation = readItemRelation(await pages.retrieve({ page_id: quoteId }))
  if (!relation.hasMore) return relation.itemIds

  // 25개를 넘으면 속성 항목 조회로 처음부터 끝까지 다시 읽는다.
  const itemIds: string[] = []
  let cursor: string | null = null
  do {
    const response: unknown = await pages.properties.retrieve({
      page_id: quoteId,
      property_id: relation.propertyId,
      page_size: 100,
      ...(cursor && { start_cursor: cursor }),
    })
    const list = readRelationItemList(response)
    itemIds.push(...list.itemIds)
    cursor = list.nextCursor
  } while (cursor)
  return itemIds
}

// relation에 없는 항목은 빼지 않고 뒤에 둔다(누락은 금액 검증을 어긋나게 한다).
function sortByOrder(items: QuoteItem[], itemIds: string[]): QuoteItem[] {
  const positions = new Map(itemIds.map((id, index) => [id, index]))
  const positionOf = (item: QuoteItem) =>
    positions.get(item.id) ?? itemIds.length
  return items.toSorted((a, b) => positionOf(a) - positionOf(b))
}

// 견적서에 연결된 항목 전체를 relation 순서로 돌려준다. 100건을 넘으면 다음 페이지까지 모은다.
export async function queryQuoteItems(quoteId: string): Promise<QuoteItem[]> {
  return runQuery('queryQuoteItems', async () => {
    const [pages, itemIds] = await Promise.all([
      collectPaginatedAPI(getNotionClient().dataSources.query, {
        data_source_id: getServerEnv().NOTION_QUOTE_ITEMS_DATA_SOURCE_ID,
        filter: { property: '견적서', relation: { contains: quoteId } },
        page_size: 100,
      }),
      readItemOrder(quoteId),
    ])
    return sortByOrder(pages.map(mapQuoteItemPage), itemIds)
  })
}
