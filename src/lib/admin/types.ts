import type { Quote, QuoteItem, QuoteStatus } from '@/lib/quotes/types'

// 목록에서 링크를 복사할 수 있는지에 대한 판정. 적힌 순서대로 먼저 맞는 것이 우선한다.
export type ShareLinkState =
  | 'mapping_error'
  | 'missing_token'
  | 'invalid_token'
  | 'duplicate_token'
  | 'not_public'
  | 'amount_mismatch'
  | 'ready'

// 서버 내부용. 토큰과 Notion ID를 담으므로 브라우저로 보내지 않는다.
export type AdminQuoteSource =
  | { kind: 'mapped'; quote: Quote; token: string; items: QuoteItem[] }
  // 행을 다 읽지 못한 경우. 토큰을 읽었다면 중복 판정에는 포함한다.
  | {
      kind: 'mapping_error'
      quoteNumber: string | null
      token: string | null
    }

type AdminQuoteSummary = {
  quoteNumber: string | null
  clientName: string | null
  status: QuoteStatus | null
  issueDate: string | null
  validUntil: string | null
  isExpired: boolean
  total: number | null
}

// 브라우저로 보내는 행. 링크(토큰)는 'ready'인 행에만 실린다.
export type AdminQuoteRow = AdminQuoteSummary &
  (
    | // shareUrl이 null이면 링크 기준 주소 설정이 없거나 틀린 것이다.
      { linkState: 'ready'; shareUrl: string | null }
    | { linkState: Exclude<ShareLinkState, 'ready'>; shareUrl?: never }
  )
