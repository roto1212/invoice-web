import { execFileSync } from 'node:child_process'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loginAdmin, logoutAdmin } from '@/app/admin/actions'

const { session } = vi.hoisted(() => ({
  session: {
    createAdminSession: vi.fn(async () => {}),
    deleteAdminSession: vi.fn(async () => {}),
    requireAdmin: vi.fn(async () => {}),
  },
}))

vi.mock('@/lib/admin/session', () => session)
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`)
  },
}))

const PASSWORD = 'test-password-not-real-0123456789'
const HASH = execFileSync('node', ['scripts/hash-admin-password.mjs'], {
  input: PASSWORD,
  encoding: 'utf8',
}).trim()

describe('로그인·로그아웃 Action', () => {
  const logs: unknown[][] = []

  beforeEach(() => {
    logs.length = 0
    for (const level of ['warn', 'error', 'log'] as const) {
      vi.spyOn(console, level).mockImplementation((...args) => {
        logs.push(args)
      })
    }
    vi.stubEnv('ADMIN_PASSWORD_HASH', HASH)
    vi.stubEnv('ADMIN_SESSION_SECRET', 'test-secret-not-real-0123456789abcdef')
    Object.values(session).forEach(mock => mock.mockClear())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('맞는 비밀번호면 세션을 만들고 /admin으로 보낸다', async () => {
    await expect(loginAdmin(null, { password: PASSWORD })).rejects.toThrow(
      'redirect:/admin'
    )
    expect(session.createAdminSession).toHaveBeenCalledOnce()
  })

  it('실패 사유가 달라도 응답은 같고 지연을 지키며 입력값을 남기지 않는다', async () => {
    const started = Date.now()
    const mismatch = await loginAdmin(null, { password: 'wrong-input-value' })
    expect(Date.now() - started).toBeGreaterThanOrEqual(990)

    const invalid = await loginAdmin(null, { password: 1 })
    vi.stubEnv('ADMIN_PASSWORD_HASH', '')
    const unconfigured = await loginAdmin(null, { password: PASSWORD })

    expect(mismatch).toEqual({ error: '로그인할 수 없습니다' })
    expect(invalid).toEqual(mismatch)
    expect(unconfigured).toEqual(mismatch)
    expect(session.createAdminSession).not.toHaveBeenCalled()
    const output = JSON.stringify(logs)
    expect(output).toContain('admin_login_failed')
    expect(output).not.toContain('wrong-input-value')
    expect(output).not.toContain(PASSWORD)
  })

  it('로그아웃은 접근 확인 뒤에 세션을 지운다', async () => {
    await expect(logoutAdmin()).rejects.toThrow('redirect:/admin/login')
    expect(session.requireAdmin.mock.invocationCallOrder[0]).toBeLessThan(
      session.deleteAdminSession.mock.invocationCallOrder[0]
    )
  })
})
