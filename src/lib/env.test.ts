import { describe, expect, it, vi } from 'vitest'
import { getServerEnv, parseAdminEnv, parseServerEnv } from '@/lib/env'

// 테스트용 가짜 값. 실제 Notion 키나 ID를 쓰지 않는다.
const validEnv = {
  NOTION_API_KEY: 'test-notion-key',
  NOTION_QUOTES_DATA_SOURCE_ID: '00000000-0000-4000-8000-000000000001',
  NOTION_QUOTE_ITEMS_DATA_SOURCE_ID: '00000000000040008000000000000002',
}

describe('parseServerEnv', () => {
  it('필수 값을 파싱하고 캐시 주기 기본값 300초를 채운다', () => {
    expect(parseServerEnv(validEnv)).toEqual({
      ...validEnv,
      QUOTE_CACHE_REVALIDATE_SECONDS: 300,
    })
  })

  it('비워 둔 캐시 주기는 기본값 300초로 처리한다', () => {
    const env = parseServerEnv({
      ...validEnv,
      QUOTE_CACHE_REVALIDATE_SECONDS: '',
    })
    expect(env.QUOTE_CACHE_REVALIDATE_SECONDS).toBe(300)
  })

  it('캐시 주기 문자열을 숫자로 변환한다', () => {
    const env = parseServerEnv({
      ...validEnv,
      QUOTE_CACHE_REVALIDATE_SECONDS: '120',
    })
    expect(env.QUOTE_CACHE_REVALIDATE_SECONDS).toBe(120)
  })

  it('범위를 벗어나거나 정수가 아닌 캐시 주기를 거부한다', () => {
    for (const value of ['59', '3601', '90.5', 'abc']) {
      expect(() =>
        parseServerEnv({ ...validEnv, QUOTE_CACHE_REVALIDATE_SECONDS: value })
      ).toThrow('QUOTE_CACHE_REVALIDATE_SECONDS')
    }
  })

  it('필수 값이 없으면 키 이름만 담아 에러를 던진다', () => {
    expect(() => parseServerEnv({})).toThrow(
      /NOTION_API_KEY.*NOTION_QUOTES_DATA_SOURCE_ID.*NOTION_QUOTE_ITEMS_DATA_SOURCE_ID/
    )
  })

  it('Notion ID 형식이 아니면 거부한다', () => {
    expect(() =>
      parseServerEnv({ ...validEnv, NOTION_QUOTES_DATA_SOURCE_ID: 'not-an-id' })
    ).toThrow('NOTION_QUOTES_DATA_SOURCE_ID')
  })

  it('에러 메시지에 환경변수 값을 노출하지 않는다', () => {
    const secret = 'secret-value-should-not-leak'
    try {
      parseServerEnv({ ...validEnv, NOTION_QUOTES_DATA_SOURCE_ID: secret })
      expect.unreachable()
    } catch (error) {
      expect(String(error)).not.toContain(secret)
    }
  })
})

describe('getServerEnv', () => {
  it('process.env를 읽어 검증한다', () => {
    for (const [key, value] of Object.entries(validEnv)) {
      vi.stubEnv(key, value)
    }
    expect(getServerEnv().NOTION_API_KEY).toBe('test-notion-key')
  })
})

describe('parseAdminEnv', () => {
  const adminEnv = {
    ADMIN_PASSWORD_HASH: 'scrypt.32768.8.3.c2FsdA.aGFzaA',
    ADMIN_SESSION_SECRET: 'a'.repeat(32),
  }

  it('만료 시간의 기본값은 8시간이다', () => {
    expect(parseAdminEnv(adminEnv).ADMIN_SESSION_MAX_AGE_SECONDS).toBe(28800)
  })

  it.each([
    ['ADMIN_PASSWORD_HASH', ''],
    ['ADMIN_PASSWORD_HASH', 'plain-password-value'],
    ['ADMIN_PASSWORD_HASH', 'scrypt$32768$8$3$salt$hash'],
    ['ADMIN_SESSION_SECRET', 'short-secret-value'],
    ['ADMIN_SESSION_MAX_AGE_SECONDS', '28801'],
  ])('%s가 %j이면 키 이름만 담은 오류를 던진다', (key, value) => {
    expect(() => parseAdminEnv({ ...adminEnv, [key]: value })).toThrow(
      new Error(`관리자 환경변수가 올바르지 않습니다: ${key}`)
    )
  })

  it('관리자 키가 없어도 공개 환경변수 검증은 성공한다', () => {
    expect(() => parseServerEnv(validEnv)).not.toThrow()
  })
})
