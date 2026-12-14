import { Suspense } from 'react'
import { requireAdmin } from '@/lib/admin/session'

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminConsole />
    </Suspense>
  )
}

// 접근 확인이 데이터 조회보다 먼저다. 목록은 Task 020에서 연결한다.
async function AdminConsole() {
  await requireAdmin()
  return (
    <p className="text-muted-foreground rounded-md border py-16 text-center">
      목록은 준비 중입니다
    </p>
  )
}
