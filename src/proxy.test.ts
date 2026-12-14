import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { proxy } from '@/proxy'

const request = (path: string, method: string) =>
  proxy(new NextRequest(`https://a.example${path}`, { method }))

describe('proxy', () => {
  it.each(['/', '/quotes/abc', '/no-such-page', '/administrator', '/Admin'])(
    '관리자 밖의 경로 %s는 POST를 거부한다',
    path => {
      expect(request(path, 'POST').status).toBe(405)
    }
  )

  it.each(['PUT', 'PATCH', 'DELETE'])('%s도 거부한다', method => {
    expect(request('/', method).status).toBe(405)
  })

  it.each(['/admin', '/admin/login'])('%s의 POST는 통과한다', path => {
    expect(request(path, 'POST').status).toBe(200)
  })

  it.each(['GET', 'HEAD', 'OPTIONS'])('%s는 통과한다', method => {
    expect(request('/quotes/abc', method).status).toBe(200)
  })
})
