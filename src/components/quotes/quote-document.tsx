import { CompanyInfo } from '@/components/quotes/company-info'
import { QuoteActions } from '@/components/quotes/quote-actions'
import { QuoteHeader } from '@/components/quotes/quote-header'
import { QuoteItemsCards } from '@/components/quotes/quote-items-cards'
import { QuoteItemsTable } from '@/components/quotes/quote-items-table'
import { QuoteNotes } from '@/components/quotes/quote-notes'
import { QuoteSummary } from '@/components/quotes/quote-summary'
import { Separator } from '@/components/ui/separator'
import { companyInfo } from '@/lib/company'
import type { QuoteView } from '@/lib/quotes/types'

interface QuoteDocumentProps {
  view: QuoteView
  token: string
}

// 견적서 화면 조립. 데이터는 QuoteView 하나로 받아 화면과 PDF가 같은 모델을 쓴다.
export function QuoteDocument({ view, token }: QuoteDocumentProps) {
  const { quote, items, isExpired } = view

  return (
    <article className="space-y-8">
      <QuoteHeader quote={quote} isExpired={isExpired} />
      <QuoteActions token={token} />
      <section aria-label="견적 내역" className="space-y-6">
        <QuoteItemsTable items={items} />
        <QuoteItemsCards items={items} />
        <Separator className="md:hidden print:hidden" />
        <QuoteSummary quote={quote} />
      </section>
      <QuoteNotes notes={quote.notes} />
      <Separator />
      <CompanyInfo company={companyInfo} />
    </article>
  )
}
