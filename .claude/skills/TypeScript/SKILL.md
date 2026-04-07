---
name: typescript
description: 복잡한 타입 설계, 제네릭 함수 작성, 유틸리티 타입 조합, 타입 가드 구현 시 호출. any/as 사용을 피하고 타입 안전한 코드를 작성할 때 참조.
user-invocable: true
lastUpdated: 2026-03-29
---

# TypeScript Skill - 프로젝트 타입 규칙

> 유틸리티 타입, 제네릭 기본 문법 등 공식 문서 수준 내용은 생략. 프로젝트 고유 규칙만 기술한다.

## 프로젝트 타입 규칙

- **변수는 추론, 함수 시그니처는 명시** — 파라미터와 반환 타입은 반드시 명시
- **유니언 > enum** — enum 금지. const object 또는 union literal 사용
- **interface vs type**: 객체 형태 → `interface`, 그 외(유니언/교차/함수/튜플) → `type`

## ⚠️ AI 함정 목록

- `as` 단언으로 타입 에러를 "해결"하면 런타임에 터짐 → 타입 가드나 설계 변경으로 해결
- `Partial<T>`로 업데이트 DTO를 만들면 빈 객체도 통과됨 → 최소 1개 필드 필수 조건 추가
- 유니언 타입에서 공통 필드만 접근 가능 → 판별 유니온(discriminated union)으로 설계
- `Record<string, T>`에서 없는 키 접근 시 undefined인데 타입은 T → `noUncheckedIndexedAccess` 권장

## 금지 사항

- `any` 사용 금지 → `unknown` + 타입 가드
- `as` 타입 단언 남용 금지 → 타입 가드 또는 설계 변경
- `@ts-ignore` 사용 금지 → 근본 원인 해결
- `@ts-expect-error` 남용 금지 → 테스트에서 의도적 에러 검증만 허용
- non-null assertion (`!`) 남용 금지 → `?.` 또는 타입 가드
- `enum` 사용 금지 → const object 또는 union literal
- 빈 인터페이스 `{}` 사용 금지 → `Record<string, never>` 또는 `unknown`

## 심화 참조

- `references/patterns.md` - Bad/Good 예시
- `references/generics.md` - 제네릭 패턴
- `references/type-guards.md` - 타입 가드, 판별 유니온
- `references/advanced-patterns.md` - 조건부/매핑/템플릿 리터럴 타입
