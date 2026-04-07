export type User = {
  id: string
  name: string
  email: string
  role: '관리자' | '편집자' | '뷰어'
  status: '활성' | '비활성'
  createdAt: string
}

export type UserFilters = {
  page: number
  pageSize: number
  search: string
  role: string
  sort: string
  order: 'asc' | 'desc'
}

export type PaginatedResponse<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
}
