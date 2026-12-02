import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { getServerEnv } from '@/lib/env'
import { queryQuoteByToken, queryQuoteItems } from '@/lib/notion/queries'
import { isPublicStatus, type Quote, type QuoteItem } from '@/lib/quotes/types'

// 공개할 수 없는 견적서를 알리는 예외. 이름으로 종류를 구분한다.
// 'use cache'는 반환값만 캐시하므로, 예외로 알리면 "없음·미공개" 결과가 캐시에 남지 않는다.
export const QUOTE_NOT_FOUND = 'QuoteNotFoundError'
export const QUOTE_NOT_PUBLIC = 'QuoteNotPublicError'

class QuoteNotFoundError extends Error {
  override name = QUOTE_NOT_FOUND
}
class QuoteNotPublicError extends Error {
  override name = QUOTE_NOT_PUBLIC
}

export type PublicQuote = { quote: Quote; items: QuoteItem[] }

// 토큰으로 공개 견적서와 항목을 조회하고 캐시한다. 토큰은 인자라 캐시 키에 들어간다.
// 형식 검증을 통과한 토큰만 호출한다(access.ts).
//
// - 성공 결과(공개 견적서)만 캐시한다. 없음·미공개·조회 실패는 던져서 캐시하지 않는다.
//   임의 토큰을 계속 보내도 캐시 키가 늘지 않는다. 대신 그런 요청은 매번 Notion을 조회한다.
// - 현재 시각은 쓰지 않는다. 만료 판정은 요청 시점에 호출하는 쪽이 한다.
// - 상태를 '취소' 등으로 바꿔도 캐시 주기 안에서는 이전 내용이 보일 수 있다.
export async function getQuoteByToken(token: string): Promise<PublicQuote> {
  'use cache'

  const revalidate = getServerEnv().QUOTE_CACHE_REVALIDATE_SECONDS
  // 재검증 주기가 지나면 백그라운드로 갱신하고, 그 사이 한 번은 이전 값을 줄 수 있다.
  // expire를 두 배로 제한해 오래된 값이 더 남지 않게 한다.
  cacheLife({ stale: 60, revalidate, expire: revalidate * 2 })

  const quote = await queryQuoteByToken(token)
  if (!quote) throw new QuoteNotFoundError()
  // 조회 조건에서 이미 거르지만, 공개 여부는 여기서 최종 판정한다.
  if (!isPublicStatus(quote.status)) throw new QuoteNotPublicError()

  cacheTag('quotes', `quote:${quote.id}`)

  const items = await queryQuoteItems(quote.id)
  return { quote, items }
}
