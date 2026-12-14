import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createAdminSession,
  deleteAdminSession,
  requireAdmin,
  SESSION_COOKIE_NAME,
} from '@/lib/admin/session'

const { jar, set } = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  set: vi.fn(),
}))

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      jar.has(name) ? { name, value: jar.get(name) } : undefined,
    set: (name: string, value: string, options: object) => {
      set(name, value, options)
      jar.set(name, value)
    },
  }),
}))
vi.mock('next/server', () => ({ connection: async () => {} }))
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`)
  },
}))

const ATTRIBUTES = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/',
}

function stubAdminEnv(secret = 'test-secret-not-real-0123456789abcdef') {
  vi.stubEnv('ADMIN_PASSWORD_HASH', 'scrypt.32768.8.3.c2FsdA.aGFzaA')
  vi.stubEnv('ADMIN_SESSION_SECRET', secret)
  vi.stubEnv('ADMIN_SESSION_MAX_AGE_SECONDS', '')
}

const BLOCKED = 'redirect:/admin/login'

describe('관리자 세션', () => {
  beforeEach(() => {
    jar.clear()
    set.mockClear()
    stubAdminEnv()
  })

  it('쿠키가 없거나 임의 값이면 로그인 화면으로 보낸다', async () => {
    await expect(requireAdmin()).rejects.toThrow(BLOCKED)
    jar.set(SESSION_COOKIE_NAME, 'forged')
    await expect(requireAdmin()).rejects.toThrow(BLOCKED)
  })

  it('발급한 쿠키는 통과하고 속성을 지킨다', async () => {
    await createAdminSession()
    await expect(requireAdmin()).resolves.toBeUndefined()
    expect(set).toHaveBeenCalledWith(
      '__Host-admin_session',
      expect.any(String),
      { ...ATTRIBUTES, maxAge: 28800 }
    )
  })

  it('비밀값을 바꾸면 이전 세션이 모두 무효가 된다', async () => {
    await createAdminSession()
    stubAdminEnv('another-secret-not-real-0123456789abcdef')
    await expect(requireAdmin()).rejects.toThrow(BLOCKED)
  })

  it('관리자 환경변수가 없으면 차단한다', async () => {
    await createAdminSession()
    vi.stubEnv('ADMIN_SESSION_SECRET', '')
    await expect(requireAdmin()).rejects.toThrow(BLOCKED)
  })

  it('삭제하면 __Host- 조건을 지킨 빈 쿠키를 내려 보낸다', async () => {
    await createAdminSession()
    await deleteAdminSession()
    expect(set).toHaveBeenLastCalledWith(SESSION_COOKIE_NAME, '', {
      ...ATTRIBUTES,
      maxAge: 0,
    })
    await expect(requireAdmin()).rejects.toThrow(BLOCKED)
  })
})
