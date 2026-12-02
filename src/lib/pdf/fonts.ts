import 'server-only'
import path from 'node:path'
import { Font } from '@react-pdf/renderer'

export const PDF_FONT_FAMILY = 'Noto Sans KR'

// 이보다 긴 단어(공백 없는 긴 항목명, URL 등)는 글자 단위로 줄바꿈한다.
// 그렇지 않으면 칸 너비를 넘어 옆 칸과 겹치거나 페이지 밖으로 나간다.
// 짧은 단어는 그대로 두어 일반 문장은 단어 단위로 줄바꿈된다.
const LONG_WORD_LENGTH = 16

let registered = false

// 서버에서 처음 PDF를 만들 때 한 번만 등록한다.
// 경로는 실행 디렉터리 기준이며, 배포 산출물에는 next.config.ts의
// outputFileTracingIncludes로 폰트 파일을 포함한다.
export function registerPdfFonts(): void {
  if (registered) return
  const dir = path.join(process.cwd(), 'src', 'assets', 'fonts')
  Font.register({
    family: PDF_FONT_FAMILY,
    fonts: [
      { src: path.join(dir, 'NotoSansKR-Regular.ttf'), fontWeight: 400 },
      { src: path.join(dir, 'NotoSansKR-Bold.ttf'), fontWeight: 700 },
    ],
  })
  Font.registerHyphenationCallback(word =>
    word.length > LONG_WORD_LENGTH ? Array.from(word) : [word]
  )
  registered = true
}
