import { z } from 'zod'

// 화면과 PDF가 함께 쓰는 표시 형식.

// KRW 기본값은 소수를 반올림한다. 합계와 어긋나 보이지 않도록 소수를 숨기지 않는다.
const wonFormatter = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
  minimumFractionDigits: 0,
  maximumFractionDigits: 6,
})

export function formatWon(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError('금액은 유한한 숫자여야 합니다')
  }
  return wonFormatter.format(amount)
}

const seoulDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

// 어떤 시각의 한국 날짜(YYYY-MM-DD). 실행 환경의 시간대와 무관하다.
export function toSeoulDate(instant: Date): string {
  const parts = Object.fromEntries(
    seoulDateFormatter
      .formatToParts(instant)
      .map(part => [part.type, part.value])
  )
  return `${parts.year}-${parts.month}-${parts.day}`
}

// 날짜만 있는 값(YYYY-MM-DD)을 YYYY.MM.DD로 바꾼다. 시간대 변환은 하지 않는다.
export function formatDate(date: string): string {
  return z.iso.date().parse(date).replaceAll('-', '.')
}

// 수량 표시. 소수 수량도 잘리지 않도록 최대 6자리까지 보여 준다.
const quantityFormatter = new Intl.NumberFormat('ko-KR', {
  maximumFractionDigits: 6,
})

export function formatQuantity(quantity: number): string {
  if (!Number.isFinite(quantity)) {
    throw new RangeError('수량은 유한한 숫자여야 합니다')
  }
  return quantityFormatter.format(quantity)
}
