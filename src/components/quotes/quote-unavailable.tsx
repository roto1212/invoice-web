import { CircleAlert } from 'lucide-react'

// 접근 불가 안내(F002). 모든 실패를 같은 화면으로 보여준다.
// 사유를 구분하거나 암시하지 않도록 의도적으로 props를 받지 않는다.
export function QuoteUnavailable() {
  return (
    <div className="flex flex-col items-center gap-4 text-center break-keep">
      <CircleAlert
        aria-hidden="true"
        className="text-muted-foreground size-10"
      />
      <h1 className="text-xl font-bold text-balance sm:text-2xl">
        유효하지 않거나 열람할 수 없는 견적서입니다
      </h1>
      <p className="text-muted-foreground text-sm text-pretty sm:text-base">
        견적서를 보내 드린 담당자에게 문의해 주세요.
      </p>
    </div>
  )
}
