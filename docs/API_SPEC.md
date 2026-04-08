# API 인터페이스 스펙

백엔드 프레임워크(NestJS, Fastify, Spring 등)에 독립적인 표준 API 포맷.

## 공통 규칙

### 응답 포맷

단건 응답은 데이터를 직접 반환한다. 래퍼 없음.

```json
// 단건 (GET /api/auth/me)
{
  "email": "test@test.com",
  "name": "test"
}
```

### 페이지네이션 응답

리스트 응답은 `data` + `pagination` 구조.

```json
// 리스트 (GET /api/users)
{
  "data": [
    { "id": "001", "name": "김민수", ... }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### 에러 응답

```json
// 단일 에러
{
  "statusCode": 401,
  "message": ["이메일 또는 비밀번호가 올바르지 않습니다"],
  "code": "AUTH_INVALID_CREDENTIALS"
}

// 유효성 검증 에러 (여러 개)
{
  "statusCode": 400,
  "message": ["이메일 형식이 올바르지 않습니다", "비밀번호는 8자 이상이어야 합니다"],
  "code": "VALIDATION_ERROR"
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| statusCode | number | O | HTTP 상태 코드 |
| message | string[] | O | 에러 메시지 배열 (항상 배열, 유효성 검증 시 여러 개 가능) |
| code | string | X | 에러 식별 코드 (프론트에서 분기 처리용) |

### 검색/필터/정렬 쿼리 파라미터

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| page | number | 1 | 페이지 번호 |
| pageSize | number | 10 | 페이지당 항목 수 |
| search | string | "" | 검색어 (대상 필드는 엔드포인트별 정의) |
| sort | string | "" | 정렬 필드명 |
| order | "asc" \| "desc" | "asc" | 정렬 방향 |

추가 필터는 엔드포인트별 쿼리 파라미터로 전달.

```
GET /api/users?page=1&pageSize=10&search=김&sort=name&order=asc&role=관리자
```

---

## 인증 API

### POST /api/auth/login

로그인.

**Request Body:**
```json
{
  "email": "test@test.com",
  "password": "admin"
}
```

**Response 200:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

+ `Set-Cookie: refreshToken=...; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`

**Response 401:**
```json
{
  "statusCode": 401,
  "message": ["이메일 또는 비밀번호가 올바르지 않습니다"],
  "code": "AUTH_INVALID_CREDENTIALS"
}
```

### POST /api/auth/refresh

토큰 갱신. refreshToken cookie 자동 전송.

**Request:** 별도 body 없음 (cookie로 인증)

**Response 200:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response 401:**
```json
{
  "statusCode": 401,
  "message": ["인증이 만료되었습니다"],
  "code": "AUTH_TOKEN_EXPIRED"
}
```

### POST /api/auth/logout

로그아웃. refreshToken cookie 삭제.

**Response 200:** 빈 응답

+ `Set-Cookie: refreshToken=; Path=/; HttpOnly; Max-Age=0`

### GET /api/auth/me

현재 로그인한 유저 정보.

**Headers:** `Authorization: Bearer {accessToken}`

**Response 200:**
```json
{
  "email": "test@test.com",
  "name": "test"
}
```

**Response 401:**
```json
{
  "statusCode": 401,
  "message": ["인증이 필요합니다"],
  "code": "AUTH_REQUIRED"
}
```

---

## 대시보드 API

### GET /api/dashboard/stats

대시보드 통계 카드 데이터.

**Headers:** `Authorization: Bearer {accessToken}`

**Response 200:**
```json
{
  "stats": [
    {
      "title": "총 사용자",
      "value": "12,345",
      "change": 12.5,
      "changeLabel": "전월 대비"
    }
  ]
}
```

### GET /api/dashboard/charts?period=7d

대시보드 차트 데이터.

**Query Parameters:**

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| period | "7d" \| "30d" \| "90d" | "7d" | 기간 |

**Response 200:**
```json
{
  "daily": [
    { "name": "4/1", "value": 3200 }
  ],
  "monthly": [
    { "name": "1월", "value": 1200 }
  ],
  "category": [
    { "name": "전자기기", "value": 15000000 }
  ]
}
```

---

## 사용자 API

### GET /api/users

사용자 목록 (페이지네이션).

**Headers:** `Authorization: Bearer {accessToken}`

**Query Parameters:**

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| page | number | 1 | 페이지 번호 |
| pageSize | number | 10 | 페이지당 항목 수 |
| search | string | "" | 이름 또는 이메일 검색 |
| role | string | "" | 역할 필터 (관리자, 편집자, 뷰어) |
| sort | string | "" | 정렬 필드 (name, email, createdAt) |
| order | "asc" \| "desc" | "asc" | 정렬 방향 |

**Response 200:**
```json
{
  "data": [
    {
      "id": "001",
      "name": "김민수",
      "email": "kim.minsu1@example.com",
      "role": "관리자",
      "status": "활성",
      "createdAt": "2025-08-15T09:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### POST /api/users (예정)

사용자 생성.

### PATCH /api/users/:id (예정)

사용자 수정.

### DELETE /api/users/:id (예정)

사용자 삭제.

---

## TypeScript 타입 (프론트엔드)

공통 타입은 `src/types/api.ts`에 정의.

```ts
// 페이지네이션 응답
type PaginatedResponse<T> = {
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

// 검색/필터/정렬 쿼리
type ListParams = {
  page: number
  pageSize: number
  search?: string
  sort?: string
  order?: 'asc' | 'desc'
}

// 에러 응답 (message는 항상 배열)
type ApiError = {
  statusCode: number
  message: string[]
  code?: string
}
```

도메인별 타입은 `src/features/{도메인}/types.ts`에 정의.
