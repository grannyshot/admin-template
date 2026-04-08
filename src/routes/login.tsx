import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Input, Card, Field, Alert, toast } from '@grannyshot/ui'
import { useAuthStore, selectIsAuthenticated } from '@/features/auth/store'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    if (selectIsAuthenticated(useAuthStore.getState())) {
      throw redirect({ to: '/' })
    }
  },
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await login(email, password)
      toast.success('로그인 성공')
      await navigate({ to: '/' })
    } catch (err) {
      if (err instanceof Error) {
        try {
          const body = JSON.parse(
            (err as Error & { response?: Response }).response
              ? await (
                  err as Error & { response: Response }
                ).response.text()
              : '',
          ) as { message?: string }
          setError(body.message ?? '로그인에 실패했습니다')
        } catch {
          setError('로그인에 실패했습니다')
        }
      } else {
        setError('로그인에 실패했습니다')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-(--gs-bg-subtle)">
      <Card padding="lg" className="max-w-sm w-full">
        <h1 className="text-2xl font-bold text-center mb-6">관리자 로그인</h1>

        {error && (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="이메일" required>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>

          <Field label="비밀번호" required>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="w-full"
          >
            {loading ? '로그인 중...' : '로그인'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
