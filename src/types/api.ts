/**
 * 공통 API 응답/요청 타입
 * 백엔드 프레임워크에 독립적인 표준 포맷
 */

// ──────────────────────────────────────
// 페이지네이션
// ──────────────────────────────────────

export type Pagination = {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export type PaginatedResponse<T> = {
  data: T[]
  pagination: Pagination
}

// ──────────────────────────────────────
// 검색/필터/정렬 쿼리
// ──────────────────────────────────────

export type SortOrder = 'asc' | 'desc'

export type PaginationParams = {
  page: number
  pageSize: number
}

export type SortParams = {
  sort: string
  order: SortOrder
}

export type SearchParams = {
  search: string
}

export type ListParams = PaginationParams & Partial<SortParams> & Partial<SearchParams>

// ──────────────────────────────────────
// 에러 응답
// ──────────────────────────────────────

export type ApiError = {
  statusCode: number
  message: string[]
  code?: string
}
