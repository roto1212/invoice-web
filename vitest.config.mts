import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // tsconfig.json의 `@/*` → `./src/*` 별칭과 같게 맞춘다.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    // 단위 테스트 대상은 서버 모듈과 순수 함수다. 화면 검증은 Playwright MCP로 한다.
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
    // vi.stubEnv로 바꾼 환경변수를 테스트마다 원래대로 되돌린다.
    unstubEnvs: true,
  },
})
