import { z } from 'zod'

// Notion 견적서 DB의 `상태` 선택 옵션과 같은 값이다.
export const quoteStatusSchema = z.enum(['작성중', '발송', '확정', '취소'])
export type QuoteStatus = z.infer<typeof quoteStatusSchema>

// 클라이언트에게 공개하는 상태. Notion 조회 조건과 접근 제어가 함께 쓴다.
export const PUBLIC_QUOTE_STATUSES = [
  '발송',
  '확정',
] as const satisfies readonly QuoteStatus[]

export function isPublicStatus(status: QuoteStatus): boolean {
  return (PUBLIC_QUOTE_STATUSES as readonly QuoteStatus[]).includes(status)
}

const amountSchema = z.number().finite().nonnegative()

// 견적항목 한 행. 금액은 Notion 수식 값이며 서버 재계산으로 검증한다.
export const quoteItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  quantity: amountSchema,
  unitPrice: amountSchema,
  amount: amountSchema,
})
export type QuoteItem = z.infer<typeof quoteItemSchema>

// 견적서 기본 정보. 공유토큰은 검증에만 쓰고 도메인 객체에 담지 않는다.
export const quoteSchema = z.object({
  id: z.string().min(1),
  quoteNumber: z.string().min(1),
  clientName: z.string().min(1),
  status: quoteStatusSchema,
  issueDate: z.iso.date(),
  validUntil: z.iso.date().nullable(),
  notes: z.string().nullable(),
  subtotal: amountSchema,
  tax: amountSchema,
  total: amountSchema,
})
export type Quote = z.infer<typeof quoteSchema>

// 화면과 PDF가 공유하는 표시 모델. 만료 여부는 요청 시점에 계산해 넣는다.
export type QuoteView = {
  quote: Quote
  items: QuoteItem[]
  isExpired: boolean
}

// 접근 제어 결과. 실패 사유는 응답이 구분되지 않도록 담지 않는다.
export type QuoteLookupResult =
  { status: 'ok'; quote: Quote; items: QuoteItem[] } | { status: 'unavailable' }
