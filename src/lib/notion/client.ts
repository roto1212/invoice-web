import 'server-only'
import { Client } from '@notionhq/client'
import { getServerEnv } from '@/lib/env'

let cachedClient: Client | undefined

// 첫 사용 시점에 만든다. 환경변수가 없는 빌드·테스트 단계가 실패하지 않게 하기 위해서다.
export function getNotionClient(): Client {
  cachedClient ??= new Client({
    auth: getServerEnv().NOTION_API_KEY,
    notionVersion: '2025-09-03',
    timeoutMs: 10_000,
    // 조회(POST)는 SDK가 429·529만 재시도한다.
    retry: { maxRetries: 1, maxRetryDelayMs: 5_000 },
    // SDK 기본 로거는 Notion 오류 메시지를 그대로 출력한다.
    // 요청 값(토큰)이 섞일 수 있어 끄고, 로깅은 errors.ts에서만 한다.
    logger: () => {},
  })
  return cachedClient
}
