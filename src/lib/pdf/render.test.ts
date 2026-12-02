import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { renderQuotePdf } from '@/lib/pdf/render'
import {
  expiredQuoteView,
  manyItemsQuoteView,
  noNotesQuoteView,
  validQuoteView,
} from '@/lib/quotes/fixtures'

// 문서에 들어 있는 페이지 수. pdfkit은 페이지 객체를 압축하지 않아 /Type /Page로 센다.
function pageCount(pdf: Buffer): number {
  return (pdf.toString('latin1').match(/\/Type \/Page\b(?!s)/g) ?? []).length
}

// 사람이 눈으로 확인할 때만 PDF_OUT_DIR을 지정해 파일로 남긴다.
const outDir = process.env.PDF_OUT_DIR

describe('renderQuotePdf', () => {
  it.each([
    ['valid', validQuoteView, 1],
    ['expired', expiredQuoteView, 1],
    ['no-notes', noNotesQuoteView, 1],
  ])('%s fixtures는 한 페이지 PDF가 된다', async (name, view, pages) => {
    const pdf = await renderQuotePdf(view)

    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
    expect(pageCount(pdf)).toBe(pages)
    if (outDir) {
      mkdirSync(outDir, { recursive: true })
      writeFileSync(path.join(outDir, `${name}.pdf`), pdf)
    }
  })

  it('40행 fixtures는 여러 페이지로 나뉜다', async () => {
    const pdf = await renderQuotePdf(manyItemsQuoteView)

    expect(pageCount(pdf)).toBeGreaterThan(1)
    if (outDir) {
      mkdirSync(outDir, { recursive: true })
      writeFileSync(path.join(outDir, 'many.pdf'), pdf)
    }
  })
})
