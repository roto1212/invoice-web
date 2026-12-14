# Task 019: 관리자 인증 (로그인·세션·로그아웃·시도 제한)

## 고수준 명세

- 단일 운영자 비밀번호로 로그인하고 서명된 세션 쿠키로 `/admin`을 보호한다. 데이터는 아직 조회하지 않는다.

## 관련 파일

- `src/lib/env.ts`: 관리자 전용 스키마와 `getAdminEnv()` (공개 `serverEnvSchema`와 분리)
- `src/lib/admin/password.ts`: `scrypt` + `timingSafeEqual` (server-only)
- `src/lib/admin/session-token.ts`: `jose` 서명·검증 (순수 함수, 비밀값·시각은 인자)
- `src/lib/admin/session.ts`: 쿠키 읽기·쓰기·삭제, `requireAdmin()` (기존 "항상 차단" 교체, 테스트도 교체)
- `src/app/admin/actions.ts`: 로그인·로그아웃 Server Action
- `src/components/admin/login-form.tsx`, `src/app/admin/login/page.tsx`
- `src/app/admin/(console)/layout.tsx`(로그아웃 버튼), `page.tsx`("목록은 준비 중")
- `scripts/hash-admin-password.mjs`
- `docs/guides/deployment.md`, `operator-guide.md`(세션 전체 폐기 절차 초안)

## 관련 기능 ID

- F013, F016

## 설계

- 환경변수: `ADMIN_PASSWORD_HASH`(`scrypt.<N>.<r>.<p>.<salt>.<hash>`, `$` 없음), `ADMIN_SESSION_SECRET`(32바이트 이상), `ADMIN_SESSION_MAX_AGE_SECONDS`(선택, 기본 8시간). 없거나 틀리면 로그인만 실패
- 쿠키: `__Host-admin_session`, HttpOnly, Secure, SameSite=Strict, Path=/, 절대 만료, 갱신 없음. 담는 값은 `sub`·`iat`·`exp`
- 로그인: Zod 검증 → 고정 지연 → 비밀번호 확인 → 쿠키 → `redirect('/admin')`. 실패 문구는 하나, 로그는 `admin_login_failed`와 사유 코드만
- 로그아웃: `requireAdmin()` 후 쿠키 삭제
- 이미 로그인한 상태의 `/admin/login`은 `/admin`으로 이동 (Suspense 안에서 확인)
- `proxy.ts`는 도입하지 않는 것을 기본으로 한다. 최종 판정은 `requireAdmin()`

## 착수 전 확인

- `jose` 추가: 버전·릴리스 일자를 사용자에게 알린 뒤 설치, `pnpm audit --prod` (2026-12-14 조회 최신 6.3.1)
- main 푸시 시 Vercel Production 자동 배포 여부, Preview의 환경변수
- **시도 제한 우회**: Server Action은 다른 경로로 POST해도 전달될 수 있다. `/admin/login` 경로만 거는 Firewall 규칙으로 막히는지 실제 요청으로 확인. 우회되면 `next-action` 헤더 조건 등으로 규칙을 바꾸거나 사용자와 다시 결정
- `__Host-` + Secure 쿠키가 `http://localhost`에서 저장되는지

## 사용자가 직접 해야 하는 일

- `.env.example`에 키 이름 추가, `.env.local`에 값 설정 (에이전트는 `.env*`를 읽거나 고칠 수 없음)
- 긴 무작위 비밀번호 생성과 해시 스크립트 실행 (본인 터미널에서)
- Production에 해시·세션 비밀값 등록과 재배포, Firewall 규칙 적용. 로드맵 023의 등록 항목 중 이 둘은 019 운영 검증에 필요해 앞당긴다
- push 승인

## 수락 기준

- [x] 올바른 비밀번호로만 `/admin` 진입, 만료·변조·다른 비밀값 쿠키는 로그인 화면
- [x] 관리자 키가 없어도 공개 경로 정상, 로그인은 실패
- [x] `pnpm check-all`, `pnpm build`, `scripts/smoke-test.sh` 통과
- [x] 운영에서 로그인 성공과 로그인 시도 429 확인, `/quotes/` 제한 유지

## 구현 단계

- [x] 1단계: `jose` 고지·설치, 환경변수 스키마
- [x] 2단계: 비밀번호·세션 토큰 모듈 (테스트 먼저), 해시 스크립트
- [x] 3단계: `requireAdmin()`, Server Action, 로그인·로그아웃 UI
- [x] 4단계: 로컬 E2E (테스트용 값은 프로세스 환경변수로 주입)
- [x] 5단계: 문서, 운영 배포·검증 (사용자 승인 후)

## 테스트 체크리스트

- [x] Vitest: 비밀번호 정답·오답·빈 값·해시 형식 오류(예외가 아니라 거부)
- [x] Vitest: 세션 유효·만료(가짜 시계)·서명 변조·다른 비밀값·`alg: none`, 페이로드에 비밀값 없음
- [x] Vitest: 관리자 env 누락·짧은 비밀값 처리, 오류에 값 없음, `getServerEnv()`는 성공
- [x] Vitest: 로그인 실패 응답 동일, 로그에 입력값 없음
- [x] Playwright MCP: 로그인 → `/admin`, 쿠키 속성 확인
- [x] Playwright MCP: 틀린 비밀번호 일반화 문구와 지연
- [x] Playwright MCP: 쿠키 없음·임의 값·변조 → 로그인 화면
- [x] Playwright MCP: 짧은 만료 값으로 만료 후 차단
- [x] Playwright MCP: 로그아웃 후 뒤로 가기·새로고침에 내용 없음
- [x] Playwright MCP: 다른 Origin의 Action POST 거부
- [x] 운영: 429 (다른 경로로 보낸 Action POST 포함), `/quotes/` 제한 유지

## 변경 사항 요약

- 2026-12-14 완료(로컬 구현·검증, 운영 검증)
- `jose` 6.2.19 추가(`pnpm audit --prod` 취약점 없음)
- 우회 확인: `/`, `/quotes/…`, 없는 주소로 POST해도 로그인 Action이 실행됐음. 설계와 달리 `src/proxy.ts`를 도입해 `/admin` 밖의 GET·HEAD·OPTIONS 이외 요청을 405로 거부. Firewall 규칙은 `/admin` 경로에 걸어야 함
- 만료 판정에서 시각을 읽기 전에 `connection()` 호출(없으면 서버 로그에 `new Date()` 프리렌더 오류)
- 로컬 확인: `pnpm check-all`(235개), `pnpm build`, 스모크 19항목, Playwright MCP(로그인·실패·쿠키 속성·변조·만료·로그아웃·뒤로 가기), 다른 Origin 거부, 서버 로그에 비밀값 0건
- 운영 확인: 로그인(사용자 확인), `/admin/preview` 404, `POST /` 405. 관리자 환경변수는 Production에만 Sensitive로 등록
- Firewall: 기존 `/quotes/` 규칙에 `/admin`(Starts with)을 OR로 추가(IP당 60초 60회, 두 경로 합산). `/admin/login`과 `/quotes/` 모두 429 확인, `/`는 200
- main 푸시는 Production에 자동 배포됨
- 연동된 Vercel 도구는 Firewall 수정 권한이 없어(403) 대시보드에서 적용
