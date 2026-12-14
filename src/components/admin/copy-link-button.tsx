'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

const COPIED_MARK_MS = 2000

// 링크는 화면 글자, 토스트, 콘솔 어디에도 내보내지 않는다. 복사와 실패 대화상자에서만 쓴다.
export function CopyLinkButton({
  url,
  quoteNumber,
}: {
  url: string
  quoteNumber: string
}) {
  const [isCopied, setIsCopied] = useState(false)
  const [isManualCopyOpen, setIsManualCopyOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  async function copy() {
    try {
      // 보안 컨텍스트가 아니면 clipboard가 없어 여기서 함께 실패한다.
      await navigator.clipboard.writeText(url)
    } catch {
      toast.error('링크를 복사하지 못했습니다')
      setIsManualCopyOpen(true)
      return
    }
    toast.success(`링크를 복사했습니다 (${quoteNumber})`)
    setIsCopied(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setIsCopied(false), COPIED_MARK_MS)
  }

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        variant="outline"
        size="sm"
        onClick={copy}
        aria-label={`링크 복사: ${quoteNumber}`}
      >
        {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        링크 복사
      </Button>
      <Dialog open={isManualCopyOpen} onOpenChange={setIsManualCopyOpen}>
        <DialogContent
          showCloseButton={false}
          onOpenAutoFocus={event => {
            event.preventDefault()
            inputRef.current?.focus()
            inputRef.current?.select()
          }}
          // 트리거 없이 여는 대화상자라, 닫을 때 복사 버튼으로 초점을 직접 돌려준다.
          onCloseAutoFocus={event => {
            event.preventDefault()
            buttonRef.current?.focus()
          }}
        >
          <DialogHeader>
            <DialogTitle>직접 복사해 주세요</DialogTitle>
            <DialogDescription>
              {quoteNumber}의 링크가 선택되어 있습니다. Ctrl+C(Mac은 Cmd+C)로
              복사하세요.
            </DialogDescription>
          </DialogHeader>
          <Input
            ref={inputRef}
            readOnly
            value={url}
            aria-label="견적서 링크"
            onFocus={event => event.target.select()}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                닫기
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
