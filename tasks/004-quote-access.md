# Task 004: 토큰 검증 및 접근 제어 모듈 구현

## 고수준 명세

- 견적서 페이지와 PDF가 함께 쓰는 접근 제어 진입 함수 `resolveQuoteAccess(token)`를 만든다.
- 어떤 이유로 실패하든 같은 `unavailable`을 돌려주고, 사유는 서버 로그에만 남긴다.

## 관련 파일

- `src/lib/quotes/access.ts`, `access.test.ts`
- `src/lib/quotes/types.ts`: `PUBLIC_QUOTE_STATUSES`, `isPublicStatus`
- `src/lib/notion/queries.ts`, `mapper.ts`: 공유토큰 정확 일치 재확인(`readShareToken`)

## 관련 기능 ID

- F002, F004(미공개 차단)

## 수락 기준

- [x] 모든 실패 경로가 동일한 `unavailable`
- [x] 형식 오류 토큰은 Notion을 조회하지 않음
- [x] 로그에 토큰이 남지 않음
- [x] Notion 테스트 데이터에서 발송·확정만 `ok`
- [x] `pnpm check-all`, `pnpm build` 통과

## 구현 단계

- [x] 1단계: 공개 상태 상수를 도메인 타입으로 이동해 조회 조건과 공유
- [x] 2단계: 조회 결과의 `공유토큰`을 서버에서 대소문자까지 비교
- [x] 3단계: `access.ts` 작성
- [x] 4단계: 단위 테스트 작성(조회 함수는 `vi.mock`)
- [x] 5단계: 실제 Notion 조회 검증(사용자 승인 후 임시 파일로 실행하고 삭제)

## 테스트 체크리스트

> 화면 변경이 없어 Vitest 단위 테스트와 실제 Notion 조회로 검증한다.

- [x] 발송·확정 → `ok`(유효기간이 지나도 허용)
- [x] 형식 오류 토큰 → 조회 없이 `unavailable`
- [x] 없는 토큰·작성중·취소·견적서 조회 예외·항목 조회 예외 → 동일한 `unavailable`
- [x] 로그에 토큰 앞부분도 없음
- [x] Next.js 내부 예외(`notFound()`)는 다시 던짐
- [x] 대소문자가 다른 토큰 거부

## 실조회 결과 (2026-12-01)

- `ok`: Q-2026-002(확정), 005(유효기간 경과), 006(당일), 007(32행, 항목 32건)
- `unavailable`: 작성중, 취소, 없는 토큰, 007 토큰의 대문자·소문자 변형, 형식 오류
- 작성중·취소는 조회 조건에서 걸러져 로그 사유가 `not_found`다. `not_public`은 조회 조건이 바뀌어도 막기 위한 2차 확인이다.

## 결정 사항

- 토큰은 일부(앞 4자리)도 기록하지 않는다. ROADMAP의 마스킹 안보다 `shrimp-rules.md`를 우선했다.
- `catch`에서 `unstable_rethrow`를 먼저 호출해 Next.js 내부 예외를 삼키지 않는다.
- 조회 의존성은 `access.ts`의 `quoteSource` 객체에 모아 Task 008에서 캐시 함수로 교체한다.
- Notion `equals` 필터의 대소문자 구분 여부는 따로 확인하지 않았다. 서버 비교가 정확 일치를 보장한다.

## 변경 사항 요약

- `access.ts` 신규 작성, 토큰 정확 일치 재확인 추가, 단위 테스트 13개 추가(전체 49개 통과).
