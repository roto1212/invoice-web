import { z } from 'zod'

const LOCAL_HOSTS = ['localhost', '127.0.0.1']

// 경로·쿼리·해시·계정 정보가 없는 주소만 허용한다. http는 로컬 개발에서만 쓴다.
// z.url().refine()은 URL이 아닌 값에도 refine을 실행하므로 먼저 확인한다.
const shareBaseUrlSchema = z.string().refine(value => {
  if (!URL.canParse(value)) return false
  const url = new URL(value)
  const isAllowedProtocol =
    url.protocol === 'https:' ||
    (url.protocol === 'http:' && LOCAL_HOSTS.includes(url.hostname))
  return isAllowedProtocol && url.href === `${url.origin}/`
})

// 링크 기준 주소를 검증해 origin으로 정리한다. 없거나 틀리면 null.
export function parseShareBaseUrl(value: string | undefined): string | null {
  const parsed = shareBaseUrlSchema.safeParse(value)
  return parsed.success ? new URL(parsed.data).origin : null
}

// base는 parseShareBaseUrl 결과, token은 형식 검증을 통과한 값이어야 한다.
export function buildShareUrl(base: string, token: string): string {
  return new URL(`/quotes/${token}`, base).toString()
}
