# Task 018: 관리자 레이아웃·견적서 목록·링크 복사·로그인 화면 UI (더미 데이터)

## 고수준 명세

- 인증과 Notion 연동 없이 관리자 화면과 복사 동작을 완성한다. 더미 데이터는 개발 서버의 `/admin/preview`에서만 보인다.

## 관련 파일

- `src/app/admin/(console)/layout.tsx`: 상단 바(서비스명 + "관리자", 기준 주소 자리, 로그아웃 자리). 로그인 화면에는 붙지 않음
- `src/app/admin/(console)/preview/page.tsx`: 개발 전용
- `src/app/admin/login/page.tsx`, `src/components/admin/login-form.tsx`
- `src/components/admin/quote-list-table.tsx`, `copy-link-button.tsx`
- `src/lib/admin/fixtures.ts`
- 재사용: `QuoteStatusBadge`, `ExpiredBadge`, `formatDate`, `formatWon`, `ui/table`, `ui/dialog`, `sonner`

## 관련 기능 ID

- F013(UI), F014, F015

## 설계

- 복사 버튼만 클라이언트 컴포넌트. 성공 토스트에는 견적번호만, 실패 시 링크가 선택된 `Dialog`. `execCommand`와 `console` 출력 금지
- 비활성 사유는 행 안에 글자로 표시
- 빈 목록, 조회 실패(다시 시도), 기준 주소 미설정 화면
- `preview`는 `NODE_ENV=production`이면 `notFound()`. 404 상태 코드가 유지되도록 `(console)`에 `loading.tsx`를 두지 않고 `page.tsx` 안에서 Suspense 사용
- 로그인 폼은 React Hook Form + Zod. Server Action 연결은 Task 019이며 그 전에는 제출해도 로그인되지 않음

## 수락 기준

- [x] `/admin/preview`에서 7가지 상태, 만료, 복사 성공·실패 확인
- [x] `next start`에서 `/admin/preview` 404
- [x] `pnpm check-all`, `pnpm build` 통과

## 구현 단계

- [x] 1단계: fixtures(가짜 토큰)
- [x] 2단계: 레이아웃과 목록 표, 렌더 테스트
- [x] 3단계: 복사 버튼과 실패 대화상자
- [x] 4단계: 빈 목록·오류·미설정 화면, 로그인 화면
- [x] 5단계: 검증 및 문서 동기화

## 테스트 체크리스트

- [x] Vitest: 상태별 사유 문구, `ready` 행만 복사 버튼, 만료 배지, 합계 표기
- [x] Playwright MCP: 1280px·375px(페이지 가로 넘침 없음), 다크 모드
- [x] Playwright MCP: 복사한 클립보드 내용이 해당 행 링크와 일치, 토스트에 URL 없음
- [x] Playwright MCP: `writeText` 실패 스텁 → 오류 토스트와 선택된 대화상자
- [x] Playwright MCP: 비활성 행의 사유 표시, 키보드로 복사 실행
- [x] Playwright MCP: `next start`에서 `/admin/preview` 404, `/admin`은 로그인 화면으로 이동
- [x] 콘솔 오류 0건, 링크 문자열 출력 없음

## 변경 사항 요약

- 2026-12-14 완료. `src/components/admin/`(목록 표, 목록 화면, 복사 버튼, 조회 실패, 로그인 폼), `src/lib/admin/fixtures.ts`, `(console)` 레이아웃, `/admin/preview`(`?state=empty|error|no-base`) 추가
- "링크 기준 주소"는 설계와 달리 상단 바가 아니라 목록 화면 위에 표시. `(console)` 레이아웃은 접근 확인 전에도 그려지므로 설정값을 넣지 않음
- 관리자 상단 바는 `admin/layout.tsx`에서 `(console)/layout.tsx`로 이동. 로그인 화면에는 없음
- 로그인 폼은 `method="post"`(스크립트 연결 전 제출 시 비밀번호가 주소에 남지 않도록). 제출하면 "로그인할 수 없습니다"만 표시
- 대화상자를 닫으면 복사 버튼으로 초점이 돌아가도록 처리(브라우저 확인에서 발견)
- 확인: `pnpm check-all`(187개), `pnpm build`, `next start`에서 `/admin/preview` 404, Playwright MCP(개발 서버: 복사 성공·실패, 키보드, 1280px·375px, 다크 모드, 콘솔 오류 0건)
