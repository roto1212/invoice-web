// PDF 다운로드 핸들러(F003).
// cacheComponents에서는 runtime 세그먼트 설정을 쓸 수 없고, 기본값이 Node 런타임이다(react-pdf 필요).
import { connection } from 'next/server'
import { pdfContentDisposition } from '@/lib/pdf/filename'
import { renderQuotePdf } from '@/lib/pdf/render'
import { resolveQuoteAccess } from '@/lib/quotes/access'
import { isQuoteExpired } from '@/lib/quotes/validity'

// 토큰은 응답·로그 어디에도 남기지 않는다(access.ts도 같은 규칙).
// X-Robots-Tag, Referrer-Policy는 next.config.ts의 /quotes/:path* 헤더가 붙인다.
const NO_STORE = { 'Cache-Control': 'private, no-store' } as const

// 접근 실패는 사유와 관계없이 같은 응답이다(본문 없음, 같은 헤더).
function unavailable(): Response {
  return new Response(null, { status: 404, headers: NO_STORE })
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
): Promise<Response> {
  const { token } = await params
  const result = await resolveQuoteAccess(token)
  if (result.status !== 'ok') return unavailable()

  // 만료 표시는 캐시되지 않도록 요청 시점에 계산한다(페이지와 같은 방식).
  await connection()
  const isExpired = isQuoteExpired(result.quote.validUntil, new Date())

  try {
    const pdf = await renderQuotePdf({
      quote: result.quote,
      items: result.items,
      isExpired,
    })
    return new Response(new Uint8Array(pdf), {
      headers: {
        ...NO_STORE,
        'Content-Type': 'application/pdf',
        'Content-Length': String(pdf.byteLength),
        'Content-Disposition': pdfContentDisposition(result.quote.quoteNumber),
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    // 오류 객체에는 견적 내용이 섞일 수 있어 종류만 남긴다.
    console.error('[quote-pdf] 생성 실패', {
      errorName: error instanceof Error ? error.name : 'unknown',
      quoteNumber: result.quote.quoteNumber,
    })
    return new Response(null, { status: 500, headers: NO_STORE })
  }
}
