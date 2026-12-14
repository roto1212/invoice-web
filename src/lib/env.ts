import 'server-only'
import { z } from 'zod'

// Notion ID는 하이픈 포함/미포함 32자리 16진수 모두 허용한다.
const notionIdSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i,
    'Notion ID 형식이 아닙니다'
  )

export const serverEnvSchema = z.object({
  NOTION_API_KEY: z.string().min(1),
  NOTION_QUOTES_DATA_SOURCE_ID: notionIdSchema,
  NOTION_QUOTE_ITEMS_DATA_SOURCE_ID: notionIdSchema,
  // 견적서 조회 캐시 재검증 주기(초). Notion 수정이 화면에 반영되기까지의 최대 지연이다.
  // .env 파일에 `KEY=`처럼 비워 둔 값은 미설정으로 보고 기본값을 쓴다.
  QUOTE_CACHE_REVALIDATE_SECONDS: z.preprocess(
    value => (value === '' ? undefined : value),
    z.coerce.number().int().min(60).max(3600).default(300)
  ),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

export function parseServerEnv(
  source: Record<string, string | undefined>
): ServerEnv {
  const result = serverEnvSchema.safeParse(source)
  if (!result.success) {
    // 값은 노출하지 않고 문제가 있는 키 이름만 알린다.
    const keys = [...new Set(result.error.issues.map(i => i.path.join('.')))]
    throw new Error(`서버 환경변수가 올바르지 않습니다: ${keys.join(', ')}`)
  }
  return result.data
}

let cached: ServerEnv | undefined

// 처음 사용할 때 한 번만 검증한다. import 시점에 검증하지 않아
// 환경변수가 필요 없는 빌드 단계나 테스트가 실패하지 않는다.
export function getServerEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env)
  return cached
}

// 관리자 환경변수. 공개 화면이 이 값들 때문에 실패하지 않도록 serverEnvSchema와 분리한다.
export const adminEnvSchema = z.object({
  // scripts/hash-admin-password.mjs의 출력. .env 치환을 피하려고 `$`를 쓰지 않는다.
  ADMIN_PASSWORD_HASH: z
    .string()
    .regex(/^scrypt\.\d+\.\d+\.\d+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/),
  ADMIN_SESSION_SECRET: z.string().min(32),
  // 세션의 절대 만료(초). 기본 8시간이며 더 길게는 설정할 수 없다.
  ADMIN_SESSION_MAX_AGE_SECONDS: z.preprocess(
    value => (value === '' ? undefined : value),
    z.coerce.number().int().min(10).max(28800).default(28800)
  ),
  // 복사 링크의 기준 주소. 형식은 parseShareBaseUrl이 확인한다.
  // 없거나 틀려도 로그인은 되고 복사만 막힌다.
  QUOTE_LINK_BASE_URL: z.string().optional(),
})

export type AdminEnv = z.infer<typeof adminEnvSchema>

export function parseAdminEnv(
  source: Record<string, string | undefined>
): AdminEnv {
  const result = adminEnvSchema.safeParse(source)
  if (!result.success) {
    const keys = [...new Set(result.error.issues.map(i => i.path.join('.')))]
    throw new Error(`관리자 환경변수가 올바르지 않습니다: ${keys.join(', ')}`)
  }
  return result.data
}

export function getAdminEnv(): AdminEnv {
  return parseAdminEnv(process.env)
}
