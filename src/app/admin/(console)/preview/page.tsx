import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { QuoteListError } from '@/components/admin/quote-list-error'
import { QuoteListView } from '@/components/admin/quote-list-view'
import { FIXTURE_BASE_URL, previewRows } from '@/lib/admin/fixtures'

type SearchParams = Promise<{ state?: string | string[] }>

// 개발 서버 전용 미리보기(?state=empty|error|no-base). 가짜 데이터만 그린다.
// Task 020에서 실데이터를 연결하면 제거한다.
export default function AdminPreviewPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  // Suspense 밖에서 확인해야 404 상태 코드가 유지된다.
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <Suspense fallback={null}>
      <Preview searchParams={searchParams} />
    </Suspense>
  )
}

async function Preview({ searchParams }: { searchParams: SearchParams }) {
  const { state } = await searchParams

  if (state === 'error') return <QuoteListError />
  if (state === 'no-base') {
    return <QuoteListView rows={previewRows(undefined)} baseUrl={null} />
  }
  return (
    <QuoteListView
      rows={state === 'empty' ? [] : previewRows(FIXTURE_BASE_URL)}
      baseUrl={FIXTURE_BASE_URL}
    />
  )
}
