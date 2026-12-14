import { beforeEach, describe, expect, it, vi } from 'vitest'
import { validQuoteView } from '@/lib/quotes/fixtures'

const resolveQuoteAccess = vi.fn()
vi.mock('@/lib/quotes/access', () => ({
  resolveQuoteAccess: (token: string) => resolveQuoteAccess(token),
}))
// 기본은 실제 렌더링이고, 실패 테스트에서만 바꾼다.
const renderOverride = vi.fn()
vi.mock('@/lib/pdf/render', async importOriginal => {
  const actual = await importOriginal<typeof import('@/lib/pdf/render')>()
  return {
    renderQuotePdf: (view: Parameters<typeof actual.renderQuotePdf>[0]) =>
      renderOverride.getMockImplementation()
        ? renderOverride(view)
        : actual.renderQuotePdf(view),
  }
})
vi.mock('next/server', () => ({ connection: () => Promise.resolve() }))

const { GET } = await import('./route')

// 실제 토큰이 아닌 값만 쓴다.
const FAKE_TOKEN = 'fake-token-for-test-0123456789abcdef'
const call = (token = FAKE_TOKEN) =>
  GET(new Request('http://localhost/x'), { params: Promise.resolve({ token }) })

describe('GET /quotes/[token]/pdf', () => {
  beforeEach(() => {
    resolveQuoteAccess.mockReset()
    renderOverride.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('공개 견적서는 PDF와 다운로드 헤더를 돌려준다', async () => {
    resolveQuoteAccess.mockResolvedValue({
      status: 'ok',
      quote: validQuoteView.quote,
      items: validQuoteView.items,
    })
    const res = await call()
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('application/pdf')
    expect(res.headers.get('Cache-Control')).toBe('private, no-store')
    expect(res.headers.get('Content-Disposition')).toContain(
      `filename*=UTF-8''${encodeURIComponent('견적서_Q-SAMPLE-001.pdf')}`
    )
    const body = Buffer.from(await res.arrayBuffer())
    expect(body.subarray(0, 5).toString()).toBe('%PDF-')
    expect(res.headers.get('Content-Length')).toBe(String(body.byteLength))
  })

  it('접근 불가는 사유와 무관하게 같은 404(본문 없음)다', async () => {
    resolveQuoteAccess.mockResolvedValue({ status: 'unavailable' })
    const a = await call('a'.repeat(40))
    const b = await call('b'.repeat(40))
    expect(a.status).toBe(404)
    expect(await a.text()).toBe('')
    expect(a.headers.get('Cache-Control')).toBe('private, no-store')
    expect(a.headers.get('Content-Disposition')).toBeNull()
    expect([...a.headers]).toEqual([...b.headers])
  })

  it('PDF 생성이 실패하면 본문 없는 500이고 로그에 토큰이 없다', async () => {
    resolveQuoteAccess.mockResolvedValue({
      status: 'ok',
      quote: validQuoteView.quote,
      items: validQuoteView.items,
    })
    renderOverride.mockRejectedValue(new Error(`내부 오류 ${FAKE_TOKEN}`))
    const res = await call()
    expect(res.status).toBe(500)
    expect(await res.text()).toBe('')
    expect(res.headers.get('Cache-Control')).toBe('private, no-store')
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(
      FAKE_TOKEN
    )
  })
})
