import { http, HttpResponse } from 'msw'

export const dashboardHandlers = [
  http.get('/api/dashboard/stats', () => {
    return HttpResponse.json({
      stats: [
        {
          title: '총 사용자',
          value: '12,345',
          change: 12.5,
          changeLabel: '전월 대비',
        },
        {
          title: '활성 사용자',
          value: '8,901',
          change: 5.2,
          changeLabel: '전월 대비',
        },
        {
          title: '월 매출',
          value: '₩45,678,000',
          change: -2.1,
          changeLabel: '전월 대비',
        },
        {
          title: '전환율',
          value: '3.2%',
          change: 0.8,
          changeLabel: '전월 대비',
        },
      ],
    })
  }),

  http.get('/api/dashboard/charts', ({ request }) => {
    const url = new URL(request.url)
    const period = url.searchParams.get('period') ?? '7d'

    const dailyDataMap: Record<string, { name: string; value: number }[]> = {
      '7d': [
        { name: '4/1', value: 3200 },
        { name: '4/2', value: 3580 },
        { name: '4/3', value: 3100 },
        { name: '4/4', value: 3890 },
        { name: '4/5', value: 4200 },
        { name: '4/6', value: 3750 },
        { name: '4/7', value: 4100 },
      ],
      '30d': Array.from({ length: 30 }, (_, i) => ({
        name: `3/${i + 1}`,
        value: Math.floor(2800 + Math.random() * 2000),
      })),
      '90d': Array.from({ length: 90 }, (_, i) => {
        const day = (i % 28) + 1
        const month = Math.floor(i / 30) + 1
        return {
          name: `${month}/${day}`,
          value: Math.floor(2500 + Math.random() * 2500),
        }
      }),
    }

    const monthly = [
      { name: '5월', value: 820 },
      { name: '6월', value: 932 },
      { name: '7월', value: 1105 },
      { name: '8월', value: 990 },
      { name: '9월', value: 1230 },
      { name: '10월', value: 1150 },
      { name: '11월', value: 1380 },
      { name: '12월', value: 1210 },
      { name: '1월', value: 1450 },
      { name: '2월', value: 1320 },
      { name: '3월', value: 1580 },
      { name: '4월', value: 1690 },
    ]

    const category = [
      { name: '전자기기', value: 15200000 },
      { name: '의류', value: 12800000 },
      { name: '식품', value: 8900000 },
      { name: '도서', value: 5400000 },
      { name: '생활용품', value: 3378000 },
    ]

    return HttpResponse.json({
      daily: dailyDataMap[period] ?? dailyDataMap['7d'],
      monthly,
      category,
    })
  }),
]
