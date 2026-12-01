import { ExpiredBadge } from '@/components/quotes/expired-badge'
import { QuoteStatusBadge } from '@/components/quotes/quote-status-badge'
import { formatDate } from '@/lib/format'
import type { Quote } from '@/lib/quotes/types'

interface QuoteHeaderProps {
  quote: Quote
  isExpired: boolean
}

// 견적번호·클라이언트·날짜·상태. 만료는 접근 차단이 아니라 배지로만 알린다.
export function QuoteHeader({ quote, isExpired }: QuoteHeaderProps) {
  return (
    <header className="space-y-6">
      <div className="space-y-2">
        <p className="text-muted-foreground text-sm">견적서</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-2xl font-bold tabular-nums sm:text-3xl">
            {quote.quoteNumber}
          </h1>
          <QuoteStatusBadge status={quote.status} />
          {isExpired && <ExpiredBadge />}
        </div>
      </div>
      <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-3">
        <MetaItem label="클라이언트" value={quote.clientName} />
        <MetaItem label="발행일" value={formatDate(quote.issueDate)} />
        {quote.validUntil && (
          <MetaItem label="유효기간" value={formatDate(quote.validUntil)} />
        )}
      </dl>
    </header>
  )
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words">{value}</dd>
    </div>
  )
}
