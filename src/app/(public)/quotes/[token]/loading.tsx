import { Container } from '@/components/layout/container'
import { QuoteSkeleton } from '@/components/quotes/quote-skeleton'

export default function QuoteLoading() {
  return (
    <Container size="md" className="py-8 sm:py-12">
      <QuoteSkeleton />
    </Container>
  )
}
