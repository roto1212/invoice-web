import { validQuoteView } from '@/lib/quotes/fixtures'
import type { QuoteItem, QuoteView } from '@/lib/quotes/types'

// 엣지 케이스 검증용 견적서 모델(화면·PDF·금액 검증 테스트 공용). 값은 모두 가짜다.
// 금액은 findAmountMismatches 규칙(세금 = floor(소계 / 10))에 맞춘다.

const withTotals = (
  view: QuoteView,
  items: QuoteItem[],
  quoteNumber = view.quote.quoteNumber
): QuoteView => {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0)
  const tax = Math.floor(subtotal / 10)
  return {
    ...view,
    quote: { ...view.quote, quoteNumber, subtotal, tax, total: subtotal + tax },
    items,
  }
}

// 항목 0건: 소계·세금·합계 0원
export const noItemsView = withTotals(validQuoteView, [])

// 금액 0원 항목(무상 제공)과 0원 단가
export const zeroAmountView = withTotals(validQuoteView, [
  { id: 'z1', name: '무상 제공 항목', quantity: 1, unitPrice: 0, amount: 0 },
  { id: 'z2', name: '수량 0 항목', quantity: 0, unitPrice: 50000, amount: 0 },
])

// 공백 없는 매우 긴 항목명(한글, 영문, 기호)
export const longNameView = withTotals(validQuoteView, [
  {
    id: 'l1',
    name: '가'.repeat(120),
    quantity: 1,
    unitPrice: 10000,
    amount: 10000,
  },
  {
    id: 'l2',
    name: `LongEnglishWordWithoutSpaces${'x'.repeat(100)}`,
    quantity: 2,
    unitPrice: 5000,
    amount: 10000,
  },
  {
    id: 'l3',
    name: '공백이 있는 아주 긴 항목명 '.repeat(12).trim(),
    quantity: 1,
    unitPrice: 1000,
    amount: 1000,
  },
])

// 파일명·헤더에 위험한 글자가 든 견적번호
export const specialNumberView = withTotals(
  validQuoteView,
  validQuoteView.items,
  `Q/2026\\"01"\r\n<b>한글 №1?*'(a).pdf`
)

export const edgeCaseViews = [
  ['항목 0건', noItemsView],
  ['금액 0원', zeroAmountView],
  ['긴 항목명', longNameView],
  ['특수문자 견적번호', specialNumberView],
] as const
