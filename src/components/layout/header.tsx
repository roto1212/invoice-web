import Link from 'next/link'
import { Container } from './container'

// 헤더는 로고 텍스트만 둔다(PRD). 내비게이션 메뉴 없음.
// 인쇄 시에는 숨긴다(F011).
export function Header() {
  return (
    <header className="bg-background border-b print:hidden">
      <Container size="md">
        <div className="flex h-16 items-center">
          <Link href="/" className="text-xl font-bold">
            견적서 뷰어
          </Link>
        </div>
      </Container>
    </header>
  )
}
