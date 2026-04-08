import { useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { Breadcrumb } from '@grannyshot/ui'
import { Sidebar } from '@/components/sidebar'
import { ThemeToggle } from '@/components/theme-toggle'
import { Menu } from 'lucide-react'
import { Button } from '@grannyshot/ui'

type AppLayoutProps = {
  children: React.ReactNode
}

const routeLabels: Record<string, string> = {
  '/': '대시보드',
  '/users': '사용자 관리',
}

export function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  })

  const currentLabel = routeLabels[pathname] ?? pathname

  return (
    <div className="flex h-screen overflow-hidden bg-(--gs-bg) text-(--gs-fg)">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-(--gs-border) px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed((v) => !v)}
              className="lg:hidden"
            >
              <Menu size={16} />
            </Button>

            <Breadcrumb.Root>
              <Breadcrumb.Item>
                <Breadcrumb.Link href="/">홈</Breadcrumb.Link>
              </Breadcrumb.Item>
              {pathname !== '/' && (
                <>
                  <Breadcrumb.Separator />
                  <Breadcrumb.Item>
                    <Breadcrumb.Link href={pathname}>
                      {currentLabel}
                    </Breadcrumb.Link>
                  </Breadcrumb.Item>
                </>
              )}
            </Breadcrumb.Root>
          </div>

          <ThemeToggle />
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
