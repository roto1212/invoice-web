import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import {
  createSessionToken,
  verifySessionToken,
} from '@/lib/admin/session-token'
import { getAdminEnv } from '@/lib/env'

export const SESSION_COOKIE_NAME = '__Host-admin_session'

// __Host- 접두사는 Secure와 Path=/ 가 없으면 브라우저가 거부한다(삭제할 때도 같다).
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/',
} as const

export async function hasAdminSession(): Promise<boolean> {
  // cookies()를 읽으면 요청 시점 렌더링이 되어 빌드 때 판정되지 않는다.
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value
  if (!token) return false

  // 만료 판정에 현재 시각을 읽으므로, 미리 렌더링되지 않게 요청 시점임을 알린다.
  await connection()
  let env
  try {
    env = getAdminEnv()
  } catch {
    return false
  }
  return verifySessionToken(
    token,
    env.ADMIN_SESSION_SECRET,
    env.ADMIN_SESSION_MAX_AGE_SECONDS
  )
}

// 관리자 페이지, Server Action, Route Handler는 데이터에 접근하기 전에 각자 호출한다.
export async function requireAdmin(): Promise<void> {
  if (!(await hasAdminSession())) redirect('/admin/login')
}

// Server Action에서만 호출한다(쿠키 쓰기).
export async function createAdminSession(): Promise<void> {
  const env = getAdminEnv()
  const maxAge = env.ADMIN_SESSION_MAX_AGE_SECONDS
  const token = await createSessionToken(env.ADMIN_SESSION_SECRET, maxAge)
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge })
}

export async function deleteAdminSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, '', { ...COOKIE_OPTIONS, maxAge: 0 })
}
