
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  FiUsers,
  FiUserPlus,
  FiPlus,
  FiSearch,
  FiSliders,
  FiChevronDown,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiX,
} from 'react-icons/fi'
import { toast } from 'sonner'

import {
  Button,
  Card,
  Modal,
  Table,
} from '@/components/common'

import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '@/services/customerService'

const PAGE_SIZE = 5

const filters = ['All', 'Recent']

const initialForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
}

const getErrorMessage = (error) =>
  error?.response?.data?.message || 'Something went wrong. Please try again.'

const formatDate = (date) => {
  if (!date) return '—'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

const isRecentCustomer = (date) => {
  if (!date) return false

  const customerDate = new Date(date)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  return customerDate >= thirtyDaysAgo
}

export default function Customers() {
  // Customers data
  const [customers, setCustomers] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Search and filters
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [page, setPage] = useState(1)

  // Table selection
  const [selectedIds, setSelectedIds] = useState([])

  // Add / Edit modal
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [isSaving, setIsSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  // Details modal
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [isDetailsLoading, setIsDetailsLoading] = useState(false)

  // Delete modal
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [customerToDelete, setCustomerToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch customers
  const fetchCustomers = useCallback(async () => {
    setIsLoading(true)

    try {
      const data = await getCustomers()
      setCustomers(Array.isArray(data) ? data : [])
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

 useEffect(() => {
  let isMounted = true

  const loadCustomers = async () => {
    try {
      const data = await getCustomers()

      if (isMounted) {
        setCustomers(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      if (isMounted) {
        toast.error(getErrorMessage(error))
      }
    } finally {
      if (isMounted) {
        setIsLoading(false)
      }
    }
  }

  loadCustomers()

  return () => {
    isMounted = false
  }
}, [])

  // Search and filter
  const filteredCustomers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return customers
      .filter((customer) => {
        const matchesSearch = [
          customer.name,
          customer.email,
          customer.phone,
        ].some((value) =>
          String(value || '').toLowerCase().includes(normalizedSearch),
        )

        const matchesFilter =
          activeFilter === 'All' ||
          (activeFilter === 'Recent' &&
            isRecentCustomer(customer.created_at))

        return matchesSearch && matchesFilter
      })
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) - new Date(a.created_at || 0),
      )
  }, [customers, search, activeFilter])

  // Client-side pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / PAGE_SIZE),
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  // Statistics
  const newCustomersCount = customers.filter((customer) =>
    isRecentCustomer(customer.created_at),
  ).length

  // Search handler
  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  // Filter handler
  const handleFilterChange = (filter) => {
    setActiveFilter(filter)
    setPage(1)
    setIsFilterOpen(false)
  }

  // Open Add modal
  const handleOpenAdd = () => {
    setEditingCustomer(null)
    setFormData(initialForm)
    setFieldErrors({})
    setIsFormOpen(true)
  }

  // Open Edit modal
  const handleOpenEdit = (customer) => {
    setEditingCustomer(customer)

    setFormData({
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      password: '',
      password_confirmation: '',
    })

    setFieldErrors({})
    setIsFormOpen(true)
  }

  // Form input handler
  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))

    setFieldErrors((current) => ({
      ...current,
      [name]: '',
    }))
  }

  // Create / Update customer
  const handleSubmit = async (event) => {
   event?.preventDefault()

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
    }

    if (!payload.name || !payload.email || !payload.phone) {
      toast.error('Please fill in all required fields.')
      return
    }

    if (!editingCustomer) {
      if (!formData.password) {
        toast.error('Password is required.')
        return
      }

      if (formData.password.length < 8) {
        toast.error('Password must be at least 8 characters.')
        return
      }

      if (formData.password !== formData.password_confirmation) {
        toast.error('Passwords do not match.')
        return
      }

      payload.password = formData.password
      payload.password_confirmation = formData.password_confirmation
    }

    setIsSaving(true)
    setFieldErrors({})

    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, payload)
        toast.success('Customer updated successfully.')
      } else {
        await createCustomer(payload)
        toast.success('Customer created successfully.')
      }

      setIsFormOpen(false)
      setFormData(initialForm)
      setEditingCustomer(null)
      setPage(1)
      setSearch('')
      setActiveFilter('All')
      await fetchCustomers()
    } catch (error) {
      const errors = error?.response?.data?.errors

      if (errors && typeof errors === 'object') {
        setFieldErrors(
          Object.fromEntries(
            Object.entries(errors).map(([key, messages]) => [
              key,
              Array.isArray(messages) ? messages[0] : messages,
            ]),
          ),
        )
      }

      toast.error(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  // View customer details
  const handleViewDetails = async (customer) => {
    setSelectedCustomer(customer)
    setIsDetailsOpen(true)
    setIsDetailsLoading(true)

    try {
      const data = await getCustomer(customer.id)
      setSelectedCustomer(data)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsDetailsLoading(false)
    }
  }

  // Open Delete confirmation
  const handleOpenDelete = (customer) => {
    setCustomerToDelete(customer)
    setIsDeleteOpen(true)
  }

  // Delete customer
  const handleDelete = async () => {
    if (!customerToDelete) return

    setIsDeleting(true)

    try {
      await deleteCustomer(customerToDelete.id)

      toast.success('Customer deleted successfully.')

      setIsDeleteOpen(false)
      setCustomerToDelete(null)
      setSelectedIds((current) =>
        current.filter((id) => id !== customerToDelete.id),
      )

      await fetchCustomers()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsDeleting(false)
    }
  }

  // Table columns
  const columns = [
    {
      key: 'name',
      label: 'Customer',
      render: (customer) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="
            flex size-10 shrink-0 items-center justify-center
            rounded-full bg-brand/10 text-sm font-semibold text-brand
          ">
            {customer.name?.charAt(0)?.toUpperCase() || '?'}
          </div>

          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">
              {customer.name}
            </p>
            <p className="truncate text-xs text-muted">
              {customer.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (customer) => (
        <span className="text-sm text-foreground">
          {customer.phone || '—'}
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (customer) => (
        <span className="
          inline-flex rounded-full bg-brand/10
          px-3 py-1 text-xs font-medium text-brand
        ">
          {Array.isArray(customer.role)
            ? customer.role.join(', ')
            : customer.role || 'Customer'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Joined Date',
      render: (customer) => (
        <span className="whitespace-nowrap text-sm text-muted">
          {formatDate(customer.created_at)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (customer) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleViewDetails(customer)}
            title="View details"
            className="
              flex size-8 items-center justify-center rounded-lg
              text-muted transition-colors hover:bg-brand/10 hover:text-brand
            "
          >
            <FiEye className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => handleOpenEdit(customer)}
            title="Edit customer"
            className="
              flex size-8 items-center justify-center rounded-lg
              text-muted transition-colors hover:bg-brand/10 hover:text-brand
            "
          >
            <FiEdit2 className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => handleOpenDelete(customer)}
            title="Delete customer"
            className="
              flex size-8 items-center justify-center rounded-lg
              text-muted transition-colors hover:bg-danger/10 hover:text-danger
            "
          >
            <FiTrash2 className="size-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6 pb-8">

      {/* Page Header */}
      <header className="
        flex flex-col gap-4
        sm:flex-row sm:items-center sm:justify-between
      ">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Customers
          </h1>

          <p className="mt-1 text-sm text-muted">
            Manage your restaurant customers
          </p>
        </div>

        <Button
          icon={<FiPlus />}
          onPress={handleOpenAdd}
        >
          Add Customer
        </Button>
      </header>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* Total Customers */}
        <Card className="
          !p-4 border border-border
          transition-shadow duration-200 hover:shadow-sm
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
              Total
            </span>
          </div>

          <div className="mt-4 space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {isLoading ? '—' : customers.length}
            </h2>

            <p className="text-sm text-muted">
              Total Customers
            </p>
          </div>
        </Card>

        {/* New Customers */}
        <Card className="
          !p-4 border border-border
          transition-shadow duration-200 hover:shadow-sm
        ">
          <div className="flex items-center justify-between">
            <div className="
              flex size-10 items-center justify-center
              rounded-xl bg-success/10
            ">
              <FiUserPlus className="size-5 text-success" />
            </div>

            <span className="
              rounded-full bg-success/10
              px-2.5 py-1 text-xs font-medium text-success
            ">
              Recent
            </span>
          </div>

          <div className="mt-4 space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {isLoading ? '—' : newCustomersCount}
            </h2>

            <p className="text-sm text-muted">
              New Customers (30 days)
            </p>
          </div>
        </Card>

      </div>

      {/* Search & Filter */}
      <section className="space-y-4">

        <div className="
          flex flex-col gap-3
          sm:flex-row sm:items-center
        ">

          {/* Search */}
          <div className="
            flex h-11 w-full max-w-md items-center gap-3
            rounded-xl border border-border bg-surface px-4
            transition-all duration-200
            focus-within:border-brand
            focus-within:ring-2 focus-within:ring-brand/10
          ">
            <FiSearch className="size-4 shrink-0 text-muted" />

            <input
              type="text"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search by name, email or phone..."
              className="
                h-full w-full bg-transparent
                text-sm text-foreground outline-none
                placeholder:text-muted
              "
            />

            {search && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                className="text-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <FiX className="size-4" />
              </button>
            )}
          </div>

          {/* Filter Dropdown */}
          <div className="relative shrink-0">

            <button
              type="button"
              onClick={() => setIsFilterOpen((current) => !current)}
              className={`
                flex h-11 items-center gap-2 rounded-xl border px-4
                text-sm font-medium transition-all duration-200
                ${
                  isFilterOpen || activeFilter !== 'All'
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
                z-30 w-48 rounded-xl border border-border
                bg-card p-2 shadow-lg
              ">
                <p className="
                  px-3 py-2 text-xs font-semibold text-muted
                ">
                  Filter customers
                </p>

                {filters.map((filter) => {
                  const isActive = activeFilter === filter

                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => handleFilterChange(filter)}
                      className={`
                        flex w-full items-center justify-between
                        rounded-lg px-3 py-2.5 text-sm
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

        {/* Results Count */}
        <p className="text-xs text-muted">
          {filteredCustomers.length} customers found
        </p>

        {/* Customers Table */}
        {isLoading ? (
          <div className="
            rounded-xl border border-border bg-card
            px-4 py-12 text-center text-sm text-muted
          ">
            Loading customers...
          </div>
        ) : (
        <Table
  columns={columns}
  data={paginatedCustomers}
  rowKey="id"
  emptyMessage="No customers found"

  highlightRow={(customer) => {
    const query = search.trim().toLowerCase()

    if (!query) return false

    return [
      customer.name,
      customer.email,
      customer.phone,
    ].some((value) =>
      String(value ?? '').toLowerCase().includes(query)
    )
  }}
/>
        )}

        {/* Table Footer */}
        <div className="
          flex flex-col gap-3
          sm:flex-row sm:items-center sm:justify-between
        ">
          <p className="text-sm text-muted">
            {selectedIds.filter((id) =>
              customers.some((customer) => customer.id === id),
            ).length} selected
          </p>

          <div className="
            flex items-center justify-between gap-4
            sm:justify-end
          ">
            <p className="text-xs text-muted">
              Showing{' '}
              {filteredCustomers.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}
              {'–'}
              {Math.min(
                currentPage * PAGE_SIZE,
                filteredCustomers.length,
              )}
              {' '}of {filteredCustomers.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage((current) => current - 1)}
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
                onClick={() => setPage((current) => current + 1)}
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

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
        footer={
          <>
            <Button
              variant="tertiary"
              onPress={() => setIsFormOpen(false)}
            >
              Cancel
            </Button>

            <Button
  onPress={() => handleSubmit()}
  isDisabled={isSaving}
>
  {isSaving
    ? 'Saving...'
    : editingCustomer
      ? 'Save Changes'
      : 'Add Customer'}
</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Full Name *
            </label>

            <input
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter customer name"
              className="
                h-11 w-full rounded-xl border border-border
                bg-surface px-4 text-sm text-foreground outline-none
                transition-colors focus:border-brand
              "
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-danger">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Email Address *
            </label>

            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="name@example.com"
              className="
                h-11 w-full rounded-xl border border-border
                bg-surface px-4 text-sm text-foreground outline-none
                transition-colors focus:border-brand
              "
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-danger">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Phone Number *
            </label>

            <input
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="01xxxxxxxxx"
              className="
                h-11 w-full rounded-xl border border-border
                bg-surface px-4 text-sm text-foreground outline-none
                transition-colors focus:border-brand
              "
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-danger">{fieldErrors.phone}</p>
            )}
          </div>

          {!editingCustomer && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Password *
                </label>

                <input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="At least 8 characters"
                  className="
                    h-11 w-full rounded-xl border border-border
                    bg-surface px-4 text-sm text-foreground outline-none
                    transition-colors focus:border-brand
                  "
                />
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-danger">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Confirm Password *
                </label>

                <input
                  name="password_confirmation"
                  type="password"
                  value={formData.password_confirmation}
                  onChange={handleInputChange}
                  placeholder="Confirm password"
                  className="
                    h-11 w-full rounded-xl border border-border
                    bg-surface px-4 text-sm text-foreground outline-none
                    transition-colors focus:border-brand
                  "
                />
              </div>
            </>
          )}

        </form>
      </Modal>

      {/* Customer Details Modal */}
      <Modal
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        title="Customer Details"
        footer={
          <Button
            variant="tertiary"
            onPress={() => setIsDetailsOpen(false)}
          >
            Close
          </Button>
        }
      >
        {isDetailsLoading ? (
          <div className="py-8 text-center text-sm text-muted">
            Loading customer details...
          </div>
        ) : selectedCustomer ? (
          <div className="space-y-5">

            <div className="flex items-center gap-4">
              <div className="
                flex size-14 shrink-0 items-center justify-center
                rounded-full bg-brand/10 text-xl font-semibold text-brand
              ">
                {selectedCustomer.name?.charAt(0)?.toUpperCase() || '?'}
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-semibold text-foreground">
                  {selectedCustomer.name}
                </h3>
                <p className="truncate text-sm text-muted">
                  {selectedCustomer.email}
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-xl bg-surface p-4">
              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted">Customer ID</span>
                <span className="text-sm font-medium text-foreground">
                  #{selectedCustomer.id}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted">Phone</span>
                <span className="text-sm font-medium text-foreground">
                  {selectedCustomer.phone || '—'}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted">Role</span>
                <span className="text-sm font-medium text-foreground">
                  {Array.isArray(selectedCustomer.role)
                    ? selectedCustomer.role.join(', ')
                    : selectedCustomer.role || 'Customer'}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted">Joined Date</span>
                <span className="text-sm font-medium text-foreground">
                  {formatDate(selectedCustomer.created_at)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-sm text-muted">Email Verified</span>
                <span className="text-sm font-medium text-foreground">
                  {selectedCustomer.email_verified_at ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

          </div>
        ) : null}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Customer"
        footer={
          <>
            <Button
              variant="tertiary"
              onPress={() => setIsDeleteOpen(false)}
            >
              Cancel
            </Button>

            <Button
              color="danger"
              onPress={handleDelete}
              isDisabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete Customer'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-muted">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-foreground">
            {customerToDelete?.name}
          </span>
          ? This action cannot be undone from this page.
        </p>
      </Modal>

    </div>
  )
}

