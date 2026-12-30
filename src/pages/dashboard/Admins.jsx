
import { useTranslation } from 'react-i18next'
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  FiPlus,
  FiUsers,
  FiUserCheck,
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiSliders,
  FiChevronDown,
  FiCheck,
  FiRefreshCw,
} from 'react-icons/fi'

import { Button, Card } from '@/components/common'
import AdminModernTable from '@/components/common/ModernDataTable'
import { getAdmins } from '@/services/admins'

const PAGE_SIZE = 5

// Internal filter values stay in English.
// Only their displayed labels are translated.
const FILTERS = ['All', 'Active', 'Inactive', 'Recent']

function getAdminRole(admin) {
  if (typeof admin.role === 'string') return admin.role
  if (admin.role?.name) return admin.role.name

  if (Array.isArray(admin.roles)) {
    return admin.roles
      .map((role) => typeof role === 'string' ? role : role?.name)
      .filter(Boolean)
      .join(', ')
  }

  return ''
}

function getAdminStatus(admin) {
  const status = admin.status ?? admin.is_active ?? admin.active

  if (
    status === true ||
    status === 1 ||
    status === '1' ||
    String(status).toLowerCase() === 'active'
  ) {
    return 'Active'
  }

  if (
    status === false ||
    status === 0 ||
    status === '0' ||
    String(status).toLowerCase() === 'inactive'
  ) {
    return 'Inactive'
  }

  return 'Unknown'
}

function getAdminDate(admin) {
  return admin.created_at ?? admin.joinedAt ?? admin.createdAt ?? null
}

function isRecentAdmin(admin) {
  const date = getAdminDate(admin)

  if (!date) return false

  const timestamp = new Date(date).getTime()

  if (Number.isNaN(timestamp)) return false

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000

  return timestamp >= sevenDaysAgo
}

function matchesSearch(admin, search) {
  const normalizedSearch = search.trim().toLowerCase()

  if (!normalizedSearch) return true

  const searchableValues = [
    admin.name,
    admin.email,
    getAdminRole(admin),
  ]

  return searchableValues.some((value) =>
    String(value ?? '').toLowerCase().includes(normalizedSearch),
  )
}

function getErrorMessage(error, t) {
  if (error?.response?.status === 403) {
    return t('errors.forbidden')
  }

  if (error?.response?.status === 401) {
    return t('errors.unauthorized', {
      defaultValue: t('errors.generic'),
    })
  }

  return (
    error?.response?.data?.message ||
    error?.message ||
    t('errors.generic')
  )
}

function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  t,
  isRTL,
}) {
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const end = Math.min(currentPage * pageSize, totalItems)

  return (
    <div className="
      flex flex-col gap-3
      sm:flex-row sm:items-center sm:justify-between
    ">
      <p className="text-xs text-muted">
        {t('pagination.summary', {
          from: start,
          to: end,
          total: totalItems,
        })}
      </p>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="
            flex size-9 items-center justify-center
            rounded-full border border-border
            text-foreground transition-colors
            hover:border-brand hover:text-brand
            disabled:cursor-not-allowed disabled:opacity-40
          "
          aria-label={t('pagination.previous')}
        >
          {isRTL ? <FiChevronRight /> : <FiChevronLeft />}
        </button>

        <span className="min-w-12 text-center text-sm text-foreground">
          {t('pagination.page', {
            current: currentPage,
            total: totalPages,
          })}
        </span>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="
            flex size-9 items-center justify-center
            rounded-full border border-border
            text-foreground transition-colors
            hover:border-brand hover:text-brand
            disabled:cursor-not-allowed disabled:opacity-40
          "
          aria-label={t('pagination.next')}
        >
          {isRTL ? <FiChevronLeft /> : <FiChevronRight />}
        </button>
      </div>
    </div>
  )
}

export default function Admins() {
  const { t, i18n } = useTranslation()

  const isRTL = i18n.language.startsWith('ar')

  // Page state.
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Fetch admins from Laravel API.
  const {
    data: admins = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['admins'],
    queryFn: getAdmins,
    retry: false,
  })

  // Filter and search.
  const filteredAdmins = useMemo(() => {
    return admins
      .filter((admin) => matchesSearch(admin, search))
      .filter((admin) => {
        if (activeFilter === 'All') return true

        if (activeFilter === 'Recent') {
          return isRecentAdmin(admin)
        }

        return getAdminStatus(admin) === activeFilter
      })
      .sort((a, b) => {
        const dateA = new Date(getAdminDate(a) || 0).getTime()
        const dateB = new Date(getAdminDate(b) || 0).getTime()

        return dateB - dateA
      })
  }, [admins, search, activeFilter])

  // Pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredAdmins.length / PAGE_SIZE),
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedAdmins = filteredAdmins.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  // Statistics.
  const activeAdminsCount = admins.filter(
    (admin) => getAdminStatus(admin) === 'Active',
  ).length

  // Handlers.
  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleFilterChange = (filter) => {
    setActiveFilter(filter)
    setPage(1)
    setIsFilterOpen(false)
  }

  const handleSelectionChange = (ids) => {
    setSelectedIds(ids)
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Page Header */}
      <header className="
        flex flex-col gap-4
        sm:flex-row sm:items-center sm:justify-between
      ">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('admins.title')}
          </h1>

          <p className="mt-1 text-sm text-muted">
            {t('admins.description')}
          </p>
        </div>

        <Button
          icon={<FiPlus />}
          isDisabled
        >
          {t('admins.addAdmin')}
        </Button>
      </header>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* Total Admins */}
        <Card className="
          !p-4 border border-border
          transition-shadow duration-200
          hover:shadow-sm
        ">
          <div className="flex items-center justify-between">
            <div className="
              flex size-10 items-center justify-center
              rounded-xl bg-brand/10
            ">
              <FiUsers className="size-5 text-brand" />
            </div>

            <span className="
              rounded-full bg-brand/10
              px-2.5 py-1 text-xs font-medium text-brand
            ">
              {t('admins.total')}
            </span>
          </div>

          <div className="mt-4 space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {isLoading ? '—' : admins.length}
            </h2>

            <p className="text-sm text-muted">
              {t('admins.totalAdmins')}
            </p>
          </div>
        </Card>

        {/* Active Admins */}
        <Card className="
          !p-4 border border-border
          transition-shadow duration-200
          hover:shadow-sm
        ">
          <div className="flex items-center justify-between">
            <div className="
              flex size-10 items-center justify-center
              rounded-xl bg-success/10
            ">
              <FiUserCheck className="size-5 text-success" />
            </div>

            <span className="
              rounded-full bg-success/10
              px-2.5 py-1 text-xs font-medium text-success
            ">
              {t('admins.active')}
            </span>
          </div>

          <div className="mt-4 space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {isLoading ? '—' : activeAdminsCount}
            </h2>

            <p className="text-sm text-muted">
              {t('admins.activeAdmins')}
            </p>
          </div>
        </Card>

      </div>

      {/* Admins Table */}
      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {t('admins.allAdministrators')}
          </h2>

          <p className="mt-1 text-xs text-muted">
            {t('admins.tableDescription')}
          </p>
        </div>

        {/* Search and Filter */}
        <div className="
          flex flex-col gap-3
          sm:flex-row sm:items-center
        ">

          {/* Search */}
          <div className="
            flex h-11 w-full max-w-md items-center gap-3
            rounded-xl border border-border
            bg-surface px-4
            transition-all duration-200
            focus-within:border-brand
            focus-within:ring-2 focus-within:ring-brand/10
          ">
            <FiSearch className="size-4 shrink-0 text-muted" />

            <input
              type="text"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder={t('admins.searchPlaceholder')}
              className="
                h-full w-full bg-transparent
                text-sm text-foreground outline-none
                placeholder:text-muted
              "
            />
          </div>

          {/* Filter Dropdown */}
          <div className="relative shrink-0">

            <button
              type="button"
              onClick={() => setIsFilterOpen((current) => !current)}
              className={`
                flex h-11 items-center gap-2
                rounded-xl border px-4
                text-sm font-medium
                transition-all duration-200
                ${
                  isFilterOpen || activeFilter !== 'All'
                    ? 'border-brand bg-brand/5 text-brand'
                    : 'border-border bg-card text-foreground hover:border-brand'
                }
              `}
            >
              <FiSliders className="size-4" />

              {t('actions.filter')}

              <FiChevronDown
                className={`
                  size-4 transition-transform duration-200
                  ${isFilterOpen ? 'rotate-180' : ''}
                `}
              />
            </button>

            {isFilterOpen && (
              <div className="
                absolute end-0 top-[calc(100%+8px)]
                z-30 w-48 rounded-xl
                border border-border bg-card
                p-2 shadow-lg
              ">
                <p className="
                  px-3 py-2 text-xs font-semibold text-muted
                ">
                  {t('admins.filterTitle')}
                </p>

                {FILTERS.map((filter) => {
                  const isActive = activeFilter === filter

                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => handleFilterChange(filter)}
                      className={`
                        flex w-full items-center
                        justify-between rounded-lg
                        px-3 py-2.5 text-sm
                        transition-colors duration-200
                        ${
                          isActive
                            ? 'bg-brand/10 font-semibold text-brand'
                            : 'text-foreground hover:bg-surface'
                        }
                      `}
                    >
                      {t(`admins.filters.${filter.toLowerCase()}`)}

                      {isActive && (
                        <FiCheck className="size-4 text-brand" />
                      )}
                    </button>
                  )
                })}
              </div>
            )}

          </div>
        </div>

        {/* Results Count */}
        {!isLoading && !isError && (
          <p className="text-xs text-muted">
            {t('admins.found', { count: filteredAdmins.length })}
          </p>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="
            flex min-h-64 flex-col items-center justify-center
            gap-3 rounded-2xl border border-border bg-card
          ">
            <div className="
              size-8 animate-spin rounded-full
              border-2 border-brand/20 border-t-brand
            " />

            <p className="text-sm text-muted">
              {t('admins.loading')}
            </p>
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="
            flex min-h-64 flex-col items-center justify-center
            gap-3 rounded-2xl border border-border bg-card p-6
            text-center
          ">
            <div className="
              flex size-12 items-center justify-center
              rounded-full bg-danger/10 text-danger
            ">
              <FiUsers className="size-5" />
            </div>

            <div className="space-y-1">
              <h3 className="font-semibold text-foreground">
                {t('admins.loadError')}
              </h3>

              <p className="max-w-md text-sm text-muted">
                {getErrorMessage(error, t)}
              </p>
            </div>

            <Button
              icon={<FiRefreshCw />}
              onPress={() => refetch()}
              isDisabled={isFetching}
            >
              {isFetching ? t('admins.retrying') : t('states.retry')}
            </Button>
          </div>
        )}

        {/* Data */}
        {!isLoading && !isError && (
          <>
            <AdminModernTable
              data={paginatedAdmins}
              rowKey="id"
              selectedIds={selectedIds}
              onSelectionChange={handleSelectionChange}
            />

            <div className="
              flex flex-col gap-3
              sm:flex-row sm:items-center sm:justify-between
            ">
              <p className="text-sm text-muted">
                {t('admins.selected', { count: selectedIds.length })}
              </p>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredAdmins.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
                t={t}
                isRTL={isRTL}
              />
            </div>
          </>
        )}

      </section>
    </div>
  )
}
