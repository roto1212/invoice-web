# Task 008-1: 견적서 보기 화면 UI/UX 개선 (Task 007 후속)

## 고수준 명세

- 견적서 화면을 좁은 폭에서 더 읽기 좋게 바꾼다. 로드맵 밖 요청으로 Task 008 직후에 끼워 넣었다.
- 기본정보는 한 줄 가로 스크롤, PDF 버튼은 우상단, 항목은 모든 폭에서 표(가로 스크롤)로 보여 주고 긴 항목명은 줄여 팝오버로 전체 이름을 보여 준다.

## 관련 파일

- `src/components/quotes/quote-meta.tsx`(신규): 클라이언트·발행일·유효기간
- `src/components/quotes/quote-header.tsx`, `quote-actions.tsx`, `quote-document.tsx`: PDF 버튼을 제목 줄 우상단으로
- `src/components/quotes/quote-items-table.tsx`: 모든 폭에서 표, `min-w-[34rem]`
- `src/components/quotes/truncated-text.tsx`(신규): 잘린 경우에만 팝오버 버튼
- `src/components/ui/popover.tsx`(신규, shadcn), `package.json`/`pnpm-lock.yaml`: `@radix-ui/react-popover` 추가
- `src/components/quotes/quote-items-cards.tsx`: 삭제(모바일 카드)

## 수락 기준

- [x] 클라이언트·발행일·유효기간이 폭과 무관하게 한 줄이고 그 영역만 가로 스크롤
- [x] PDF 버튼이 모든 폭에서 우상단(360px은 `PDF`, 640px 이상은 `PDF 다운로드`)
- [x] 항목은 표 디자인을 유지하고 좁으면 표 영역만 가로 스크롤
- [x] 긴 항목명은 줄여서 보이고 hover·클릭·터치·키보드로 전체 이름 팝오버
- [x] 그 외(합계, 비고, 회사 정보)는 기존처럼 세로 배열
- [x] `pnpm check-all`, `pnpm build` 통과

## 테스트 체크리스트

- [x] 렌더링(Chromium, 임시 미리보기 후 삭제): 360·768·1100px, 다크. 페이지 가로 넘침 0, 메타 한 줄(긴 이름은 360px에서 스크롤), 버튼 우상단과 제목 겹침 없음
- [x] 표: 360px에서 3행·40행 모두 표 영역만 스크롤, 768px 이상은 스크롤 없음
- [x] 말줄임: 40행에서 긴 이름 4개만 버튼, 3행 견적서는 버튼 0개
- [x] 팝오버: 마우스 hover 열림·해제 닫힘, 클릭 열림(hover로 열린 뒤 클릭해도 닫히지 않음), Esc 닫힘·포커스 유지, 키보드 Enter 열림, 터치 탭 열림·바깥 탭 닫힘, 팝오버가 화면 안에 위치
- [x] 인쇄 에뮬레이션: 말줄임 버튼 0개(전체 이름 표시)

## 결정 사항

- **shadcn CLI 부수 변경을 되돌렸다.** `shadcn add popover`가 `cn`·`radix-ui` 의존성과 `import { cn } from "cn"`을 넣어 `package.json`·lock을 되돌리고, 파일의 import를 `@radix-ui/react-popover`·`@/lib/utils`로 바꾸고 쓰지 않는 조각을 뺐다. 추가된 의존성은 `@radix-ui/react-popover` 하나(사용자 승인).
- **잘린 이름만 버튼으로 만든다.** 잘리지 않으면 일반 글자라 키보드 탭 정지점이 늘지 않는다. 폭이 바뀌면 `ResizeObserver`로 다시 잰다.
- **마우스는 hover로 열고 클릭은 닫지 않는다.** 터치는 `pointerType`이 마우스일 때만 hover를 처리해 탭 토글과 겹치지 않게 했다.
- 표는 `min-w-[34rem]`이고 항목명 최대 너비는 폭에 따라 9/14/18rem이다. 인쇄에서는 제한을 풀어 전체 이름을 보인다(Task 012에서 인쇄 모습 최종 확인).
- 별도 PDF 버튼 줄과 모바일 카드는 없앴다. 항목이 많은 모바일에서도 표 한 가지 형태를 유지한다.

## 한계와 미확인

- 터치는 Chromium 터치 에뮬레이션으로만 확인했다. 실제 휴대폰·태블릿은 확인하지 못했다.
- 마우스가 트리거에서 팝오버 위로 이동하면 닫힌다(팝오버 안 글자 선택 불가).
- 인쇄는 에뮬레이션만 확인했다. 실제 인쇄 미리보기는 Task 012에서 확인한다.
- 실데이터(Notion) 화면은 확인하지 않았다. 컴포넌트 입력(`QuoteView`)이 같아 fixtures로 갈음했다.

## 변경 사항 요약

- (완료 후 작성)
