import { describe, expect, it } from 'vitest'
import { pdfContentDisposition, quotePdfFilename } from '@/lib/pdf/filename'

describe('quotePdfFilename', () => {
  it('견적서_{견적번호}.pdf 형식이다', () => {
    expect(quotePdfFilename('Q-2026-001')).toBe('견적서_Q-2026-001.pdf')
  })

  it('경로 구분자·따옴표·줄바꿈 등 위험한 글자는 밑줄로 바꾼다', () => {
    const name = quotePdfFilename('../a"b\r\nc/d')
    expect(name).not.toMatch(/[/\\"\r\n]/)
    expect(name.endsWith('.pdf')).toBe(true)
  })

  it('빈 값이나 기호뿐인 값도 파일명이 된다', () => {
    expect(quotePdfFilename('')).toBe('견적서_download.pdf')
    expect(quotePdfFilename('///')).toBe('견적서_download.pdf')
  })

  it('너무 긴 견적번호는 잘라낸다', () => {
    expect(quotePdfFilename('A'.repeat(500)).length).toBeLessThan(90)
  })
})

describe('pdfContentDisposition', () => {
  it('ASCII filename과 한글 filename*을 함께 담는다', () => {
    const header = pdfContentDisposition('Q-2026-001')
    expect(header).toBe(
      `attachment; filename="quote_Q-2026-001.pdf"; filename*=UTF-8''${encodeURIComponent('견적서_Q-2026-001.pdf')}`
    )
  })

  it('한글 견적번호도 헤더는 ASCII만 쓴다', () => {
    const header = pdfContentDisposition('가나다-1')
    expect(header).toMatch(/^[\x20-\x7E]+$/)
    expect(header).toContain('filename*=UTF-8')
  })

  it("filename*에서 ' ( ) * 는 퍼센트 인코딩한다", () => {
    const header = pdfContentDisposition("a'b")
    expect(header.split("filename*=UTF-8''")[1]).not.toMatch(/['()*]/)
  })
})
