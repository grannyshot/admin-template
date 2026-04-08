# Admin Template 구현 계획

## 개요

@grannyshot/ui 디자인 시스템 기반 어드민 템플릿.
Vite + React 19 + TypeScript 환경에서 로그인, 사이드바 네비게이션, 대시보드(차트), 데이터 테이블 페이지를 점진적으로 구현한다.

## 기술 스택

| 영역 | 라이브러리 | 비고 |
|------|-----------|------|
| UI 컴포넌트 | @grannyshot/ui v0.3.0 | Tailwind CSS + Ark UI, 49개 컴포넌트 |
| 스타일링 | Tailwind CSS v4 | @tailwindcss/vite 플러그인 |
| 라우팅 | TanStack Router | 파일 기반 라우팅 + @tanstack/router-plugin |
| 서버 상태 | TanStack Query | queryKey 팩토리 패턴 필수 |
| 전역 상태 | Zustand | 클라이언트 상태 전용 (인증 토큰 등) |
| API 호출 | ky v2 | `prefix` 옵션, state 객체 hook 패턴 |
| API 목업 | MSW | Service Worker, cookie 기반 refresh token |
| 차트 | Recharts | SVG 기반, ~45KB, 다크모드 친화적 |
| 빌드 | Vite | React + Tailwind + TanStack Router 플러그인 |

## 프로젝트 구조 (Feature 기반)

```
src/
├── main.tsx                     # 엔트리포인트 (MSW 초기화 + TanStack Router)
├── index.css                    # Tailwind v4 + @grannyshot/ui 스타일
├── routeTree.gen.ts             # TanStack Router 자동 생성 (수정 금지)
├── routes/
│   ├── __root.tsx               # 루트 레이아웃 (Providers, 인증 초기화)
│   ├── _authenticated.tsx       # 인증 가드 + AppLayout
│   ├── _authenticated/
│   │   ├── index.tsx            # 대시보드 (/)
│   │   └── users.tsx            # 데이터 테이블 (/users)
│   └── login.tsx                # 로그인 (/login)
├── features/                    # 기능별 모듈
│   ├── auth/
│   │   ├── api.ts               # auth API 함수
│   │   ├── store.ts             # Zustand (accessToken, initialize)
│   │   ├── queries.ts           # useAuthUser (TanStack Query)
│   │   └── keys.ts              # authKeys 팩토리
│   ├── dashboard/
│   │   ├── api.ts               # dashboard API 함수
│   │   ├── queries.ts           # useDashboardStats 등
│   │   └── keys.ts              # dashboardKeys 팩토리
│   └── users/
│       ├── api.ts               # users API 함수
│       ├── queries.ts           # useUsers 등
│       └── keys.ts              # userKeys 팩토리
├── components/                  # 공유 컴포넌트
│   ├── app-layout.tsx
│   ├── sidebar.tsx
│   ├── theme-toggle.tsx
│   └── stat-card.tsx
├── lib/                         # 공유 유틸리티
│   ├── api.ts                   # ky 인스턴스 (인증 인터셉터)
│   └── query-client.ts          # QueryClient 싱글톤
└── mocks/                       # MSW 목업 (dev 전용)
    ├── browser.ts
    └── handlers/
        ├── auth.ts
        ├── users.ts
        └── dashboard.ts
```

## 인증 설계

### JWT 플로우

```
로그인 → POST /auth/login
  → 응답: { accessToken } + Set-Cookie: refreshToken (httpOnly)
  → accessToken: Zustand 메모리 저장

새로고침 → initialize() → POST /auth/refresh
  → cookie 자동 전송 → 성공: 새 accessToken → 인증 복원
                      → 실패: /login으로 이동

API 호출 → Authorization: Bearer {accessToken}
  → 401 → refresh 시도 → 실패 시 로그아웃

로그아웃 → POST /auth/logout
  → cookie 삭제 + accessToken null
```

### 상태 분리

| 항목 | 저장소 | 이유 |
|------|--------|------|
| accessToken | Zustand (메모리) | XSS 방지, 새로고침 시 refresh로 복원 |
| 유저 정보 | TanStack Query | 서버 상태, GET /auth/me |
| refreshToken | httpOnly cookie | 브라우저 자동 관리, JS 접근 불가 |
| isAuthenticated | 파생값 | `accessToken !== null` (state 아님) |

## 구현 단계

### Step 1: 기반 세팅 (Router + Providers) ✅

Vite 기본 템플릿을 TanStack Router + 프로바이더 구조로 교체.

### Step 2: 인증 + 로그인 ✅

- MSW로 auth API 목업 (login, refresh, logout, me)
- Zustand auth store (accessToken 메모리, refresh 기반 인증 복원)
- TanStack Query로 유저 정보 조회 (useAuthUser)
- 로그인 페이지 (@grannyshot/ui 컴포넌트)
- 보호 라우트 가드 (_authenticated)

### Step 3: 사이드바 레이아웃 + 네비게이션 ✅

- 접이식 사이드바 (240px ↔ 64px, Tooltip 지원)
- AppLayout 쉘 (사이드바 + 헤더 Breadcrumb + 콘텐츠)
- 다크/라이트 테마 토글 (classList + localStorage)
- 로그아웃 버튼 + Avatar 유저 정보
- lucide-react 아이콘 사용

### Step 4: 대시보드 (통계 카드 + 차트) ✅

- features/dashboard/ 모듈 (api, queries, keys)
- 통계 카드 4개 (총 사용자, 활성, 매출, 전환율)
- Recharts 차트 (AreaChart, BarChart, PieChart)
- Select 기간 필터 (7일/30일/90일)
- MSW 핸들러 + Skeleton 로딩

### Step 5: 데이터 테이블 (사용자 관리) ✅

- features/users/ 모듈 (api, queries, keys, types)
- 100명 한국어 목업 데이터
- 검색 (디바운스 300ms), 역할 필터, 정렬, 페이지네이션
- URL search params로 상태 관리
- EmptyState, Skeleton 로딩

### Step 6: 폴리싱 ✅

- Toast 알림 (로그인 성공, 로그아웃)
- Alert 에러 상태 (대시보드, 사용자 관리)
- 다크모드 배경색/글자색 수정
- Tooltip placement: right
- space-y → flex gap (Tooltip 밀림 방지)

## 페이지별 컴포넌트 사용 매핑

| 페이지 | @grannyshot/ui 컴포넌트 |
|--------|------------------------|
| Root 레이아웃 | ToastProvider |
| 로그인 | Card, Field, Input, Button, Alert |
| 사이드바 | Button(ghost), Separator, Avatar, Tooltip |
| 헤더 | Breadcrumb, Button(ghost) |
| 대시보드 | Card, Badge, Tabs, Select, Skeleton |
| 사용자 테이블 | Table.*, Pagination, Input, Badge, Select, Avatar, EmptyState, Menu, Skeleton |
| 전역 | toast.* (imperative) |

## 주요 설계 결정

1. **Feature 기반 폴더 구조**: 도메인별로 api, queries, keys, store를 응집. 기능 추가/삭제가 디렉토리 단위로 가능
2. **JWT (Access + Refresh)**: accessToken 메모리, refreshToken httpOnly cookie. localStorage 미사용
3. **앱 시작 시 initialize**: refresh 기반 인증 복원. isAuthenticated는 파생값 (`accessToken !== null`)
4. **queryKey 팩토리 패턴**: 하드코딩 금지, `keys.ts`에서 중앙 관리
5. **MSW cookie 기반 목업**: 실제 백엔드(NestJS) 플로우와 동일하게 동작
6. **상태 분리**: 인증 토큰 → Zustand, 유저 정보 → TanStack Query, refresh token → cookie
7. **다크모드**: `<html class="dark">` + `--gs-*` CSS 변수. ThemeProvider 미사용, classList 직접 제어
8. **space-y 금지**: 동적 DOM(Tooltip 등) 포함 영역에서 `space-y` 대신 `flex gap` 사용
