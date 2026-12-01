import { describe, expect, it } from 'vitest'
import quoteItemFixture from '@/lib/notion/__fixtures__/quote-item-page.json'
import quoteFixture from '@/lib/notion/__fixtures__/quote-page.json'
import {
  mapQuoteItemPage,
  mapQuotePage,
  NotionMappingError,
} from '@/lib/notion/mapper'

function quoteWith(properties: Record<string, unknown>) {
  return {
    ...quoteFixture,
    properties: { ...quoteFixture.properties, ...properties },
  }
}

describe('mapQuotePage', () => {
  it('Notion 페이지를 Quote로 변환한다', () => {
    expect(mapQuotePage(quoteFixture)).toEqual({
      id: 'quote-page-id',
      quoteNumber: 'Q-TEST-001',
      clientName: '예시 고객사',
      status: '발송',
      issueDate: '2026-12-01',
      validUntil: '2026-12-31',
      notes: '첫 줄\n둘째 줄',
      subtotal: 333333,
      tax: 33333,
      total: 366666,
    })
  })

  it('비어 있는 비고와 유효기간은 null로 변환한다', () => {
    const quote = mapQuotePage(
      quoteWith({
        비고: { type: 'rich_text', rich_text: [] },
        유효기간: { type: 'date', date: null },
      })
    )
    expect(quote.notes).toBeNull()
    expect(quote.validUntil).toBeNull()
  })

  it.each([
    ['속성 누락', { 클라이언트명: undefined }],
    ['빈 제목', { 견적번호: { type: 'title', title: [] } }],
    ['알 수 없는 상태', { 상태: { type: 'select', select: { name: '보류' } } }],
    ['상태 미선택', { 상태: { type: 'select', select: null } }],
    ['발행일 없음', { 발행일: { type: 'date', date: null } }],
    [
      '시간이 포함된 날짜',
      {
        발행일: { type: 'date', date: { start: '2026-12-01T09:00:00+09:00' } },
      },
    ],
    [
      'unsupported 롤업',
      { 소계: { type: 'rollup', rollup: { type: 'unsupported' } } },
    ],
    [
      'incomplete 롤업',
      { 소계: { type: 'rollup', rollup: { type: 'incomplete' } } },
    ],
    [
      '값이 없는 수식',
      { 세금: { type: 'formula', formula: { type: 'number', number: null } } },
    ],
    ['속성 타입 불일치', { 합계: { type: 'number', number: 1 } }],
  ])('%s이면 예외를 던진다', (_label, properties) => {
    expect(() => mapQuotePage(quoteWith(properties))).toThrow(
      NotionMappingError
    )
  })

  it('예외 메시지에 입력 값을 담지 않는다', () => {
    const page = quoteWith({
      상태: { type: 'select', select: { name: 'secret-value' } },
    })
    try {
      mapQuotePage(page)
      expect.unreachable()
    } catch (error) {
      expect(String(error)).toContain('status')
      expect(String(error)).not.toContain('secret-value')
    }
  })
})

describe('mapQuoteItemPage', () => {
  it('Notion 페이지를 QuoteItem으로 변환한다', () => {
    expect(mapQuoteItemPage(quoteItemFixture)).toEqual({
      id: 'item-page-id',
      name: '예시 항목',
      quantity: 3,
      unitPrice: 111111,
      amount: 333333,
    })
  })

  it('수량이 비어 있으면 예외를 던진다', () => {
    const page = {
      ...quoteItemFixture,
      properties: {
        ...quoteItemFixture.properties,
        수량: { type: 'number', number: null },
      },
    }
    expect(() => mapQuoteItemPage(page)).toThrow(NotionMappingError)
  })
})
