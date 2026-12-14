import { toAdminQuoteRows } from '@/lib/admin/link-state'
import type { AdminQuoteSource } from '@/lib/admin/types'
import type { Quote, QuoteItem } from '@/lib/quotes/types'

// 개발 전용 미리보기(/admin/preview)의 가짜 데이터. 실제 Notion 데이터와 토큰을 넣지 않는다.
export const FIXTURE_BASE_URL = 'http://localhost:3000'
const FIXTURE_NOW = new Date('2026-12-14T03:00:00Z')

const items: QuoteItem[] = [
  {
    id: 'item-1',
    name: '설계',
    quantity: 1,
    unitPrice: 1000000,
    amount: 1000000,
  },
]

function fakeToken(name: string): string {
  return `preview-fake-token-${name}`.padEnd(40, '0')
}

function mapped(
  number: number,
  token: string,
  quote: Partial<Quote> = {}
): AdminQuoteSource {
  return {
    kind: 'mapped',
    token,
    items,
    quote: {
      id: `preview-page-${number}`,
      quoteNumber: `Q-PREVIEW-${String(number).padStart(3, '0')}`,
      clientName: '예시 고객',
      status: '발송',
      issueDate: '2026-12-01',
      validUntil: '2026-12-31',
      notes: null,
      subtotal: 1000000,
      tax: 100000,
      total: 1100000,
      ...quote,
    },
  }
}

const sources: AdminQuoteSource[] = [
  mapped(1, fakeToken('ready')),
  mapped(2, fakeToken('expired'), {
    clientName: '이름이 아주 긴 예시 주식회사 플랫폼개발본부 서비스운영팀',
    status: '확정',
    issueDate: '2026-10-01',
    validUntil: '2026-10-31',
  }),
  mapped(3, ''),
  mapped(4, 'short-token'),
  mapped(5, fakeToken('duplicate')),
  mapped(6, fakeToken('duplicate'), { status: '취소' }),
  mapped(7, fakeToken('draft'), { status: '작성중' }),
  mapped(8, fakeToken('cancelled'), { status: '취소' }),
  mapped(9, fakeToken('mismatch'), { total: 9999999 }),
  { kind: 'mapping_error', quoteNumber: 'Q-PREVIEW-010', token: null },
  { kind: 'mapping_error', quoteNumber: null, token: null },
]

export function previewRows(baseUrl: string | undefined) {
  return toAdminQuoteRows(sources, { baseUrl, now: FIXTURE_NOW })
}
