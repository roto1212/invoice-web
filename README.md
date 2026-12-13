# invoice-web

Notion에 입력한 견적서를 클라이언트가 웹에서 확인하고 PDF로 내려받는 MVP입니다. (학습용 프로젝트)
[`nextjs-16-starter`](https://github.com/roto1212/nextjs-16-starter)(Next.js 16 + React 19.2 + TypeScript + TailwindCSS v4 + shadcn/ui)를 기반으로 시작했습니다.

## 요구 사항

- Node.js 20.9+
- pnpm 11+

## 시작하기

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm check-all    # typecheck + lint + format:check + test
pnpm build
```

요구사항과 개발 순서는 `docs/PRD.md`, `docs/roadmaps/ROADMAP_v1.md`를, 개발 지침은 `CLAUDE.md`와 `docs/guides/`를 참고하세요.

## 문서

- 운영(견적서 작성·링크 전달·문제 해결): `docs/guides/operator-guide.md`
- 배포(환경변수·절차·스모크 테스트): `docs/guides/deployment.md`

## 환경변수

값은 `.env.local`(개발) 또는 배포 플랫폼의 시크릿(운영)에 넣고 저장소에는 올리지 않습니다. `.env.example`을 참고하세요.

| 이름                                | 필수 | 설명                                    |
| ----------------------------------- | ---- | --------------------------------------- |
| `NOTION_API_KEY`                    | 필수 | Notion 읽기 전용 연결 시크릿            |
| `NOTION_QUOTES_DATA_SOURCE_ID`      | 필수 | 견적서 DB data source ID                |
| `NOTION_QUOTE_ITEMS_DATA_SOURCE_ID` | 필수 | 견적항목 DB data source ID              |
| `QUOTE_CACHE_REVALIDATE_SECONDS`    | 선택 | 캐시 재검증 주기(초, 60~3600, 기본 300) |

## 주소

- `/`: 서비스 안내
- `/quotes/{공유토큰}`: 견적서 보기
- `/quotes/{공유토큰}/pdf`: PDF 다운로드

## 배포 후 점검

```bash
BASE_URL=https://<운영 주소> SMOKE_VALID_TOKEN=<토큰> bash scripts/smoke-test.sh
```
