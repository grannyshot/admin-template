import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/users')({
  component: UsersPage,
})

function UsersPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">사용자 관리</h1>
      <p className="mt-2 text-(--gs-fg-muted)">준비 중...</p>
    </div>
  )
}
