import type { Metadata } from 'next'
import { Container } from '@/components/layout/container'

export const metadata: Metadata = {
  title: '관리자',
  robots: { index: false, follow: false },
}

// 관리자 화면의 정적 틀. 여기서는 세션을 읽지 않는다.
// 접근 확인은 각 페이지와 Server Action이 requireAdmin()으로 한다.
export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-background border-b">
        <Container>
          <div className="flex h-16 items-center">
            <span className="text-xl font-bold">견적서 뷰어 관리자</span>
          </div>
        </Container>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}
