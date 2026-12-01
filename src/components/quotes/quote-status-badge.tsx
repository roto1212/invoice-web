import {
  Ban,
  CircleCheck,
  PencilLine,
  Send,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { QuoteStatus } from '@/lib/quotes/types'
import { cn } from '@/lib/utils'

type StatusStyle = {
  icon: LucideIcon
  variant: React.ComponentProps<typeof Badge>['variant']
  className?: string
}

// 상태는 글자와 아이콘으로 구분하고, 색(variant)은 보조 수단으로만 쓴다.
const STATUS_STYLES: Record<QuoteStatus, StatusStyle> = {
  작성중: { icon: PencilLine, variant: 'outline' },
  발송: { icon: Send, variant: 'secondary' },
  확정: { icon: CircleCheck, variant: 'default' },
  취소: { icon: Ban, variant: 'outline', className: 'text-muted-foreground' },
}

interface QuoteStatusBadgeProps {
  status: QuoteStatus
  className?: string
}

export function QuoteStatusBadge({ status, className }: QuoteStatusBadgeProps) {
  const style = STATUS_STYLES[status]
  const Icon = style.icon

  return (
    <Badge
      variant={style.variant}
      className={cn(
        style.className,
        // 인쇄 때 배경색이 빠져도 읽히도록 테두리와 본문 글자색으로 바꾼다.
        'print:border-foreground print:text-foreground print:bg-transparent',
        className
      )}
    >
      <Icon aria-hidden="true" />
      {/* 스크린 리더에는 값의 의미를 함께 알려 준다 */}
      <span className="sr-only">견적 상태: </span>
      {status}
    </Badge>
  )
}
