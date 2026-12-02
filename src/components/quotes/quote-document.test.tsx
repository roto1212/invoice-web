import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { QuoteDocument } from '@/components/quotes/quote-document'
import { edgeCaseViews } from '@/lib/quotes/edge-cases'
import { findAmountMismatches } from '@/lib/quotes/amounts'
import { noItemsView, specialNumberView } from '@/lib/quotes/edge-cases'

// 가짜 토큰. 링크 주소에만 쓰인다.
const FAKE_TOKEN = 'fake-token-for-test-0123456789abcdef'

describe('QuoteDocument 엣지 케이스', () => {
  it.each(edgeCaseViews)(
    '%s: 화면이 오류 없이 그려지고 금액 검증을 통과한다',
    (_name, view) => {
      expect(findAmountMismatches(view.quote, view.items)).toEqual([])
      const html = renderToStaticMarkup(
        <QuoteDocument view={view} token={FAKE_TOKEN} />
      )
      expect(html).toContain('합계')
    }
  )

  it('항목 0건이어도 표 머리글과 0원 합계가 보인다', () => {
    const html = renderToStaticMarkup(
      <QuoteDocument view={noItemsView} token={FAKE_TOKEN} />
    )
    expect(html).toContain('항목')
    expect(html).toContain('₩0')
  })

  it('견적번호의 특수문자는 HTML로 해석되지 않는다', () => {
    const html = renderToStaticMarkup(
      <QuoteDocument view={specialNumberView} token={FAKE_TOKEN} />
    )
    expect(html).not.toContain('<b>')
    expect(html).toContain('&lt;b&gt;')
  })
})
