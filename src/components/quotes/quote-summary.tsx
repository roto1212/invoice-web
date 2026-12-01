import { Money } from '@/components/quotes/money'
import type { Quote } from '@/lib/quotes/types'

// 소계·세금·합계. 합계 블록은 인쇄 때 페이지 중간에서 갈라지지 않게 한다.
export function QuoteSummary({ quote }: { quote: Quote }) {
  return (
    <dl className="ml-auto w-full max-w-sm break-inside-avoid space-y-2 text-sm">
      <SummaryRow label="소계" amount={quote.subtotal} />
      <SummaryRow label="부가세 (10%)" amount={quote.tax} />
      <div className="border-foreground flex items-baseline justify-between gap-4 border-t pt-3">
        <dt className="font-semibold">합계</dt>
        <dd className="text-xl font-bold sm:text-2xl">
          <Money amount={quote.total} />
        </dd>
      </div>
    </dl>
  )
}

function SummaryRow({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>
        <Money amount={amount} />
      </dd>
    </div>
  )
}
