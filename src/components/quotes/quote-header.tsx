import { ExpiredBadge } from '@/components/quotes/expired-badge'
import { QuoteActions } from '@/components/quotes/quote-actions'
import { QuoteMeta } from '@/components/quotes/quote-meta'
import { QuoteStatusBadge } from '@/components/quotes/quote-status-badge'
import type { Quote } from '@/lib/quotes/types'

interface QuoteHeaderProps {
  quote: Quote
  isExpired: boolean
  token: string
}

// 견적번호·상태와 PDF 버튼, 기본 정보. 만료는 접근 차단이 아니라 배지로만 알린다.
// PDF 버튼은 어떤 폭에서도 제목 줄의 오른쪽 위에 둔다.
export function QuoteHeader({ quote, isExpired, token }: QuoteHeaderProps) {
  return (
    <header className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <p className="text-muted-foreground text-sm">견적서</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="min-w-0 text-2xl font-bold break-all tabular-nums sm:text-3xl">
              {quote.quoteNumber}
            </h1>
            <QuoteStatusBadge status={quote.status} />
            {isExpired && <ExpiredBadge />}
          </div>
        </div>
        <QuoteActions token={token} />
      </div>
      <QuoteMeta quote={quote} />
    </header>
  )
}
