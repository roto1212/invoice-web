import type { Metadata } from 'next'
import { Container } from '@/components/layout/container'

// 견적서 경로는 검색엔진 색인과 링크 추적을 막는다.
// 토큰(params)은 메타데이터에 사용하지 않는다.
export function generateMetadata(): Metadata {
  return {
    title: '견적서',
    robots: { index: false, follow: false },
  }
}

// params(런타임 데이터)는 loading.tsx가 만드는 Suspense 경계 안에서 읽는다.
// 토큰 검증과 조회는 Task 008에서 구현한다.
export default async function QuotePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  await params

  return (
    <Container size="md" className="py-12">
      <h1 className="text-2xl font-bold">견적서</h1>
    </Container>
  )
}
