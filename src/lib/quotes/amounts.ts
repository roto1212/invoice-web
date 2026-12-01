import type { Quote, QuoteItem } from '@/lib/quotes/types'

// 부동소수점 오차로 정상 견적서가 불일치가 되지 않도록 BigInt 고정소수점으로 계산한다.
// 입력 값은 소수점 아래 6자리까지 반영한다.
const DECIMALS = 6
const SCALE = BigInt(10 ** DECIMALS)

function toUnits(value: number): bigint {
  if (!(value >= 0 && value <= Number.MAX_SAFE_INTEGER)) {
    throw new RangeError('계산할 수 없는 금액 범위입니다')
  }
  return BigInt(value.toFixed(DECIMALS).replace('.', ''))
}

const fromUnits = (units: bigint) => Number(units) / Number(SCALE)

// 수량 × 단가. 곱하면 자릿수가 두 배가 되므로 반올림해 되돌린다.
function multiply(quantity: number, unitPrice: number): bigint {
  return (toUnits(quantity) * toUnits(unitPrice) + SCALE / BigInt(2)) / SCALE
}

export type AmountMismatch = {
  // 서버 재계산 값
  expected: number
  // Notion 값
  actual: number
} & (
  | { field: 'itemAmount'; itemId: string }
  | { field: 'subtotal' | 'tax' | 'total' }
)

// 서버에서 다시 계산한 값과 Notion 값이 다른 곳을 모두 돌려준다. 같으면 빈 배열.
// 소계·세금·합계는 Notion 값이 아니라 수량과 단가에서 다시 계산한다.
export function findAmountMismatches(
  quote: Pick<Quote, 'subtotal' | 'tax' | 'total'>,
  items: QuoteItem[]
): AmountMismatch[] {
  const mismatches: AmountMismatch[] = []
  let subtotal = BigInt(0)

  for (const item of items) {
    const amount = multiply(item.quantity, item.unitPrice)
    subtotal += amount
    if (amount !== toUnits(item.amount)) {
      mismatches.push({
        field: 'itemAmount',
        itemId: item.id,
        expected: fromUnits(amount),
        actual: item.amount,
      })
    }
  }

  // 부가세 10%: 소계에 한 번 적용해 원 단위 미만을 버린다(BigInt 나눗셈은 버림).
  const tax = (subtotal / (BigInt(10) * SCALE)) * SCALE

  const totals = [
    ['subtotal', subtotal],
    ['tax', tax],
    ['total', subtotal + tax],
  ] as const
  for (const [field, expected] of totals) {
    if (expected !== toUnits(quote[field])) {
      mismatches.push({
        field,
        expected: fromUnits(expected),
        actual: quote[field],
      })
    }
  }

  return mismatches
}
