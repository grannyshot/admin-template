---
name: tanstack-query
description: API 데이터 페칭, 서버 상태 캐싱, useQuery/useMutation 작성 시 호출. queryKey 설계, Optimistic Update, Prefetching이 필요할 때 참조.
targetLib: "@tanstack/react-query@5"
user-invocable: true
lastUpdated: 2026-03-29
---

# TanStack Query Skill - 프로젝트 서버 상태 규칙

> useQuery/useMutation 기본 사용법, Stale-While-Revalidate 개념 등은 생략.

## 프로젝트 규칙

- **queryKey 팩토리 패턴 필수** — `all`, `lists()`, `list(filters)`, `details()`, `detail(id)` 구조로 중앙 관리
- **queryKey 컨벤션**: `['users']`, `['users', { status }]`, `['users', userId]`, `['users', userId, 'posts']`
- **mutation 성공 시 반드시 캐시 무효화** — 생성은 `lists()`, 수정/삭제는 `all` 또는 정밀 지정

## 캐시 전략

| 데이터 유형 | staleTime | 예시 |
|------------|-----------|------|
| 거의 안 바뀜 | `Infinity` | 코드 테이블, 카테고리 |
| 가끔 바뀜 | `10~30분` | 사용자 프로필 |
| 자주 바뀜 | `1~5분` | 게시글 목록 |
| 실시간 | `0` + `refetchInterval` | 채팅, 알림 |

## QueryClient 권장 설정

| 옵션 | 권장값 | 이유 |
|------|--------|------|
| `staleTime` | `5분` | 짧으면 요청 과다 |
| `gcTime` | `30분` | staleTime보다 길어야 |
| `retry` | `1` | 네트워크 오류 대비 |
| `refetchOnWindowFocus` | `false` | 프로젝트 요구사항별 조정 |

## 금지 사항

- `useEffect`로 데이터 페칭 금지 → TanStack Query 사용
- queryKey 하드코딩 금지 → 팩토리 패턴
- `onSuccess`에서 `useState` 동기화 금지
- `queryFn`에서 에러 삼키는 try-catch 금지
- `cacheTime` 사용 금지 → v5부터 `gcTime`

## ⚠️ AI 함정 목록

- `enabled: false`인데 `refetchOnWindowFocus`가 true면 의도치 않은 fetch 발생
- `useQuery` 옵션에 v4 문법(`cacheTime`, `onSuccess` 콜백) 사용 → v5에서 변경/제거됨
- Optimistic Update에서 `onMutate` 반환값(rollback context)을 빼먹으면 롤백 불가

## 심화 참조

- `references/patterns.md` - queryKey 팩토리, Optimistic Update, Prefetching 코드 예시
