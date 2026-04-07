# Grannyshot Admin

`@grannyshot/ui` 디자인 시스템 기반 어드민 템플릿.

## 기술 스택

- **Framework**: React 19 + TypeScript + Vite
- **UI**: [@grannyshot/ui](https://ui.grannyshot.co.kr) (Tailwind CSS + Ark UI)
- **스타일링**: Tailwind CSS v4
- **라우팅**: TanStack Router
- **서버 상태**: TanStack Query
- **전역 상태**: Zustand
- **API 호출**: ky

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
├── routes/          # 페이지 라우트 (TanStack Router 파일 기반)
├── components/      # 공유 컴포넌트 (레이아웃, 네비게이션)
├── features/        # 기능별 모듈
├── lib/             # API client, query client 등
├── stores/          # Zustand stores
├── types/           # 공유 타입 정의
└── main.tsx         # 엔트리포인트
```

## 주요 페이지

- `/login` — 로그인
- `/` — 대시보드 (차트, 통계)
- `/data` — 데이터 테이블

## 디자인 시스템

모든 UI 컴포넌트는 `@grannyshot/ui`에서 가져옵니다.

```tsx
import { Button, Input, Table, Card } from '@grannyshot/ui'
```

문서: https://ui.grannyshot.co.kr
