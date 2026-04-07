---
name: react
description: React 컴포넌트, 커스텀 훅, Props 설계, 렌더링 최적화 작업 시 호출. JSX/TSX 파일을 생성하거나 수정할 때 참조.
targetLib: "react@18"
user-invocable: true
lastUpdated: 2026-03-29
---

# React Skill - 프로젝트 React 규칙

> 함수형 컴포넌트, SRP, Props 최소화 등 일반 원칙은 생략. 프로젝트 고유 규칙만 기술한다.

## 프로젝트 규칙

- **Props 타입은 `type`으로 선언** (`interface` 아님)
- **`React.FC` 사용 금지** — Props를 직접 타이핑
- **컴포넌트 200줄 초과 시 분리**
- **Props 5개 초과 시 설계 재검토**
- **Props drilling 3단계 이상 시 Context 또는 상태 관리 라이브러리 사용**

## 금지 사항

- `any` 타입, 인라인 `style={{}}`, 클래스 컴포넌트 금지
- `useEffect` 의존성 배열 누락 금지
- `index.tsx`에 로직 작성 금지 (re-export만)
- 배열 index를 `key`로 사용 금지 (정적 리스트 제외)
- `useEffect` 내 상태 동기화 금지 → 파생값으로 처리
- 서버 상태를 `useState` + `useEffect`로 관리 금지 → 서버 상태 라이브러리 사용
- `<div onClick>`, `<span onClick>` 금지 → `<button>` 또는 `<a>`
- 아이콘 버튼에 `aria-label` 누락 금지
- `outline: none` 단독 사용 금지 → `focus-visible` 대체
- 입력 필드에 `onPaste` 차단 금지

## ⚠️ AI 함정 목록

- `useEffect` 의존성에 객체/배열 직접 → 매 렌더 재실행. useMemo로 안정화 또는 원시값 분해
- `useState` 초기값에 props → props 변경 시 반영 안 됨. key 변경 또는 useEffect 동기화
- `e.stopPropagation()` 누락 → 모달/드롭다운 외부 클릭 시 의도치 않은 동작
- `map` key에 index → 리스트 순서 변경 시 상태 꼬임. 고유 id 사용

## 심화 참조

- `references/state-hooks.md` - 상태 관리 + 커스텀 훅 패턴
- `references/rendering-patterns.md` - 렌더링 최적화 + 조건부 렌더링
- `references/a11y-ux.md` - Error Boundary + 접근성 + UX 패턴
