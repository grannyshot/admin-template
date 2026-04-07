# Grannyshot Admin

`@grannyshot/ui` 디자인 시스템 기반 어드민 템플릿.

## 기술 스택

- **Framework**: React 19 + TypeScript + Vite
- **UI**: [@grannyshot/ui](https://ui.grannyshot.co.kr) (Tailwind CSS + Ark UI)
- **스타일링**: Tailwind CSS v4
- **라우팅**: TanStack Router (파일 기반)
- **서버 상태**: TanStack Query
- **전역 상태**: Zustand
- **API 호출**: ky v2
- **API 목업**: MSW (dev 환경)
- **차트**: Recharts

## 시작하기

```bash
# 의존성 설치
pnpm install

# 개발 서버
pnpm dev

# 빌드
pnpm build

# 프리뷰
pnpm preview
```

## 프로젝트 구조

```
src/
├── routes/                 # 페이지 라우트 (TanStack Router 파일 기반)
├── features/               # 기능별 모듈 (feature 기반 구조)
│   ├── auth/               # 인증 (api, store, queries, keys)
│   ├── dashboard/          # 대시보드 (예정)
│   └── users/              # 사용자 관리 (예정)
├── components/             # 공유 컴포넌트 (레이아웃, 네비게이션)
├── lib/                    # 공유 유틸리티 (API client, QueryClient)
├── mocks/                  # MSW 목업 핸들러 (dev 전용)
└── main.tsx                # 엔트리포인트
```

### Feature 모듈 구조

각 feature는 다음 파일들로 구성됩니다:

```
features/{도메인}/
├── api.ts          # API 요청 함수
├── queries.ts      # TanStack Query 훅
├── keys.ts         # queryKey 팩토리
├── store.ts        # Zustand store (필요 시)
└── types.ts        # 도메인 타입 (필요 시)
```

## 주요 페이지

- `/login` — 로그인
- `/` — 대시보드 (차트, 통계)
- `/users` — 사용자 관리 (데이터 테이블)

## 인증

- JWT 기반 (Access Token + Refresh Token)
- Access Token: 메모리 저장 (Zustand)
- Refresh Token: httpOnly cookie
- 앱 시작 시 refresh로 인증 복원, localStorage 미사용
- 목업 인증: 아무 이메일 + 비밀번호 `admin`

## 디자인 시스템

모든 UI 컴포넌트는 `@grannyshot/ui`에서 가져옵니다.

```tsx
import { Button, Input, Table, Card } from '@grannyshot/ui'
```

문서: https://ui.grannyshot.co.kr
