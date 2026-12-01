import { Container } from './container'

// 최소 푸터. 인쇄 시에는 숨긴다(F011).
export function Footer() {
  return (
    <footer className="border-t print:hidden">
      <Container size="md">
        <p className="text-muted-foreground py-6 text-center text-sm">
          견적서 뷰어
        </p>
      </Container>
    </footer>
  )
}
