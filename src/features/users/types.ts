import type { ListParams } from '@/types/api'

export type User = {
  id: string
  name: string
  email: string
  role: '관리자' | '편집자' | '뷰어'
  status: '활성' | '비활성'
  createdAt: string
}

export type UserFilters = ListParams & {
  role: string
}
