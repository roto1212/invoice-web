'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

// 브라우저 인쇄 창을 연다. 인쇄 결과는 print: 스타일과 globals.css의 @page가 정한다.
// 좁은 폭에서는 글자를 줄이되 접근 가능한 이름은 그대로 둔다.
export function PrintButton() {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label="인쇄"
      onClick={() => window.print()}
    >
      <Printer aria-hidden="true" />
      <span aria-hidden="true" className="hidden sm:inline">
        인쇄
      </span>
    </Button>
  )
}
