import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { verifyPassword } from '@/lib/admin/password'

const PASSWORD = 'test-password-not-real-0123456789'

// 해시 생성 스크립트의 출력을 그대로 검증에 쓴다.
const hashWithScript = (input: string) =>
  execFileSync('node', ['scripts/hash-admin-password.mjs'], {
    input,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  }).trim()

const encoded = hashWithScript(`${PASSWORD}\n`)

describe('verifyPassword', () => {
  it('스크립트가 만든 해시는 $ 없이 형식을 지키고 정답만 통과한다', async () => {
    expect(encoded).toMatch(/^scrypt\.32768\.8\.3\.[\w-]+\.[\w-]+$/)
    await expect(verifyPassword(PASSWORD, encoded)).resolves.toBe(true)
  })

  it.each(['', 'wrong', `${PASSWORD} `, PASSWORD.toUpperCase()])(
    '다른 입력(%j)은 거부한다',
    async input => {
      await expect(verifyPassword(input, encoded)).resolves.toBe(false)
    }
  )

  const [, , , , salt, hash] = encoded.split('.')
  it.each([
    '',
    'plain-text',
    `bcrypt.32768.8.3.${salt}.${hash}`,
    `scrypt.3000.8.3.${salt}.${hash}`,
    `scrypt.1048576.8.3.${salt}.${hash}`,
    `scrypt.32768.99.3.${salt}.${hash}`,
    `scrypt.32768.8.99.${salt}.${hash}`,
    `scrypt.32768.8.3.c2hvcnQ.${hash}`,
    `scrypt.32768.8.3.${salt}.c2hvcnQ`,
    `${encoded}.extra`,
  ])('잘못된 해시 값(%s)은 예외 없이 거부한다', async value => {
    await expect(verifyPassword(PASSWORD, value)).resolves.toBe(false)
  })

  it('스크립트는 짧은 비밀번호를 거부한다', () => {
    expect(() => hashWithScript('short\n')).toThrow()
  })
})
