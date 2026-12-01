import { Container } from '@/components/layout/container'
import { QuoteUnavailable } from '@/components/quotes/quote-unavailable'

// 모든 접근 실패(잘못된 토큰, 미공개 등)를 동일하게 보여준다.
// 실패 사유는 노출하지 않는다. 응답 헤더와 noindex 최종 확인은 Task 008에서 한다.
export default function QuoteNotFound() {
  return (
    <Container size="sm" className="py-16 sm:py-24">
      <QuoteUnavailable />
    </Container>
  )
}
