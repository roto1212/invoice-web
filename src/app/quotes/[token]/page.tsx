import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { Container } from '@/components/layout/container'
import { QuoteDocument } from '@/components/quotes/quote-document'
import { resolveQuoteAccess } from '@/lib/quotes/access'
import { isQuoteExpired } from '@/lib/quotes/validity'

// 견적서 경로는 검색엔진 색인과 링크 추적을 막는다.
// 토큰(params)은 메타데이터에 사용하지 않는다.
export function generateMetadata(): Metadata {
  return {
    title: '견적서',
    robots: { index: false, follow: false },
  }
}

// params(런타임 데이터)는 loading.tsx가 만드는 Suspense 경계 안에서 읽는다.
// 모든 접근 실패(형식 오류, 없음, 미공개, 금액 불일치, 조회 실패)는 같은 notFound로 수렴한다.
export default async function QuotePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const result = await resolveQuoteAccess(token)
  if (result.status !== 'ok') notFound()

  // 만료 여부는 캐시되지 않도록 요청 시점에 계산한다.
  // 현재 시각은 프리렌더링 때 고정되지 않도록 connection()으로 요청 시점임을 알린 뒤 읽는다.
  await connection()
  const isExpired = isQuoteExpired(result.quote.validUntil, new Date())

  return (
    <Container size="md" className="py-8 sm:py-12 print:max-w-none print:p-0">
      <QuoteDocument
        view={{ quote: result.quote, items: result.items, isExpired }}
        token={token}
      />
    </Container>
  )
}
