import { Link, useNavigate } from '@tanstack/react-router'
import { Avatar, Button, Separator, Tooltip, toast } from '@grannyshot/ui'
import { cn } from '@grannyshot/ui/utils'
import { useAuthUser } from '@/features/auth/queries'
import { useAuthStore } from '@/features/auth/store'
import {
  Home,
  Users,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react'

type SidebarProps = {
  collapsed: boolean
  onToggle: () => void
}

const navItems = [
  { to: '/' as const, label: '대시보드', icon: Home },
  { to: '/users' as const, label: '사용자 관리', icon: Users },
]

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { data: user } = useAuthUser()
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.info('로그아웃 되었습니다')
    await navigate({ to: '/login' })
  }

  return (
    <aside
      className={cn(
        'flex h-screen flex-col border-r overflow-hidden transition-all duration-200',
        'border-(--gs-border) bg-(--gs-bg)',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      {/* Logo / App name */}
      <div className="flex h-14 items-center gap-2 border-b border-(--gs-border) px-4">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-(--gs-bg-inverse) text-sm font-bold text-(--gs-fg-inverse)">
          G
        </div>
        {!collapsed && (
          <span className="truncate text-sm font-semibold">
            Grannyshot Admin
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 p-2">
        {navItems.map((item) => {
          const linkContent = (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === '/' }}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-(--gs-fg-muted) transition-colors hover:bg-(--gs-bg-subtle)',
                collapsed && 'justify-center px-0',
              )}
              activeProps={{
                className:
                  'bg-(--gs-bg-muted) text-(--gs-fg) font-semibold hover:bg-(--gs-bg-muted)',
              }}
            >
              <item.icon size={20} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )

          if (collapsed) {
            return (
              <Tooltip key={item.to} content={item.label} openDelay={0} positioning={{ placement: 'right' }}>
                {linkContent}
              </Tooltip>
            )
          }

          return linkContent
        })}
      </nav>

      {/* Bottom section */}
      <div className="mt-auto">
        <Separator />
        <div className="flex flex-col gap-2 p-2">
          {/* User info */}
          <div
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2',
              collapsed && 'justify-center px-0',
            )}
          >
            <Avatar size="sm" name={user?.name ?? ''} />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-(--gs-fg)">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-(--gs-fg-subtle)">
                  {user?.email}
                </p>
              </div>
            )}
          </div>

          {/* Logout button */}
          {collapsed ? (
            <Tooltip content="로그아웃" openDelay={0} positioning={{ placement: 'right' }}>
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center rounded-md px-3 py-2 text-sm font-medium text-(--gs-fg-muted) transition-colors hover:bg-(--gs-bg-subtle)"
              >
                <LogOut size={16} />
              </button>
            </Tooltip>
          ) : (
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-(--gs-fg-muted) transition-colors hover:bg-(--gs-bg-subtle)"
            >
              <LogOut size={16} />
              <span>로그아웃</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <div className="border-t border-(--gs-border) p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className={cn('w-full', collapsed ? 'justify-center' : 'justify-end')}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </Button>
      </div>
    </aside>
  )
}
