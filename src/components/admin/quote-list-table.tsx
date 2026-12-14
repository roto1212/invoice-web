import { CopyLinkButton } from '@/components/admin/copy-link-button'
import { ExpiredBadge } from '@/components/quotes/expired-badge'
import { QuoteStatusBadge } from '@/components/quotes/quote-status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { AdminQuoteRow, ShareLinkState } from '@/lib/admin/types'
import { formatDate, formatWon } from '@/lib/format'

const BLOCKED_REASONS: Record<Exclude<ShareLinkState, 'ready'>, string> = {
  mapping_error: '데이터 확인 필요',
  missing_token: '토큰 없음 (운영 가이드 3장)',
  invalid_token: '토큰 형식 오류',
  duplicate_token: '토큰 중복',
  not_public: '발송·확정 상태에서만 열립니다',
  amount_mismatch: '금액 불일치',
}

const EMPTY = '-'

function LinkCell({ row }: { row: AdminQuoteRow }) {
  if (row.linkState !== 'ready') {
    return (
      <span
        className={
          row.linkState === 'not_public'
            ? 'text-muted-foreground'
            : 'text-destructive'
        }
      >
        {BLOCKED_REASONS[row.linkState]}
      </span>
    )
  }
  if (!row.shareUrl) {
    return <span className="text-destructive">링크 기준 주소 설정 필요</span>
  }
  return (
    <CopyLinkButton url={row.shareUrl} quoteNumber={row.quoteNumber ?? EMPTY} />
  )
}

export function QuoteListTable({ rows }: { rows: AdminQuoteRow[] }) {
  return (
    <Table className="min-w-[56rem]">
      <caption className="sr-only">견적서 목록</caption>
      <TableHeader>
        <TableRow>
          <TableHead>견적번호</TableHead>
          <TableHead>클라이언트</TableHead>
          <TableHead>상태</TableHead>
          <TableHead>발행일</TableHead>
          <TableHead>유효기간</TableHead>
          <TableHead className="text-right">합계</TableHead>
          <TableHead>링크</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          // key는 순번을 쓴다. 행 데이터에는 Notion ID가 없다.
          <TableRow key={index + 1}>
            <TableCell className="font-medium">
              {row.quoteNumber ?? EMPTY}
            </TableCell>
            <TableCell className="max-w-[14rem] truncate">
              <span title={row.clientName ?? undefined}>
                {row.clientName ?? EMPTY}
              </span>
            </TableCell>
            <TableCell>
              {row.status ? <QuoteStatusBadge status={row.status} /> : EMPTY}
            </TableCell>
            <TableCell className="tabular-nums">
              {row.issueDate ? formatDate(row.issueDate) : EMPTY}
            </TableCell>
            <TableCell className="tabular-nums">
              <span className="inline-flex items-center gap-2">
                {row.validUntil ? formatDate(row.validUntil) : EMPTY}
                {row.isExpired && <ExpiredBadge />}
              </span>
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {row.total === null ? EMPTY : formatWon(row.total)}
            </TableCell>
            <TableCell>
              <LinkCell row={row} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
