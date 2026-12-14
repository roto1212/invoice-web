import { buildShareUrl, parseShareBaseUrl } from '@/lib/admin/share-url'
import type {
  AdminQuoteRow,
  AdminQuoteSource,
  ShareLinkState,
} from '@/lib/admin/types'
import { findAmountMismatches } from '@/lib/quotes/amounts'
import { shareTokenSchema } from '@/lib/quotes/token'
import { isPublicStatus } from '@/lib/quotes/types'
import { isQuoteExpired } from '@/lib/quotes/validity'

// 두 행 이상에 있는 토큰. 상태와 무관하게 비교하며 대소문자를 구분한다.
// 공개 조회는 공개 상태만 보므로 그보다 보수적이다(Notion 데이터 오류를 드러낸다).
export function findDuplicateTokens(
  sources: readonly AdminQuoteSource[]
): Set<string> {
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const { token } of sources) {
    if (!token) continue
    if (seen.has(token)) duplicates.add(token)
    seen.add(token)
  }
  return duplicates
}

export function determineLinkState(
  source: AdminQuoteSource,
  duplicateTokens: ReadonlySet<string>
): ShareLinkState {
  if (source.kind === 'mapping_error') return 'mapping_error'

  const { token, quote, items } = source
  if (!token) return 'missing_token'
  if (!shareTokenSchema.safeParse(token).success) return 'invalid_token'
  if (duplicateTokens.has(token)) return 'duplicate_token'
  if (!isPublicStatus(quote.status)) return 'not_public'

  try {
    return findAmountMismatches(quote, items).length > 0
      ? 'amount_mismatch'
      : 'ready'
  } catch (error) {
    // 계산할 수 없는 금액 범위는 데이터 오류로 본다.
    if (error instanceof RangeError) return 'mapping_error'
    throw error
  }
}

// 서버 내부 행을 브라우저로 보낼 행으로 바꾼다. 순서는 유지한다.
// 필요한 필드만 골라 담아 토큰과 Notion ID가 따라가지 않게 한다.
export function toAdminQuoteRows(
  sources: readonly AdminQuoteSource[],
  { baseUrl, now }: { baseUrl: string | undefined; now: Date }
): AdminQuoteRow[] {
  const base = parseShareBaseUrl(baseUrl)
  const duplicates = findDuplicateTokens(sources)

  return sources.map(source => {
    if (source.kind === 'mapping_error') {
      return {
        quoteNumber: source.quoteNumber,
        clientName: null,
        status: null,
        issueDate: null,
        validUntil: null,
        isExpired: false,
        total: null,
        linkState: 'mapping_error',
      }
    }

    const { quote, token } = source
    const summary = {
      quoteNumber: quote.quoteNumber,
      clientName: quote.clientName,
      status: quote.status,
      issueDate: quote.issueDate,
      validUntil: quote.validUntil,
      isExpired: isQuoteExpired(quote.validUntil, now),
      total: quote.total,
    }
    const linkState = determineLinkState(source, duplicates)

    return linkState === 'ready'
      ? {
          ...summary,
          linkState,
          shareUrl: base && buildShareUrl(base, token),
        }
      : { ...summary, linkState }
  })
}
