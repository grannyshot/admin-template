import { useQuery } from '@tanstack/react-query'
import { userKeys } from '@/features/users/keys'
import { getUsers } from '@/features/users/api'
import type { UserFilters } from './types'

export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => getUsers(filters),
  })
}
