import type { Metadata } from 'next'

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
      <main className="flex-1">{children}</main>
    </div>
  )
}
