import { Card, Badge } from '@grannyshot/ui'
import { TrendingUp, TrendingDown } from 'lucide-react'

type StatCardProps = {
  title: string
  value: string
  change: number
  changeLabel: string
}

export function StatCard({ title, value, change, changeLabel }: StatCardProps) {
  const isPositive = change >= 0

  return (
    <Card padding="md">
      <p className="text-sm text-(--gs-fg-muted)">{title}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <div className="mt-2 flex items-center gap-1.5">
        <Badge variant={isPositive ? 'success' : 'error'} size="sm">
          <span className="inline-flex items-center gap-1">
            {isPositive ? (
              <TrendingUp className="size-3" />
            ) : (
              <TrendingDown className="size-3" />
            )}
            {isPositive ? '+' : ''}
            {change}%
          </span>
        </Badge>
        <span className="text-xs text-(--gs-fg-muted)">{changeLabel}</span>
      </div>
    </Card>
  )
}
