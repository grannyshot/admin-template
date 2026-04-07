import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { authKeys } from '@/features/auth/keys'
import { useAuthStore, selectIsAuthenticated } from '@/features/auth/store'

type User = {
  email: string
  name: string
}

export function useAuthUser() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: () => api.get('auth/me').json<User>(),
    enabled: isAuthenticated,
  })
}
