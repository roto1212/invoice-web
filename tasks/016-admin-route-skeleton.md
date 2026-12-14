# Task 016: 라우트 그룹 분리 및 관리자 경로 골격 구축

## 고수준 명세

- 공개 화면과 관리자 화면의 레이아웃을 라우트 그룹으로 나누고, 항상 차단되는 `/admin` 골격을 만든다. 데이터 조회 코드는 넣지 않는다.

## 관련 파일

- `src/app/layout.tsx`: `html`/`body`/`ThemeProvider`/`Toaster`만 남김
- `src/app/(public)/layout.tsx`: 공개 `Header`·`Footer` (신규)
- `src/app/(public)/page.tsx`, `src/app/(public)/quotes/`: 기존 파일 이동 (`route.test.ts` 포함)
- `src/app/admin/layout.tsx`, `admin/login/page.tsx`, `admin/(console)/page.tsx`: 신규
- `src/lib/admin/session.ts`: `requireAdmin()` 자리 (`server-only`)
- `next.config.ts`: `/admin/:path*` 헤더
- `docs/guides/project-structure.md`, `shrimp-rules.md`: 라우트 구조

## 관련 기능 ID

- F013, F014, F016 (구조)

## 수락 기준

- [x] `/`, `/quotes/[token]`, `/quotes/[token]/pdf`의 응답과 빌드 유형(○/◐/ƒ)이 이동 전과 같음
- [x] `/admin`은 항상 `/admin/login`으로 이동
- [x] `/admin`, `/admin/login`에 `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer`, robots noindex 메타
- [x] 빌드 산출물의 PDF 라우트 추적 목록에 `src/assets/fonts/*` 포함
- [x] 공개 화면에 관리자 링크 없음
- [x] `pnpm check-all`, `pnpm build` 통과

## 구현 단계

- [x] 1단계: 이동 전 `pnpm build` 라우트 출력 기록
- [x] 2단계: `git mv`로 `(public)` 이동, 레이아웃 분리
- [x] 3단계: 관리자 골격과 `requireAdmin()` 작성. 페이지의 Suspense 경계 안에서 호출하고, `connection()` 뒤에 `redirect`해 빌드 때 처리되지 않게 함
- [x] 4단계: 관리자 헤더와 메타데이터
- [x] 5단계: 검증 및 문서 동기화

## 착수 시 확인

- 루트 레이아웃에서 헤더를 빼면 없는 주소의 기본 404에 헤더·푸터가 사라지는지. 사라지면 `src/app/not-found.tsx` 추가를 검토
- `outputFileTracingIncludes` 키는 빌드 코드가 라우트 그룹을 제거하고 비교하므로(`collect-build-traces.js`의 `normalizeAppPath`) 유지될 것으로 봄. 추적 목록으로 확인
- main 푸시 시 Production 자동 배포 여부, Preview에 등록된 환경변수

## 테스트 체크리스트

- [x] Vitest: `requireAdmin()`이 항상 리다이렉트를 던짐(`next/navigation`, `next/server` 모킹)
- [x] Vitest: 기존 테스트 전부 통과
- [x] Playwright MCP: `/admin` → `/admin/login`, 목록 영역 없음
- [x] Playwright MCP: 관리자 응답 헤더와 noindex 메타
- [x] Playwright MCP: `/`, 정상·접근 불가 견적서, PDF가 전과 같고 공개 헤더 유지. 관리자 화면에는 공개 헤더 없음
- [x] `scripts/smoke-test.sh` 로컬 실행 19항목 통과

## 변경 사항 요약

- 2026-12-14 완료. 공개 화면을 `(public)`으로 이동하고 `/admin`, `/admin/login` 골격과 항상 차단하는 `requireAdmin()`을 추가. `/admin/:path*`에 noindex·`no-referrer` 헤더 추가
- `src/app/not-found.tsx` 추가: 루트 레이아웃에서 헤더를 빼자 없는 주소의 404에서 헤더·푸터가 사라져 복원. 문구는 한국어
- 확인: `pnpm check-all`(133개), `pnpm build`(기존 경로 ○/◐/ƒ 동일, `/admin` ◐, `/admin/login` ○), 이동 전후 `scripts/smoke-test.sh` 19항목(`next start`), PDF 추적 목록의 폰트 4개, Playwright MCP
- `/admin`은 스트리밍 중 리다이렉트라 HTTP 200 응답에 리다이렉트 지시가 담긴다(307 아님). `Cache-Control`은 Next 기본값 `private, no-cache, no-store`
- 미확인: 운영(Vercel) 배포의 PDF 폰트, main 푸시 시 Production 자동 배포 여부, Preview 환경변수. Task 020 배포 전에 확인
