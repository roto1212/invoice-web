import { NextResponse, type NextRequest } from 'next/server'

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']

// Server Action은 다른 경로로 POST해도 실행된다. 그러면 /admin 경로에 거는 요청 제한
// (Vercel Firewall)을 피할 수 있어, 관리자 경로 밖의 쓰기 요청은 모두 거부한다.
// 공개 화면은 GET만 쓴다. 접근 인가는 여기가 아니라 requireAdmin()이 한다.
export function proxy(request: NextRequest) {
  if (SAFE_METHODS.includes(request.method)) return NextResponse.next()

  const { pathname } = request.nextUrl
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return NextResponse.next()
  }
  return new NextResponse(null, {
    status: 405,
    headers: { Allow: SAFE_METHODS.join(', ') },
  })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
