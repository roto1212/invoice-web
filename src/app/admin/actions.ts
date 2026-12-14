'use server'

import { redirect } from 'next/navigation'
import { loginSchema, type LoginState } from '@/lib/admin/login-schema'
import { verifyPassword } from '@/lib/admin/password'
import {
  createAdminSession,
  deleteAdminSession,
  requireAdmin,
} from '@/lib/admin/session'
import { getAdminEnv } from '@/lib/env'

// 모든 시도의 응답을 최소 이 시간만큼 늦춘다. 실패 사유를 응답 시간으로 구분하기 어렵게 한다.
const LOGIN_DELAY_MS = 1000

type LoginFailure = 'invalid_input' | 'config' | 'mismatch'

async function checkCredentials(input: unknown): Promise<LoginFailure | null> {
  const parsed = loginSchema.safeParse(input)
  if (!parsed.success) return 'invalid_input'

  let env
  try {
    env = getAdminEnv()
  } catch (error) {
    // 메시지에는 키 이름만 있다.
    console.error('[admin]', error instanceof Error ? error.message : 'config')
    return 'config'
  }
  const isValid = await verifyPassword(
    parsed.data.password,
    env.ADMIN_PASSWORD_HASH
  )
  return isValid ? null : 'mismatch'
}

export async function loginAdmin(
  _previous: LoginState,
  input: unknown
): Promise<LoginState> {
  const [failure] = await Promise.all([
    checkCredentials(input),
    new Promise(resolve => setTimeout(resolve, LOGIN_DELAY_MS)),
  ])
  if (failure) {
    // 입력값, 쿠키, IP는 남기지 않는다.
    console.warn('[admin] admin_login_failed', { reason: failure })
    return { error: '로그인할 수 없습니다' }
  }
  await createAdminSession()
  redirect('/admin')
}

export async function logoutAdmin(): Promise<void> {
  await requireAdmin()
  // 이동은 호출하는 쪽(LogoutButton)이 문서를 새로 불러오며 한다.
  await deleteAdminSession()
}
