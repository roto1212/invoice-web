import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'

// 공개 화면(안내, 견적서)의 틀. 관리자 화면은 app/admin의 레이아웃을 쓴다.
export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
