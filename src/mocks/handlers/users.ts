import { http, HttpResponse } from 'msw'
import type { User } from '@/features/users/types'

const lastNames = [
  '김', '이', '박', '정', '최', '조', '강', '윤', '장', '임',
  '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍',
]

const firstNames = [
  '민수', '영희', '지현', '대한', '수진', '현우', '미영', '준호', '은지', '성민',
  '지원', '태영', '소연', '재혁', '하은', '동현', '예진', '상우', '유진', '진우',
  '서연', '민정', '승현', '다은', '시우', '보라', '정훈', '혜원', '우진', '나영',
  '도윤', '채원', '건우', '수아', '지호', '민지', '현서', '가은', '시윤', '하준',
  '연수', '주원', '태민', '소희', '윤호', '지아', '세준', '아름', '재민', '유나',
]

function generateUsers(): User[] {
  const roles: User['role'][] = ['관리자', '편집자', '뷰어']
  const statuses: User['status'][] = ['활성', '비활성']
  const now = Date.now()
  const oneYearMs = 365 * 24 * 60 * 60 * 1000

  return Array.from({ length: 100 }, (_, i) => {
    const lastName = lastNames[i % lastNames.length]
    const firstName = firstNames[i % firstNames.length]
    const name = `${lastName}${firstName}`

    let role: User['role']
    if (i < 10) role = roles[0]
    else if (i < 40) role = roles[1]
    else role = roles[2]

    const status: User['status'] = i % 5 === 0 ? statuses[1] : statuses[0]

    const createdAt = new Date(now - Math.floor(Math.random() * oneYearMs)).toISOString()

    return {
      id: String(i + 1).padStart(3, '0'),
      name,
      email: `${romanize(lastName, firstName)}${i + 1}@example.com`,
      role,
      status,
      createdAt,
    }
  })
}

function romanize(last: string, first: string): string {
  const lastMap: Record<string, string> = {
    '김': 'kim', '이': 'lee', '박': 'park', '정': 'jung', '최': 'choi',
    '조': 'cho', '강': 'kang', '윤': 'yoon', '장': 'jang', '임': 'lim',
    '한': 'han', '오': 'oh', '서': 'seo', '신': 'shin', '권': 'kwon',
    '황': 'hwang', '안': 'ahn', '송': 'song', '류': 'ryu', '홍': 'hong',
  }
  const firstMap: Record<string, string> = {
    '민수': 'minsu', '영희': 'younghee', '지현': 'jihyun', '대한': 'daehan', '수진': 'sujin',
    '현우': 'hyunwoo', '미영': 'miyoung', '준호': 'junho', '은지': 'eunji', '성민': 'sungmin',
    '지원': 'jiwon', '태영': 'taeyoung', '소연': 'soyeon', '재혁': 'jaehyuk', '하은': 'haeun',
    '동현': 'donghyun', '예진': 'yejin', '상우': 'sangwoo', '유진': 'yujin', '진우': 'jinwoo',
    '서연': 'seoyeon', '민정': 'minjung', '승현': 'seunghyun', '다은': 'daeun', '시우': 'siwoo',
    '보라': 'bora', '정훈': 'junghoon', '혜원': 'hyewon', '우진': 'woojin', '나영': 'nayoung',
    '도윤': 'doyoon', '채원': 'chaewon', '건우': 'gunwoo', '수아': 'sua', '지호': 'jiho',
    '민지': 'minji', '현서': 'hyunseo', '가은': 'gaeun', '시윤': 'siyoon', '하준': 'hajun',
    '연수': 'yeonsu', '주원': 'juwon', '태민': 'taemin', '소희': 'sohee', '윤호': 'yoonho',
    '지아': 'jia', '세준': 'sejun', '아름': 'areum', '재민': 'jaemin', '유나': 'yuna',
  }
  return `${lastMap[last] ?? 'user'}.${firstMap[first] ?? 'name'}`
}

const mockUsers = generateUsers()

export const usersHandlers = [
  http.get('/api/users', ({ request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page')) || 1
    const pageSize = Number(url.searchParams.get('pageSize')) || 10
    const search = url.searchParams.get('search') ?? ''
    const role = url.searchParams.get('role') ?? ''
    const sort = url.searchParams.get('sort') ?? ''
    const order = url.searchParams.get('order') ?? 'asc'

    let filtered = [...mockUsers]

    if (search) {
      const q = search.toLowerCase()
      filtered = filtered.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
      )
    }

    if (role) {
      filtered = filtered.filter((u) => u.role === role)
    }

    if (sort && (sort === 'name' || sort === 'email' || sort === 'createdAt')) {
      filtered.sort((a, b) => {
        const aVal = a[sort]
        const bVal = b[sort]
        const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        return order === 'desc' ? -cmp : cmp
      })
    }

    const total = filtered.length
    const start = (page - 1) * pageSize
    const data = filtered.slice(start, start + pageSize)

    return HttpResponse.json({
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    })
  }),
]
