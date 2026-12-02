import 'server-only'
import path from 'node:path'
import { Font } from '@react-pdf/renderer'

export const PDF_FONT_FAMILY = 'Noto Sans KR'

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
  registered = true
}
