import { http, HttpResponse } from 'msw'

export const authHandlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string }

    if (body.password === 'admin') {
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      headers.append('Set-Cookie', `refreshToken=mock-refresh-${Date.now()}; Path=/; SameSite=Lax; Max-Age=604800`)
      headers.append('Set-Cookie', `userEmail=${body.email}; Path=/; SameSite=Lax; Max-Age=604800`)

      return new HttpResponse(
        JSON.stringify({ accessToken: `mock-access-token-${Date.now()}` }),
        { status: 200, headers },
      )
    }

    return HttpResponse.json(
      { message: ['이메일 또는 비밀번호가 올바르지 않습니다'] },
      { status: 401 },
    )
  }),

  http.get('/api/auth/me', ({ request, cookies }) => {
    const authorization = request.headers.get('Authorization')

    if (!authorization) {
      return HttpResponse.json(
        { message: ['인증이 필요합니다'] },
        { status: 401 },
      )
    }

    const email = cookies['userEmail']

    return HttpResponse.json({
      email: email ?? 'unknown@email.com',
      name: email?.split('@')[0] ?? 'unknown',
    })
  }),

  http.post('/api/auth/refresh', ({ cookies }) => {
    if (!cookies['refreshToken']) {
      return HttpResponse.json(
        { message: ['인증이 만료되었습니다'] },
        { status: 401 },
      )
    }

    return HttpResponse.json({
      accessToken: `mock-refreshed-token-${Date.now()}`,
    })
  }),

  http.post('/api/auth/logout', () => {
    const headers = new Headers()
    headers.append('Set-Cookie', 'refreshToken=; Path=/; Max-Age=0')
    headers.append('Set-Cookie', 'userEmail=; Path=/; Max-Age=0')

    return new HttpResponse(null, { status: 200, headers })
  }),
]
