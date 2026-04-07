import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { useAuthStore, selectIsAuthenticated } from '@/features/auth/store'
import { AppLayout } from '@/components/app-layout'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    if (!selectIsAuthenticated(useAuthStore.getState())) {
      throw redirect({ to: '/login' })
    }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
