import { CalendarX2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface ExpiredBadgeProps {
  className?: string
}

// 만료는 접근 차단이 아니라 표시만 한다.
// 만료 여부는 판정하지 않으며, 호출하는 쪽이 렌더링 여부를 정한다.
// 배경을 채우지 않아 인쇄 때도 글자와 테두리가 그대로 남는다.
export function ExpiredBadge({ className }: ExpiredBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('border-destructive text-destructive', className)}
    >
      <CalendarX2 aria-hidden="true" />
      <span className="sr-only">유효기간 </span>
      만료
    </Badge>
  )
}
