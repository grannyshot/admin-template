import { api } from '@/lib/api'

export type StatItem = {
  title: string
  value: string
  change: number
  changeLabel: string
}

export type DashboardStats = {
  stats: StatItem[]
}

export type ChartDataPoint = {
  name: string
  value: number
}

export type DashboardCharts = {
  daily: ChartDataPoint[]
  monthly: ChartDataPoint[]
  category: ChartDataPoint[]
}

export async function getDashboardStats() {
  return api.get('dashboard/stats').json<DashboardStats>()
}

export async function getDashboardCharts(period: string) {
  return api.get('dashboard/charts', { searchParams: { period } }).json<DashboardCharts>()
}
