import { formatDate } from '@/lib/format'
import type { Quote } from '@/lib/quotes/types'

interface QuoteMetaProps {
  quote: Pick<Quote, 'clientName' | 'issueDate' | 'validUntil'>
}

// 클라이언트·발행일·유효기간. 폭이 줄어도 세로로 쌓지 않고 이 영역만 가로 스크롤한다.
// 스크롤 영역은 키보드로도 움직일 수 있게 포커스를 받는다.
export function QuoteMeta({ quote }: QuoteMetaProps) {
  return (
    <dl
      role="region"
      aria-label="견적서 기본 정보"
      tabIndex={0}
      className="focus-visible:ring-ring/50 flex gap-x-8 overflow-x-auto rounded-md pb-2 text-sm outline-none focus-visible:ring-[3px]"
    >
      <MetaItem label="클라이언트" value={quote.clientName} />
      <MetaItem label="발행일" value={formatDate(quote.issueDate)} />
      {quote.validUntil && (
        <MetaItem label="유효기간" value={formatDate(quote.validUntil)} />
      )}
    </dl>
  )
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="shrink-0 space-y-1 whitespace-nowrap">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}
