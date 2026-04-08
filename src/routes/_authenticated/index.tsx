import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Card, Tabs, Select, Skeleton, Alert, createListCollection } from '@grannyshot/ui'
import { useAuthUser } from '@/features/auth/queries'
import { useDashboardStats, useDashboardCharts } from '@/features/dashboard/queries'
import { StatCard } from '@/components/stat-card'

export const Route = createFileRoute('/_authenticated/')({
  component: DashboardPage,
})

const periodCollection = createListCollection({
  items: [
    { label: '최근 7일', value: '7d' },
    { label: '최근 30일', value: '30d' },
    { label: '최근 90일', value: '90d' },
  ],
})

const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#a855f7']

function DashboardPage() {
  const [period, setPeriod] = useState('7d')
  const { data: user } = useAuthUser()
  const { data: statsData, isLoading: statsLoading, error: statsError } = useDashboardStats()
  const { data: chartsData, isLoading: chartsLoading, error: chartsError } = useDashboardCharts(period)

  return (
    <div className="space-y-6 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">대시보드</h1>
          {user && (
            <p className="mt-1 text-sm text-(--gs-fg-muted)">
              안녕하세요, {user.name}님!
            </p>
          )}
        </div>
        <Select
          collection={periodCollection}
          size="sm"
          placeholder="기간 선택"
          value={[period]}
          onValueChange={(details) => {
            const selected = details.value[0]
            if (selected) setPeriod(selected)
          }}
          className="w-40"
        />
      </div>

      {/* Stats Grid */}
      {statsError && (
        <Alert variant="error">통계 데이터를 불러오는데 실패했습니다.</Alert>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} padding="md">
                <Skeleton variant="text" className="h-4 w-20" />
                <Skeleton variant="text" className="mt-2 h-8 w-32" />
                <Skeleton variant="text" className="mt-2 h-5 w-28" />
              </Card>
            ))
          : statsData?.stats.map((stat) => (
              <StatCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                change={stat.change}
                changeLabel={stat.changeLabel}
              />
            ))}
      </div>

      {/* Charts */}
      {chartsError && (
        <Alert variant="error">차트 데이터를 불러오는데 실패했습니다.</Alert>
      )}
      <Card padding="lg">
        {chartsLoading ? (
          <div className="space-y-4">
            <Skeleton variant="text" className="h-6 w-48" />
            <Skeleton variant="rectangular" className="h-80 w-full" />
          </div>
        ) : (
          <Tabs.Root defaultValue="daily" variant="line">
            <Tabs.List>
              <Tabs.Trigger value="daily">일별 활성</Tabs.Trigger>
              <Tabs.Trigger value="monthly">월별 가입</Tabs.Trigger>
              <Tabs.Trigger value="category">매출 비율</Tabs.Trigger>
              <Tabs.Indicator />
            </Tabs.List>

            <Tabs.Content value="daily" className="pt-6">
              <ResponsiveContainer width="100%" height={360}>
                <AreaChart data={chartsData?.daily}>
                  <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    name="활성 사용자"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#areaGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Tabs.Content>

            <Tabs.Content value="monthly" className="pt-6">
              <ResponsiveContainer width="100%" height={360}>
                <BarChart data={chartsData?.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    name="가입자 수"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Tabs.Content>

            <Tabs.Content value="category" className="pt-6">
              <ResponsiveContainer width="100%" height={360}>
                <PieChart>
                  <Tooltip
                    formatter={(val: number) =>
                      `₩${val.toLocaleString()}`
                    }
                  />
                  <Legend />
                  <Pie
                    data={chartsData?.category}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={130}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(1)}%`
                    }
                  >
                    {chartsData?.category.map((_, index) => (
                      <Cell
                        key={index}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </Tabs.Content>
          </Tabs.Root>
        )}
      </Card>
    </div>
  )
}
