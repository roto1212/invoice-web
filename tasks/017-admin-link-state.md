# Task 017: 관리자 타입 및 링크 상태 판정 순수 함수 구현

## 고수준 명세

- 견적서 행의 링크 상태를 판정하고 브라우저로 보낼 행으로 바꾸는 순수 함수를 만든다. `server-only`·Notion·`next/*`에 의존하지 않는다.

## 관련 파일

- `src/lib/admin/types.ts`: `ShareLinkState`, `AdminQuoteSource`(서버 내부), `AdminQuoteRow`(브라우저)
- `src/lib/admin/link-state.ts`: 상태 판정, 중복 토큰 계산, 행 변환
- `src/lib/admin/share-url.ts`: 기준 주소 검증과 링크 생성
- 각 파일의 `*.test.ts`
- 재사용: `shareTokenSchema`, `isPublicStatus`, `findAmountMismatches`, `isQuoteExpired`

## 관련 기능 ID

- F014, F015

## 설계

- `AdminQuoteSource`는 `mapped | mapping_error` 유니온. `mapping_error`도 읽힌 견적번호와 토큰을 가질 수 있고, 토큰은 중복 계산에 포함
- 판정 순서: `mapping_error` → `missing_token` → `invalid_token` → `duplicate_token` → `not_public` → `amount_mismatch` → `ready`
- `findAmountMismatches`의 `RangeError`는 `mapping_error`
- `AdminQuoteRow`는 `linkState`로 구분하는 유니온이며 `ready`에만 `shareUrl`이 있음. Notion ID 없음
- `now`와 기준 주소는 인자로 받음

## 알려진 차이

- 공개 조회(`queryQuoteByToken`)는 **공개 상태만** 조회하므로, 중복의 한쪽이 취소·작성중이면 공개 링크는 열린다.
- 목록은 로드맵대로 상태와 무관하게 중복으로 판정해 복사를 막는다(더 보수적). 로드맵의 "공개 경로가 실패하는 조건과 같게"라는 설명과는 이 경우가 다르다.

## 수락 기준

- [ ] 아래 단위 테스트 통과
- [ ] `pnpm check-all` 통과

## 구현 단계

- [ ] 1단계: 타입
- [ ] 2단계: 판정 함수 테스트 작성 후 구현
- [ ] 3단계: 링크 생성 테스트 작성 후 구현
- [ ] 4단계: 행 변환과 검증

## 테스트 체크리스트

- [ ] 7가지 상태별 대표 입력, 조건이 겹치면 판정 순서가 우선(미공개 + 금액 불일치 → `not_public`)
- [ ] 토큰 31·32·128·129자, 허용 외 문자, 앞뒤 공백, 대소문자만 다른 두 토큰은 중복 아님
- [ ] 같은 토큰 2건 → 둘 다 `duplicate_token`(한쪽 취소, 한쪽 `mapping_error`인 경우 포함)
- [ ] 만료 + 나머지 정상 → `ready`이고 만료 표시
- [ ] 기준 주소: 끝 `/` 유무 동일, 경로·쿼리·해시·운영 `http://`·빈 값 거부, `http://localhost:3000` 허용
- [ ] 직렬화 결과의 `ready` 아닌 행에 토큰 없음, 모든 행에 Notion ID 없음
- Playwright MCP: 해당 없음(화면 연결 전 순수 로직)

## 변경 사항 요약

- (완료 후 작성)
