import { create } from 'zustand'
import { loginApi, logoutApi, refreshApi } from '@/features/auth/api'

type AuthState = {
  accessToken: string | null
  isInitialized: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  accessToken: null,
  isInitialized: false,
  login: async (email: string, password: string) => {
    const data = await loginApi(email, password)
    set({ accessToken: data.accessToken })
  },
  logout: async () => {
    try {
      await logoutApi(get().accessToken)
    } catch {
      // ignore logout errors
    }
    set({ accessToken: null })
  },
  refresh: async () => {
    const data = await refreshApi()
    set({ accessToken: data.accessToken })
  },
  initialize: async () => {
    try {
      const data = await refreshApi()
      set({ accessToken: data.accessToken, isInitialized: true })
    } catch {
      set({ accessToken: null, isInitialized: true })
    }
  },
}))

export const selectIsAuthenticated = (state: AuthState) => state.accessToken !== null
