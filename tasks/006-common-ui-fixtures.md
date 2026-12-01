# Task 006: 공통 UI 컴포넌트와 fixtures 준비

## 고수준 명세

- 화면(Task 007)이 조립해 쓸 공통 UI 컴포넌트와, 화면·PDF 개발에 쓸 더미 데이터를 만든다.
- 선행 작업: 견적항목을 견적서의 `항목` relation 순서로 정렬한다.

## 관련 파일

- `src/components/quotes/`: `quote-status-badge.tsx`, `expired-badge.tsx`, `money.tsx`, `quote-unavailable.tsx`
- `src/components/ui/table.tsx`
- `src/app/globals.css`: 인쇄 시 라이트 색상 적용
- `src/lib/quotes/fixtures.ts`, `fixtures.test.ts`
- `src/lib/notion/queries.ts`, `mapper.ts`, `queries.test.ts`: relation 순서 정렬

## 관련 기능 ID

- F001, F003, F004

## 수락 기준

- [x] 컴포넌트가 fixtures로 렌더링됨
- [x] shadcn 컴포넌트는 CLI로만 추가
- [x] 다크 모드·인쇄에서 추가한 컴포넌트가 깨지지 않음
- [x] `pnpm check-all`, `pnpm build` 통과
- [x] 항목이 relation 순서로 조회됨

## 구현 단계

- [x] 1단계: fixtures 4종(정상, 만료, 비고 없음, 40행)과 금액 검증 테스트
- [x] 2단계: Table 추가와 공통 컴포넌트 작성(`ui-markup-specialist` 에이전트)
- [x] 3단계: `queryQuoteItems`를 relation 순서로 정렬(25개 초과는 속성 항목 조회로 페이지네이션)
- [x] 4단계: 임시 미리보기 페이지로 렌더링 확인 후 삭제
- [x] 5단계: 다크 테마 인쇄 문제 수정(`ui-markup-specialist`)과 재확인

## 테스트 체크리스트

- [x] 단위: relation 순서 정렬, 속성 항목 페이지네이션, relation에 없는 항목 보존, 응답 형식 오류
- [x] 단위: fixtures가 도메인 스키마와 금액 규칙을 통과
- [x] 렌더링(Chromium): 라이트·다크(1024px), 모바일(360px), 다크 테마 인쇄 에뮬레이션. 49행 표시, 콘솔 오류와 가로 넘침 없음
- [x] 실조회: Q-2026-007의 32건이 입력 순서(01~32)로 두 번 모두 조회, Q-2026-002 2건 정상

## 검증 방법

- Playwright MCP는 Chrome 미설치로 실행되지 않아, 캐시에 있던 Chromium을 `playwright-core`로 실행했다.
- 렌더링은 실행 중이던 dev 서버(3000번)에 임시 페이지를 두고 확인했다.
- 인쇄는 media 에뮬레이션으로 확인했다. 실제 프린터 출력과 PDF 저장 결과는 확인하지 않았다.

## 결정 사항

- 접근 불가 안내 컴포넌트는 실패 사유를 받는 props를 두지 않는다.
- 다크 토큰과 `dark:` 변형은 `@media not print`에서만 적용한다.
- relation에 없는 항목은 버리지 않고 뒤에 둔다.

## 다음 Task에 전달할 사항

- Task 007: `TableCell`은 기본이 `whitespace-nowrap`이라 항목명 셀에는 `whitespace-normal`을 지정한다.
- Task 007: `QuoteUnavailable`은 아직 `not-found.tsx`에 연결하지 않았고 `Container`와 세로 여백이 필요하다.
- Task 012: 다크 모드 해제는 `globals.css`에서 처리했다.
- `pnpm dlx shadcn@latest add`는 `cn` 의존성을 추가하고 `import { cn } from "cn"`을 생성할 수 있다. 이번에는 되돌리고 `@/lib/utils`를 사용했다. 다음에도 추가 후 `git diff`를 확인한다.

## 변경 사항 요약

- 공통 컴포넌트 4개와 Table, fixtures 추가, 항목 relation 순서 정렬, 인쇄 색상 수정. 단위 테스트 9개 추가(전체 91개 통과).
