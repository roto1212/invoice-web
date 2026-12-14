'use client'

import { useState } from 'react'
import { logoutAdmin } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'

// 화면 전환만 하면 Next.js가 이전 목록을 숨긴 채 DOM에 보관한다.
// 로그아웃 뒤에는 견적서와 링크가 메모리에 남지 않도록 문서를 새로 불러온다.
export function LogoutButton() {
  const [isPending, setIsPending] = useState(false)

  async function logout() {
    setIsPending(true)
    try {
      await logoutAdmin()
    } finally {
      window.location.replace('/admin/login')
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={isPending}
      onClick={logout}
    >
      로그아웃
    </Button>
  )
}
