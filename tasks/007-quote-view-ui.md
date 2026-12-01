# Task 007: 견적서 보기 화면 UI 구현 (더미 데이터)

## 고수준 명세

- `/quotes/[token]` 화면을 Task 006 fixtures로 구현한다. 기본정보, 항목, 합계, 비고, 회사 정보, 상태·만료 배지, PDF 다운로드 버튼을 보여 준다.
- 접근 불가 화면과 로딩 스켈레톤을 정리한다. 실데이터와 접근 제어 연동은 Task 008에서 한다.

## 관련 파일

- `src/components/quotes/`: `quote-document.tsx`(조립), `quote-header.tsx`, `quote-items-table.tsx`, `quote-items-cards.tsx`, `quote-summary.tsx`, `quote-notes.tsx`, `quote-actions.tsx`, `company-info.tsx`, `quote-skeleton.tsx`
- `src/app/quotes/[token]/page.tsx`, `not-found.tsx`, `loading.tsx`
- `src/lib/format.ts`, `format.test.ts`: `formatQuantity` 추가
- `src/lib/company.ts`: 가짜 예시 값(커밋 `0829429`)

## 관련 기능 ID

- F001, F004(상태·만료 배지 UI), F011(인쇄 대상 구분)

## 수락 기준

- [x] 정상·만료·비고 없음·40행 fixtures가 깨지지 않고 렌더링됨
- [x] 만료 fixture에 "만료" 배지가 보임
- [x] 모바일(360px)은 카드형, `md` 이상은 표형이고 가로 넘침이 없음
- [x] 접근 불가 화면이 일반화 문구로 보임
- [x] 로딩 UI는 Skeleton
- [x] `pnpm check-all`, `pnpm build` 통과

## 구현 단계

- [x] 1단계: `formatQuantity` 추가(소수 수량 표시)
- [x] 2단계: 화면 컴포넌트 작성(항목은 표·카드 두 가지를 모두 그리고 CSS로 전환)
- [x] 3단계: 페이지에 fixtures 연결(개발 서버의 미리보기 주소만), `not-found.tsx`·`loading.tsx` 교체
- [x] 4단계: 렌더링 확인(데스크톱·모바일·다크)과 프로덕션 모드 확인

## 테스트 체크리스트

- [x] 단위: `formatQuantity`(정수·천 단위·소수·비유한 값 거부)
- [x] 렌더링(Chromium): 정상·만료·비고 없음·40행을 1100px·360px, 다크 일부. 표 행 3/40행, 카드 3/40개, 가로 넘침 0, 콘솔 오류 없음, 비고 없는 경우 영역 없음
- [x] 프로덕션 모드(`next start`): 미리보기 주소에서도 fixtures가 나오지 않음, `X-Robots-Tag`·`Referrer-Policy` 헤더 확인

## 검증 방법

- 미리보기 주소: `/quotes/preview-valid`, `preview-expired`, `preview-no-notes`, `preview-many-items`(개발 서버 한정). 그 외 주소는 접근 불가 화면.
- Playwright MCP는 Chrome 미설치라 Task 006과 같이 캐시된 Chromium을 `playwright-core`로 실행했다.
- 인쇄는 마크업만 표시했고(`print:hidden`, 표 강제 표시) 인쇄 미리보기는 Task 012에서 확인한다.

## 결정 사항

- 미리보기 분기는 `NODE_ENV`로 막는다. `NODE_ENV`는 Next.js가 정하는 값이라 `env.ts`를 거치지 않았다. Task 008에서 이 분기를 통째로 제거한다.
- PDF 버튼은 `Link` 대신 `<a download>`를 쓴다. 다운로드 응답이라 라우트 prefetch가 필요 없다.
- 유효기간이 없으면 항목 자체를 표시하지 않는다. 비어 있는 회사 정보 값도 같다.
- 인쇄 버튼은 Task 012에서 `quote-actions.tsx`에 추가한다.

## 다음 Task에 전달할 사항

- Task 008: `page.tsx`의 `PREVIEW_VIEWS`와 fixtures import를 제거하고 `access.ts` 결과로 교체한다. `isExpired`는 요청 시점에 계산한다.
- Task 008: 접근 불가 응답이 개발 서버에서 HTTP 200으로 확인됐다(스트리밍 중 `notFound()`). 상태 코드와 헤더 동일성은 Task 008의 응답 동일성 점검에서 확인한다.
- PDF 버튼은 아직 501을 받는다(Task 010).

## 변경 사항 요약

- (완료 후 작성)
