import { vi } from 'vitest'

// Next.js는 `server-only`를 빌드 단계에서 처리하지만 Vitest에는 그 처리가 없다.
// 서버 전용 모듈을 테스트할 수 있도록 빈 모듈로 대체한다.
vi.mock('server-only', () => ({}))
