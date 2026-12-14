'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'

// 원인은 화면에 드러내지 않는다.
export function QuoteListError() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <div role="alert" className="space-y-4 py-16 text-center">
      <p className="font-medium">견적서 목록을 불러오지 못했습니다</p>
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        onClick={() => startTransition(() => router.refresh())}
      >
        다시 시도
      </Button>
    </div>
  )
}
