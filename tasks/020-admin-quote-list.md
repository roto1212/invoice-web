# Task 020: 견적서 목록 Notion 조회 및 링크 복사 실데이터 연동

## 고수준 명세

- 로그인한 운영자에게 Notion의 모든 견적서와 링크 상태를 보여 주고, `ready` 행의 링크를 복사하게 한다.

## 선행 조건

- Task 019가 운영에서 검증되고 로그인 시도 제한이 켜져 있을 것
- main 푸시는 Production에 자동 배포되므로(2026-12-14 확인) 브랜치에서 작업하고 검증 후 병합

## 관련 파일

- `src/lib/notion/mapper.ts`: 목록용 행 매퍼, 항목의 `견적서` relation 읽기
- `src/lib/notion/queries.ts`: 견적서·항목 전체 조회 (`runQuery` 재사용)
- `src/lib/admin/list-quotes.ts`: 묶기·정렬·상한 (server-only, 캐시 지시어 없음)
- `src/lib/env.ts`: `QUOTE_LINK_BASE_URL` (선택 값. 없어도 로그인은 동작)
- `src/app/admin/(console)/page.tsx`, `src/components/admin/quote-list-view.tsx`(상한 경고)
- 삭제: `src/app/admin/(console)/preview/`

## 관련 기능 ID

- F014, F015, F016

## 설계

- 조회: 견적서 DB 전체 + 항목 DB 전체를 `collectPaginatedAPI`로 읽고 relation으로 묶음. 견적서별 항목 조회 금지
- 견적서 행 매핑 실패는 그 행만 `mapping_error`. 토큰·견적번호는 읽히면 담는다
- 항목 매핑 실패는 연결된 견적서를 `mapping_error`로 처리 (금액 검증이 틀리지 않게)
- 출력은 Task 017의 `AdminQuoteSource[]` → `toAdminQuoteRows`
- 정렬: 발행일 내림차순, 없으면 뒤. 500건 초과 시 경고
- 페이지: Suspense 안에서 `requireAdmin()` → 조회. `try`는 조회만 감싸 리다이렉트를 삼키지 않는다. 실패는 `QuoteListError`
- 금액 불일치 로그는 견적번호와 필드만 (토큰 없음)
- fixtures는 테스트에서만 사용

## 착수 전 확인

- 항목 조회 결과에 `견적서` relation이 담기는지, 항목 1건이 견적서 여러 건에 연결된 경우
- 링크 기준 주소 값 (사용자: 로컬 `.env.local`, Production 환경변수)

## 수락 기준

- [x] Notion의 모든 견적서가 판정 결과와 함께 표시
- [x] 복사한 링크가 쿠키 없는 창에서 열림, 다른 행의 토큰은 응답에 없음
- [x] `pnpm check-all`, `pnpm build` 통과

## 구현 단계

- [x] 1단계: 매퍼 (테스트 먼저)
- [x] 2단계: 전체 조회와 묶기·정렬·상한
- [x] 3단계: 기준 주소, 페이지 연결, 오류 화면, 미리보기 제거
- [x] 4단계: E2E와 노출 점검, 문서(라우트 표에서 preview 제거)
- [ ] 5단계: 병합·배포 (사용자 승인 후)

## 테스트 체크리스트

- [x] Vitest: 101건 이상 페이지네이션, 한 행 실패 격리, 항목 실패 전파
- [x] Vitest: 항목 묶기 후 금액 일치·불일치·항목 0건, 정렬·상한
- [x] Vitest: 429·5xx 시 일반화 오류, 로그에 토큰·키 없음, 견적서별 항목 조회 미호출
- [x] Playwright MCP: Q-2026-001~007의 상태·만료·합계가 Notion과 일치
- [x] Playwright MCP: 복사 링크를 새 컨텍스트에서 열기, 작성중·취소는 복사 불가
- [x] Playwright MCP: 페이지·RSC 응답에 비공개 토큰·Notion ID 0건, 로그아웃 상태에서 데이터 0건
- [ ] Notion 테스트 데이터로 `missing_token`·`invalid_token`·`duplicate_token` 확인 후 원래 값 복원 (수정 전 승인)
- [x] 빌드 산출물에 테스트 토큰·`ADMIN_`·`QUOTE_LINK_BASE_URL` 0건

## 변경 사항 요약

- 2026-12-14 `feat/admin-quote-list` 브랜치에서 구현·로컬 검증. **병합·배포는 남아 있음**
- `list-quotes.ts`(전체 조회·묶기·정렬), 목록용 매퍼, `QUOTE_LINK_BASE_URL`, 페이지 연결, `/admin/preview` 삭제
- 항목의 `견적서` relation을 읽지 못하면 목록 전체를 실패시킴. 조용히 빼면 금액 검증이 틀리기 때문
- 500건을 넘어도 자르지 않고 경고만 표시(자르면 중복 토큰 판정이 틀림)
- 로그아웃 방식 변경: Next.js가 이전 화면을 숨긴 채 DOM에 보관해 로그아웃 뒤에도 목록이 남았음. Server Action은 쿠키만 지우고 `LogoutButton`이 문서를 새로 불러옴
- 확인: `pnpm check-all`(245개), `pnpm build`, 스모크 19항목, 실데이터 7건 표시, 복사 링크 5건을 새 컨텍스트에서 열기, 비공개 토큰·Notion ID 응답 0건, 미인증 응답에 데이터 0건, 빌드 산출물·로그에 토큰 0건, 375px 다크 모드
- 미확인: Notion 테스트 데이터를 바꿔야 하는 `missing_token`·`invalid_token`·`duplicate_token`(단위 테스트로만 확인), 운영 배포
