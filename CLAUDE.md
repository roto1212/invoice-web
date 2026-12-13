# 🤖 Claude Code 개발 지침

**invoice-web**은 Notion에 입력한 견적서를 클라이언트가 웹에서 확인하고 PDF로 내려받는 MVP입니다. (학습용 프로젝트, `nextjs-16-starter` 기반)

## 🛠️ 핵심 기술 스택

- **Framework**: Next.js 16.4.6 (App Router + Turbopack 기본)
- **Runtime**: React 19.1.0 + TypeScript 5
- **Styling**: TailwindCSS v4 + shadcn/ui (new-york style)
- **Forms**: React Hook Form + Zod + Server Actions
- **UI Components**: Radix UI + Lucide Icons
- **PDF**: @react-pdf/renderer (서버 전용) + Noto Sans KR 번들
- **Testing**: Vitest (단위 테스트, `pnpm test`) + Playwright MCP (E2E)
- **Development**: ESLint + Prettier + Husky + lint-staged

## 📚 개발 가이드

- **🗺️ 개발 로드맵**: `@/docs/roadmaps/ROADMAP_v1.md`
- **📋 프로젝트 요구사항**: `@/docs/PRD.md`
- **📁 프로젝트 구조**: `@/docs/guides/project-structure.md`
- **🎨 스타일링 가이드**: `@/docs/guides/styling-guide.md`
- **🧩 컴포넌트 패턴**: `@/docs/guides/component-patterns.md`
- **⚡ Next.js 16.4.6 전문 가이드**: `@/docs/guides/nextjs-16.md`
- **📝 폼 처리 완전 가이드**: `@/docs/guides/forms-react-hook-form.md`

## ⚡ 자주 사용하는 명령어

```bash
# 개발
pnpm dev         # 개발 서버 실행 (Turbopack)
pnpm build       # 프로덕션 빌드
pnpm check-all   # 모든 검사 통합 실행 (권장)

# UI 컴포넌트
pnpm dlx shadcn@latest add button    # 새 컴포넌트 추가
```

## ✅ 작업 완료 체크리스트

```bash
pnpm check-all   # 모든 검사 통과 확인
pnpm build       # 빌드 성공 확인
```

💡 **상세 규칙은 위 개발 가이드 문서들을 참조하세요**
