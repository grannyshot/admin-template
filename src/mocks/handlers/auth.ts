import { http, HttpResponse } from 'msw'

export const authHandlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string }

    if (body.password === 'admin') {
      return HttpResponse.json({
        accessToken: `mock-access-token-${Date.now()}`,
        user: {
          email: body.email,
          name: body.email.split('@')[0],
        },
      })
    }

    return HttpResponse.json(
      { message: '이메일 또는 비밀번호가 올바르지 않습니다' },
      { status: 401 },
    )
  }),

  http.post('/api/auth/refresh', () => {
    return HttpResponse.json({
      accessToken: `mock-refreshed-token-${Date.now()}`,
    })
  }),

  http.post('/api/auth/logout', () => {
    return new HttpResponse(null, { status: 200 })
  }),
]
