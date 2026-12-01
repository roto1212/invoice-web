import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Container } from '@/components/layout/container'
import { QuoteDocument } from '@/components/quotes/quote-document'
import {
  expiredQuoteView,
  manyItemsQuoteView,
  noNotesQuoteView,
  validQuoteView,
} from '@/lib/quotes/fixtures'
import type { QuoteView } from '@/lib/quotes/types'

// 견적서 경로는 검색엔진 색인과 링크 추적을 막는다.
// 토큰(params)은 메타데이터에 사용하지 않는다.
export function generateMetadata(): Metadata {
  return {
    title: '견적서',
    robots: { index: false, follow: false },
  }
}

// 임시: Task 008에서 접근 제어와 Notion 조회로 교체한다.
// 개발 서버에서만 고정 미리보기 주소로 fixtures를 보여 주고, 그 외 주소는 모두 notFound다.
const PREVIEW_VIEWS: Record<string, QuoteView> = {
  'preview-valid': validQuoteView,
  'preview-expired': expiredQuoteView,
  'preview-no-notes': noNotesQuoteView,
  'preview-many-items': manyItemsQuoteView,
}

// params(런타임 데이터)는 loading.tsx가 만드는 Suspense 경계 안에서 읽는다.
export default async function QuotePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const view =
    process.env.NODE_ENV === 'production'
      ? undefined
      : Object.hasOwn(PREVIEW_VIEWS, token)
        ? PREVIEW_VIEWS[token]
        : undefined

  if (!view) notFound()

  return (
    <Container size="md" className="py-8 sm:py-12">
      <QuoteDocument view={view} token={token} />
    </Container>
  )
}
