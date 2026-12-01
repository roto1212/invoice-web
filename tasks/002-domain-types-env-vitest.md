# Task 002: 도메인 타입, 환경변수 스키마, 회사 정보 상수 정의 및 Vitest 도입

## 고수준 명세

- 화면·PDF·조회 계층이 함께 쓸 도메인 타입과 Zod 스키마, 서버 전용 환경변수 모듈, 회사 정보 상수 자리를 만든다.
- 단위 테스트 환경(Vitest)을 도입하고 `pnpm check-all`에 포함한다.

## 관련 파일

- `src/lib/quotes/types.ts`: 견적서·견적항목 Zod 스키마와 `Quote`, `QuoteItem`, `QuoteStatus`, `QuoteView`, `QuoteLookupResult` 타입
- `src/lib/quotes/token.ts`: 공유토큰 형식 스키마(`shareTokenSchema`)
- `src/lib/env.ts`: 서버 전용 환경변수 스키마(`import 'server-only'`), 첫 사용 시 검증
- `src/lib/company.ts`: 회사 정보 키 구조(값은 Task 007 전에 채움)
- `vitest.config.mts`, `vitest.setup.ts`: Vitest 설정과 `server-only` 모킹
- `.env.example`: 환경변수 키 목록(값 비움)
- `package.json`: `test`, `test:watch` 스크립트, `check-all`에 `pnpm test` 포함

## 관련 기능 ID

- F001, F002, F003, F004

## 수락 기준

- [x] 타입만으로 화면·PDF·조회 계층이 공유할 인터페이스가 정해짐
- [x] 환경변수 모듈이 서버 전용이고, 검증 실패 시 값 없이 키 이름만 에러에 담음
- [ ] `.env.example`만 커밋되고 그 외 `.env*`는 커밋되지 않음
- [x] 토큰 형식 스키마 단위 테스트 통과
- [x] `pnpm check-all` 통과 (`pnpm test` 포함)
- [x] `pnpm build` 통과

## 구현 단계

- [x] 1단계: 도메인 스키마·타입, 토큰 스키마, 회사 정보 구조 작성
- [x] 2단계: `env.ts`를 서버 전용 모듈로 교체(Notion 키, data source ID 2개, 캐시 주기)
- [x] 3단계: Vitest 5.1.1 도입(`node` 환경, `@` 별칭, `src/**/*.test.ts`, `server-only` 모킹, `unstubEnvs`)
- [x] 4단계: 토큰·환경변수 단위 테스트 작성
- [x] 5단계: `.env.example` 작성 (권한 설정으로 Claude가 쓸 수 없어 사용자가 직접 작성)
- [x] 6단계: 검증 및 문서 동기화

## 테스트 체크리스트

> 이 Task는 화면 변경이 없어 Vitest 단위 테스트로 검증한다.

- [x] 토큰: 32자·128자·base64url 문자 허용, 31자·129자·빈 문자열 거부
- [x] 토큰: `+`, `/`, `=`, `.`, 한글, 제어 문자, 공백·줄바꿈, URL 인코딩(`%2F`, `%20`), 문자열 아닌 값 거부
- [x] 환경변수: 필수 값 파싱, 캐시 주기 기본값(미설정·빈 값 → 300)과 숫자 변환
- [x] 환경변수: 범위 밖·소수·문자 캐시 주기, 누락 키, 잘못된 Notion ID 거부
- [x] 환경변수: 에러 메시지에 값이 포함되지 않음, `getServerEnv()`가 `process.env`를 읽음

## 결정 사항

- `next/cache` 모킹: 아직 사용하는 모듈이 없어 setup에 두지 않는다. 캐시 함수를 테스트하는 Task 008에서 해당 테스트 파일에 `vi.mock`으로 추가하고, `'use cache'` 동작은 Playwright MCP로 검증한다.
- `server-only` 패키지: Next.js가 내부에서 처리하므로 설치하지 않고, Vitest에서만 모킹한다.
- 환경변수는 import 시점이 아니라 `getServerEnv()` 첫 호출 때 검증한다. 환경변수가 없는 빌드·테스트 단계가 실패하지 않게 하기 위해서다.

## 변경 사항 요약

- (완료 후 작성)
