import { Container } from '@/components/layout/container'
import { Skeleton } from '@/components/ui/skeleton'

export default function QuoteLoading() {
  return (
    <Container size="md" className="py-12">
      <Skeleton className="h-8 w-40" />
    </Container>
  )
}
