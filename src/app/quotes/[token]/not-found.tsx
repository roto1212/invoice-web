import { Container } from '@/components/layout/container'

// 모든 접근 실패(잘못된 토큰, 미공개 등)를 동일하게 보여준다.
// 실패 사유는 노출하지 않는다. 최종 문구는 Task 008에서 확정한다.
export default function QuoteNotFound() {
  return (
    <Container size="md" className="py-12">
      <h1 className="text-2xl font-bold">견적서를 찾을 수 없습니다</h1>
    </Container>
  )
}
