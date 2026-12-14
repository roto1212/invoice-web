import 'server-only'
import type { AdminQuoteSource } from '@/lib/admin/types'
import {
  mapQuoteItemPage,
  mapQuotePage,
  NotionMappingError,
  readItemQuoteIds,
  readQuoteRowKeys,
  readShareToken,
} from '@/lib/notion/mapper'
import { queryAllItemPages, queryAllQuotePages } from '@/lib/notion/queries'
import { findAmountMismatches } from '@/lib/quotes/amounts'
import { isPublicStatus, type QuoteItem } from '@/lib/quotes/types'

function logMappingFailure(error: unknown, quoteNumber?: string | null): void {
  if (!(error instanceof NotionMappingError)) throw error
  // issues에는 속성 경로와 오류 종류만 있다.
  console.error('[notion] 응답 매핑 실패', {
    operation: 'listAdminQuoteSources',
    quoteNumber,
    issues: error.issues,
  })
}

// 항목을 견적서 ID별로 묶는다. 읽지 못한 항목이 연결된 견적서는 따로 표시한다.
function groupItems(pages: unknown[]) {
  const items = new Map<string, QuoteItem[]>()
  const brokenQuoteIds = new Set<string>()

  for (const page of pages) {
    // relation 자체를 읽지 못하면(속성 이름·종류 변경) 어느 견적서인지 알 수 없어
    // 목록 전체를 실패시킨다. 조용히 빼면 금액 검증이 틀린다.
    const quoteIds = readItemQuoteIds(page)
    try {
      const item = mapQuoteItemPage(page)
      for (const id of quoteIds) {
        const group = items.get(id)
        if (group) group.push(item)
        else items.set(id, [item])
      }
    } catch (error) {
      logMappingFailure(error)
      quoteIds.forEach(id => brokenQuoteIds.add(id))
    }
  }
  return { items, brokenQuoteIds }
}

function toSource(
  page: unknown,
  { items, brokenQuoteIds }: ReturnType<typeof groupItems>
): AdminQuoteSource {
  try {
    const quote = mapQuotePage(page)
    const token = readShareToken(page)
    if (brokenQuoteIds.has(quote.id)) {
      return {
        kind: 'mapping_error',
        quoteNumber: quote.quoteNumber,
        token,
      }
    }
    return { kind: 'mapped', quote, token, items: items.get(quote.id) ?? [] }
  } catch (error) {
    const keys = readQuoteRowKeys(page)
    logMappingFailure(error, keys.quoteNumber)
    return { kind: 'mapping_error', ...keys }
  }
}

// 상세 불일치 값은 화면에 보내지 않고 서버 로그에만 남긴다.
function logAmountMismatch(source: AdminQuoteSource): void {
  if (source.kind !== 'mapped' || !isPublicStatus(source.quote.status)) return
  try {
    const mismatches = findAmountMismatches(source.quote, source.items)
    if (mismatches.length === 0) return
    console.warn('[admin] amount_mismatch', {
      quoteNumber: source.quote.quoteNumber,
      fields: [...new Set(mismatches.map(mismatch => mismatch.field))],
    })
  } catch (error) {
    if (!(error instanceof RangeError)) throw error
  }
}

// 발행일 내림차순. 발행일을 읽지 못한 행은 뒤에 둔다.
function compareSources(a: AdminQuoteSource, b: AdminQuoteSource): number {
  const key = (source: AdminQuoteSource) =>
    source.kind === 'mapped'
      ? `1|${source.quote.issueDate}|${source.quote.quoteNumber}`
      : `0|${source.quoteNumber ?? ''}`
  const [left, right] = [key(a), key(b)]
  if (left === right) return 0
  return left < right ? 1 : -1
}

// 모든 상태의 견적서를 읽는다. 결과에는 토큰이 있어 브라우저로 그대로 보내면 안 되며,
// 캐시하지 않는다. 호출하기 전에 requireAdmin()으로 접근을 확인한다.
export async function listAdminQuoteSources(): Promise<AdminQuoteSource[]> {
  const [quotePages, itemPages] = await Promise.all([
    queryAllQuotePages(),
    queryAllItemPages(),
  ])
  const grouped = groupItems(itemPages)
  const sources = quotePages.map(page => toSource(page, grouped))
  sources.forEach(logAmountMismatch)
  return sources.sort(compareSources)
}
