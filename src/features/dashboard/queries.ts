import { useQuery } from '@tanstack/react-query'
import { dashboardKeys } from '@/features/dashboard/keys'
import { getDashboardStats, getDashboardCharts } from '@/features/dashboard/api'

export function useDashboardStats() {
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn: getDashboardStats,
  })
}

export function useDashboardCharts(period: string) {
  return useQuery({
    queryKey: dashboardKeys.charts(period),
    queryFn: () => getDashboardCharts(period),
  })
}
