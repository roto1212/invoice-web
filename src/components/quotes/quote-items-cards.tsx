import { Money } from '@/components/quotes/money'
import { formatQuantity } from '@/lib/format'
import type { QuoteItem } from '@/lib/quotes/types'

// 모바일용 카드 목록. md 이상과 인쇄에서는 QuoteItemsTable을 쓴다.
export function QuoteItemsCards({ items }: { items: QuoteItem[] }) {
  return (
    <ol aria-label="견적 항목" className="divide-y md:hidden print:hidden">
      {items.map((item, index) => (
        <li key={item.id} className="space-y-2 py-4 first:pt-0">
          <p className="font-medium break-words">
            <span className="text-muted-foreground mr-2 tabular-nums">
              {index + 1}.
            </span>
            {item.name}
          </p>
          <dl className="text-muted-foreground grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt>수량</dt>
            <dd className="text-foreground text-right tabular-nums">
              {formatQuantity(item.quantity)}
            </dd>
            <dt>단가</dt>
            <dd className="text-foreground text-right">
              <Money amount={item.unitPrice} />
            </dd>
            <dt>금액</dt>
            <dd className="text-foreground text-right font-medium">
              <Money amount={item.amount} />
            </dd>
          </dl>
        </li>
      ))}
    </ol>
  )
}
