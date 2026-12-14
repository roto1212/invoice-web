# Notion 견적서 뷰어 고도화 로드맵 (v2: 관리자 목록·링크 복사)

운영자가 로그인한 관리자 화면에서 견적서 목록을 보고, 클라이언트에게 보낼 링크를 바로 복사하게 합니다.

**📅 최종 업데이트**: 2026-12-14
**📄 문서 버전**: v2.1 (근거: `docs/PRD.md`(MVP), 사용자 고도화 요구사항 2건, `tasks/011`·`014`·`015`의 한계와 미확인 항목, 현재 `src/` 코드)
**📊 진행 상황**: 4/8 Tasks 완료 (Task 016~019 완료, 오픈 이슈 A1~A9 결정 완료)
**🔗 이전 로드맵**: MVP 로드맵(Task 001~015, 전체 완료)은 [`docs/roadmaps/ROADMAP_v1.md`](./roadmaps/ROADMAP_v1.md)

## 개요

이번 고도화의 대상은 Notion으로 견적을 관리하는 1인 운영자입니다. 지금은 Notion에서 `공유토큰`을 찾아 `https://<서비스 주소>/quotes/<공유토큰>`을 직접 조립해야 합니다(`docs/guides/operator-guide.md` 7장). 이번 로드맵은 다음 기능을 더합니다.

- **관리자 인증 (F013)**: 운영자 1명만 관리자 화면에 들어오도록 서버에서 로그인·세션·로그아웃·시도 제한을 처리
- **관리자 레이아웃과 견적서 목록 (F014)**: 공개 화면과 분리된 관리자 레이아웃에서 Notion 견적서 전체를 상태·만료·합계와 함께 조회
- **클라이언트 링크 복사 (F015)**: 목록의 각 견적서에서 클라이언트용 링크를 복사. 링크를 열어도 접근 불가가 되는 견적서(미공개, 토큰 누락·형식 오류·중복, 금액 불일치)는 복사를 막고 이유를 표시
- **관리자 경로 노출 방지 (F016)**: noindex, 캐시 금지, 토큰·비밀값이 로그·번들·정적 셸에 새지 않도록 점검하는 지원 기능

### 범위 변경 (PRD 대비)

MVP PRD는 "운영자용 관리자 화면 / 로그인 / 회원가입"을 범위 밖으로 뒀습니다(`docs/PRD.md` 3절). 이번 로드맵부터 다음이 바뀝니다.

| 항목            | MVP (PRD)                             | v2 (이번)                                                                            |
| --------------- | ------------------------------------- | ------------------------------------------------------------------------------------ |
| 관리자 화면     | 없음 (Notion이 CMS)                   | 견적서 **목록 조회와 링크 복사만** 제공. 견적 편집·상태 변경은 계속 Notion에서 한다  |
| 로그인          | 없음                                  | **관리자 1명**만 로그인. 회원가입·다중 사용자·권한 등급 없음                         |
| 클라이언트 접근 | 로그인 없는 토큰 URL                  | 변경 없음. `/quotes/[token]`, `/quotes/[token]/pdf`의 동작·응답은 그대로 유지        |
| Notion 권한     | 읽기 전용 연결                        | 변경 없음 (목록도 읽기만 한다)                                                       |
| 헤더            | 로고 텍스트만, 메뉴 없음              | 공개 화면은 그대로. 관리자 화면은 별도 레이아웃. 공개 헤더에 관리자 링크를 두지 않음 |
| 루트 안내 문구  | "견적서 목록은 없습니다"(운영 가이드) | 운영 가이드 문구 갱신 필요 (공개 화면에는 여전히 목록 없음)                          |

### 기술 기준 (MVP와 동일 + 추가)

- Next.js 16.4.6 (App Router, Turbopack, `cacheComponents`·`typedRoutes`·`partialPrefetching` 켜짐), React 19, TypeScript strict, TailwindCSS v4 + shadcn/ui, pnpm
- 라우트를 추가·이동하면 `pnpm build`까지 실행해 Route 타입과 빌드 출력(○/◐/ƒ)을 확인한다
- 보안 로직(비밀번호 확인, 세션 검증, 링크 상태 판정, 토큰 포함 여부 결정)은 **서버에서만** 한다. 클라이언트 컴포넌트는 서버가 준 결과를 표시하고 클립보드에 쓰기만 한다
- 테스트: 순수 로직·서버 모듈은 Vitest(`pnpm test`), 사용자 플로우·인증·API 연동은 Playwright MCP
- 새 의존성은 보안 > 안정성 > 최신성 순으로 고르고, 추가 전에 사용자에게 사유를 알린다(`shrimp-rules.md`). MVP에서 써 온 "릴리스 후 1주 미만 버전 제외" 기준을 그대로 적용한다

### 라우트 구조 (계획)

| 경로                  | 파일 (계획)                                | 기능 ID    | 비고                                                                       |
| --------------------- | ------------------------------------------ | ---------- | -------------------------------------------------------------------------- |
| `/`                   | `src/app/(public)/page.tsx`                | F012       | 기존. 라우트 그룹으로 옮겨도 URL·정적(○) 유지                              |
| `/quotes/[token]`     | `src/app/(public)/quotes/[token]/page.tsx` | F001~F004  | 기존. 동작 변경 없음                                                       |
| `/quotes/[token]/pdf` | `src/app/(public)/quotes/[token]/pdf/…`    | F003       | 기존. 폰트 추적(`outputFileTracingIncludes`) 재확인 필요                   |
| `/admin/login`        | `src/app/admin/login/page.tsx`             | F013       | 로그인 화면. 로그인 처리는 Server Action                                   |
| `/admin`              | `src/app/admin/(console)/page.tsx`         | F014, F015 | 견적서 목록. 세션 확인 후 Suspense 경계 안에서 조회                        |
| `/admin/preview`      | `src/app/admin/(console)/preview/page.tsx` | F014, F015 | **개발 서버 전용** 더미 데이터 미리보기. 운영에서는 404. Task 020에서 삭제 |

> 라우트 그룹 구조(`(public)`/`admin`)는 오픈 이슈 #A7에서 결정했습니다(라우트 그룹 분리).
> 미인증 요청은 `/admin/login`으로 리다이렉트하되, 로그인 후 돌아갈 주소를 쿼리로 받지 않고 항상 `/admin`으로 보냅니다(열린 리다이렉트 방지).

### Phase 구성

| Phase   | 이름                    | Task    | 핵심 산출물                                                                              |
| ------- | ----------------------- | ------- | ---------------------------------------------------------------------------------------- |
| Phase 1 | 관리자 골격 (차단 기본) | 016~017 | 라우트 그룹 분리, `/admin` 골격(항상 차단), noindex 헤더, 타입, 링크 상태 판정 순수 함수 |
| Phase 2 | UI (더미 데이터)        | 018     | 관리자 레이아웃, 목록 표, 복사 버튼·실패 대체 UI, 로그인 화면 마크업                     |
| Phase 3 | 핵심 기능               | 019~021 | 인증(로그인·세션·로그아웃·시도 제한), Notion 목록 조회·실데이터 연동, 통합 테스트        |
| Phase 4 | 강화 및 배포            | 022~023 | 관리자 경로 CSP·노출 점검, 운영 설정(환경변수·Firewall), 문서 갱신, 운영 스모크 테스트   |

## 개발 워크플로우

1. **작업 계획**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - 새로운 작업을 포함하도록 `docs/ROADMAP.md` 업데이트 (MVP 로드맵 `docs/roadmaps/ROADMAP_v1.md`는 수정하지 않음)
   - 우선순위 작업은 마지막 완료된 작업 다음에 삽입
   - Task 시작 전에 아래 "오픈 이슈 결정 게이트"에서 선결 이슈가 결정되었는지 확인하고, 미결정이면 시작하지 않고 사용자에게 결정을 요청

2. **작업 생성**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - `/tasks` 디렉토리에 새 작업 파일 생성 (번호는 016부터)
   - 명명 형식: `XXX-description.md` (예: `016-admin-route-skeleton.md`)
   - 고수준 명세서, 관련 파일, 관련 기능 ID(F013 등), 수락 기준, 구현 단계 포함
   - **API/비즈니스 로직 작업 시 "## 테스트 체크리스트" 섹션 필수 포함 (Vitest + Playwright MCP 시나리오)**
   - 직전에 완료된 작업 파일 2개(처음에는 `014`, `015`)를 예시로 참조하되, 새 파일은 `000-sample.md`처럼 빈 박스로 시작하고 변경 사항 요약은 비워 둠

3. **작업 구현**
   - 작업 파일의 명세서를 따름
   - **API 연동·인증·비즈니스 로직 구현 시 Playwright MCP로 테스트 수행 필수**
   - 각 단계 후 작업 파일 내 단계 진행 상황 업데이트
   - `pnpm check-all`(typecheck·lint·format·Vitest) 통과 후 `pnpm build` 통과 확인 (라우트 변경 시 build 필수)
   - 인증·목록 관련 Task는 `pnpm build` 후 `.next/static`과 프리렌더 HTML에서 비밀값·토큰 패턴 검색을 완료 조건에 포함
   - 각 단계 완료 후 중단하고 추가 지시를 기다림

4. **로드맵 업데이트**
   - 완료된 작업과 하위 항목을 ✅로 표시하고 `See: /tasks/XXX-xxx.md`를 추가
   - Phase 내 모든 Task가 끝나면 Phase 제목에 ✅ 추가, 진행 상황 라인 갱신

### 운영 배포와 Task 순서 (중간 노출 방지 규칙)

운영은 외부망(Vercel)입니다. 목록에는 모든 견적서의 공유토큰, 즉 클라이언트 링크가 실리므로 **어느 시점에 배포되어도 인증 없이 목록이 보이는 상태가 생기지 않도록** 순서를 고정합니다.

| 배포 시점       | 운영에서 보이는 것                                                         | 안전 근거                                                            |
| --------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Task 016~017 후 | `/admin`은 항상 `/admin/login`으로 리다이렉트, 로그인 화면은 비활성 안내만 | 데이터 조회 코드 없음. 차단이 기본값(fail-closed)                    |
| Task 018 후     | 위와 같음. 더미 미리보기(`/admin/preview`)는 운영에서 404                  | 더미 데이터는 가짜 토큰, 개발 서버 전용                              |
| Task 019 후     | 로그인·로그아웃 동작. 로그인 후 `/admin`은 빈 목록 자리(데이터 없음)       | 인증 먼저 완성. 관리자 환경변수가 없으면 로그인 불가(fail-closed)    |
| Task 020 후     | 로그인한 운영자에게만 실제 목록과 링크 복사                                | **Task 019가 운영에서 검증되고 로그인 시도 제한이 켜진 뒤에만 배포** |

- 운영 자동 배포 여부(main 푸시 시 Production 배포)는 착수 시 확인합니다. 자동 배포라면 Task 020은 브랜치에서 작업하고 Task 019 운영 확인 후 병합합니다.
- Task 022(CSP)는 번호 순서대로 Task 020·021 뒤에 적용합니다(A9 결정). Task 020의 운영 배포는 CSP를 기다리지 않습니다.

## 오픈 이슈 결정 게이트

A1~A9는 2026-12-14에 모두 아래 안으로 결정했습니다. 바꾸려면 해당 Task를 시작하기 전에 이 표를 먼저 고칩니다. 결정 내용은 우선순위(보안 > 안정성 > 최신 트렌드)와 1인 운영자 조건을 기준으로 했습니다.

| #   | 오픈 이슈                                    | 상태          | 영향 Task     | 결정 내용 (요약)                                                                                                    |
| --- | -------------------------------------------- | ------------- | ------------- | ------------------------------------------------------------------------------------------------------------------- |
| A1  | 관리자 인증 방식                             | **결정 완료** | 018, 019, 023 | 단일 운영자 비밀번호(해시만 환경변수에 저장) + 서명된 세션 쿠키(`jose`). 아래 비교표 참고                           |
| A2  | 세션 정책 (만료, 쿠키 속성, 전체 세션 폐기)  | **결정 완료** | 019           | 절대 만료 8시간, 갱신(슬라이딩) 없음, `__Host-` + HttpOnly + Secure + SameSite=Strict, 전체 폐기는 서명 비밀값 교체 |
| A3  | 로그인 시도 제한 수단                        | **결정 완료** | 019, 023      | Vercel Firewall 요청 제한(로그인 경로, IP당 분당 10회 내외) + 앱의 실패 응답 고정 지연. 아래 상세 참고              |
| A4  | 목록 응답에 토큰을 어디까지 싣는가           | **결정 완료** | 017, 018, 020 | 복사 가능한 행만 완성된 링크를 싣고, 나머지 행은 토큰을 싣지 않음. 토큰 문자열은 화면에 표시하지 않음               |
| A5  | 복사 링크의 기준 도메인 (운영/프리뷰/로컬)   | **결정 완료** | 017, 020, 023 | 서버 환경변수 `QUOTE_LINK_BASE_URL`로 고정. 요청 Host로 만들지 않음. Preview에는 관리자 환경변수를 등록하지 않음    |
| A6  | 금액 불일치 견적서의 목록 표시               | **결정 완료** | 017, 018, 020 | 목록에서 일괄 검증해 "금액 불일치" 경고 + 복사 비활성. 항목 DB는 견적서별이 아니라 한 번에 모아 조회                |
| A7  | 관리자 레이아웃 구조 (공개 헤더와 분리 방식) | **결정 완료** | 016           | 라우트 그룹 분리: 공개 화면을 `(public)`으로 옮기고 루트 레이아웃은 `html`/`body`/테마/토스트만 유지                |
| A8  | 목록 범위·정렬·건수 상한                     | **결정 완료** | 018, 020      | 모든 상태 표시, 발행일 내림차순(없으면 맨 뒤), 화면 페이지네이션 없음, 500건 초과 시 경고 표시                      |
| A9  | 관리자 경로 CSP 적용 여부와 시점             | **결정 완료** | 020, 022      | `/admin` 경로에만 nonce 기반 CSP 적용. 공개 경로는 정적 렌더링을 지키기 위해 이번 범위에서 제외                     |

### A1. 관리자 인증 방식 비교

| 선택지                                                                       | 장점                                                                        | 단점                                                                                                               | 판단                    |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| **(a) 단일 비밀번호 + 서명 세션 쿠키 (`jose`, 해시는 Node `crypto.scrypt`)** | DB 불필요, 새 의존성 1개(`jose`, 런타임 의존성 없음), 서버 코드로 전부 통제 | 2단계 인증 없음(긴 무작위 비밀번호로 보완), 무상태 세션이라 개별 세션 강제 폐기 불가(짧은 만료·비밀값 교체로 보완) | **기본 제안**           |
| (b) OAuth(GitHub/Google) + 허용 계정 1개 (Auth.js 등)                        | 비밀번호를 저장하지 않음, 2단계 인증을 제공자에 위임                        | 의존성·설정 큼(OAuth 앱, 콜백 URL, Preview 도메인 처리), Next.js 16.4.6과 라이브러리 버전 호환은 착수 시 확인 필요 | 대안 (보안 요구가 크면) |
| (c) Vercel 플랫폼 보호 (Password Protection / Vercel Authentication)         | 앱 코드 없음                                                                | 배포 단위로 걸려 **클라이언트용 `/quotes/` 링크까지 막힘**, 요금제 의존                                            | 제외                    |
| (d) `proxy.ts`에서 HTTP Basic 인증                                           | 구현 가장 짧음                                                              | 로그아웃 불가, 매 요청 자격 증명 전송, proxy 단독 검증은 Next 문서가 권하지 않음(아래 "확인한 사실")               | 제외                    |
| (e) 패스키(WebAuthn)                                                         | 피싱 저항성 높음                                                            | 등록·복구 흐름과 저장소가 필요해 1인 MVP에 과함                                                                    | 후속 후보               |

- (a)의 비밀번호는 사람이 외우는 값이 아니라 생성기로 만든 긴 무작위 문자열(예: 32바이트 base64url)을 권합니다. 무차별 대입이 사실상 불가능하므로 시도 제한은 심층 방어 역할입니다.
- 해시 문자열에는 `$`를 쓰지 않습니다. Next.js는 `.env*` 파일의 `$VAR`를 다른 변수로 치환합니다(번들 문서 `environment-variables.md`에서 확인). 형식 예: `scrypt.<N>.<r>.<p>.<salt-base64url>.<hash-base64url>`.
- (b)를 고르면 Task 019의 구현 사항과 환경변수가 바뀌고, Task 019 범위가 2주를 넘을 수 있어 둘로 나눕니다.

### A3. 로그인 시도 제한 상세

- Vercel 서버리스에서는 인스턴스 메모리가 요청 사이에 유지되지 않습니다(Task 015에서 `use cache`로 확인한 현상과 같은 원인). 앱 메모리에 실패 횟수를 세는 방식은 동작하지 않고, 공유 저장소(KV 등)를 새로 들이는 것은 이번 범위에 비해 큽니다.
- 그래서 1차 수단은 **Vercel Firewall 요청 제한**입니다. 다만 `docs/guides/deployment.md` 기준 Hobby 요금제는 Rate Limit 규칙이 1개뿐이고 이미 `/quotes/`에 쓰고 있습니다. 기존 규칙에 조건을 OR로 더할 수 있는지, 경로별로 다른 한도를 둘 수 있는지는 **착수 시 확인**합니다. 안 되면 (1) 한 규칙에 두 경로를 묶고 한도를 공통으로 쓰거나 (2) 요금제 변경 중에서 고릅니다.
- 로그인은 Server Action이라 `/admin/login` 경로로 POST가 갑니다. Firewall 규칙에서 메서드 조건을 걸 수 있는지는 착수 시 확인합니다(못 걸면 경로 전체에 적용해도 로그인 화면 표시에는 문제 없음).
- 앱 쪽 보완: 실패 응답을 고정 지연(예: 1초) 후 돌려주고, 성공·실패 응답의 문구와 형태를 하나로 통일합니다. 실패 로그에는 이벤트 종류만 남기고 입력값은 남기지 않습니다.

## 코드·문서로 확인한 사실과 가정

### 확인한 사실 (2026-12-14, 현재 저장소 기준)

| 근거                                                                                        | 사실                                                                                                                                                                                                           | 로드맵 반영                                                         |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `src/lib/env.ts`                                                                            | `getServerEnv()`가 스키마 전체를 한 번에 검증한다. 관리자 키를 여기에 필수로 추가하면 관리자 키가 없는 환경에서 **공개 견적서 페이지까지 실패**한다                                                            | 관리자 환경변수는 별도 스키마·별도 getter로 분리 (Task 019)         |
| `src/lib/notion/queries.ts`                                                                 | `queryQuoteByToken`은 같은 공유토큰이 2건 이상이면 예외를 던진다 → 공개 링크가 접근 불가가 된다                                                                                                                | 목록에서 "토큰 중복"을 판정하고 복사를 막음 (Task 017)              |
| `src/lib/notion/mapper.ts`                                                                  | `mapQuotePage`는 견적번호·클라이언트명·상태·발행일이 모두 있어야 통과한다. 작성 중인 견적서는 값이 비어 있을 수 있다. `mapQuoteItemPage`는 항목의 `견적서` relation을 읽지 않는다                              | 목록용 매퍼는 행 단위로 실패를 흡수, 항목→견적서 relation 읽기 추가 |
| `src/lib/notion/queries.ts`                                                                 | `runQuery`(매핑 오류·Notion 오류 로깅 래퍼)는 export되지 않는다. `collectPaginatedAPI`로 100건 단위 페이지네이션을 이미 쓴다                                                                                   | 목록 조회에서 재사용하려면 export 또는 공용 모듈로 이동 (Task 020)  |
| `src/lib/notion/client.ts`                                                                  | Notion API `2025-09-03`, 재시도 1회(429·529), SDK 로거 끔                                                                                                                                                      | 목록도 같은 클라이언트 사용                                         |
| `src/lib/quotes/get-quote.ts`                                                               | 공개 조회는 `'use cache'`(인메모리)로 **성공 결과만** 캐시. 토큰이 캐시 함수 인자(=캐시 키)다                                                                                                                  | 관리자 목록은 이 캐시와 섞지 않음                                   |
| `src/lib/quotes/`(`types.ts`, `token.ts`, `amounts.ts`, `validity.ts`), `src/lib/format.ts` | `PUBLIC_QUOTE_STATUSES`/`isPublicStatus`, `shareTokenSchema`, `findAmountMismatches`, `isQuoteExpired`, `formatWon`/`formatDate`가 순수 함수로 있다                                                            | 링크 상태 판정·표시는 이 함수들을 그대로 재사용(새로 만들지 않음)   |
| `src/components/quotes/`                                                                    | `QuoteStatusBadge`, `ExpiredBadge`가 표시 전용 컴포넌트로 있다                                                                                                                                                 | 목록 표에서 재사용                                                  |
| `next.config.ts`                                                                            | `/quotes/:path*`에만 `X-Robots-Tag: noindex, nofollow`·`Referrer-Policy: no-referrer`. 전역은 `origin-when-cross-origin`. `/admin` 규칙 없음. `outputFileTracingIncludes` 키가 `/quotes/[token]/pdf`           | `/admin/:path*` 헤더 추가, 라우트 그룹 이동 후 폰트 추적 재확인     |
| `src/app/layout.tsx`, `src/components/layout/header.tsx`                                    | 루트 레이아웃이 공개 헤더(로고 텍스트)·푸터를 모든 경로에 붙인다                                                                                                                                               | 관리자 레이아웃 분리 (A7, Task 016)                                 |
| `docs/guides/deployment.md` 4장, `tasks/015`                                                | Vercel Firewall `/quotes/` 요청 제한(60초 60회) 운영 중. Hobby는 Rate Limit 규칙 1개. Vercel에서 `use cache`가 요청 사이에 유지되지 않음                                                                       | A3, 목록 캐시 방침                                                  |
| 번들 문서 `01-app/02-guides/authentication.md`, `01-getting-started/16-proxy.md`            | Proxy는 쿠키만 읽는 낙관적 검사용이며 완전한 세션 관리·인가 수단이 아니다. Proxy 안에서 `use cache`·`use server` 지시어는 동작하지 않는다                                                                      | 권한 확인은 데이터 접근 계층(DAL)에서. proxy는 선택 사항            |
| 번들 문서 `authentication-with-cache-components.md`                                         | 세션 읽기는 요청 시점이라 정적 셸에 들어갈 수 없고 Suspense 경계 안에 둬야 한다. 레이아웃 최상위에서 세션을 `await`하지 말 것. 캐시 키와 `cacheTag`는 **평문 저장**이므로 토큰·비밀값을 인자·태그에 넣지 말 것 | 목록 조회 함수는 캐시 지시어를 쓰지 않음                            |
| 번들 문서 `use-cache-private.md`, `use-cache-remote.md`                                     | `use cache: private`은 `cookies()`를 읽을 수 있고 결과를 서버가 아닌 브라우저 메모리에 `stale` 시간 동안 둔다. 서버리스에서 plain `use cache`는 인스턴스 간 공유되지 않는다                                    | 세션 확인에 `use cache: private`을 쓰지 않음(로그아웃 후 잔존 위험) |
| 번들 문서 `data-security.md`                                                                | Server Action은 POST만 허용하고 `Origin`과 `Host`를 비교해 다르면 중단한다                                                                                                                                     | 로그인·로그아웃을 Server Action으로 구현, SameSite=Strict와 병행    |
| 번들 문서 `content-security-policy.md`                                                      | nonce 기반 CSP는 동적 렌더링이 필요하다(정적 페이지에는 nonce를 넣을 수 없다)                                                                                                                                  | CSP는 원래 동적인 `/admin`에만 적용 (A9)                            |
| 번들 문서 `unauthorized.md`                                                                 | `unauthorized()`/`forbidden()`은 `experimental.authInterrupts`가 필요하다                                                                                                                                      | 실험 기능이라 쓰지 않고 `redirect('/admin/login')` 사용             |
| `docs/guides/operator-guide.md` 7장                                                         | "루트 주소(`/`)는 안내 페이지만 나옵니다. 견적서 목록은 없습니다"                                                                                                                                              | Task 023에서 관리자 화면 안내로 갱신                                |

### 가정 및 착수 시 확인

| 항목                                                                                                                                      | 확인 시점 |
| ----------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 라우트 그룹 `(public)`으로 옮긴 뒤 `outputFileTracingIncludes`의 키(`/quotes/[token]/pdf`)가 그대로 맞는지, 운영 PDF 한글이 유지되는지    | Task 016  |
| `next.config.ts` `headers()`의 `Cache-Control`이 Next가 동적 페이지에 붙이는 값과 충돌하지 않는지 (페이지 응답의 최종 헤더를 curl로 확인) | Task 016  |
| `__Host-` 접두사 + `Secure` 쿠키가 `http://localhost:3000` 개발 서버에서 저장되는지 (안 되면 개발 환경에서만 접두사 없는 이름 사용)       | Task 019  |
| `jose`의 최신 안정 버전·릴리스 일자, `pnpm audit --prod` 결과                                                                             | Task 019  |
| Node `crypto.scrypt` 파라미터(N, r, p)가 Vercel 함수 메모리·시간 제한 안에서 동작하는지                                                   | Task 019  |
| Server Action 안에서 쿠키 설정 후 `redirect()`가 쿠키를 유지하는지, 로그아웃 후 뒤로 가기 시 클라이언트 라우터 캐시에 목록이 남지 않는지  | Task 019  |
| Vercel Firewall에서 기존 `/quotes/` 규칙에 로그인 경로를 함께 걸 수 있는지(OR 조건, 메서드 조건)                                          | Task 019  |
| 견적항목 data source 조회 결과에 `견적서` relation 속성이 담기는지, 항목 1건이 견적서 2건 이상에 연결된 경우의 처리                       | Task 020  |
| 견적서 DB 정렬에 쓸 속성(`발행일`)이 빈 행의 정렬 위치                                                                                    | Task 020  |
| Playwright MCP에서 클립보드 권한 부여·읽기(`navigator.clipboard.readText`)가 되는지, 실패 강제(스텁) 방법                                 | Task 018  |
| nonce CSP가 `cacheComponents`·`partialPrefetching`과 함께 `/admin`에서 동작하는지, 개발 서버의 `unsafe-eval` 필요 여부                    | Task 022  |
| main 푸시 시 Vercel Production 자동 배포 여부, Preview 배포에 어떤 환경변수가 등록되어 있는지                                             | Task 016  |

## 설계 결정 사항 (Task에서 지킬 규칙)

### 인증 확인과 캐시의 순서

1. 관리자 페이지는 레이아웃 최상위에서 세션을 읽지 않습니다. 레이아웃의 정적 틀(제목, 빈 내비게이션)만 정적 셸에 들어갑니다.
2. Suspense 경계 안의 서버 컴포넌트가 **먼저** `requireAdmin()`(DAL, `src/lib/admin/session.ts`)을 호출하고, 통과한 경우에만 목록 조회 함수를 호출합니다. 로그아웃 Server Action과 이후 추가될 관리자 Route Handler도 각자 `requireAdmin()`을 다시 호출합니다(레이아웃 검사만으로 막지 않음).
3. 목록 조회 함수에는 `'use cache'`, `'use cache: remote'`, `'use cache: private'`을 **쓰지 않습니다**.
   - plain `use cache`: Vercel에서는 어차피 요청 사이에 유지되지 않고(Task 015), 서버 메모리에 전체 토큰 목록을 남김
   - `use cache: remote`: 전체 토큰 목록을 외부 공유 캐시에 평문으로 저장하게 됨
   - `use cache: private`: 로그아웃 후에도 브라우저 메모리에 `stale` 시간 동안 남을 수 있음
   - 관리자는 1명이고 조회 빈도가 낮아 매번 Notion을 읽는 비용이 작습니다. 운영자가 Notion을 고친 직후 바로 보이는 장점도 있습니다
4. 공개 조회 캐시(`getQuoteByToken`)와 관리자 목록은 함수·캐시 태그를 공유하지 않습니다. 관리자 기능은 Notion에 쓰지 않으므로 `revalidateTag`/`updateTag`도 호출하지 않습니다.
5. 프리렌더 결과물(`.next/server/app/admin*`)과 `.next/static`에 토큰 패턴·관리자 환경변수 이름이 없는지 빌드 후 검사합니다.

### 목록 조회와 Notion 호출 예산

- 견적서 DB: `dataSources.query`(필터 없음, `page_size: 100`) + `collectPaginatedAPI`로 전체 조회
- 견적항목 DB: 견적서별로 조회하지 않고(N+1 금지) 항목 DB 전체를 한 번에 페이지네이션 조회한 뒤 `견적서` relation으로 묶음. 공개 화면의 relation 순서 정렬(`readItemOrder`)은 금액 검증에 필요 없으므로 목록에서는 쓰지 않음
- 호출 수: `ceil(견적서 수 / 100) + ceil(항목 수 / 100)`. 견적서 100건·항목 1,000건이면 11회. Notion 평균 초당 3회 제한과 공개 화면 트래픽이 같은 키를 쓰므로, 자동 새로고침·폴링을 두지 않고 화면 진입과 수동 새로고침에서만 조회
- 429는 SDK가 1회 재시도(기존 설정). 그래도 실패하면 목록 전체를 일반화된 오류 화면으로 보여 주고 서버 로그에 `rate_limited`를 남김

### 링크 상태 판정 (서버에서만)

목록의 각 행은 서버에서 아래 순서로 판정한 상태 하나를 갖습니다. 판정 순서는 공개 경로(`resolveQuoteAccess`)가 실패하는 조건과 같게 맞춥니다.

| 순서 | 상태 (`ShareLinkState`) | 조건                                                                                                   | 목록 표시                                                                                       | 복사 |
| ---- | ----------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ---- |
| 1    | `mapping_error`         | 이 행의 Notion 속성을 읽지 못함(빈 필수값, 수식 오류 등)                                               | "데이터 확인 필요" + 견적번호(읽힌 경우)                                                        | 불가 |
| 2    | `missing_token`         | `공유토큰`이 비어 있음                                                                                 | "토큰 없음" + 운영 가이드 3장 안내                                                              | 불가 |
| 3    | `invalid_token`         | `shareTokenSchema`(32~128자, base64url 문자) 불통과. 앞뒤 공백도 불통과(공개 경로가 trim하지 않으므로) | "토큰 형식 오류"                                                                                | 불가 |
| 4    | `duplicate_token`       | 같은 토큰을 가진 행이 2건 이상(상태 무관하게 비교)                                                     | "토큰 중복" (해당 행 모두)                                                                      | 불가 |
| 5    | `not_public`            | 상태가 발송·확정이 아님(`isPublicStatus`)                                                              | 상태 배지 + "발송·확정 상태에서만 열립니다"                                                     | 불가 |
| 6    | `amount_mismatch`       | `findAmountMismatches` 결과가 비어 있지 않음 (A6)                                                      | "금액 불일치" 경고. 상세 불일치 값은 서버 로그에만                                              | 불가 |
| 7    | `ready`                 | 위에 모두 해당하지 않음                                                                                | 복사 버튼 활성. 만료 견적서는 `ExpiredBadge`를 함께 표시하되 복사 허용(만료는 차단 사유가 아님) | 가능 |

- 중복 판정은 공개 경로와 같게 **대소문자를 구분**합니다(`readShareToken` 재확인 로직과 동일 기준).
- 만료 판정은 요청 시점 `isQuoteExpired(validUntil, new Date())`로 하고, 이 값도 캐시하지 않습니다.
- `ready`여도 공개 캐시 때문에 방금 취소로 바꾼 견적서가 최대 캐시 시간 동안 열릴 수 있다는 점(`operator-guide.md` 5장)을 목록 상단 안내에 짧게 적습니다.

### 목록 응답에 싣는 데이터 (A4 결정)

- 브라우저로 가는 행 데이터: 견적번호, 클라이언트명, 상태, 발행일, 유효기간, 만료 여부, 합계, 링크 상태, **`ready`인 행에 한해** 완성된 링크 URL
- 싣지 않는 것: `ready`가 아닌 행의 토큰, Notion 페이지 ID(행 `key`는 순번, Task 011 기준), 불일치 금액 상세, Notion 오류 내용
- 링크 URL은 화면에 텍스트로 보이지 않게 하고(어깨너머 노출 방지), 복사 버튼과 실패 대체 대화상자에서만 씁니다. 토스트 문구에도 URL을 넣지 않습니다
- 대안(행 ID만 보내고 복사 시 Server Action으로 링크를 받는 방식)은 토큰 노출이 더 적지만, 비동기 호출 뒤 클립보드 쓰기는 일부 브라우저(Safari)에서 사용자 동작 맥락을 잃을 수 있고 행 식별자를 브라우저에 보내야 합니다. 인증된 단일 운영자 화면이라 기본 제안을 택했습니다

### 복사 링크의 기준 도메인 (A5 결정)

- 서버 전용 환경변수 `QUOTE_LINK_BASE_URL`(이름은 착수 시 확정)로 고정하고 Zod로 검증합니다: `https://` 필수(단, `http://localhost`·`http://127.0.0.1`은 개발용으로 허용), 경로·쿼리·해시 없음, 끝의 `/`는 정규화
- 링크는 `new URL('/quotes/' + token, base)`로 만듭니다(문자열 이어 붙이기 금지)
- 요청 `Host`/`X-Forwarded-Host`로 만들지 않습니다. Preview 주소가 클라이언트에게 전달되는 사고와 헤더 조작 영향을 막기 위해서입니다
- 환경별: Production은 운영 도메인, Preview는 관리자 환경변수를 등록하지 않아 관리자 기능 자체를 닫음(fail-closed), 로컬은 `http://localhost:3000`
- 관리자 화면 상단에 "링크 기준 주소"를 표시해 운영자가 잘못된 도메인을 바로 알아보게 합니다
- 환경변수가 없거나 형식이 틀리면 복사 버튼을 모두 비활성화하고 "링크 기준 주소 설정 필요"를 표시합니다

### 클립보드 실패 처리

- `navigator.clipboard.writeText`는 보안 컨텍스트(HTTPS 또는 localhost)와 사용자 동작이 필요하며, 권한 거부·포커스 없음·지원 안 함으로 실패할 수 있습니다
- 성공: `sonner` 토스트 "링크를 복사했습니다"(견적번호만 포함), 버튼 아이콘을 잠시 체크로 바꿈
- 실패: 오류 토스트 + 링크를 읽기 전용 입력란에 미리 선택해 둔 대화상자(`Dialog`)를 열어 수동 복사(Ctrl/Cmd+C) 안내. 폐기 예정인 `document.execCommand('copy')`는 쓰지 않음
- 어떤 경우에도 링크를 `console`에 남기지 않습니다

## 의존성 개요

```
[Phase 1] Task 016 (라우트 그룹 분리 · /admin 골격(항상 차단) · noindex 헤더)   ← A7
              │
              v
          Task 017 (관리자 타입 · 링크 상태 판정 · 링크 URL 생성 순수 함수)     ← A4, A5, A6
              │
              v
[Phase 2] Task 018 (관리자 레이아웃 · 목록 표 · 복사 버튼 · 로그인 화면, 더미 데이터)
              │
              v
[Phase 3] Task 019 (인증: 로그인 · 세션 · 로그아웃 · 시도 제한)                 ← A1, A2, A3
              │      ※ 운영에서 019 검증 + 로그인 시도 제한 설정 완료 후에만 020 배포
              v
          Task 020 (Notion 목록 조회 · 실데이터 연동 · 더미 미리보기 제거)       ← A8, (A9)
              │
              v
          Task 021 (관리자 기능 통합 테스트)
              │
              v
[Phase 4] Task 022 (관리자 경로 CSP · 노출 점검)                                ← A9
              │
              v
          Task 023 (운영 설정 · 문서 갱신 · 운영 스모크 테스트)
```

- Task 017(순수 함수)과 Task 019(인증)는 서로 의존하지 않아, 1인 개발이 아니라면 병렬로 진행할 수 있습니다. 단, Task 020은 둘 다 끝나야 시작합니다.
- Task 018의 UI는 Task 017의 타입·판정 결과로만 그리므로, 인증(Task 019)과 Notion 조회(Task 020) 없이 완성할 수 있습니다.
- 인증(Task 019)이 실제 데이터 연동(Task 020)보다 **반드시 먼저**입니다. 이 순서는 병렬 개발 여부와 무관하게 바꾸지 않습니다.
- 기존 공용 모듈(`src/lib/notion/`, `src/lib/quotes/`, `validity.ts`, `format.ts`, 배지 컴포넌트)은 재사용만 하고, 공개 경로의 동작을 바꾸는 수정은 하지 않습니다. 불가피하게 고칠 때(예: `runQuery` export)는 공개 경로 회귀 테스트를 같은 Task에서 돌립니다.

## 개발 단계

### Phase 1: 관리자 골격 (차단 기본값) ✅

**목표**: 관리자 영역의 경로·레이아웃·헤더·타입·판정 규칙을 먼저 갖추되, 데이터 조회 코드는 넣지 않고 모든 관리자 요청을 차단하는 상태로 둡니다.
**선결 이슈**: A7(Task 016), A4·A5·A6(Task 017)

- **Task 016: 라우트 그룹 분리 및 관리자 경로 골격 구축** ✅ - 완료 (2026-12-14). See: /tasks/016-admin-route-skeleton.md
  - 관련 기능: F013, F014, F016 (구조)
  - 라우트 그룹 분리(A7): 공개 화면(`page.tsx`, `quotes/`)을 `src/app/(public)/`로 옮기고 공개 헤더·푸터를 `(public)/layout.tsx`로 이동. 루트 레이아웃은 `html`/`body`/`ThemeProvider`/`Toaster`만 유지. URL은 바뀌지 않아야 함
  - 관리자 골격: `src/app/admin/layout.tsx`(관리자용 제목만 있는 정적 틀, 세션 읽기 없음), `src/app/admin/login/page.tsx`(현재는 "관리자 로그인 준비 중" 안내만), `src/app/admin/(console)/page.tsx`(빈 자리)
  - 차단 기본값: `src/lib/admin/session.ts`에 `requireAdmin()` 자리를 두고, Task 019 전까지 **항상** `redirect('/admin/login')`. `/admin` 페이지는 Suspense 경계 안에서 이 함수를 먼저 호출
  - 노출 방지: `next.config.ts`에 `/admin/:path*` 대상 `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer` 추가. 관리자 레이아웃 메타데이터 `robots: { index: false, follow: false }`. 공개 헤더·안내 페이지에 관리자 링크를 두지 않음
  - 폰트 추적 재확인: 그룹 이동 후 빌드 산출물의 PDF 라우트 추적 목록에 `src/assets/fonts/*`가 남는지 확인하고, 필요하면 `outputFileTracingIncludes` 키를 수정
  - 문서 동기화: `docs/guides/project-structure.md` 라우트 구조
  - 완료 기준: `/`, `/quotes/[token]`, `/quotes/[token]/pdf`의 응답·빌드 유형(○/◐/ƒ)이 이동 전과 같고, `/admin`은 항상 `/admin/login`으로 이동하며 `pnpm check-all`, `pnpm build` 통과
  - 테스트 체크리스트
    - ✅ (Vitest) 현재 `requireAdmin()`이 어떤 입력에서도 리다이렉트를 던짐(`next/navigation` 모킹)
    - ✅ (Vitest) 기존 단위 테스트 전부 통과(공개 경로 회귀 없음)
    - ✅ (Playwright MCP) `/admin` 접속 → `/admin/login`으로 이동, 목록 영역 없음
    - ✅ (Playwright MCP) `/admin`, `/admin/login` 응답에 `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer`, robots noindex 메타 존재
    - ✅ (Playwright MCP) `/`, 정상 견적서, 접근 불가 견적서, PDF 다운로드가 이동 전과 같게 동작하고 공개 헤더가 그대로 보임. 관리자 화면에는 공개 헤더가 없음
    - ✅ `scripts/smoke-test.sh`를 로컬 개발 서버에 실행해 기존 19항목 통과

- **Task 017: 관리자 타입 및 링크 상태 판정 순수 함수 구현** ✅ - 완료 (2026-12-14). See: /tasks/017-admin-link-state.md
  - 관련 기능: F014, F015
  - 타입(`src/lib/admin/types.ts`): `AdminQuoteRow`(브라우저로 보내는 행: 견적번호, 클라이언트명, 상태, 발행일, 유효기간, 만료 여부, 합계, 링크 상태, `ready`일 때만 `shareUrl`), `ShareLinkState`(판별 유니온, 위 표의 7가지), 서버 내부용 `AdminQuoteSource`(토큰·항목 포함, 브라우저로 보내지 않음)
  - 판정 함수(`src/lib/admin/link-state.ts`): 위 "링크 상태 판정" 표의 순서대로 하나의 상태를 돌려주는 순수 함수. `shareTokenSchema`, `isPublicStatus`, `findAmountMismatches`를 재사용하고 같은 로직을 새로 만들지 않음. `findAmountMismatches`의 `RangeError`는 `mapping_error`로 수렴
  - 중복 토큰 판정: 행 목록에서 토큰별 개수를 세는 순수 함수(대소문자 구분, 빈 토큰 제외)
  - 링크 URL 생성(`src/lib/admin/share-url.ts`): 기준 주소 검증(Zod)과 `new URL` 조립. 기준 주소 문자열은 인자로 받아 순수 함수로 유지(환경변수 읽기는 Task 020)
  - 행 변환 함수: 서버 내부 행 → 브라우저용 `AdminQuoteRow`. `ready`가 아닌 행에서 토큰이 빠지는 것을 타입으로도 보장(A4)
  - 완료 기준: 아래 단위 테스트가 통과하고 이 모듈들이 `server-only`·Notion·`next/*`에 의존하지 않으며 `pnpm check-all` 통과
  - 테스트 체크리스트 (Vitest)
    - ✅ 7가지 상태 각각의 대표 입력 → 기대 상태, 그리고 조건이 여러 개 겹칠 때 표의 순서가 우선함(예: 미공개 + 금액 불일치 → `not_public`)
    - ✅ 토큰 경계값: 31자·32자·128자·129자, 허용 외 문자, 앞뒤 공백, 대소문자만 다른 두 토큰(중복 아님)
    - ✅ 중복: 같은 토큰 2건 → 두 행 모두 `duplicate_token`, 한쪽이 취소 상태여도 중복으로 판정
    - ✅ 만료 견적서 + 나머지 정상 → `ready`이고 만료 표시 유지
    - ✅ 기준 주소: `https://a.example`·`https://a.example/` → 같은 결과, 경로·쿼리 포함·`http://` 운영 주소·빈 값 → 거부, `http://localhost:3000` 허용
    - ✅ 행 변환 결과를 직렬화했을 때 `ready`가 아닌 행에 토큰 문자열이 없고, 어떤 행에도 Notion 페이지 ID가 없음
    - ✅ (Playwright MCP) 해당 없음: 화면 연결 전 순수 로직 Task라 E2E 대상이 없음을 작업 파일에 명시

### Phase 2: UI (더미 데이터) ✅

**목표**: 실제 인증·Notion 연동 없이 관리자 레이아웃, 목록, 복사 동작, 로그인 화면을 완성합니다.
**선결 이슈**: A4, A5, A6 (Task 017에서 결정 반영)

- **Task 018: 관리자 레이아웃·견적서 목록·링크 복사·로그인 화면 UI 구현 (더미 데이터)** ✅ - 완료 (2026-12-14). See: /tasks/018-admin-ui-fixtures.md
  - 관련 기능: F013(UI), F014, F015
  - 관리자 레이아웃: 상단 바(서비스명 + "관리자", 링크 기준 주소 표시 자리, 로그아웃 버튼 자리), 본문 폭은 목록 표에 맞게 넓게(`Container` 크기 결정). 인쇄 대상 아님
  - 목록 표(`src/components/admin/quote-list-table.tsx`): 견적번호, 클라이언트명, 상태(`QuoteStatusBadge` 재사용), 발행일·유효기간(`formatDate`), 만료(`ExpiredBadge` 재사용), 합계(`formatWon`), 링크(복사 버튼 또는 비활성 사유). 375px에서는 표만 가로 스크롤(공개 화면과 같은 방식)
  - 비활성 사유는 툴팁에만 의존하지 않고 행 안에 짧은 글자로 표시(키보드·스크린 리더 접근성)
  - 복사 버튼(`src/components/admin/copy-link-button.tsx`, 클라이언트 컴포넌트): 위 "클립보드 실패 처리" 규칙 구현. 성공·실패 토스트, 실패 시 수동 복사 대화상자
  - 빈 목록, 조회 실패(일반화 문구 + 다시 시도), 기준 주소 미설정 상태 화면
  - 로그인 화면 마크업: 비밀번호 입력 1개 + 로그인 버튼 + 일반화된 오류 문구 자리. `autocomplete="current-password"`. 폼 처리 방식은 프로젝트 표준(React Hook Form + Zod + Server Actions)을 따르되, 실제 Server Action 연결은 Task 019
  - 더미 데이터(`src/lib/admin/fixtures.ts`): 7가지 링크 상태와 만료·비만료를 모두 담은 가짜 행(토큰은 가짜 값, 실제 Notion 데이터 미사용). 개발 서버 전용 `/admin/preview`에서만 렌더링하고 운영(`NODE_ENV=production`)에서는 `notFound()`
  - 완료 기준: 개발 서버 `/admin/preview`에서 모든 상태와 복사 성공·실패가 확인되고, 운영 빌드(`next start`)에서는 `/admin/preview`가 404이며 `pnpm check-all`, `pnpm build` 통과
  - 테스트 체크리스트
    - ✅ (Vitest) 목록 표 렌더 결과(기존 `quote-document.test.tsx` 방식): 상태별 사유 문구, `ready` 행만 복사 버튼, 만료 배지, 합계 표기
    - ✅ (Playwright MCP) 1280px·375px에서 표 표시, 375px에서 페이지 가로 넘침 없음, 다크 모드
    - ✅ (Playwright MCP) 클립보드 권한을 준 상태에서 복사 → 클립보드 내용이 해당 행의 가짜 링크와 일치, 성공 토스트에 URL 없음
    - ✅ (Playwright MCP) `navigator.clipboard.writeText`를 실패하도록 스텁 → 오류 토스트 + 링크가 선택된 대화상자 표시
    - ✅ (Playwright MCP) 비활성 행은 버튼이 없거나 `disabled`이고 사유 글자가 보임, 키보드 Tab 이동으로 복사 버튼 도달·실행 가능
    - ✅ (Playwright MCP) `next start`에서 `/admin/preview` 404, `/admin`은 여전히 로그인 화면으로 이동
    - ✅ 콘솔 오류 0건, 콘솔에 링크 문자열 출력 없음

### Phase 3: 핵심 기능

**목표**: 인증을 먼저 완성해 운영에서 검증한 뒤, 같은 경계 안에서 실제 Notion 목록과 링크 복사를 연결하고 통합 테스트합니다.
**선결 이슈**: A1, A2, A3(Task 019), A8(Task 020) (모두 결정 완료)

- **Task 019: 관리자 인증 구현 (로그인·세션·로그아웃·시도 제한)** ✅ - 완료 (2026-12-14). See: /tasks/019-admin-auth.md
  - 관련 기능: F013, F016
  - 환경변수: `src/lib/env.ts`에 관리자 전용 스키마와 `getAdminEnv()`를 **별도로** 추가(예: `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` 32바이트 이상, `ADMIN_SESSION_MAX_AGE_SECONDS` 선택). 없거나 틀리면 관리자 로그인만 실패하고 공개 경로는 영향 없음. 오류 메시지에는 키 이름만. `NEXT_PUBLIC_` 금지. `.env.example`에 키 이름만 추가
  - 비밀번호 확인(`src/lib/admin/password.ts`, `server-only`): A1 결정에 따라 `crypto.scrypt` + `timingSafeEqual`. 해시 생성 스크립트(`scripts/hash-admin-password.*`)는 입력을 표준 입력으로 받고 기록·출력하지 않음(해시만 출력)
  - 세션(`src/lib/admin/session.ts`, `server-only`): 서명 토큰(`jose`, HS256) 쿠키. 담는 값은 `sub: 'admin'`, `iat`, `exp`뿐. 쿠키 `__Host-admin_session`(이름은 착수 시 확정), HttpOnly, Secure, SameSite=Strict, Path=/, 만료는 A2 결과
  - `requireAdmin()`: 쿠키 읽기 → 서명·만료 검증 → 실패 시 `redirect('/admin/login')`. Task 016의 "항상 차단" 자리를 이 구현으로 교체. 캐시 지시어 사용 금지
  - 로그인 Server Action: 입력 Zod 검증 → 고정 지연 → 비밀번호 확인 → 세션 쿠키 설정 → `redirect('/admin')`. 실패 사유(환경변수 없음, 형식 오류, 불일치)와 무관하게 같은 문구. 로그에는 `admin_login_failed`와 사유 코드만(입력값·쿠키 값·IP 원문 기록 안 함)
  - 이미 로그인한 상태로 `/admin/login` 접속 시 `/admin`으로 이동
  - 로그아웃 Server Action: `requireAdmin()` 후 쿠키 삭제 → `/admin/login`으로 이동. 모든 세션 폐기 절차(서명 비밀값 교체 후 재배포)를 운영 문서 초안에 기록
  - `/admin` 목록 자리: 인증 통과 시 "목록은 준비 중" 빈 상태만 표시(데이터 조회 없음)
  - (선택) `src/proxy.ts`: `/admin/:path*`(로그인 제외)에서 쿠키 존재·서명만 확인해 일찍 리다이렉트. 최종 판정은 항상 `requireAdmin()`. 도입 여부는 착수 시 결정
  - 시도 제한(A3): 앱 쪽 고정 지연 구현, Vercel Firewall 규칙 적용 방법을 `docs/guides/deployment.md` 초안에 정리하고 **운영 배포 직후 적용·검증**
  - 의존성: `jose` 추가 전 사용자에게 버전·사유 고지, 추가 후 `pnpm audit --prod`
  - 완료 기준: 올바른 비밀번호로만 `/admin`에 들어가고, 만료·변조·다른 비밀값의 쿠키는 모두 로그인 화면으로 이동하며, 운영에서 로그인 경로 요청 제한(429)이 확인되고 `pnpm check-all`, `pnpm build` 통과
  - 테스트 체크리스트
    - ✅ (Vitest) 비밀번호: 정답 통과, 오답·빈 값·해시 형식 오류 거부, 해시 형식 오류는 예외가 아니라 거부로 수렴
    - ✅ (Vitest) 세션: 발급 직후 유효, 만료 시각 경과(가짜 시계) 거부, 서명 변조·다른 비밀값·알고리즘 `none` 거부, 페이로드에 비밀값 없음
    - ✅ (Vitest) 관리자 환경변수: 없음·짧은 비밀값·`$` 포함 해시 처리 규칙, 오류 메시지에 값 없음, 관리자 키가 없어도 `getServerEnv()`는 성공
    - ✅ (Vitest) 로그인 Action: 성공·실패 응답 형태 동일, 실패 로그에 입력값 없음(`console` 스파이)
    - ✅ (Playwright MCP) 로그인 성공 → `/admin`, 쿠키 속성(HttpOnly, Secure, SameSite=Strict, Path=/, 만료) 확인
    - ✅ (Playwright MCP) 틀린 비밀번호 → 일반화 문구, 응답 시간이 고정 지연 이상
    - ✅ (Playwright MCP) 쿠키 없음·임의 값·변조 쿠키로 `/admin` → 로그인 화면, 목록 영역 없음
    - ✅ (Playwright MCP) 짧은 만료(테스트용 환경변수)로 로그인 → 만료 후 새로고침 시 로그인 화면
    - ✅ (Playwright MCP) 로그아웃 → 로그인 화면, 뒤로 가기·새로고침으로 `/admin` 내용이 다시 보이지 않음
    - ✅ (Playwright MCP) 다른 출처에서 로그인 Action을 POST하면 거부(Origin 검사)
    - ✅ (운영) 로그인 경로로 한도 이상 요청 시 429, `/quotes/` 기존 요청 제한과 안내 페이지 동작 유지

- **Task 020: 견적서 목록 Notion 조회 및 링크 복사 실데이터 연동** - 진행 중 (로컬 완료 2026-12-14, 병합·배포 남음). See: /tasks/020-admin-quote-list.md
  - 관련 기능: F014, F015, F016
  - 선행: Task 019가 운영에서 검증되고 로그인 시도 제한이 켜져 있을 것. CSP(Task 022)는 이 배포의 선행 조건이 아님(A9 결정)
  - 조회(`src/lib/notion/queries.ts` 또는 `src/lib/admin/list-quotes.ts`, `server-only`): 견적서 DB 전체 + 견적항목 DB 전체를 페이지네이션으로 조회하고 relation으로 묶음(위 "Notion 호출 예산"). 캐시 지시어 없음. 기존 `runQuery`·`logNotionError` 재사용(필요 시 export)
  - 목록용 매퍼(`src/lib/notion/mapper.ts`): 행 단위로 실패를 흡수해 `mapping_error` 행을 만들고 나머지 행은 계속 처리. 견적항목의 `견적서` relation 읽기 추가. 오류 로그는 속성 경로·오류 코드만(기존 `NotionMappingError` 형식)
  - 링크 기준 주소: 관리자 환경변수 스키마에 `QUOTE_LINK_BASE_URL` 추가(A5), Task 017의 `share-url.ts`로 링크 생성
  - 페이지 연결: Suspense 경계 안에서 `requireAdmin()` → 조회 → Task 017 판정·행 변환 → Task 018 표. 만료는 `connection()` 후 요청 시점 계산
  - 정렬·상한(A8): 발행일 내림차순, 상한 초과 시 경고
  - 금액 불일치(A6): 목록에서 판정, 서버 로그에 견적번호와 불일치 필드만 기록(토큰 없음)
  - 더미 미리보기 제거: `/admin/preview`와 화면 코드의 fixtures import 제거(fixtures는 테스트용으로만 유지)
  - 완료 기준: 로그인한 운영자에게 Notion의 모든 견적서가 판정 결과와 함께 보이고, `ready` 행에서 복사한 링크를 시크릿 창에서 열면 견적서가 열리며, 그 외 행의 링크·토큰은 응답 어디에도 없고 `pnpm check-all`, `pnpm build` 통과
  - 테스트 체크리스트
    - (Vitest, Notion 모킹) 두 페이지 이상(101건 이상) 견적서·항목이 누락 없이 합쳐짐
    - (Vitest, Notion 모킹) 한 행 매핑 실패 시 그 행만 `mapping_error`, 나머지 정상
    - (Vitest, Notion 모킹) 항목 그룹핑 후 금액 검증: 일치·불일치·항목 0건
    - (Vitest, Notion 모킹) 429·5xx 예외 → 목록 전체 일반화 오류, 로그에 토큰·키 없음
    - (Vitest) 견적서별 항목 조회 함수가 목록 경로에서 호출되지 않음(N+1 방지)
    - (Playwright MCP) 로그인 → 목록에 테스트 데이터 Q-2026-001~007이 상태·만료·합계와 함께 표시, Notion 값과 일치
    - (Playwright MCP) 발송·확정 행 복사 → 클립보드 링크를 새 컨텍스트(쿠키 없음)에서 열면 견적서 표시
    - (Playwright MCP) 작성중·취소 행은 복사 불가 + 사유 표시
    - (Playwright MCP) 페이지 소스·RSC 응답에서 작성중·취소 견적서의 토큰 문자열 0건, Notion 페이지 ID(UUID 패턴) 0건
    - (Playwright MCP) 로그아웃 상태에서 `/admin` 응답 본문에 토큰·견적번호 0건
    - (Notion 테스트 데이터, 작업 후 원래 값으로 복원) 토큰 비움, 토큰 31자, 다른 견적서와 같은 토큰을 임시로 넣고 각각 `missing_token`·`invalid_token`·`duplicate_token` 표시 확인
    - `pnpm build` 후 `.next/static`과 프리렌더 HTML에 테스트 토큰·`ADMIN_`·`QUOTE_LINK_BASE_URL` 0건

- **Task 021: 관리자 기능 통합 테스트**
  - 관련 기능: F013, F014, F015, F016 + 기존 F001~F004 회귀
  - 시나리오: 운영자 로그인 → 목록 확인 → 링크 복사 → 클라이언트 입장(쿠키 없는 새 컨텍스트)에서 링크 열기 → PDF 다운로드 → 운영자 로그아웃
  - 상태 전환: Notion에서 작성중 → 발송으로 바꾸면 목록이 즉시 `ready`로 바뀌고 링크가 열림. 발송 → 취소로 바꾸면 목록은 즉시 `not_public`이지만 공개 링크는 캐시 시간 동안 열릴 수 있음을 확인·기록
  - 보안 점검: 미인증 상태로 `/admin`, 로그아웃 Action, (있다면) 관리자 Route Handler 직접 호출 → 차단. 관리자 응답 `Cache-Control`이 공유 캐시 불가(`private`/`no-store`)인지 확인. 서버 로그 전수 검색에서 토큰·비밀번호·세션 값 0건
  - 응답 동일성: 로그인 실패 사유별 응답 문구·상태 코드 동일
  - 기존 회귀: `scripts/smoke-test.sh` 로컬 실행 19항목 통과, 공개 화면 응답 헤더 변화 없음
  - 엣지 케이스: 견적서 0건, 항목 0건 견적서, 클라이언트명이 매우 긴 행(말줄임), 특수문자 견적번호
  - 완료 기준: 아래 체크리스트 전부 통과, 확인하지 못한 항목은 사유와 함께 작업 파일에 기록
  - 테스트 체크리스트
    - (Playwright MCP) 위 전체 시나리오를 한 흐름으로 실행
    - (Playwright MCP) 상태 전환 2종 결과 기록
    - (Playwright MCP) 미인증 직접 호출 차단, 응답에 데이터 없음
    - (Playwright MCP) 로그인 실패 응답 동일성
    - (Playwright MCP) 엣지 케이스 화면 정상
    - (Vitest) 전체 통과, 새 테스트가 기존 개수에 더해졌는지 기록
    - 서버 로그 검색: 테스트 토큰·비밀번호·쿠키 값 0건

### Phase 4: 강화 및 배포

**목표**: 관리자 경로의 추가 방어를 적용하고, 운영 설정·문서를 갱신한 뒤 운영 환경에서 검증합니다.
**선결 이슈**: A9(Task 022), A3·A5 운영 설정(Task 023)

- **Task 022: 관리자 경로 CSP 적용 및 노출 점검**
  - 관련 기능: F016
  - 이유: 관리자 화면에는 공개 가능한 모든 견적서의 링크와 로그인 세션이 있어, 스크립트 주입이 생기면 피해가 공개 화면보다 큽니다(Task 014 개선 항목 2 "CSP 없음" 중 이번 요구사항에 직접 걸리는 부분만 다룸)
  - `/admin/:path*`에만 nonce 기반 CSP(`default-src 'self'`, `script-src 'nonce-…' 'strict-dynamic'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, `form-action 'self'`). nonce 생성은 `src/proxy.ts`(Task 019에서 proxy를 도입했다면 같은 파일). 공개 경로는 정적 렌더링 유지를 위해 적용하지 않음
  - 먼저 `Content-Security-Policy-Report-Only`로 개발·운영에서 위반을 확인한 뒤 강제 모드로 전환
  - 노출 재점검: 클라이언트 번들·프리렌더 HTML·관리자 응답에서 `ADMIN_`, `QUOTE_LINK_BASE_URL`, 해시 형식 문자열, Notion ID, 비공개 견적서 토큰 검색
  - 완료 기준: `/admin` 응답에 강제 CSP가 붙고 관리자 기능(로그인, 목록, 복사, 토스트, 대화상자, 테마)이 위반 없이 동작하며, 공개 경로의 빌드 유형(○/◐/ƒ)이 바뀌지 않음
  - 테스트 체크리스트
    - (Playwright MCP) `/admin`·`/admin/login` 응답의 CSP 헤더와 nonce가 요청마다 다름
    - (Playwright MCP) 관리자 기능 전체 동작, 콘솔 CSP 위반 0건
    - (Playwright MCP) 인라인 스크립트 주입 시도(개발 도구로 nonce 없는 스크립트 삽입)가 차단됨
    - (Playwright MCP) 공개 경로 응답에 CSP 없음, 기존 헤더 유지, `/`는 여전히 정적
    - 빌드 출력과 번들 검색 결과 기록

- **Task 023: 운영 설정·문서 갱신 및 운영 스모크 테스트**
  - 관련 기능: F013~F016 (운영)
  - 운영 환경변수 등록(Production만): 관리자 해시·세션 비밀값·링크 기준 주소. Preview에는 등록하지 않음(A5). 등록 후 재배포
  - Vercel Firewall: 로그인 경로 요청 제한 최종 확인(A3), 기존 `/quotes/` 규칙 유지 확인
  - 문서: `docs/guides/operator-guide.md`(관리자 로그인, 목록의 링크 상태 표 해석, 복사 실패 시 수동 복사, 취소 반영 지연, 7장 "목록 없음" 문구 수정), `docs/guides/deployment.md`(관리자 환경변수 표, 비밀번호 해시 생성, 세션 전체 폐기 절차, Firewall 규칙), `README.md` 환경변수 표, `.env.example`
  - 스모크 스크립트: `scripts/smoke-test.sh`에 관리자 항목 추가(미인증 `/admin` → 로그인 이동, `/admin` noindex 헤더, `/admin/preview` 404). 비밀번호는 스크립트에서 다루지 않음
  - 운영 확인: 로그인 → 목록 → 복사 → 링크 열기 → 로그아웃, 375px, 다크 모드
  - 완료 기준: 운영 주소에서 스모크 테스트와 관리자 시나리오 통과, 운영 가이드만 보고 운영자가 링크를 복사해 전달할 수 있음
  - 테스트 체크리스트
    - (운영, 스크립트) 기존 19항목 + 관리자 항목 통과
    - (운영, Playwright MCP) 관리자 시나리오 전체, 복사 링크가 운영 도메인 기준
    - (운영) 로그인 경로 429, Preview 배포에서 관리자 로그인 불가(fail-closed)
    - (운영) 응답 헤더: `/admin` noindex·`no-referrer`·CSP, 공개 경로 헤더 변화 없음
    - (운영) 번들·페이지 소스에 관리자 환경변수 이름·값과 비공개 토큰 0건

## 기능 ID 추적표

| 기능 ID              | 기능명                      | 구현 Task                            | 검증 Task          |
| -------------------- | --------------------------- | ------------------------------------ | ------------------ |
| F013                 | 관리자 인증·접근 제어       | 016, 018, 019                        | 019, 021, 023      |
| F014                 | 관리자 레이아웃·견적서 목록 | 016, 017, 018, 020                   | 020, 021, 023      |
| F015                 | 클라이언트 링크 복사        | 017, 018, 020                        | 018, 020, 021, 023 |
| F016                 | 관리자 경로 노출 방지       | 016, 019, 020, 022                   | 021, 022, 023      |
| F001~F004, F010~F012 | 기존 MVP 기능(회귀 대상)    | 변경 없음 (016에서 파일 위치만 이동) | 016, 021, 023      |

## 범위 밖 / 후속 후보

요청 범위(목록 조회, 링크 복사)에 직접 필요하지 않아 이번 Task에 넣지 않습니다.

- 견적서 편집·상태 변경·공유토큰 생성/재발급을 관리자 화면에서 하기 (Notion 쓰기 권한이 필요해짐)
- 견적 승인·거절·서명, 열람 이력·알림, 이메일 자동 발송
- 다중 관리자, 역할·권한 등급, 2단계 인증·패스키 (A1 (b)/(e)를 고를 때 다시 검토)
- 목록 검색·필터·화면 페이지네이션, 링크 미리보기 버튼 (A8에서 건수 상한 경고만 둠)
- 공개 조회의 `'use cache: remote'` 전환(Task 015 발견): 관리자 목록은 캐시를 쓰지 않아 이번 요구사항과 무관. 전환 시에는 토큰이 캐시 키에 평문으로 들어간다는 점(번들 문서 `authentication-with-cache-components.md`)을 함께 검토
- 공개 경로 CSP: 정적 렌더링(`/`)과 부분 프리렌더(`/quotes/[token]`)에 영향이 있어 별도 검토 (관리자 경로만 Task 022)
- 개발 의존성 취약점(`cross-spawn`·`minimatch`, Task 014): 운영 번들과 무관. 별도 정비 Task로
- 존재하지 않는 토큰 반복 요청의 Notion 레이트 리밋 소진(Task 014): 플랫폼 요청 제한으로 대응 중. 단, 관리자 목록 조회가 같은 Notion 키를 쓰므로 Task 021에서 영향만 관찰
- 금액 불일치·유효기간 당일 실데이터 재현(Task 011 미확인): 관리자 목록의 금액 판정은 단위 테스트로 확인하고, 실데이터 재현은 Notion 수식을 바꿔야 해 계속 보류
- `company.ts` 실제 값 교체(Task 015 미확인), "운영자 가이드만 보고 발송까지 가능한지" 검증: Task 023 문서 갱신 때 함께 확인을 권하지만 별도 항목
