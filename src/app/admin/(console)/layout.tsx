import { logoutAdmin } from '@/app/admin/actions'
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
            <form action={logoutAdmin}>
              <Button type="submit" variant="ghost" size="sm">
                로그아웃
              </Button>
            </form>
          </div>
        </Container>
      </header>
      <Container className="py-8">{children}</Container>
    </>
  )
}
