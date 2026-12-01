import { formatWon } from '@/lib/format'
import { cn } from '@/lib/utils'

interface MoneyProps {
  amount: number
  className?: string
}

// 원화 금액 표시. 숫자 폭을 고정해 표에서 자릿수를 맞춘다.
// 정렬(text-right 등)은 감싸는 셀에서 지정한다.
export function Money({ amount, className }: MoneyProps) {
  return (
    <span className={cn('whitespace-nowrap tabular-nums', className)}>
      {formatWon(amount)}
    </span>
  )
}
