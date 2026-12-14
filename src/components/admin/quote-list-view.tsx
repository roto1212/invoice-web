import { TriangleAlert } from 'lucide-react'
import { QuoteListTable } from '@/components/admin/quote-list-table'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import type { AdminQuoteRow } from '@/lib/admin/types'

// Notion을 매번 전부 읽으므로 건수가 많아지면 알린다.
const ROW_WARNING_LIMIT = 500

// 접근 확인을 통과한 뒤에만 그린다. 기준 주소가 비로그인 화면에 나가지 않아야 한다.
export function QuoteListView({
  rows,
  baseUrl,
}: {
  rows: AdminQuoteRow[]
  baseUrl: string | null
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">견적서 목록</h1>
        {baseUrl && (
          <p className="text-muted-foreground text-sm break-all">
            링크 기준 주소: {baseUrl}
          </p>
        )}
        <p className="text-muted-foreground text-sm">
          방금 취소한 견적서는 캐시 시간 동안 링크가 열릴 수 있습니다.
        </p>
      </div>
      {!baseUrl && (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden="true" />
          <AlertTitle>링크 기준 주소 설정 필요</AlertTitle>
          <AlertDescription>
            기준 주소가 없거나 형식이 틀려 링크를 복사할 수 없습니다.
          </AlertDescription>
        </Alert>
      )}
      {rows.length > ROW_WARNING_LIMIT && (
        <Alert>
          <TriangleAlert aria-hidden="true" />
          <AlertTitle>견적서가 {ROW_WARNING_LIMIT}건을 넘었습니다</AlertTitle>
          <AlertDescription>
            목록을 불러오는 데 시간이 걸리고 Notion 요청 제한에 걸릴 수
            있습니다.
          </AlertDescription>
        </Alert>
      )}
      {rows.length === 0 ? (
        <p className="text-muted-foreground rounded-md border py-16 text-center">
          견적서가 없습니다
        </p>
      ) : (
        <QuoteListTable rows={rows} />
      )}
    </div>
  )
}
