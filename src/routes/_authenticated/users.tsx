import { useState, useEffect } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowUp, ArrowDown, Search, Users } from 'lucide-react'
import {
  Table,
  Pagination,
  Input,
  Badge,
  Avatar,
  EmptyState,
  Select,
  Skeleton,
  createListCollection,
  Alert,
} from '@grannyshot/ui'
import { useUsers } from '@/features/users/queries'
import type { UserFilters } from '@/features/users/types'

type UsersSearch = {
  page?: number
  search?: string
  role?: string
  sort?: string
  order?: 'asc' | 'desc'
}

export const Route = createFileRoute('/_authenticated/users')({
  validateSearch: (search: Record<string, unknown>): UsersSearch => ({
    page: Number(search.page) || 1,
    search: (search.search as string) || '',
    role: (search.role as string) || '',
    sort: (search.sort as string) || '',
    order: (search.order as 'asc' | 'desc') || 'asc',
  }),
  component: UsersPage,
})

const roleCollection = createListCollection({
  items: [
    { label: '전체', value: '' },
    { label: '관리자', value: '관리자' },
    { label: '편집자', value: '편집자' },
    { label: '뷰어', value: '뷰어' },
  ],
})

const PAGE_SIZE = 10

function UsersPage() {
  const navigate = useNavigate({ from: '/users' })
  const { page, search, role, sort, order } = Route.useSearch()

  const [searchInput, setSearchInput] = useState(search ?? '')

  const filters: UserFilters = {
    page: page ?? 1,
    pageSize: PAGE_SIZE,
    search: search ?? '',
    role: role ?? '',
    sort: sort ?? '',
    order: order ?? 'asc',
  }

  const { data, isLoading, error } = useUsers(filters)

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== (search ?? '')) {
        navigate({
          search: (prev) => ({ ...prev, search: searchInput, page: 1 }),
        })
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput, search, navigate])

  // Sync search input when URL changes externally
  useEffect(() => {
    setSearchInput(search ?? '')
  }, [search])

  function handleSort(column: string) {
    if (sort === column) {
      navigate({
        search: (prev) => ({
          ...prev,
          order: order === 'asc' ? 'desc' : 'asc',
        }),
      })
    } else {
      navigate({
        search: (prev) => ({ ...prev, sort: column, order: 'asc' }),
      })
    }
  }

  function handleRoleChange(details: { value: string[] }) {
    navigate({
      search: (prev) => ({ ...prev, role: details.value[0] ?? '', page: 1 }),
    })
  }

  function handlePageChange(details: { page: number }) {
    navigate({
      search: (prev) => ({ ...prev, page: details.page }),
    })
  }

  function renderSortIcon(column: string) {
    if (sort !== column) return null
    return order === 'asc' ? (
      <ArrowUp className="ml-1 inline size-4" />
    ) : (
      <ArrowDown className="ml-1 inline size-4" />
    )
  }

  function formatDate(iso: string) {
    const d = new Date(iso)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}.${m}.${day}`
  }

  const statusVariant = (status: string) =>
    status === '활성' ? 'success' : 'neutral'

  const roleVariant = (r: string) => {
    if (r === '관리자') return 'error'
    if (r === '편집자') return 'warning'
    return 'info'
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-3xl font-bold">사용자 관리</h1>
        {data && (
          <Badge variant="neutral">{data.pagination.total}명</Badge>
        )}
      </div>

      {/* Filters */}
      <div className="mb-4 flex items-center gap-3">
        <div className="relative w-72">
          <Search className="text-(--gs-fg-muted) pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            size="md"
            placeholder="이름 또는 이메일 검색..."
            className="pl-9"
            value={searchInput}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchInput(e.target.value)}
          />
        </div>
        <Select
          collection={roleCollection}
          size="md"
          placeholder="역할"
          value={role ? [role] : ['']}
          onValueChange={handleRoleChange}
        />
      </div>

      {/* Table */}
      {error ? (
        <Alert variant="error">사용자 데이터를 불러오는데 실패했습니다.</Alert>
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: PAGE_SIZE }, (_, i) => (
            <Skeleton key={i} variant="rectangular" />
          ))}
        </div>
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={<Users className="size-12" />}
          title="검색 결과 없음"
          description="조건에 맞는 사용자가 없습니다. 필터를 변경해 보세요."
        />
      ) : data ? (
        <>
          <Table.Root>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('name')}
                >
                  이름{renderSortIcon('name')}
                </Table.HeaderCell>
                <Table.HeaderCell
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('email')}
                >
                  이메일{renderSortIcon('email')}
                </Table.HeaderCell>
                <Table.HeaderCell>역할</Table.HeaderCell>
                <Table.HeaderCell>상태</Table.HeaderCell>
                <Table.HeaderCell
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('createdAt')}
                >
                  가입일{renderSortIcon('createdAt')}
                </Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data.data.map((user) => (
                <Table.Row key={user.id}>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      <Avatar size="sm" name={user.name} />
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>{user.email}</Table.Cell>
                  <Table.Cell>
                    <Badge variant={roleVariant(user.role)}>{user.role}</Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant={statusVariant(user.status)}>{user.status}</Badge>
                  </Table.Cell>
                  <Table.Cell>{formatDate(user.createdAt)}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>

          <div className="mt-4 flex justify-center">
            <Pagination
              count={data.pagination.total}
              pageSize={PAGE_SIZE}
              page={page ?? 1}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      ) : null}
    </div>
  )
}
