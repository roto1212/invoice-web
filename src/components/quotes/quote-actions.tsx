import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

// PDF 다운로드. 인쇄 버튼은 Task 012에서 이 자리에 추가한다.
// 다운로드 응답은 페이지 이동이 아니므로 Link 대신 a를 써서 라우트 prefetch를 피한다.
export function QuoteActions({ token }: { token: string }) {
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Button asChild>
        <a href={`/quotes/${token}/pdf`} download>
          <Download aria-hidden="true" />
          PDF 다운로드
        </a>
      </Button>
    </div>
  )
}
