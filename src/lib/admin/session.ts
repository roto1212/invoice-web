import 'server-only'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'

// 관리자 접근 확인. 인증(Task 019)이 생기기 전까지는 항상 차단한다.
export async function requireAdmin(): Promise<void> {
  // 요청 시점에 실행되게 해 빌드 때 리다이렉트가 처리되지 않도록 한다.
  await connection()
  redirect('/admin/login')
}
