import { Suspense } from 'react'
import { QuoteListError } from '@/components/admin/quote-list-error'
import { QuoteListView } from '@/components/admin/quote-list-view'
import { toAdminQuoteRows } from '@/lib/admin/link-state'
import { listAdminQuoteSources } from '@/lib/admin/list-quotes'
import { requireAdmin } from '@/lib/admin/session'
import { parseShareBaseUrl } from '@/lib/admin/share-url'
import { getAdminEnv } from '@/lib/env'

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-muted-foreground py-16 text-center">
          견적서를 불러오는 중입니다
        </p>
      }
    >
      <AdminConsole />
    </Suspense>
  )
}

// 접근 확인이 데이터 조회보다 먼저다. 목록은 캐시하지 않고 화면에 들어올 때마다 읽는다.
async function AdminConsole() {
  await requireAdmin()

  // 리다이렉트를 삼키지 않도록 조회만 감싼다. 원인은 서버 로그에 남는다.
  const sources = await listAdminQuoteSources().catch(() => null)
  if (!sources) return <QuoteListError />

  const baseUrl = parseShareBaseUrl(getAdminEnv().QUOTE_LINK_BASE_URL)
  // 만료 여부는 요청 시점에 계산한다. 앞의 접근 확인이 요청 시점을 보장한다.
  const rows = toAdminQuoteRows(sources, {
    baseUrl: baseUrl ?? undefined,
    now: new Date(),
  })
  return <QuoteListView rows={rows} baseUrl={baseUrl} />
}
