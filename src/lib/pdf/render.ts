import 'server-only'
import { renderToBuffer } from '@react-pdf/renderer'
import { registerPdfFonts } from '@/lib/pdf/fonts'
import { QuotePdfDocument } from '@/lib/pdf/quote-document'
import type { QuoteView } from '@/lib/quotes/types'

// 견적서 PDF를 만들어 Buffer로 돌려준다. 다운로드 응답(Task 010)과 테스트가 함께 쓴다.
export async function renderQuotePdf(view: QuoteView): Promise<Buffer> {
  registerPdfFonts()
  return renderToBuffer(QuotePdfDocument({ view }))
}
