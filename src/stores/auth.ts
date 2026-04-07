import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import ky from 'ky'

type User = {
  email: string
  name: string
}

type AuthState = {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  setAuth: (user: User, accessToken: string) => void
}

type LoginResponse = {
  accessToken: string
  user: User
}

type RefreshResponse = {
  accessToken: string
}

const apiBase = ky.create({ prefix: '/api' })

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      get isAuthenticated() {
        return get().user !== null
      },
      login: async (email: string, password: string) => {
        const data = await apiBase
          .post('auth/login', { json: { email, password } })
          .json<LoginResponse>()
        set({ user: data.user, accessToken: data.accessToken })
      },
      logout: async () => {
        try {
          const { accessToken } = get()
          await apiBase.post('auth/logout', {
            headers: accessToken
              ? { Authorization: `Bearer ${accessToken}` }
              : {},
          })
        } catch {
          // ignore logout errors
        }
        set({ user: null, accessToken: null })
      },
      refresh: async () => {
        const data = await apiBase
          .post('auth/refresh')
          .json<RefreshResponse>()
        set({ accessToken: data.accessToken })
      },
      setAuth: (user: User, accessToken: string) => {
        set({ user, accessToken })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
