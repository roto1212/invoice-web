import type { Metadata } from 'next'
import { LoginForm } from '@/components/admin/login-form'
import { Container } from '@/components/layout/container'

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
      </div>
    </Container>
  )
}
