import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

// PDF 다운로드. 인쇄 버튼은 Task 012에서 이 자리에 추가한다.
// 다운로드 응답은 페이지 이동이 아니므로 Link 대신 a를 써서 라우트 prefetch를 피한다.
// 좁은 폭에서는 글자를 줄이되 접근 가능한 이름은 그대로 둔다.
export function QuoteActions({ token }: { token: string }) {
  return (
    <div className="shrink-0 print:hidden">
      <Button asChild size="sm">
        <a href={`/quotes/${token}/pdf`} download aria-label="PDF 다운로드">
          <Download aria-hidden="true" />
          <span aria-hidden="true" className="sm:hidden">
            PDF
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            PDF 다운로드
          </span>
        </a>
      </Button>
    </div>
  )
}
