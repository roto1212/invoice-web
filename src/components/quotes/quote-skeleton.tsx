import { Skeleton } from '@/components/ui/skeleton'

// 견적서 본문 자리 표시. 실제 화면과 같은 영역 순서로 그려 레이아웃 이동을 줄인다.
export function QuoteSkeleton() {
  return (
    <div role="status" aria-label="견적서를 불러오는 중" className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-9 w-56" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
      <Skeleton className="ml-auto h-24 w-full max-w-sm" />
    </div>
  )
}
