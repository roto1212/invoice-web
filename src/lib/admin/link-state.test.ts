import { describe, expect, it } from 'vitest'
import {
  determineLinkState,
  findDuplicateTokens,
  toAdminQuoteRows,
} from '@/lib/admin/link-state'
import type { AdminQuoteSource } from '@/lib/admin/types'
import type { Quote, QuoteItem } from '@/lib/quotes/types'

// 가짜 값. 실제 공유토큰을 넣지 않는다.
const TOKEN = 'fake-token-aaaaaaaaaaaaaaaaaaaaaaaaaa'
const OTHER_TOKEN = 'fake-token-bbbbbbbbbbbbbbbbbbbbbbbbbb'
const PAGE_ID = 'page-id-quote-0001'
const ITEM_ID = 'page-id-item-0001'
const NOW = new Date('2026-12-14T03:00:00Z')
const OPTIONS = { baseUrl: 'https://a.example', now: NOW }
const NONE: ReadonlySet<string> = new Set()

const item: QuoteItem = {
  id: ITEM_ID,
  name: '설계',
  quantity: 2,
  unitPrice: 1000,
  amount: 2000,
}

function source({
  token = TOKEN,
  items = [item],
  ...quote
}: Partial<Quote> & { token?: string; items?: QuoteItem[] } = {}) {
  return {
    kind: 'mapped',
    token,
    items,
    quote: {
      id: PAGE_ID,
      quoteNumber: 'Q-TEST-001',
      clientName: '예시 고객',
      status: '발송',
      issueDate: '2026-12-01',
      validUntil: '2026-12-31',
      notes: null,
      subtotal: 2000,
      tax: 200,
      total: 2200,
      ...quote,
    },
  } satisfies AdminQuoteSource
}

function broken(token: string | null = null): AdminQuoteSource {
  return { kind: 'mapping_error', quoteNumber: 'Q-TEST-ERR', token }
}

describe('determineLinkState', () => {
  it.each<[string, AdminQuoteSource, string]>([
    ['읽지 못한 행', broken(TOKEN), 'mapping_error'],
    ['빈 토큰', source({ token: '' }), 'missing_token'],
    ['짧은 토큰', source({ token: 'short' }), 'invalid_token'],
    ['작성중', source({ status: '작성중' }), 'not_public'],
    ['취소', source({ status: '취소' }), 'not_public'],
    ['금액 불일치', source({ total: 9999 }), 'amount_mismatch'],
    ['계산할 수 없는 금액', source({ total: -1 }), 'mapping_error'],
    ['발송', source(), 'ready'],
    ['확정', source({ status: '확정' }), 'ready'],
    ['만료', source({ validUntil: '2026-01-01' }), 'ready'],
  ])('%s → %s', (_name, input, expected) => {
    expect(determineLinkState(input, NONE)).toBe(expected)
  })

  it.each([
    [31, 'invalid_token'],
    [32, 'ready'],
    [128, 'ready'],
    [129, 'invalid_token'],
  ])('토큰 %i자 → %s', (length, expected) => {
    const input = source({ token: 'a'.repeat(length) })
    expect(determineLinkState(input, NONE)).toBe(expected)
  })

  it.each([` ${TOKEN}`, `${TOKEN} `, `${TOKEN}!`, `${TOKEN}/x`])(
    '허용하지 않는 문자가 있는 토큰(%j)은 invalid_token',
    token => {
      expect(determineLinkState(source({ token }), NONE)).toBe('invalid_token')
    }
  )

  it('조건이 겹치면 앞선 판정이 우선한다', () => {
    const duplicates = new Set([TOKEN, 'short'])
    expect(determineLinkState(source({ token: 'short' }), duplicates)).toBe(
      'invalid_token'
    )
    expect(determineLinkState(source({ status: '취소' }), duplicates)).toBe(
      'duplicate_token'
    )
    expect(
      determineLinkState(source({ status: '취소', total: 9999 }), NONE)
    ).toBe('not_public')
  })
})

describe('findDuplicateTokens', () => {
  it('상태가 다르거나 읽지 못한 행과 겹쳐도 중복이다', () => {
    expect(findDuplicateTokens([source(), source({ status: '취소' })])).toEqual(
      new Set([TOKEN])
    )
    expect(findDuplicateTokens([source(), broken(TOKEN)])).toEqual(
      new Set([TOKEN])
    )
  })

  it('빈 토큰은 중복으로 세지 않고 대소문자를 구분한다', () => {
    expect(
      findDuplicateTokens([
        source({ token: '' }),
        source({ token: '' }),
        broken(),
        broken(),
        source(),
        source({ token: TOKEN.toUpperCase() }),
      ])
    ).toEqual(new Set())
  })
})

describe('toAdminQuoteRows', () => {
  it('ready 행에만 링크가 있고 만료 표시를 유지한다', () => {
    const [ready, draft] = toAdminQuoteRows(
      [
        source({ validUntil: '2026-12-13' }),
        source({ token: OTHER_TOKEN, status: '작성중' }),
      ],
      OPTIONS
    )
    expect(ready).toMatchObject({
      linkState: 'ready',
      isExpired: true,
      shareUrl: `https://a.example/quotes/${TOKEN}`,
      total: 2200,
    })
    expect(draft).not.toHaveProperty('shareUrl')
  })

  it('같은 토큰의 두 행은 모두 복사할 수 없다', () => {
    const rows = toAdminQuoteRows(
      [source(), source({ status: '취소' })],
      OPTIONS
    )
    expect(rows.map(row => row.linkState)).toEqual([
      'duplicate_token',
      'duplicate_token',
    ])
    expect(JSON.stringify(rows)).not.toContain(TOKEN)
  })

  it('기준 주소가 없으면 ready 행의 링크가 null이고 토큰이 없다', () => {
    const rows = toAdminQuoteRows([source()], {
      baseUrl: undefined,
      now: NOW,
    })
    expect(rows[0]).toMatchObject({ linkState: 'ready', shareUrl: null })
    expect(JSON.stringify(rows)).not.toContain(TOKEN)
  })

  it('직렬화한 결과에 ready가 아닌 행의 토큰과 Notion ID가 없다', () => {
    const json = JSON.stringify(
      toAdminQuoteRows(
        [
          source(),
          source({ token: OTHER_TOKEN, total: 9999 }),
          broken('fake-token-cccccccccccccccccccccccccc'),
        ],
        OPTIONS
      )
    )
    expect(json).toContain(TOKEN)
    expect(json).not.toContain(OTHER_TOKEN)
    expect(json).not.toContain('cccc')
    expect(json).not.toContain(PAGE_ID)
    expect(json).not.toContain(ITEM_ID)
  })
})
