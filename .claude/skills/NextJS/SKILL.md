---
name: nextjs
description: Next.js App Router 프로젝트에서 페이지, 레이아웃, Route Handler, Server Actions, Middleware를 구현할 때 호출. 'use client' 판단이 필요할 때도 참조.
targetLib: "next@14"
user-invocable: true
lastUpdated: 2026-03-29
---

# Next.js Skill - 프로젝트 App Router 규칙

> 예약 파일명, Server/Client 구분 기본 개념 등 공식 문서 수준 내용은 생략.

## 프로젝트 규칙

- **`'use client'` 경계를 최대한 하위로** — 페이지 전체를 Client Component로 만들지 않음
- **`page.tsx`에 `'use client'` 직접 선언 금지** — 클라이언트 로직은 하위 컴포넌트로 분리
- **Server Action 파일명**: `camelCase.ts` (예: `actions/createUser.ts`)
- **Private Folder**: `_components`, `_lib` 접두사

## 금지 사항

- Client Component에서 무거운 데이터 페칭 금지
- Pages Router 패턴 사용 금지 (`getServerSideProps`, `_app.tsx` 등)
- Server Component에서 `useState`/`useEffect` 사용 금지
- `<img>` 직접 사용 금지 → `next/image`
- 외부 폰트 `<link>` 로드 금지 → `next/font`
- Server Component에서 `router.push()` 금지 → `redirect()`
- API Route에서 비즈니스 로직 직접 구현 금지 → 서비스 레이어 분리

## ⚠️ AI 함정 목록

- Server Component에서 `useState`/`useEffect` → 빌드 에러. `'use client'` 필요
- `'use client'`를 페이지 최상단에 넣으면 하위 전체가 Client → 필요한 컴포넌트만 분리
- `fetch`에 `cache: 'no-store'` 빠뜨리면 정적 빌드 시 데이터 고정됨
- Server Actions에서 `redirect()`를 try-catch 안에서 호출하면 동작 안 함 → try 밖에서 호출

## 심화 참조

- `references/data-fetching.md` - Server Component fetch, Revalidation, Route Handlers
- `references/middleware-actions.md` - Middleware, Server Actions
- `references/optimization.md` - Metadata, Route Groups, Parallel/Intercepting Routes, Image/Font
