import 'server-only'
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { companyInfo, type CompanyInfo } from '@/lib/company'
import { formatDate, formatQuantity, formatWon } from '@/lib/format'
import { PDF_FONT_FAMILY } from '@/lib/pdf/fonts'
import type { QuoteView } from '@/lib/quotes/types'

// 견적서 PDF(A4). 화면과 같은 QuoteView를 받고 표시 형식은 화면과 같은 유틸을 쓴다.
// 분할 규칙: 표 헤더는 페이지마다 반복, 행은 중간에서 자르지 않음, 합계 블록은 통째로 다음 페이지.
// 색은 흑백 인쇄에서도 읽히도록 어두운 회색 위주로 쓴다.

const COLOR = {
  text: '#111111',
  muted: '#555555',
  line: '#cccccc',
  strong: '#111111',
  danger: '#b91c1c',
} as const

// 표 열 너비(%). 항목명이 가장 넓다.
const COLUMN = {
  no: '7%',
  name: '41%',
  quantity: '10%',
  price: '21%',
  amount: '21%',
} as const

const styles = StyleSheet.create({
  page: {
    fontFamily: PDF_FONT_FAMILY,
    fontSize: 10,
    color: COLOR.text,
    paddingTop: 40,
    paddingBottom: 56,
    paddingHorizontal: 40,
  },
  // lineHeight를 Page나 View에 두면 render 텍스트(페이지 번호)가 사라지거나 행이 늘어난다.
  // 여러 줄이 되는 글자(항목명, 비고)에만 직접 지정한다. 값은 글꼴 고유 줄 높이(약 1.45em)에 곱해진다.
  multiline: { lineHeight: 1 },
  label: { fontSize: 9, color: COLOR.muted },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: { fontSize: 22, fontWeight: 700 },
  badge: {
    fontSize: 9,
    borderWidth: 1,
    borderColor: COLOR.strong,
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  badgeExpired: { borderColor: COLOR.danger, color: COLOR.danger },
  metaRow: { flexDirection: 'row', gap: 24, marginTop: 16 },
  metaItem: { gap: 2 },
  metaValue: { fontWeight: 700 },
  table: { marginTop: 22 },
  headRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLOR.strong,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  headCell: { fontWeight: 700, fontSize: 9 },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: COLOR.line,
    paddingVertical: 6,
  },
  right: { textAlign: 'right' },
  totals: {
    marginTop: 14,
    marginLeft: 'auto',
    width: '50%',
    gap: 4,
  },
  totalLine: { flexDirection: 'row', justifyContent: 'space-between' },
  grand: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderTopWidth: 1,
    borderTopColor: COLOR.strong,
    paddingTop: 6,
    marginTop: 2,
  },
  grandValue: { fontSize: 14, fontWeight: 700 },
  section: { marginTop: 24, gap: 4 },
  sectionTitle: { fontWeight: 700 },
  muted: { color: COLOR.muted },
  companyRow: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 24,
    paddingTop: 14,
    borderTopWidth: 0.5,
    borderTopColor: COLOR.line,
  },
  companyCol: { flex: 1, gap: 3 },
  footerLeft: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    fontSize: 8,
    color: COLOR.muted,
  },
  // render 텍스트(페이지 번호)는 View로 감싸야 그려진다. 맨 Text에 두면 사라진다.
  footerRight: {
    position: 'absolute',
    bottom: 24,
    right: 40,
    fontSize: 8,
    color: COLOR.muted,
  },
})

interface QuotePdfDocumentProps {
  view: QuoteView
  // 테스트에서 값을 바꿔 끼울 수 있게 두며, 기본은 서버 상수다.
  company?: CompanyInfo
}

export function QuotePdfDocument({
  view,
  company = companyInfo,
}: QuotePdfDocumentProps) {
  const { quote, items, isExpired } = view
  const contacts = [company.phone, company.email, company.address].filter(
    Boolean
  )
  const account = [company.bankAccount.bank, company.bankAccount.number]
    .filter(Boolean)
    .join(' ')

  return (
    <Document
      title={`견적서 ${quote.quoteNumber}`}
      author={company.name || undefined}
      language="ko"
    >
      <Page size="A4" style={styles.page}>
        <View>
          <Text style={styles.label}>견적서</Text>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{quote.quoteNumber}</Text>
            <Text style={styles.badge}>{quote.status}</Text>
            {isExpired && (
              <Text style={[styles.badge, styles.badgeExpired]}>만료</Text>
            )}
          </View>
          <View style={styles.metaRow}>
            <Meta label="클라이언트" value={quote.clientName} />
            <Meta label="발행일" value={formatDate(quote.issueDate)} />
            {quote.validUntil && (
              <Meta label="유효기간" value={formatDate(quote.validUntil)} />
            )}
          </View>
        </View>

        <View style={styles.table}>
          {/* fixed: 표가 다음 페이지로 이어질 때 헤더 행을 다시 그린다 */}
          <View fixed style={styles.headRow}>
            <Text style={[styles.headCell, styles.right, { width: COLUMN.no }]}>
              번호
            </Text>
            <Text
              style={[styles.headCell, { width: COLUMN.name, paddingLeft: 8 }]}
            >
              항목
            </Text>
            <Text
              style={[
                styles.headCell,
                styles.right,
                { width: COLUMN.quantity },
              ]}
            >
              수량
            </Text>
            <Text
              style={[styles.headCell, styles.right, { width: COLUMN.price }]}
            >
              단가
            </Text>
            <Text
              style={[styles.headCell, styles.right, { width: COLUMN.amount }]}
            >
              금액
            </Text>
          </View>
          {items.map((item, index) => (
            // wrap={false}: 한 행이 두 페이지에 걸쳐 잘리지 않게 한다
            <View key={item.id} wrap={false} style={styles.row}>
              <Text style={[styles.muted, styles.right, { width: COLUMN.no }]}>
                {index + 1}
              </Text>
              <Text
                style={[
                  styles.multiline,
                  { width: COLUMN.name, paddingLeft: 8, paddingRight: 6 },
                ]}
              >
                {item.name}
              </Text>
              <Text style={[styles.right, { width: COLUMN.quantity }]}>
                {formatQuantity(item.quantity)}
              </Text>
              <Text style={[styles.right, { width: COLUMN.price }]}>
                {formatWon(item.unitPrice)}
              </Text>
              <Text
                style={[
                  styles.right,
                  { width: COLUMN.amount, fontWeight: 700 },
                ]}
              >
                {formatWon(item.amount)}
              </Text>
            </View>
          ))}
        </View>

        {/* 합계 블록은 쪼개지 않고, 남은 자리가 모자라면 통째로 다음 페이지로 넘긴다 */}
        <View wrap={false} style={styles.totals}>
          <View style={styles.totalLine}>
            <Text style={styles.muted}>소계</Text>
            <Text>{formatWon(quote.subtotal)}</Text>
          </View>
          <View style={styles.totalLine}>
            <Text style={styles.muted}>부가세 (10%)</Text>
            <Text>{formatWon(quote.tax)}</Text>
          </View>
          <View style={styles.grand}>
            <Text style={styles.sectionTitle}>합계</Text>
            <Text style={styles.grandValue}>{formatWon(quote.total)}</Text>
          </View>
        </View>

        {quote.notes && (
          <View wrap={false} style={styles.section}>
            <Text style={styles.sectionTitle}>비고</Text>
            <Text style={[styles.muted, styles.multiline]}>{quote.notes}</Text>
          </View>
        )}

        <View wrap={false} style={styles.companyRow}>
          <View style={styles.companyCol}>
            <Text style={styles.sectionTitle}>발행처</Text>
            {company.name && (
              <Text style={styles.sectionTitle}>{company.name}</Text>
            )}
            {company.representative && (
              <Text style={styles.muted}>대표 {company.representative}</Text>
            )}
            {contacts.map(contact => (
              <Text key={contact} style={styles.muted}>
                {contact}
              </Text>
            ))}
          </View>
          {account && (
            <View style={styles.companyCol}>
              <Text style={styles.sectionTitle}>입금 계좌</Text>
              <Text style={styles.sectionTitle}>{account}</Text>
              {company.bankAccount.holder && (
                <Text style={styles.muted}>
                  예금주 {company.bankAccount.holder}
                </Text>
              )}
            </View>
          )}
        </View>

        {/* 페이지마다 같은 자리에 그린다 */}
        <Text fixed style={styles.footerLeft}>
          {quote.quoteNumber}
        </Text>
        <View fixed style={styles.footerRight}>
          <Text
            render={({ pageNumber, totalPages }) =>
              `${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  )
}
