import { Money } from '@/components/quotes/money'
import { TruncatedText } from '@/components/quotes/truncated-text'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatQuantity } from '@/lib/format'
import type { QuoteItem } from '@/lib/quotes/types'

// 모든 폭에서 표를 쓴다. 폭이 좁으면 표 영역만 가로 스크롤하고, 긴 항목명은 줄여서 보여 준다.
export function QuoteItemsTable({ items }: { items: QuoteItem[] }) {
  return (
    <div>
      <Table className="min-w-[34rem]">
        <caption className="sr-only">견적 항목</caption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12 text-right">번호</TableHead>
            <TableHead>항목</TableHead>
            <TableHead className="text-right">수량</TableHead>
            <TableHead className="text-right">단가</TableHead>
            <TableHead className="text-right">금액</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            // key는 순번을 쓴다. item.id(Notion 페이지 ID)를 쓰면 서버 컴포넌트 전송 데이터(RSC payload)로
            // 브라우저에 그대로 나간다. 목록은 읽기 전용이라 순번 key로 충분하다.
            <TableRow key={index + 1} className="break-inside-avoid">
              <TableCell className="text-muted-foreground text-right tabular-nums">
                {index + 1}
              </TableCell>
              <TableCell>
                {/* 인쇄에서는 잘리지 않게 전체 이름을 보여 준다 */}
                <TruncatedText
                  text={item.name}
                  className="max-w-[9rem] sm:max-w-[14rem] md:max-w-[18rem] print:max-w-none print:break-keep print:whitespace-normal"
                />
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatQuantity(item.quantity)}
              </TableCell>
              <TableCell className="text-right">
                <Money amount={item.unitPrice} />
              </TableCell>
              <TableCell className="text-right font-medium">
                <Money amount={item.amount} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
