import ky from 'ky'

type LoginResponse = {
  accessToken: string
}

type RefreshResponse = {
  accessToken: string
}

const authApi = ky.create({ prefix: '/api', credentials: 'include' })

export async function loginApi(email: string, password: string) {
  return authApi
    .post('auth/login', { json: { email, password } })
    .json<LoginResponse>()
}

export async function logoutApi(accessToken: string | null) {
  return authApi.post('auth/logout', {
    headers: accessToken
      ? { Authorization: `Bearer ${accessToken}` }
      : {},
  })
}

export async function refreshApi() {
  return authApi.post('auth/refresh').json<RefreshResponse>()
}
