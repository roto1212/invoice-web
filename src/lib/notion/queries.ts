import 'server-only'
import { collectPaginatedAPI } from '@notionhq/client'
import { getServerEnv } from '@/lib/env'
import { getNotionClient } from '@/lib/notion/client'
import { logNotionError } from '@/lib/notion/errors'
import {
  mapQuoteItemPage,
  mapQuotePage,
  NotionMappingError,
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

// 견적서에 연결된 항목 전체. 100건을 넘으면 다음 페이지까지 모은다.
export async function queryQuoteItems(quoteId: string): Promise<QuoteItem[]> {
  return runQuery('queryQuoteItems', async () => {
    const pages = await collectPaginatedAPI(
      getNotionClient().dataSources.query,
      {
        data_source_id: getServerEnv().NOTION_QUOTE_ITEMS_DATA_SOURCE_ID,
        filter: { property: '견적서', relation: { contains: quoteId } },
        sorts: [{ timestamp: 'created_time', direction: 'ascending' }],
        page_size: 100,
      }
    )
    return pages.map(mapQuoteItemPage)
  })
}
