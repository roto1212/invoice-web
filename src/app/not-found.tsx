import { Container } from '@/components/layout/container'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'

// 어떤 라우트에도 맞지 않는 주소의 404. 루트 레이아웃에는 헤더·푸터가 없어 여기서 붙인다.
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Container size="sm" className="py-16 text-center sm:py-24">
          <h1 className="text-lg font-semibold">페이지를 찾을 수 없습니다</h1>
        </Container>
      </main>
      <Footer />
    </div>
  )
}
