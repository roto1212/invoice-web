// PDF 다운로드 파일명과 Content-Disposition 헤더(RFC 6266, RFC 5987).
// 견적번호는 Notion에서 사람이 입력한 값이므로 헤더에 넣기 전에 안전한 글자만 남긴다.

const FILENAME_PREFIX = '견적서'
const ASCII_FALLBACK_PREFIX = 'quote'

// 영문·숫자·한글·점·밑줄·하이픈만 남기고 나머지는 밑줄로 바꾼다(경로 구분자, 따옴표, 줄바꿈 제거).
function sanitize(value: string): string {
  const cleaned = value
    .replace(/[^A-Za-z0-9가-힣._-]+/g, '_')
    .replace(/^[._]+|[._]+$/g, '')
  return cleaned.slice(0, 64) || 'download'
}

// encodeURIComponent가 남겨 두는 ' ( ) * 도 filename* 에서는 퍼센트 인코딩해야 한다.
function encodeRfc5987(value: string): string {
  return encodeURIComponent(value).replace(
    /['()*]/g,
    char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  )
}

export function quotePdfFilename(quoteNumber: string): string {
  return `${FILENAME_PREFIX}_${sanitize(quoteNumber)}.pdf`
}

// 구형 클라이언트용 ASCII filename과 한글 원본 filename*을 함께 보낸다.
export function pdfContentDisposition(quoteNumber: string): string {
  const filename = quotePdfFilename(quoteNumber)
  const asciiName = `${ASCII_FALLBACK_PREFIX}_${sanitize(quoteNumber).replace(/[^\x20-\x7E]/g, '_')}.pdf`
  return `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeRfc5987(filename)}`
}
