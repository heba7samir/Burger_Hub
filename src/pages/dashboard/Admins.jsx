
import { useMemo, useState } from 'react'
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
} from 'react-icons/fi'

import {
  Button,
  Card,
  Modal,
  SearchField,
  Table,
  Input,
} from '@/components/common'

import AdminModernTable from '@/components/common/AdminModernTable'

// Temporary data until the Admin API is connected.
const initialAdmins = [
  {
    id: 1,
    name: 'Ahmed Mohamed',
    email: 'ahmed@burgerhub.com',
    role: 'Super Admin',
    status: 'Active',
    joinedAt: '2026-12-28',
  },
  {
    id: 2,
    name: 'Sara Hassan',
    email: 'sara@burgerhub.com',
    role: 'Admin',
    status: 'Active',
    joinedAt: '2026-12-26',
  },
  {
    id: 3,
    name: 'Omar Ali',
    email: 'omar@burgerhub.com',
    role: 'Manager',
    status: 'Inactive',
    joinedAt: '2026-12-24',
  },
  {
    id: 4,
    name: 'Mariam Adel',
    email: 'mariam@burgerhub.com',
    role: 'Admin',
    status: 'Active',
    joinedAt: '2026-12-18',
  },
  {
    id: 5,
    name: 'Youssef Samir',
    email: 'youssef@burgerhub.com',
    role: 'Manager',
    status: 'Active',
    joinedAt: '2026-12-12',
  },
  {
    id: 6,
    name: 'Nour Khaled',
    email: 'nour@burgerhub.com',
    role: 'Admin',
    status: 'Inactive',
    joinedAt: '2026-12-08',
  },
  {
    id: 7,
    name: 'Mostafa Adel',
    email: 'mostafa@burgerhub.com',
    role: 'Admin',
    status: 'Active',
    joinedAt: '2026-12-02',
  },
  {
    id: 8,
    name: 'Salma Tarek',
    email: 'salma@burgerhub.com',
    role: 'Manager',
    status: 'Active',
    joinedAt: '2026-11-28',
  },
]

const PAGE_SIZE = 5

const filters = ['All', 'Active', 'Inactive', 'Recent']

export default function Admins() {
  // Main data
  const [admins, setAdmins] = useState(initialAdmins)

  // Existing table states
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [page, setPage] = useState(1)

  // Modern table states
  const [modernSearch, setModernSearch] = useState('')
  const [modernFilter, setModernFilter] = useState('All')
  const [modernPage, setModernPage] = useState(1)
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Shared selection
  const [selectedIds, setSelectedIds] = useState([])

  // Add Admin Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
  })

  // ==========================================
  // Existing Table: Search & Filters
  // ==========================================

  const filteredAdmins = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return admins
      .filter((admin) => {
        const matchesSearch = [
          admin.name,
          admin.email,
          admin.role,
        ].some((value) =>
          value.toLowerCase().includes(normalizedSearch),
        )

        const matchesFilter =
          activeFilter === 'All' ||
          (activeFilter === 'Recent'
            ? admin.joinedAt >= '2026-12-26'
            : admin.status === activeFilter)

        return matchesSearch && matchesFilter
      })
      .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))
  }, [admins, search, activeFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAdmins.length / PAGE_SIZE),
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedAdmins = filteredAdmins.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  // ==========================================
  // Modern Table: Search & Filters
  // ==========================================

  const modernFilteredAdmins = useMemo(() => {
    const normalizedSearch = modernSearch.trim().toLowerCase()

    return admins
      .filter((admin) => {
        const matchesSearch = [
          admin.name,
          admin.email,
          admin.role,
        ].some((value) =>
          value.toLowerCase().includes(normalizedSearch),
        )

        const matchesFilter =
          modernFilter === 'All' ||
          (modernFilter === 'Recent'
            ? admin.joinedAt >= '2026-12-26'
            : admin.status === modernFilter)

        return matchesSearch && matchesFilter
      })
      .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))
  }, [admins, modernSearch, modernFilter])

  const modernTotalPages = Math.max(
    1,
    Math.ceil(modernFilteredAdmins.length / PAGE_SIZE),
  )

  const modernCurrentPage = Math.min(
    modernPage,
    modernTotalPages,
  )

  const modernAdmins = modernFilteredAdmins.slice(
    (modernCurrentPage - 1) * PAGE_SIZE,
    modernCurrentPage * PAGE_SIZE,
  )

  // ==========================================
  // Existing Table Columns
  // ==========================================

  const columns = [
    {
      key: 'name',
      label: 'Admin',
      render: (admin) => (
        <span className="font-medium text-foreground">
          {admin.name}
        </span>
      ),
    },
    {
      key: 'email',
      label: 'Email',
    },
    {
      key: 'role',
      label: 'Role',
      render: (admin) => (
        <span className="text-foreground">
          {admin.role}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (admin) => (
        <span
          className={`
            inline-flex items-center rounded-full px-3 py-1
            text-xs font-semibold
            ${
              admin.status === 'Active'
                ? 'bg-success/10 text-success'
                : 'bg-muted/10 text-muted'
            }
          `}
        >
          {admin.status}
        </span>
      ),
    },
  ]

  // ==========================================
  // Handlers
  // ==========================================

  const handleFilterChange = (filter) => {
    setActiveFilter(filter)
    setPage(1)
  }

  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleModernSearchChange = (value) => {
    setModernSearch(value)
    setModernPage(1)
  }

  const handleModernFilterChange = (filter) => {
    setModernFilter(filter)
    setModernPage(1)
    setIsFilterOpen(false)
  }

  const handleToggleAdminStatus = (adminId) => {
    setAdmins((current) =>
      current.map((admin) =>
        admin.id === adminId
          ? {
              ...admin,
              status:
                admin.status === 'Active'
                  ? 'Inactive'
                  : 'Active',
            }
          : admin,
      ),
    )
  }

  const handleAddAdmin = (event) => {
    event?.preventDefault()

    const name = newAdmin.name.trim()
    const email = newAdmin.email.trim()

    if (!name || !email) return

    const admin = {
      id: Date.now(),
      name,
      email,
      role: 'Admin',
      status: 'Active',
      joinedAt: new Date().toISOString().slice(0, 10),
    }

    setAdmins((current) => [admin, ...current])

    setNewAdmin({
      name: '',
      email: '',
    })

    // Reset both tables
    setSearch('')
    setActiveFilter('All')
    setPage(1)

    setModernSearch('')
    setModernFilter('All')
    setModernPage(1)

    setIsAddModalOpen(false)
  }

  // ==========================================
  // Statistics
  // ==========================================

  const activeAdminsCount = admins.filter(
    (admin) => admin.status === 'Active',
  ).length

  return (
    <div className="space-y-6 pb-8">

      {/* Page Header */}
      <header className="
        flex flex-col gap-4
        sm:flex-row sm:items-center sm:justify-between
      ">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Admins
          </h1>

          <p className="mt-1 text-sm text-muted">
            Manage your administrators
          </p>
        </div>

        <Button
          icon={<FiPlus />}
          onPress={() => setIsAddModalOpen(true)}
        >
          Add Admin
        </Button>
      </header>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* Total Admins */}
        <Card className="
          relative overflow-hidden !p-4
          border border-border
          transition-all duration-300
          hover:-translate-y-0.5 hover:shadow-md
        ">
          <div className="
            absolute inset-y-0 left-0
            w-1 bg-brand
          " />

          <div className="flex items-center justify-between pl-2">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted">
                Total Admins
              </p>

              <h2 className="text-2xl font-bold text-foreground">
                {admins.length}
              </h2>

              <p className="text-xs text-muted">
                All registered admins
              </p>
            </div>

            <div className="
              flex size-11 items-center justify-center
              rounded-xl bg-brand/10
            ">
              <FiUsers className="size-5 text-brand" />
            </div>
          </div>
        </Card>

        {/* Active Admins */}
        <Card className="
          relative overflow-hidden !p-4
          border border-border
          transition-all duration-300
          hover:-translate-y-0.5 hover:shadow-md
        ">
          <div className="
            absolute inset-y-0 left-0
            w-1 bg-success
          " />

          <div className="flex items-center justify-between pl-2">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted">
                Active Admins
              </p>

              <h2 className="text-2xl font-bold text-foreground">
                {activeAdminsCount}
              </h2>

              <p className="text-xs text-muted">
                Currently active
              </p>
            </div>

            <div className="
              flex size-11 items-center justify-center
              rounded-xl bg-success/10
            ">
              <FiUserCheck className="size-5 text-success" />
            </div>
          </div>
        </Card>

      </div>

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
        px-2.5 py-1 text-xs font-medium
        text-brand
      ">
        Total
      </span>
    </div>

    <div className="mt-4 space-y-1">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">
        {admins.length}
      </h2>

      <p className="text-sm text-muted">
        Total Admins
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
        px-2.5 py-1 text-xs font-medium
        text-success
      ">
        Active
      </span>
    </div>

    <div className="mt-4 space-y-1">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">
        {activeAdminsCount}
      </h2>

      <p className="text-sm text-muted">
        Active Admins
      </p>
    </div>
  </Card>

</div>


      {/* ====================================== */}
      {/* Existing Table Section */}
      {/* ====================================== */}

      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Current Table
          </h2>

          <p className="mt-1 text-xs text-muted">
            Your existing table design
          </p>
        </div>

        {/* Existing Search */}
        <div className="w-full max-w-md">
          <SearchField
            placeholder="Search by name, email or role..."
            value={search}
            onChange={handleSearchChange}
          />
        </div>

        {/* Existing Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const isActive = activeFilter === filter

            return (
              <button
                key={filter}
                type="button"
                onClick={() => handleFilterChange(filter)}
                className={`
                  rounded-lg border px-4 py-2
                  text-sm font-medium
                  transition-all duration-200
                  ${
                    isActive
                      ? 'border-brand bg-brand/10 text-brand'
                      : 'border-border bg-transparent text-muted hover:border-brand hover:bg-brand/5 hover:text-brand'
                  }
                `}
              >
                {filter}
              </button>
            )
          })}
        </div>

        {/* Existing Table */}
        <Table
          columns={columns}
          data={paginatedAdmins}
          rowKey="id"
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          headerClassName="bg-[#E8E5DF] dark:bg-[#414141]"
          emptyMessage="No admins found"
        />

        {/* Existing Table Footer */}
        <div className="
          flex flex-col gap-3
          sm:flex-row sm:items-center sm:justify-between
        ">
          <p className="text-sm text-muted">
            {selectedIds.length} selected
          </p>

          <div className="
            flex items-center justify-between gap-4
            sm:justify-end
          ">
            <p className="text-xs text-muted">
              Showing{' '}
              {filteredAdmins.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}
              {'–'}
              {Math.min(
                currentPage * PAGE_SIZE,
                filteredAdmins.length,
              )}
              {' '}of {filteredAdmins.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setPage((current) => current - 1)
                }
                className="
                  flex size-9 items-center justify-center
                  rounded-full border border-border
                  text-foreground transition-colors
                  hover:border-brand hover:text-brand
                  disabled:cursor-not-allowed disabled:opacity-40
                "
                aria-label="Previous page"
              >
                <FiChevronLeft />
              </button>

              <span className="
                min-w-12 text-center text-sm text-foreground
              ">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setPage((current) => current + 1)
                }
                className="
                  flex size-9 items-center justify-center
                  rounded-full border border-border
                  text-foreground transition-colors
                  hover:border-brand hover:text-brand
                  disabled:cursor-not-allowed disabled:opacity-40
                "
                aria-label="Next page"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* ====================================== */}
      {/* Modern Table Section */}
      {/* ====================================== */}

      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Modern Table
          </h2>

          <p className="mt-1 text-xs text-muted">
            Updated dashboard table design
          </p>
        </div>

        {/* Modern Search & Filter */}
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
              value={modernSearch}
              onChange={(event) =>
                handleModernSearchChange(event.target.value)
              }
              placeholder="Search admins..."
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
              onClick={() =>
                setIsFilterOpen((current) => !current)
              }
              className={`
                flex h-11 items-center gap-2
                rounded-xl border px-4
                text-sm font-medium
                transition-all duration-200
                ${
                  isFilterOpen || modernFilter !== 'All'
                    ? 'border-brand bg-brand/5 text-brand'
                    : 'border-border bg-card text-foreground hover:border-brand'
                }
              `}
            >
              <FiSliders className="size-4" />

              Filter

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
                  Filter by status
                </p>

                {filters.map((filter) => {
                  const isActive = modernFilter === filter

                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() =>
                        handleModernFilterChange(filter)
                      }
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
                      {filter}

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

        {/* Modern Results Count */}
        <p className="text-xs text-muted">
          {modernFilteredAdmins.length} admins found
        </p>

        {/* Modern Table Component */}
        <AdminModernTable
          data={modernAdmins}
          rowKey="id"
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          onToggleStatus={handleToggleAdminStatus}
        />

        {/* Modern Table Footer */}
        <div className="
          flex flex-col gap-3
          sm:flex-row sm:items-center sm:justify-between
        ">
          <p className="text-sm text-muted">
            {selectedIds.length} selected
          </p>

          <div className="
            flex items-center justify-between gap-4
            sm:justify-end
          ">
            <p className="text-xs text-muted">
              Showing{' '}
              {modernFilteredAdmins.length === 0
                ? 0
                : (modernCurrentPage - 1) * PAGE_SIZE + 1}
              {'–'}
              {Math.min(
                modernCurrentPage * PAGE_SIZE,
                modernFilteredAdmins.length,
              )}
              {' '}of {modernFilteredAdmins.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={modernCurrentPage === 1}
                onClick={() =>
                  setModernPage((current) => current - 1)
                }
                className="
                  flex size-9 items-center justify-center
                  rounded-full border border-border
                  text-foreground transition-colors
                  hover:border-brand hover:text-brand
                  disabled:cursor-not-allowed disabled:opacity-40
                "
                aria-label="Previous modern table page"
              >
                <FiChevronLeft />
              </button>

              <span className="
                min-w-12 text-center text-sm text-foreground
              ">
                {modernCurrentPage} / {modernTotalPages}
              </span>

              <button
                type="button"
                disabled={modernCurrentPage === modernTotalPages}
                onClick={() =>
                  setModernPage((current) => current + 1)
                }
                className="
                  flex size-9 items-center justify-center
                  rounded-full border border-border
                  text-foreground transition-colors
                  hover:border-brand hover:text-brand
                  disabled:cursor-not-allowed disabled:opacity-40
                "
                aria-label="Next modern table page"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* ====================================== */}
      {/* Add Admin Modal */}
      {/* ====================================== */}

      <Modal
        isOpen={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        title="Add Admin"
        footer={
          <>
            <Button
              variant="tertiary"
              onPress={() => setIsAddModalOpen(false)}
            >
              Cancel
            </Button>

            <Button
              onPress={() => handleAddAdmin()}
              isDisabled={
                !newAdmin.name.trim() ||
                !newAdmin.email.trim()
              }
            >
              Add Admin
            </Button>
          </>
        }
      >
        <form
          onSubmit={handleAddAdmin}
          className="space-y-4"
        >
          <div>
            <label className="
              mb-2 block text-sm font-medium text-foreground
            ">
              Full Name
            </label>

            <Input
              placeholder="Enter admin name"
              value={newAdmin.name}
              onChange={(value) =>
                setNewAdmin((current) => ({
                  ...current,
                  name: value,
                }))
              }
            />
          </div>

          <div>
            <label className="
              mb-2 block text-sm font-medium text-foreground
            ">
              Email Address
            </label>

            <Input
              placeholder="name@example.com"
              value={newAdmin.email}
              onChange={(value) =>
                setNewAdmin((current) => ({
                  ...current,
                  email: value,
                }))
              }
            />
          </div>
        </form>
      </Modal>

    </div>
  )
}
