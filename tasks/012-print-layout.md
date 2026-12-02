# Task 012: 인쇄 레이아웃

## 범위

- 견적서 페이지를 브라우저로 인쇄할 때 A4 한 흐름으로 나오게 한다(F011). 새 기능은 인쇄 버튼 하나뿐이다.

## 관련 파일

- `src/app/globals.css`: `@page { size: A4; margin: 15mm 14mm }`
- `src/components/quotes/print-button.tsx`: 인쇄 버튼(클라이언트, `window.print()`)
- `src/components/quotes/quote-actions.tsx`: PDF 버튼 옆에 인쇄 버튼 배치(`print:hidden` 유지)
- `src/components/quotes/quote-notes.tsx`: 비고 블록 분할 방지
- `src/app/quotes/[token]/page.tsx`: 견적서 컨테이너의 화면용 패딩·최대폭을 인쇄에서 해제

## 앞선 Task에서 이미 되어 있던 것

- 헤더·푸터·PDF 버튼 `print:hidden`, 표 행·합계·회사 정보 `break-inside-avoid`, 항목명 전체 표시(`print:max-w-none`), 상태 배지 인쇄 색, 다크 토큰을 `@media not print`로 제외, `color-scheme` 인쇄 시 light 고정.

## 결과

헤드리스 Chromium(`--print-to-pdf`)으로 실제 데이터를 인쇄한 결과:

| 확인                           | 결과                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| 변경 전 용지 크기              | Letter(612x792)                                                                       |
| 변경 후 용지 크기              | A4(595x842)                                                                           |
| 헤더·푸터·버튼                 | 인쇄에 나오지 않음                                                                    |
| 일반 견적서(001, 005)          | 1페이지, 만료 표시 유지                                                               |
| 32행(007)                      | 2페이지, 2페이지 상단에 표 헤더 반복, 행 잘림 없음, 합계·비고·회사 정보가 온전히 붙음 |
| 화면                           | 인쇄 버튼이 PDF 버튼 오른쪽에 표시됨(1280px)                                          |
| 다크 모드 인쇄                 | 컴파일된 CSS에서 다크 토큰과 `dark:` 변형이 `@media not print` 안에 있음을 확인       |
| `pnpm check-all`, `pnpm build` | 통과                                                                                  |

## 한계와 미확인

- 실제 브라우저 인쇄 미리보기 창과 프린터 출력은 확인하지 못했다. Chromium의 인쇄 PDF 변환 결과만 확인했다. Safari·Firefox는 확인하지 않았다.
- 다크 모드를 켠 상태의 인쇄는 직접 재현하지 못했다(기본 테마가 light라 헤드리스에서 켜는 방법이 없었다). CSS 구조 확인만 했다.
- 인쇄 버튼 클릭(`window.print()` 호출)은 확인하지 못했다. Playwright MCP를 쓸 수 없는 환경이다.
- 375px 화면의 인쇄 버튼 모양(글자 숨김, 아이콘만)은 확인하지 않았다.
- 브라우저의 "배경 그래픽" 설정이 꺼져 있으면 배지 배경은 나오지 않는다. 테두리와 글자색으로 구분되게 해 두었다.
