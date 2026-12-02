# Task 009: PDF 문서 레이아웃과 한글 폰트 구성

## 고수준 명세

- `QuoteView`를 받아 A4 견적서 PDF를 만드는 서버 전용 모듈과 한글 폰트 번들을 만든다.
- 다운로드 핸들러(`/quotes/[token]/pdf`)에 연결하는 것은 Task 010이다.

## 관련 파일

- `src/lib/pdf/quote-document.tsx`: A4 문서 레이아웃(`QuotePdfDocument`)
- `src/lib/pdf/fonts.ts`: Noto Sans KR 등록(`registerPdfFonts`)
- `src/lib/pdf/render.ts`: `renderQuotePdf(view): Promise<Buffer>`
- `src/lib/pdf/render.test.ts`: fixtures로 PDF 생성 확인
- `src/assets/fonts/`: `NotoSansKR-Regular.ttf`, `NotoSansKR-Bold.ttf`, `OFL.txt`, `README.md`
- `next.config.ts`: `outputFileTracingIncludes`로 폰트를 배포 산출물에 포함
- `package.json`: `@react-pdf/renderer` 4.9.0

## 관련 기능 ID

- F003, F004(PDF 만료 표시)

## 수락 기준

- [x] fixtures로 만든 PDF에서 한글이 깨지지 않음
- [x] 40행 견적서가 페이지마다 표 헤더를 반복하고 행 중간에서 잘리지 않음
- [x] 합계 블록이 쪼개지지 않고 통째로 다음 페이지로 넘어감
- [x] 만료 표시, 페이지 번호(`n / N`) 표시
- [x] 폰트와 OFL 라이선스 파일이 저장소에 있음
- [x] 클라이언트 번들에 react-pdf·폰트가 들어가지 않음
- [x] `pnpm check-all`, `pnpm build` 통과

## 구현 단계

- [x] 1단계: `@react-pdf/renderer` 추가(React 19 peer 확인, 4.9.0 고정)
- [x] 2단계: 폰트 준비(가변 폰트 → Regular·Bold 정적 인스턴스, 한글 음절 전체 서브셋, 이름 정정)
- [x] 3단계: 문서 레이아웃, 폰트 등록, 렌더 함수
- [x] 4단계: fixtures 렌더링 테스트와 육안 확인(PDF → 이미지)
- [x] 5단계: 임시 라우트로 프로덕션 빌드 호환성과 폰트 추적 확인 후 원복

## 테스트 체크리스트

- [x] 단위(`render.test.ts`): 정상·만료·비고 없음은 1페이지, 40행은 2페이지 이상, `%PDF-` 시작
- [x] 육안(PDF를 이미지로 변환): 한글·원화(₩) 표시, 표 헤더 반복, 40행 3페이지 분할, 긴 항목명 줄바꿈, 합계 블록 온전, 만료 표시
- [x] 텍스트 추출: 모든 페이지에 견적번호와 `n / N` 표시
- [x] 프로덕션 빌드(`next start`)에서 임시 라우트가 `application/pdf` 200을 돌려주고 한글 폰트 임베드 확인
- [x] `.next/server/.../pdf/route.js.nft.json`에 `assets/fonts/*`가 포함됨

## 결정 사항

- **라이브러리 버전**: 최신 4.9.2·4.9.1은 릴리스 6~8일이라 제외하고 3개월 된 4.9.0을 고정했다. Next.js 16.4.6, React 19에서 빌드·실행이 확인됐고 `serverExternalPackages` 설정은 필요 없었다.
- **폰트(오픈 이슈 #4-b)**: Noto Sans KR(OFL). Google Fonts의 가변 폰트를 정적 Regular(400)·Bold(700)로 만들고 한글 음절 전체(U+AC00–D7A3)·호환 자모·라틴·기호·₩로 서브셋했다(각 약 2.4MB). 힌팅 제거. 인스턴스 생성 뒤 내부 이름(Thin으로 남음)을 `Noto Sans KR` Regular/Bold로 고쳤다. 한자는 포함하지 않는다.
- **분할 규칙(오픈 이슈 #5)**: 표 헤더 반복(`fixed`), 행 `wrap={false}`, 합계·비고·회사 정보 블록 `wrap={false}`, 페이지 번호.
- **파일 위치**: ROADMAP 기준 `src/lib/pdf/`(shrimp 설명의 `src/components/pdf/`는 따르지 않음).
- **PDF 라이브러리의 주의점**: `lineHeight`를 `Page`나 `View`에 주면 `render` 텍스트(페이지 번호)가 그려지지 않고, 값은 글꼴 고유 줄 높이에 곱해진다. 여러 줄이 되는 글자(항목명, 비고)에만 직접 지정한다. `render` 텍스트(페이지 번호)는 `fixed` View로 감싸야 그려진다.
- 금액·수량·날짜 표시는 화면과 같은 `format.ts`를 쓴다. 회사 정보는 `company.ts`를 쓰고 테스트에서 바꿔 끼울 수 있게 props로 받는다.

## 한계와 미확인

- 폰트 약 4.9MB가 저장소 용량을 늘린다. 한자·희귀 문자는 PDF에서 빠지거나 대체 글꼴로 나올 수 있다.
- 한글 이름이 아주 긴 단어(공백 없음)일 때의 줄바꿈은 확인하지 않았다(공백이 있는 긴 이름은 확인).
- 흑백·실제 프린터 출력, 여러 PDF 뷰어(Acrobat 등)에서의 모습은 확인하지 못했다. 이미지 변환은 PyMuPDF로 했다.
- 배포 환경(Vercel)에서 폰트를 읽는지는 `nft.json` 포함까지만 확인했다. Task 015에서 실배포로 확인한다.
- Notion 실데이터로 만든 PDF는 확인하지 않았다(Task 010 이후).

## 다음 Task에 전달할 사항

- Task 010: `src/app/quotes/[token]/pdf/route.ts`에서 `resolveQuoteAccess`로 접근 제어 후 `renderQuotePdf({ quote, items, isExpired })`를 호출한다. `isExpired`는 요청 시점에 `isQuoteExpired`와 `connection()` 뒤 `new Date()`로 계산한다. 응답에 `Content-Disposition`(한글 파일명은 RFC 5987 `filename*`)과 `Cache-Control: no-store`를 지정하고, 접근 실패는 페이지와 같은 응답으로 한다. 임시로 확인한 대로 `Response`에는 `new Uint8Array(buffer)`를 넘긴다.
- Task 015: 배포 환경에서 폰트 로딩 확인.

## 변경 사항 요약

- (완료 후 작성)
