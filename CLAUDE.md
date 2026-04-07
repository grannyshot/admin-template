# Admin Template — Project Rules

## 프로젝트 개요

`@grannyshot/ui` 디자인 시스템 기반 어드민 템플릿. Vite + React + TypeScript.

## 기술 스택

| 영역 | 라이브러리 | 비고 |
|------|-----------|------|
| UI 컴포넌트 | `@grannyshot/ui` | Tailwind CSS + Ark UI 기반, 37개 컴포넌트 |
| 스타일링 | Tailwind CSS v4 | `@tailwindcss/vite` 플러그인 사용 |
| 라우팅 | TanStack Router | 파일 기반 라우팅 |
| 서버 상태 | TanStack Query | API 캐싱, 리트라이, 에러 핸들링 |
| 전역 상태 | Zustand | 클라이언트 상태 전용 |
| API 호출 | ky | fetch 래퍼, 인터셉터/타임아웃 내장 |
| 빌드 | Vite | React 플러그인 |

## 핵심 규칙

### UI 컴포넌트

- 모든 UI는 `@grannyshot/ui`에서 가져온다. 외부 UI 라이브러리(MUI, Chakra, shadcn 등) 사용 금지
- CSS import 필수: `import '@grannyshot/ui/styles.css'`
- 커스텀 컴포넌트가 필요하면 `@grannyshot/ui`의 토큰/스타일을 확장해서 만든다
- compound 컴포넌트 패턴 준수 (Dialog.Root, Dialog.Content 등)

### Import 규칙

```tsx
// 컴포넌트 — 메인 엔트리에서 import
import { Button, Input, Dialog } from '@grannyshot/ui'

// 유틸리티
import { cn } from '@grannyshot/ui/utils'

// 토큰/스타일 직접 접근이 필요할 때만
import { button } from '@grannyshot/ui/styles'
import { token } from '@grannyshot/ui/tokens'
```

### 상태 관리 분리

- **서버 상태** (API 데이터): TanStack Query — `useQuery`, `useMutation`
- **전역 클라이언트 상태** (UI 상태, 사용자 설정): Zustand store
- 서버 상태를 Zustand에 넣지 않는다. TanStack Query가 캐시 관리

### API 호출

- `ky` 인스턴스를 `src/lib/api.ts`에 생성하고 공유
- base URL, 인터셉터(auth token 등)를 한 곳에서 관리
- TanStack Query의 `queryFn`에서 ky 인스턴스 사용

### 라우팅

- TanStack Router 파일 기반 라우팅 사용
- 라우트 파일은 `src/routes/` 디렉토리

### 프로젝트 구조

```
src/
├── routes/          # TanStack Router 파일 기반 라우트
├── components/      # 공유 컴포넌트 (레이아웃, 네비게이션 등)
├── features/        # 기능별 모듈 (각각 components, hooks, types 포함)
├── lib/             # 유틸리티 (api client, query client 등)
├── stores/          # Zustand stores
├── types/           # 공유 타입
└── main.tsx         # 엔트리포인트
```

### FE DoD (완료 기준)

- [ ] 타입 에러 없음 (`tsc --noEmit`)
- [ ] `@grannyshot/ui` 컴포넌트 우선 사용 확인
- [ ] 반응형 레이아웃 (모바일 대응 불필요, 데스크탑 최소 1280px)
- [ ] 다크모드 대응 (ThemeProvider 사용)

## 문서 참조

- `@grannyshot/ui` 가이드: `node_modules/@grannyshot/ui/CLAUDE.md`
- 디자인 시스템 문서: https://ui.grannyshot.co.kr
