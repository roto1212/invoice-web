import 'server-only'
import { unstable_rethrow } from 'next/navigation'
import { queryQuoteByToken, queryQuoteItems } from '@/lib/notion/queries'
import { shareTokenSchema } from '@/lib/quotes/token'
import { isPublicStatus, type QuoteLookupResult } from '@/lib/quotes/types'

// 조회 의존성은 여기 한 곳에 모은다. 캐시 함수로 바꿀 때 이 객체만 교체한다.
const quoteSource = {
  findQuoteByToken: queryQuoteByToken,
  findQuoteItems: queryQuoteItems,
}

type DenialReason =
  'invalid_format' | 'not_found' | 'not_public' | 'lookup_failed'

// 실패 사유는 서버 로그에만 남긴다. 토큰은 일부도 기록하지 않는다.
function deny(reason: DenialReason, error?: unknown): QuoteLookupResult {
  console.warn('[quote-access] 접근 불가', {
    reason,
    // 오류 메시지에는 요청 값이 섞일 수 있어 종류만 남긴다.
    ...(error instanceof Error && { errorName: error.name }),
  })
  return { status: 'unavailable' }
}

// 견적서 페이지와 PDF가 함께 쓰는 단일 진입점.
export async function resolveQuoteAccess(
  token: string
): Promise<QuoteLookupResult> {
  if (!shareTokenSchema.safeParse(token).success) {
    return deny('invalid_format')
  }

  try {
    const quote = await quoteSource.findQuoteByToken(token)
    if (!quote) return deny('not_found')
    // 조회 조건에서 이미 거르지만, 공개 여부는 여기서 최종 판정한다.
    if (!isPublicStatus(quote.status)) return deny('not_public')

    const items = await quoteSource.findQuoteItems(quote.id)
    return { status: 'ok', quote, items }
  } catch (error) {
    // Next.js 내부 제어 흐름 예외는 삼키지 않는다.
    unstable_rethrow(error)
    return deny('lookup_failed', error)
  }
}
