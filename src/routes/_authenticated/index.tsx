import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/')({
  component: DashboardPage,
})

function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">대시보드</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">로그인 성공!</p>
    </div>
  )
}
