import type { Metadata } from 'next'
import { Container } from '@/components/layout/container'

export const metadata: Metadata = {
  title: '관리자 로그인',
}

export default function AdminLoginPage() {
  return (
    <Container size="sm" className="py-16 sm:py-24">
      <h1 className="text-center text-lg font-semibold">
        관리자 로그인 준비 중
      </h1>
    </Container>
  )
}
