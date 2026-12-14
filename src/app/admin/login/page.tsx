import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { LoginForm } from '@/components/admin/login-form'
import { Container } from '@/components/layout/container'
import { hasAdminSession } from '@/lib/admin/session'

export const metadata: Metadata = {
  title: '관리자 로그인',
}

export default function AdminLoginPage() {
  return (
    <Container size="sm" className="py-16 sm:py-24">
      <div className="mx-auto max-w-sm space-y-6">
        <h1 className="text-center text-xl font-bold">
          견적서 뷰어 관리자 로그인
        </h1>
        <LoginForm />
        <Suspense fallback={null}>
          <RedirectIfSignedIn />
        </Suspense>
      </div>
    </Container>
  )
}

// 쿠키를 읽는 부분만 Suspense 뒤에 두어 로그인 화면은 정적으로 그린다.
async function RedirectIfSignedIn() {
  if (await hasAdminSession()) redirect('/admin')
  return null
}
