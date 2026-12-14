import { describe, expect, it } from 'vitest'
import { buildShareUrl, parseShareBaseUrl } from '@/lib/admin/share-url'

describe('parseShareBaseUrl', () => {
  it.each([
    ['https://a.example', 'https://a.example'],
    ['https://a.example/', 'https://a.example'],
    ['https://a.example:8443', 'https://a.example:8443'],
    ['http://localhost:3000', 'http://localhost:3000'],
    ['http://127.0.0.1:3000/', 'http://127.0.0.1:3000'],
  ])('%s를 허용한다', (input, expected) => {
    expect(parseShareBaseUrl(input)).toBe(expected)
  })

  it.each([
    undefined,
    '',
    'a.example',
    'http://a.example',
    'http://localhost.a.example',
    'ftp://a.example',
    'javascript:alert(1)',
    'https://a.example/app',
    'https://a.example?x=1',
    'https://a.example?',
    'https://a.example#top',
    'https://user:pw@a.example',
  ])('%s는 거부한다', input => {
    expect(parseShareBaseUrl(input)).toBeNull()
  })
})

describe('buildShareUrl', () => {
  it('견적서 경로를 붙인다', () => {
    expect(buildShareUrl('https://a.example', 'abc_DEF-123')).toBe(
      'https://a.example/quotes/abc_DEF-123'
    )
  })
})
