import { APIResponseError, isNotionClientError } from '@notionhq/client'

type NotionFailureKind =
  'rate_limited' | 'client_error' | 'server_error' | 'network_or_unknown'

function classify(status: number | undefined): NotionFailureKind {
  if (status === undefined) return 'network_or_unknown'
  if (status === 429) return 'rate_limited'
  return status >= 500 ? 'server_error' : 'client_error'
}

// 오류 메시지와 응답 본문에는 요청 값(토큰)이 담길 수 있어 기록하지 않는다.
export function logNotionError(operation: string, error: unknown): void {
  const apiError = APIResponseError.isAPIResponseError(error) ? error : null

  console.error('[notion] 요청 실패', {
    operation,
    kind: classify(apiError?.status),
    status: apiError?.status,
    code: isNotionClientError(error) ? error.code : undefined,
    requestId: apiError?.request_id,
  })
}
