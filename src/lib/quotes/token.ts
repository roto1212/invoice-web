import { z } from 'zod'

// URL에 그대로 쓸 수 있는 문자(base64url)만 허용한다.
// 형식이 틀린 토큰은 Notion을 조회하지 않고 바로 접근 불가로 처리한다.
export const shareTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{32,128}$/)
