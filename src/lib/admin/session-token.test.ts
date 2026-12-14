import { SignJWT, UnsecuredJWT } from 'jose'
import { describe, expect, it } from 'vitest'
import {
  createSessionToken,
  verifySessionToken,
} from '@/lib/admin/session-token'

const SECRET = 'test-secret-not-real-0123456789abcdef'
const MAX_AGE = 3600
const NOW = new Date('2026-12-14T00:00:00Z')
const after = (seconds: number) => new Date(NOW.getTime() + seconds * 1000)

const create = () => createSessionToken(SECRET, MAX_AGE, NOW)
const verify = (token: string, now = NOW, maxAge = MAX_AGE, secret = SECRET) =>
  verifySessionToken(token, secret, maxAge, now)

describe('세션 토큰', () => {
  it('발급 직후와 만료 직전에는 유효하다', async () => {
    const token = await create()
    await expect(verify(token)).resolves.toBe(true)
    await expect(verify(token, after(MAX_AGE - 1))).resolves.toBe(true)
  })

  it('만료 시각이 지나면 거부한다', async () => {
    await expect(verify(await create(), after(MAX_AGE))).resolves.toBe(false)
  })

  it('만료 설정을 줄이면 이미 발급한 세션에도 적용된다', async () => {
    await expect(verify(await create(), after(120), 60)).resolves.toBe(false)
  })

  it('페이로드에는 sub, iat, exp만 있다', async () => {
    const [, payload] = (await create()).split('.')
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString())
    expect(Object.keys(claims).sort()).toEqual(['exp', 'iat', 'sub'])
  })

  it('변조, 다른 비밀값, 임의 문자열을 거부한다', async () => {
    const [header, , signature] = (await create()).split('.')
    const forged = Buffer.from(
      JSON.stringify({ sub: 'admin', iat: 0, exp: 9999999999 })
    ).toString('base64url')

    await expect(verify(`${header}.${forged}.${signature}`)).resolves.toBe(
      false
    )
    await expect(
      verify(await create(), NOW, MAX_AGE, `${SECRET}-other`)
    ).resolves.toBe(false)
    await expect(verify('not-a-token')).resolves.toBe(false)
  })

  it('서명이 없거나, 다른 알고리즘·sub이거나, 만료가 없는 토큰을 거부한다', async () => {
    const key = new TextEncoder().encode(SECRET.repeat(2))
    const iat = Math.floor(NOW.getTime() / 1000)
    const sign = (alg: string, sub: string, withExp = true) => {
      const jwt = new SignJWT()
        .setProtectedHeader({ alg })
        .setSubject(sub)
        .setIssuedAt(iat)
      if (withExp) jwt.setExpirationTime(iat + MAX_AGE)
      return jwt.sign(key)
    }
    const check = (token: string) =>
      verify(token, NOW, MAX_AGE, SECRET.repeat(2))

    await expect(check(await sign('HS256', 'admin'))).resolves.toBe(true)
    await expect(check(await sign('HS512', 'admin'))).resolves.toBe(false)
    await expect(check(await sign('HS256', 'guest'))).resolves.toBe(false)
    await expect(check(await sign('HS256', 'admin', false))).resolves.toBe(
      false
    )
    const unsigned = new UnsecuredJWT()
      .setSubject('admin')
      .setIssuedAt(iat)
      .setExpirationTime(iat + MAX_AGE)
      .encode()
    await expect(check(unsigned)).resolves.toBe(false)
  })
})
