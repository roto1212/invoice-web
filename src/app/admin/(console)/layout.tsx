import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'

// 로그인 뒤 화면의 상단 바. 접근 확인 전에도 그려지므로 설정값이나 데이터를 넣지 않는다.
export default function ConsoleLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <header className="bg-background border-b print:hidden">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <span className="text-xl font-bold">견적서 뷰어 관리자</span>
            {/* 로그아웃은 Task 019에서 연결한다 */}
            <Button type="button" variant="ghost" size="sm" disabled>
              로그아웃
            </Button>
          </div>
        </Container>
      </header>
      <Container className="py-8">{children}</Container>
    </>
  )
}
