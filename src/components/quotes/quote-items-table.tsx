import { Money } from '@/components/quotes/money'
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

// md 이상과 인쇄에서 쓰는 표. 모바일은 QuoteItemsCards가 맡는다.
export function QuoteItemsTable({ items }: { items: QuoteItem[] }) {
  return (
    <div className="hidden md:block print:block">
      <Table>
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
            <TableRow key={item.id} className="break-inside-avoid">
              <TableCell className="text-muted-foreground text-right tabular-nums">
                {index + 1}
              </TableCell>
              <TableCell className="break-keep whitespace-normal">
                {item.name}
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
