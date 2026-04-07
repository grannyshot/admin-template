import { createFileRoute } from '@tanstack/react-router'
import { useAuthUser } from '@/features/auth/queries'

export const Route = createFileRoute('/_authenticated/')({
  component: DashboardPage,
})

function DashboardPage() {
  const { data: user, isLoading } = useAuthUser()

  if (isLoading) {
    return (
      <div className="p-8">
        <p className="text-gray-600 dark:text-gray-400">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">대시보드</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        안녕하세요, {user?.name}님!
      </p>
    </div>
  )
}
