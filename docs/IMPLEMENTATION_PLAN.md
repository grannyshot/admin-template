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
| 서버 상태 | TanStack Query | API 캐싱, 리트라이, 에러 핸들링 |
| 전역 상태 | Zustand | 클라이언트 상태 전용 (persist 미들웨어) |
| API 호출 | ky | fetch 래퍼, 인터셉터/타임아웃 |
| 차트 | Recharts | SVG 기반, ~45KB, 다크모드 친화적 |
| 빌드 | Vite | React + Tailwind + TanStack Router 플러그인 |

## 프로젝트 구조

```
src/
├── main.tsx                    # 엔트리포인트 (TanStack Router)
├── index.css                   # Tailwind v4 + @grannyshot/ui 스타일
├── routeTree.gen.ts            # TanStack Router 자동 생성 (수정 금지)
├── routes/
│   ├── __root.tsx              # 루트 레이아웃 (Providers)
│   ├── _authenticated.tsx      # 인증 가드 + AppLayout
│   ├── _authenticated/
│   │   ├── index.tsx           # 대시보드 (/)
│   │   └── users.tsx           # 데이터 테이블 (/users)
│   └── login.tsx               # 로그인 (/login)
├── components/
│   ├── app-layout.tsx          # 사이드바 + 헤더 + 콘텐츠 쉘
│   ├── sidebar.tsx             # 접이식 사이드바 네비게이션
│   ├── theme-toggle.tsx        # 다크/라이트 토글
│   └── stat-card.tsx           # 대시보드 통계 카드
├── stores/
│   └── auth.ts                 # Zustand 인증 스토어
├── lib/
│   ├── api.ts                  # ky 인스턴스
│   └── query-client.ts         # QueryClient 싱글톤
├── mocks/
│   ├── users.ts                # 100명 목업 사용자 데이터
│   └── dashboard.ts            # 통계/차트 목업 데이터
└── types/
    └── index.ts                # 공유 타입 정의
```

## 구현 단계

### Step 1: 기반 세팅 (Router + Providers)

Vite 기본 템플릿을 TanStack Router + 프로바이더 구조로 교체한다.

| 파일 | 작업 |
|------|------|
| `vite.config.ts` | tanstackRouter 플러그인 추가 (react 플러그인 앞에) |
| `src/index.css` | Tailwind v4 + @grannyshot/ui 스타일 import |
| `src/lib/query-client.ts` | QueryClient 싱글톤 생성 |
| `src/routes/__root.tsx` | ThemeProvider, ToastProvider, QueryClientProvider + Outlet |
| `src/main.tsx` | TanStack Router 엔트리로 재작성 |
| `src/App.tsx`, `src/App.css` | 삭제 |

**검증**: `pnpm dev` 실행 → 빈 페이지, 콘솔 에러 없음, routeTree.gen.ts 자동 생성

---

### Step 2: 인증 스토어 + 로그인 페이지

Zustand로 인증 상태를 관리하고, 로그인 페이지와 보호 라우트 가드를 구현한다.

| 파일 | 작업 |
|------|------|
| `src/stores/auth.ts` | Zustand store (persist 미들웨어, localStorage) |
| `src/routes/login.tsx` | 로그인 폼 페이지 |
| `src/routes/_authenticated.tsx` | beforeLoad에서 인증 체크 → /login 리다이렉트 |

**인증 로직**: 아무 이메일 + 비밀번호 `admin` → 로그인 성공 (목업)

**사용 컴포넌트**: Card, Field, Input, Button, Alert

**검증**:
- `/login` 접속 → 폼 표시
- 로그인 성공 → `/`로 이동
- `/` 미인증 접속 → `/login`으로 리다이렉트
- 새로고침 후 로그인 상태 유지 (localStorage)

---

### Step 3: 사이드바 레이아웃 + 네비게이션

인증된 페이지에 접이식 사이드바와 헤더 레이아웃을 적용한다.

| 파일 | 작업 |
|------|------|
| `src/components/sidebar.tsx` | 접이식 사이드바 (대시보드, 사용자 관리 메뉴) |
| `src/components/theme-toggle.tsx` | 다크/라이트 토글 버튼 |
| `src/components/app-layout.tsx` | 사이드바 + 헤더 + 콘텐츠 영역 쉘 |
| `src/routes/_authenticated.tsx` | Outlet을 AppLayout으로 감싸기 |

**사이드바 기능**:
- 240px ↔ 64px 접이식 (아이콘 전용 모드)
- 현재 라우트 하이라이트 (TanStack Router Link active props)
- 하단: 사용자 Avatar + 이름 + 로그아웃 버튼

**사용 컴포넌트**: Button(ghost), Separator, Avatar, Tooltip, Breadcrumb

**검증**: 로그인 → 사이드바 표시 → 메뉴 클릭 URL 변경 → 접기/펼치기 → 테마 토글 → 로그아웃

---

### Step 4: 대시보드 (통계 카드 + 차트)

메인 대시보드 페이지에 통계 카드 4개와 Recharts 차트를 구현한다.

| 파일 | 작업 |
|------|------|
| `src/mocks/dashboard.ts` | 통계 + 차트 목업 데이터 |
| `src/components/stat-card.tsx` | Card + Badge 조합 통계 카드 컴포넌트 |
| `src/routes/_authenticated/index.tsx` | 대시보드 페이지 |

**레이아웃**:
- 상단: 통계 카드 4개 (grid-cols-4) — 총 사용자, 활성 사용자, 매출, 성장률
- 하단: Tabs로 차트 전환
  - AreaChart: 일별 활성 사용자
  - BarChart: 월별 가입자
  - PieChart: 카테고리별 매출 비율
- Select 기간 필터: 최근 7일 / 30일 / 90일

**사용 컴포넌트**: Card, Badge, Tabs, Select, Skeleton

**검증**: 통계 카드 표시 → 탭 전환 → 기간 필터 → 다크모드 차트 가독성

---

### Step 5: 데이터 테이블 (사용자 관리)

검색, 필터, 정렬, 페이지네이션이 포함된 데이터 테이블 페이지를 구현한다.

| 파일 | 작업 |
|------|------|
| `src/types/index.ts` | User, PaginatedResponse 타입 정의 |
| `src/mocks/users.ts` | 100명 목업 + 페이지네이션/검색/정렬 함수 |
| `src/routes/_authenticated/users.tsx` | 데이터 테이블 페이지 |

**테이블 기능**:
- 검색: Input (이름/이메일 검색)
- 필터: Select (역할 — 전체/관리자/편집자/뷰어)
- 정렬: 헤더 클릭 (이름, 이메일, 가입일)
- 페이지네이션: 10개씩, Pagination 컴포넌트
- 빈 상태: EmptyState 컴포넌트
- URL search params로 상태 저장 (새로고침/북마크 유지)

**사용 컴포넌트**: Table.*, Pagination, Input, Badge, Select, Avatar, EmptyState, Menu

**검증**: 테이블 표시 → 검색 → 역할 필터 → 정렬 → 페이지 이동 → URL 반영 → 새로고침 유지

---

### Step 6: API 클라이언트 + TanStack Query 통합

ky 인스턴스를 세팅하고, 기존 페이지를 useQuery로 리팩터링한다. 로딩/에러 상태와 Toast 알림을 추가한다.

| 파일 | 작업 |
|------|------|
| `src/lib/api.ts` | ky 인스턴스 (baseURL, auth 인터셉터) |
| 대시보드/유저 라우트 | useQuery 리팩터, Skeleton 로딩, Alert 에러 |
| 로그인/로그아웃 | toast.success/error/info 알림 추가 |

**검증**: 새로고침 → Skeleton 로딩 → 데이터 표시 → 로그인/아웃 Toast 표시

---

## 페이지별 컴포넌트 사용 매핑

| 페이지 | @grannyshot/ui 컴포넌트 |
|--------|------------------------|
| Root 레이아웃 | ThemeProvider, ToastProvider |
| 로그인 | Card, Field, Input, Button, Alert |
| 사이드바 | Button(ghost), Separator, Avatar, Tooltip |
| 헤더 | Breadcrumb, Button(ghost) |
| 대시보드 | Card, Badge, Tabs, Select, Skeleton |
| 사용자 테이블 | Table.*, Pagination, Input, Badge, Select, Avatar, EmptyState, Menu, Skeleton |
| 전역 | toast.* (imperative) |

## 주요 설계 결정

1. **Pathless layout route (`_authenticated`)**: TanStack Router 관용 패턴. beforeLoad에서 Zustand store 동기 접근으로 인증 체크
2. **URL search params for table state**: 테이블 페이지/검색/정렬 상태를 URL에 저장하여 새로고침/북마크 지원
3. **Zustand persist middleware**: localStorage 기반 인증 상태 유지, 별도 백엔드 세션 불필요
4. **Recharts**: SVG 기반, 다크모드 색상 전환 용이, ResponsiveContainer로 리사이즈 대응
