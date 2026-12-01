// PDF 다운로드 핸들러 골격(F003). 실제 구현은 Task 010에서 한다.
// cacheComponents에서는 runtime 세그먼트 설정을 쓸 수 없고, 기본값이 Node 런타임이다.

export function GET() {
  return new Response(null, {
    status: 501,
    headers: { 'Cache-Control': 'no-store' },
  })
}
