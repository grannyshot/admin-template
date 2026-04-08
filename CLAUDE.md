# Admin Template — Project Rules

## 프로젝트 개요

`@grannyshot/ui` 디자인 시스템 기반 어드민 템플릿. Vite + React + TypeScript.

## 기술 스택

| 영역 | 라이브러리 | 비고 |
|------|-----------|------|
| UI 컴포넌트 | `@grannyshot/ui` | Tailwind CSS + Ark UI 기반, 49개 컴포넌트 |
| 스타일링 | Tailwind CSS v4 | `@tailwindcss/vite` 플러그인 사용 |
| 라우팅 | TanStack Router | 파일 기반 라우팅 (`@tanstack/router-plugin`) |
| 서버 상태 | TanStack Query | API 캐싱, 리트라이, 에러 핸들링 |
| 전역 상태 | Zustand | 클라이언트 상태 전용 (인증 토큰 등) |
| API 호출 | ky v2 | fetch 래퍼, 인터셉터/타임아웃 내장 |
| API 목업 | MSW | Service Worker 기반, dev 환경 전용 |
| 차트 | Recharts | SVG 기반, 다크모드 친화적 |
| 빌드 | Vite | React + Tailwind + TanStack Router 플러그인 |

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

### 프로젝트 구조 (Feature 기반)

```
src/
├── main.tsx                     # 엔트리포인트 (MSW 초기화 + TanStack Router)
├── index.css                    # Tailwind v4 + @grannyshot/ui 스타일
├── routeTree.gen.ts             # TanStack Router 자동 생성 (수정 금지)
├── routes/                      # TanStack Router 파일 기반 라우트
│   ├── __root.tsx               # 루트 레이아웃 (Providers, 인증 초기화)
│   ├── _authenticated.tsx       # 인증 가드 + AppLayout
│   ├── _authenticated/
│   │   ├── index.tsx            # 대시보드 (/)
│   │   └── users.tsx            # 데이터 테이블 (/users)
│   └── login.tsx                # 로그인 (/login)
├── features/                    # 기능별 모듈 (핵심)
│   ├── auth/
│   │   ├── api.ts               # auth API 함수 (loginApi, logoutApi, refreshApi)
│   │   ├── store.ts             # Zustand store (accessToken, initialize)
│   │   ├── queries.ts           # TanStack Query 훅 (useAuthUser)
│   │   └── keys.ts              # queryKey 팩토리 (authKeys)
│   ├── dashboard/               # (예정)
│   │   ├── api.ts
│   │   ├── queries.ts
│   │   └── keys.ts
│   └── users/                   # (예정)
│       ├── api.ts
│       ├── queries.ts
│       └── keys.ts
├── components/                  # 공유 컴포넌트 (레이아웃, 네비게이션 등)
├── lib/                         # 공유 유틸리티
│   ├── api.ts                   # ky 인스턴스 (인증 인터셉터)
│   └── query-client.ts          # QueryClient 싱글톤
└── mocks/                       # MSW 목업 (dev 전용)
    ├── browser.ts               # setupWorker
    └── handlers/
        └── auth.ts              # auth API 핸들러
```

### Feature 모듈 규칙

새 기능 추가 시 `features/{도메인}/` 디렉토리에 아래 파일들을 생성한다:

| 파일 | 역할 | 예시 |
|------|------|------|
| `api.ts` | API 요청 함수 | `getUsersApi`, `createUserApi` |
| `queries.ts` | TanStack Query 훅 | `useUsers`, `useUser` |
| `keys.ts` | queryKey 팩토리 | `userKeys.all`, `userKeys.list(filters)` |
| `store.ts` | Zustand store (필요 시) | 클라이언트 전용 상태 |
| `types.ts` | 도메인 타입 (필요 시) | `User`, `UserFilters` |

### 상태 관리 분리

- **서버 상태** (API 데이터): TanStack Query — `features/{도메인}/queries.ts`
- **전역 클라이언트 상태** (토큰, UI 상태): Zustand — `features/{도메인}/store.ts`
- 서버 상태를 Zustand에 넣지 않는다. TanStack Query가 캐시 관리
- 유저 정보는 서버 상태 → TanStack Query (`useAuthUser`)
- 인증 토큰은 클라이언트 상태 → Zustand (`accessToken`)

### queryKey 팩토리 패턴 (필수)

queryKey 하드코딩 금지. 반드시 `keys.ts`에 팩토리 정의 후 사용.

```tsx
// features/users/keys.ts
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: UserFilters) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
}
```

### 인증 설계

- **JWT 기반**: Access Token (메모리) + Refresh Token (httpOnly cookie)
- **앱 시작 시**: `initialize()` → refresh 시도 → 성공하면 인증 복원, 실패하면 /login
- **localStorage 사용 안 함**: 모든 인증 상태는 메모리, 새로고침 시 refresh로 복원
- **인증 판단**: `selectIsAuthenticated = (state) => state.accessToken !== null`
- **401 처리**: ky afterResponse 인터셉터 → refresh 시도 → 실패 시 로그아웃

### 다크모드

- `<html class="dark">` 클래스로 전환 (classList 직접 제어 + localStorage)
- `--gs-*` CSS 변수가 자동으로 다크 값으로 전환
- ThemeProvider 미사용 (v0.3.2에서 제거됨)
- 커스텀 컴포넌트에서 색상 지정 시 `bg-(--gs-bg)`, `text-(--gs-fg)` 등 CSS 변수 사용
- Tailwind `dark:` 프리픽스 사용하지 않음 — `--gs-*` 변수가 자동 대응
- 동적 DOM(Tooltip 등) 포함 영역에서 `space-y` 금지 → `flex flex-col gap` 사용

### API 호출 (ky v2)

- `src/lib/api.ts` — 인증 인터셉터가 붙은 공유 ky 인스턴스 (auth 외 API용)
- `src/features/auth/api.ts` — auth 전용 ky 인스턴스 (순환 의존성 회피)
- ky v2 API: `prefix` (not `prefixUrl`), hook은 `({ request }) =>` state 객체 패턴

### 라우팅

- TanStack Router 파일 기반 라우팅 (`@tanstack/router-plugin`)
- `tanstackRouter()` 함수 사용 (not `TanStackRouterVite`)
- `autoCodeSplitting: true` 활성화

### FE DoD (완료 기준)

- [ ] 타입 에러 없음 (`tsc --noEmit`)
- [ ] `@grannyshot/ui` 컴포넌트 우선 사용 확인
- [ ] 반응형 레이아웃 (모바일 대응 불필요, 데스크탑 최소 1280px)
- [ ] 다크모드 대응 (`<html class="dark">` + `--gs-*` CSS 변수)
- [ ] queryKey 팩토리 패턴 사용 확인

## 문서 참조

- `@grannyshot/ui` 가이드: `node_modules/@grannyshot/ui/CLAUDE.md`
- 디자인 시스템 문서: https://ui.grannyshot.co.kr
- 구현 계획: `docs/IMPLEMENTATION_PLAN.md`
