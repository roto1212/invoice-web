import { z } from 'zod'

// 로그인 폼과 Server Action이 함께 쓴다.
export const loginSchema = z.object({
  password: z.string().min(1, '비밀번호를 입력해 주세요').max(200),
})

export type LoginInput = z.infer<typeof loginSchema>

export type LoginState = { error: string } | null
