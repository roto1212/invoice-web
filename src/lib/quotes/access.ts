import 'server-only'
import { unstable_rethrow } from 'next/navigation'
import {
  getQuoteByToken,
  QUOTE_NOT_FOUND,
  QUOTE_NOT_PUBLIC,
} from '@/lib/quotes/get-quote'
import { findAmountMismatches, type AmountMismatch } from '@/lib/quotes/amounts'
import { shareTokenSchema } from '@/lib/quotes/token'
import type { QuoteLookupResult } from '@/lib/quotes/types'

// 조회 의존성은 여기 한 곳에 모은다(캐시 함수). 테스트에서는 이 모듈을 모킹한다.
const quoteSource = {
  findPublicQuote: getQuoteByToken,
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

// 금액 불일치는 운영자가 Notion 데이터를 고쳐야 하므로 견적번호와 불일치 항목을 남긴다.
function denyAmountMismatch(
  quoteNumber: string,
  mismatches: AmountMismatch[]
): QuoteLookupResult {
  console.warn('[quote-access] 접근 불가', {
    reason: 'amount_mismatch',
    quoteNumber,
    mismatches,
  })
  return { status: 'unavailable' }
}

function reasonOf(error: unknown): DenialReason {
  if (error instanceof Error) {
    if (error.name === QUOTE_NOT_FOUND) return 'not_found'
    if (error.name === QUOTE_NOT_PUBLIC) return 'not_public'
  }
  return 'lookup_failed'
}

// 견적서 페이지와 PDF가 함께 쓰는 단일 진입점.
export async function resolveQuoteAccess(
  token: string
): Promise<QuoteLookupResult> {
  if (!shareTokenSchema.safeParse(token).success) {
    return deny('invalid_format')
  }

  try {
    const { quote, items } = await quoteSource.findPublicQuote(token)

    // 항목 금액·소계·세금·합계 중 하나라도 서버 재계산과 다르면 공개하지 않는다.
    // 값이 비정상이면 RangeError가 날 수 있어 try 안에서 계산한다.
    const mismatches = findAmountMismatches(quote, items)
    if (mismatches.length > 0) {
      return denyAmountMismatch(quote.quoteNumber, mismatches)
    }

    return { status: 'ok', quote, items }
  } catch (error) {
    // Next.js 내부 제어 흐름 예외는 삼키지 않는다.
    unstable_rethrow(error)
    return deny(reasonOf(error), error)
  }
}
