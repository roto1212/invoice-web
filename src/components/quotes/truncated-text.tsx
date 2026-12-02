'use client'

import { useEffect, useState } from 'react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface TruncatedTextProps {
  text: string
  className?: string
}

// 한 줄로 줄여 보여 주고, 실제로 잘린 경우에만 전체 이름을 팝오버로 보여 준다.
// 마우스는 올리면 열리고, 클릭·터치는 토글, 키보드는 Enter/Space로 열고 Esc로 닫는다.
// 잘리지 않으면 일반 글자라 탭 정지점이 늘지 않는다.
export function TruncatedText({ text, className }: TruncatedTextProps) {
  // 잘림 여부에 따라 일반 글자와 버튼이 번갈아 나타나므로, 요소를 상태로 들고 있다가
  // 바뀔 때마다 새 요소를 관찰한다.
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [truncated, setTruncated] = useState(false)
  const [open, setOpen] = useState(false)

  // 너비가 바뀔 때마다 잘림 여부를 다시 잰다. 폰트 로딩으로 글자 폭이 달라지는 경우도 포함한다.
  useEffect(() => {
    if (!element) return
    const measure = () =>
      setTruncated(element.scrollWidth > element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])

  const base = cn('block truncate', className)

  if (!truncated) {
    return (
      <span ref={setElement} className={base}>
        {text}
      </span>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          ref={setElement}
          type="button"
          // 터치의 hover 에뮬레이션과 클릭 토글이 겹치지 않도록 마우스일 때만 hover로 연다.
          onPointerEnter={event =>
            event.pointerType === 'mouse' && setOpen(true)
          }
          // 마우스는 올리는 순간 이미 열려 있으므로, 클릭이 다시 닫지 않게 한다.
          onClick={event => {
            const native = event.nativeEvent
            if (
              native instanceof PointerEvent &&
              native.pointerType === 'mouse'
            ) {
              event.preventDefault()
              setOpen(true)
            }
          }}
          onPointerLeave={event =>
            event.pointerType === 'mouse' && setOpen(false)
          }
          className={cn(
            base,
            'focus-visible:ring-ring/50 cursor-pointer rounded-sm text-left outline-none focus-visible:ring-[3px]'
          )}
        >
          {text}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-auto max-w-[min(20rem,calc(100vw-2rem))] text-sm break-words whitespace-normal"
        // 열 때 포커스를 옮기지 않아 hover로 열어도 키보드 흐름이 끊기지 않는다.
        onOpenAutoFocus={event => event.preventDefault()}
      >
        {text}
      </PopoverContent>
    </Popover>
  )
}
