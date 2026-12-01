import type { QuoteItem, QuoteView } from '@/lib/quotes/types'

// 화면(Task 007)·PDF(Task 009) 개발과 단위 테스트용 더미 데이터.
// 실데이터를 연결한 뒤(Task 008)에는 실제 화면에서 쓰지 않는다.
// 금액은 findAmountMismatches 규칙에 맞춰 직접 적는다(fixtures.test.ts에서 확인).

const basicItems: QuoteItem[] = [
  {
    id: 'item-1',
    name: '요구사항 분석 및 설계',
    quantity: 1,
    unitPrice: 500000,
    amount: 500000,
  },
  {
    id: 'item-2',
    name: '웹 화면 개발',
    quantity: 3,
    unitPrice: 800000,
    amount: 2400000,
  },
  {
    id: 'item-3',
    name: '배포 및 안정화',
    quantity: 2,
    unitPrice: 150000,
    amount: 300000,
  },
]

export const validQuoteView: QuoteView = {
  quote: {
    id: 'quote-valid',
    quoteNumber: 'Q-SAMPLE-001',
    clientName: '예시 주식회사',
    status: '발송',
    issueDate: '2030-03-01',
    validUntil: '2030-03-31',
    notes: '결제 조건: 계약 시 50%, 납품 시 50%\n부가세는 별도 표기합니다.',
    subtotal: 3200000,
    tax: 320000,
    total: 3520000,
  },
  items: basicItems,
  isExpired: false,
}

export const expiredQuoteView: QuoteView = {
  quote: {
    ...validQuoteView.quote,
    id: 'quote-expired',
    quoteNumber: 'Q-SAMPLE-002',
    status: '확정',
    issueDate: '2020-01-02',
    validUntil: '2020-01-31',
  },
  items: basicItems,
  isExpired: true,
}

export const noNotesQuoteView: QuoteView = {
  quote: {
    ...validQuoteView.quote,
    id: 'quote-no-notes',
    quoteNumber: 'Q-SAMPLE-003',
    validUntil: null,
    notes: null,
  },
  items: basicItems,
  isExpired: false,
}

// 표 넘침과 PDF 페이지 분할 확인용 40행. 긴 항목명을 섞는다.
const MANY_ITEM_COUNT = 40
const manyItems: QuoteItem[] = Array.from(
  { length: MANY_ITEM_COUNT },
  (_, index) => {
    const order = index + 1
    return {
      id: `many-item-${order}`,
      name:
        order % 10 === 0
          ? `${order}번 항목: 화면 설계와 공통 컴포넌트 개발, 반응형 대응 및 브라우저 호환성 점검을 포함한 작업`
          : `${order}번 항목`,
      quantity: 1,
      unitPrice: order * 10000,
      amount: order * 10000,
    }
  }
)

// 1만 + 2만 + … + 40만 = 820만 원
export const manyItemsQuoteView: QuoteView = {
  quote: {
    ...validQuoteView.quote,
    id: 'quote-many-items',
    quoteNumber: 'Q-SAMPLE-004',
    clientName: '이름이 아주 긴 예시 고객사 주식회사 디지털혁신본부',
    subtotal: 8200000,
    tax: 820000,
    total: 9020000,
  },
  items: manyItems,
  isExpired: false,
}

export const quoteViewFixtures = [
  validQuoteView,
  expiredQuoteView,
  noNotesQuoteView,
  manyItemsQuoteView,
]
