import { toSeoulDate } from '@/lib/format'

// 유효기간 경과 여부. 접근 차단이 아니라 만료 배지 표시에 쓴다.
// 한국 날짜 기준이며 유효기간 당일까지 유효하다. 유효기간이 없으면 만료되지 않는다.
// now는 호출하는 쪽에서 요청 시점에 넣는다(캐시 함수 안에서 만들지 않는다).
export function isQuoteExpired(validUntil: string | null, now: Date): boolean {
  // YYYY-MM-DD끼리는 문자열 비교가 날짜 순서와 같다.
  return validUntil !== null && toSeoulDate(now) > validUntil
}
