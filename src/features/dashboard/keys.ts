export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
  charts: (period: string) => [...dashboardKeys.all, 'charts', period] as const,
}
