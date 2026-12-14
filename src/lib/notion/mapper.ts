import { z } from 'zod'
import {
  quoteItemSchema,
  quoteSchema,
  type Quote,
  type QuoteItem,
} from '@/lib/quotes/types'

const textFragmentsSchema = z.array(z.object({ plain_text: z.string() }))
const joinText = (fragments: z.infer<typeof textFragmentsSchema>) =>
  fragments.map(fragment => fragment.plain_text).join('')

const titleProperty = z
  .object({ type: z.literal('title'), title: textFragmentsSchema })
  .transform(property => joinText(property.title))

const richTextProperty = z
  .object({ type: z.literal('rich_text'), rich_text: textFragmentsSchema })
  .transform(property => joinText(property.rich_text))

const selectProperty = z
  .object({
    type: z.literal('select'),
    select: z.object({ name: z.string() }).nullable(),
  })
  .transform(property => property.select?.name ?? null)

const dateProperty = z
  .object({
    type: z.literal('date'),
    date: z.object({ start: z.string() }).nullable(),
  })
  .transform(property => property.date?.start ?? null)

const numberProperty = z
  .object({ type: z.literal('number'), number: z.number().nullable() })
  .transform(property => property.number)

const formulaNumberProperty = z
  .object({
    type: z.literal('formula'),
    formula: z.object({ type: z.literal('number'), number: z.number() }),
  })
  .transform(property => property.formula.number)

// `unsupported`·`incomplete` 롤업은 여기서 실패시켜 불완전한 금액을 쓰지 않는다.
const rollupNumberProperty = z
  .object({
    type: z.literal('rollup'),
    rollup: z.object({ type: z.literal('number'), number: z.number() }),
  })
  .transform(property => property.rollup.number)

const quotePageSchema = z.object({
  id: z.string(),
  properties: z.object({
    견적번호: titleProperty,
    클라이언트명: richTextProperty,
    상태: selectProperty,
    발행일: dateProperty,
    유효기간: dateProperty,
    비고: richTextProperty,
    소계: rollupNumberProperty,
    세금: formulaNumberProperty,
    합계: formulaNumberProperty,
  }),
})

const shareTokenPageSchema = z.object({
  properties: z.object({ 공유토큰: richTextProperty }),
})

const relationRefSchema = z.object({ id: z.string() })

const itemRelationPageSchema = z.object({
  properties: z.object({
    항목: z.object({
      id: z.string(),
      type: z.literal('relation'),
      relation: z.array(relationRefSchema),
      has_more: z.boolean(),
    }),
  }),
})

const relationItemListSchema = z.object({
  object: z.literal('list'),
  results: z.array(
    z.object({ type: z.literal('relation'), relation: relationRefSchema })
  ),
  has_more: z.boolean(),
  next_cursor: z.string().nullable(),
})

const quoteItemPageSchema = z.object({
  id: z.string(),
  properties: z.object({
    항목명: titleProperty,
    수량: numberProperty,
    단가: numberProperty,
    금액: formulaNumberProperty,
  }),
})

export class NotionMappingError extends Error {
  // 원인 추적용. 입력 값 없이 속성 경로와 오류 종류만 담는다.
  readonly issues: string[]

  constructor(target: 'quote' | 'quoteItem', error: z.ZodError) {
    const issues = error.issues.map(
      issue => `${issue.path.join('.')}:${issue.code}`
    )
    super(`Notion 응답 매핑 실패(${target}): ${issues.join(', ')}`)
    this.name = 'NotionMappingError'
    this.issues = issues
  }
}

export function mapQuotePage(page: unknown): Quote {
  const parsed = quotePageSchema.safeParse(page)
  if (!parsed.success) throw new NotionMappingError('quote', parsed.error)

  const { id, properties } = parsed.data
  const quote = quoteSchema.safeParse({
    id,
    quoteNumber: properties.견적번호,
    clientName: properties.클라이언트명,
    status: properties.상태,
    issueDate: properties.발행일,
    validUntil: properties.유효기간,
    notes: properties.비고 || null,
    subtotal: properties.소계,
    tax: properties.세금,
    total: properties.합계,
  })
  if (!quote.success) throw new NotionMappingError('quote', quote.error)
  return quote.data
}

// 토큰 대조에만 쓴다. 도메인 객체에는 담지 않는다.
export function readShareToken(page: unknown): string {
  const parsed = shareTokenPageSchema.safeParse(page)
  if (!parsed.success) throw new NotionMappingError('quote', parsed.error)
  return parsed.data.properties.공유토큰
}

// 견적서 페이지의 `항목` relation. 페이지 응답은 25개까지만 담고 hasMore로 알린다.
export function readItemRelation(page: unknown): {
  propertyId: string
  itemIds: string[]
  hasMore: boolean
} {
  const parsed = itemRelationPageSchema.safeParse(page)
  if (!parsed.success) throw new NotionMappingError('quote', parsed.error)

  const { id, relation, has_more } = parsed.data.properties.항목
  return {
    propertyId: id,
    itemIds: relation.map(ref => ref.id),
    hasMore: has_more,
  }
}

// relation 속성 항목 조회의 한 페이지.
export function readRelationItemList(response: unknown): {
  itemIds: string[]
  nextCursor: string | null
} {
  const parsed = relationItemListSchema.safeParse(response)
  if (!parsed.success) throw new NotionMappingError('quote', parsed.error)

  const { results, has_more, next_cursor } = parsed.data
  if (has_more && !next_cursor) {
    throw new Error('relation 다음 페이지의 커서가 없습니다')
  }
  return {
    itemIds: results.map(result => result.relation.id),
    nextCursor: has_more ? next_cursor : null,
  }
}

export function mapQuoteItemPage(page: unknown): QuoteItem {
  const parsed = quoteItemPageSchema.safeParse(page)
  if (!parsed.success) throw new NotionMappingError('quoteItem', parsed.error)

  const { id, properties } = parsed.data
  const item = quoteItemSchema.safeParse({
    id,
    name: properties.항목명,
    quantity: properties.수량,
    unitPrice: properties.단가,
    amount: properties.금액,
  })
  if (!item.success) throw new NotionMappingError('quoteItem', item.error)
  return item.data
}

const itemQuoteRelationSchema = z.object({
  properties: z.object({
    견적서: z.object({
      type: z.literal('relation'),
      relation: z.array(relationRefSchema),
    }),
  }),
})

const quoteNumberPageSchema = z.object({
  properties: z.object({ 견적번호: titleProperty }),
})

// 항목이 연결된 견적서 ID. 관리자 목록이 항목을 견적서별로 묶을 때 쓴다.
export function readItemQuoteIds(page: unknown): string[] {
  const parsed = itemQuoteRelationSchema.safeParse(page)
  if (!parsed.success) {
    throw new NotionMappingError('quoteItem', parsed.error)
  }
  return parsed.data.properties.견적서.relation.map(ref => ref.id)
}

// 관리자 목록용. 한 행이 깨져도 목록이 실패하지 않도록 읽을 수 있는 값만 돌려준다.
export function readQuoteRowKeys(page: unknown): {
  quoteNumber: string | null
  token: string | null
} {
  const number = quoteNumberPageSchema.safeParse(page)
  const token = shareTokenPageSchema.safeParse(page)
  return {
    quoteNumber: number.success
      ? number.data.properties.견적번호 || null
      : null,
    token: token.success ? token.data.properties.공유토큰 : null,
  }
}
