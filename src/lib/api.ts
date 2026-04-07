import ky from 'ky'
import { useAuthStore } from '@/stores/auth'

export const api = ky.create({
  prefix: '/api',
  hooks: {
    beforeRequest: [
      ({ request }) => {
        const { accessToken } = useAuthStore.getState()
        if (accessToken) {
          request.headers.set('Authorization', `Bearer ${accessToken}`)
        }
      },
    ],
    afterResponse: [
      async ({ response }) => {
        if (response.status === 401) {
          const { refresh, logout } = useAuthStore.getState()
          try {
            await refresh()
          } catch {
            await logout()
            window.location.href = '/login'
          }
        }
      },
    ],
  },
})
