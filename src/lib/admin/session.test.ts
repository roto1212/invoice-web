import { describe, expect, it, vi } from 'vitest'
import { requireAdmin } from '@/lib/admin/session'

const { connection, redirect } = vi.hoisted(() => ({
  connection: vi.fn(async () => {}),
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`)
  }),
}))

vi.mock('next/server', () => ({ connection }))
vi.mock('next/navigation', () => ({ redirect }))

describe('requireAdmin (인증 구현 전)', () => {
  it('항상 로그인 화면으로 리다이렉트를 던진다', async () => {
    await expect(requireAdmin()).rejects.toThrow('redirect:/admin/login')
    await expect(requireAdmin()).rejects.toThrow('redirect:/admin/login')
  })

  it('요청 시점임을 알린 뒤에 리다이렉트한다', async () => {
    await expect(requireAdmin()).rejects.toThrow()
    expect(connection.mock.invocationCallOrder[0]).toBeLessThan(
      redirect.mock.invocationCallOrder[0]
    )
  })
})
