---
name: tailwindcss
description: Tailwind 클래스로 스타일링할 때 호출. 반응형 디자인, 다크 모드, CVA 패턴, cn() 유틸리티 적용 시 참조.
targetLib: "tailwindcss@3"
user-invocable: true
lastUpdated: 2026-03-29
---

# TailwindCSS Skill - 프로젝트 스타일링 규칙

> cn(), CVA 기본 사용법 등 라이브러리 문서 수준 내용은 생략. 프로젝트 고유 규칙만 기술한다.

## 프로젝트 규칙

- **cn() 유틸리티 필수** — `clsx` + `tailwind-merge` 조합. `lib/utils.ts`에 정의
- **클래스 정렬**: 레이아웃 → 크기 → 간격 → 타이포 → 색상 → 효과 순
- **긴 클래스는 cn()으로 관심사별 줄바꿈**
- **CVA 사용 기준**: variant 2개 이상이면 `cva`, 1개면 `cn()`으로 충분
- **v4 설정**: `tailwind.config.ts` 대신 CSS `@theme`으로 설정

## 금지 사항

- 인라인 `style={{}}` 금지
- 임의값(`w-[137px]`) 남용 금지 — 디자인 토큰 우선
- `@apply` 남용 금지 — 컴포넌트 추출 우선
- `!important` (`!p-4`) 사용 금지
- 커스텀 CSS 파일 남발 금지 — `globals.css` 외 추가하지 않음
- `transition-all` 금지 → 변경 속성만 명시 (`transition-colors` 등)
- **클래스 문자열 동적 생성 금지** — JIT가 감지 불가. 완전한 클래스명 사용

```typescript
// Bad — JIT 감지 불가
<div className={`bg-${color}-500`}>

// Good — 완전한 클래스명
const colorClasses = { blue: 'bg-blue-500', red: 'bg-red-500' } as const;
<div className={colorClasses[color]}>
```

## 심화 참조

- `references/responsive-dark.md` - 반응형, 다크 모드, @theme 커스텀
- `references/patterns-components.md` - 레이아웃/타이포 패턴, 컴포넌트 추출
- `references/transitions.md` - 트랜지션, prefers-reduced-motion
