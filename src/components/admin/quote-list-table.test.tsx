import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { QuoteListView } from '@/components/admin/quote-list-view'
import { FIXTURE_BASE_URL, previewRows } from '@/lib/admin/fixtures'

const count = (html: string, text: string) => html.split(text).length - 1

function render(baseUrl: string | undefined, rows = previewRows(baseUrl)) {
  return renderToStaticMarkup(
    <QuoteListView rows={rows} baseUrl={baseUrl ?? null} />
  )
}

describe('관리자 견적서 목록', () => {
  it('미리보기 데이터가 7가지 링크 상태를 모두 담는다', () => {
    const states = new Set(
      previewRows(FIXTURE_BASE_URL).map(row => row.linkState)
    )
    expect(states.size).toBe(7)
  })

  it.each([
    ['데이터 확인 필요', 2],
    ['토큰 없음', 1],
    ['토큰 형식 오류', 1],
    ['토큰 중복', 2],
    ['발송·확정 상태에서만 열립니다', 2],
    ['금액 불일치', 1],
  ])('사유 "%s"를 %i행에 표시한다', (reason, expected) => {
    expect(count(render(FIXTURE_BASE_URL), reason)).toBe(expected)
  })

  it('ready 행에만 복사 버튼이 있고 링크는 글자로 나오지 않는다', () => {
    const html = render(FIXTURE_BASE_URL)
    expect(count(html, 'aria-label="링크 복사:')).toBe(2)
    expect(html).not.toContain('/quotes/')
    expect(html).not.toContain('preview-fake-token')
  })

  it('만료 배지와 합계를 표시한다', () => {
    const html = render(FIXTURE_BASE_URL)
    expect(count(html, '만료</span>')).toBe(1)
    expect(html).toContain('₩1,100,000')
    expect(html).toContain('2026.10.31')
  })

  it('기준 주소가 없으면 복사 버튼 없이 설정 안내를 보여 준다', () => {
    const html = render(undefined)
    expect(html).not.toContain('aria-label="링크 복사:')
    expect(html).toContain('링크 기준 주소 설정 필요')
  })

  it('500건을 넘으면 경고를 보여 준다', () => {
    const [row] = previewRows(FIXTURE_BASE_URL)
    const rows = (length: number) => Array.from({ length }, () => row)
    const warning = '500건을 넘었습니다'

    expect(render(FIXTURE_BASE_URL, rows(500))).not.toContain(warning)
    expect(
      render(FIXTURE_BASE_URL, rows(501)).replaceAll('<!-- -->', '')
    ).toContain(warning)
  })

  it('빈 목록 안내를 보여 준다', () => {
    expect(render(FIXTURE_BASE_URL, [])).toContain('견적서가 없습니다')
  })
})
