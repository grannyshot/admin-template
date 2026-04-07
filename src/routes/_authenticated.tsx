import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { useAuthStore, selectIsAuthenticated } from '@/features/auth/store'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    if (!selectIsAuthenticated(useAuthStore.getState())) {
      throw redirect({ to: '/login' })
    }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  return <Outlet />
}
