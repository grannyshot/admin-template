import { createRootRoute, Outlet } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider, ToastProvider } from '@grannyshot/ui'
import { queryClient } from '@/lib/query-client'
import { useAuthStore } from '@/features/auth/store'

export const Route = createRootRoute({
  beforeLoad: async () => {
    const { isInitialized, initialize } = useAuthStore.getState()
    if (!isInitialized) {
      await initialize()
    }
  },
  component: RootLayout,
})

function RootLayout() {
  return (
    <ThemeProvider defaultTheme="system">
      <QueryClientProvider client={queryClient}>
        <ToastProvider />
        <Outlet />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
