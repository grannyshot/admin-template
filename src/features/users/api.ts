import { api } from '@/lib/api'
import type { PaginatedResponse } from '@/types/api'
import type { User, UserFilters } from './types'

export async function getUsers(filters: UserFilters) {
  const searchParams: Record<string, string | number> = {
    page: filters.page,
    pageSize: filters.pageSize,
  }
  if (filters.search) searchParams.search = filters.search
  if (filters.role) searchParams.role = filters.role
  if (filters.sort) searchParams.sort = filters.sort
  if (filters.order) searchParams.order = filters.order

  return api.get('users', { searchParams }).json<PaginatedResponse<User>>()
}
