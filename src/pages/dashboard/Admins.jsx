
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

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
  FiX,
  FiShield,
  FiLock,
} from 'react-icons/fi'

import { Button, Card } from '@/components/common'
import AdminModernTable from '@/components/common/ModernDataTable'

import {
  getAdmins,
  getAdminFormOptions,
  getAdminById,
  createAdmin,
  updateAdmin,
} from '@/services/admins'

const PAGE_SIZE = 5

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

  return admin.business_role || ''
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

  return timestamp >= Date.now() - 7 * 24 * 60 * 60 * 1000
}

function matchesSearch(admin, search) {
  const normalizedSearch = search.trim().toLowerCase()

  if (!normalizedSearch) return true

  return [
    admin.name,
    admin.email,
    admin.phone,
    getAdminRole(admin),
  ].some((value) =>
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
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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

// Reusable form field.
function FormField({ label, required, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="ms-1 text-danger">*</span>}
      </span>

      {children}
    </label>
  )
}

const inputClass = `
  h-11 w-full rounded-xl border border-border
  bg-surface px-3 text-sm text-foreground
  outline-none transition-colors
  placeholder:text-muted
  focus:border-brand focus:ring-2 focus:ring-brand/10
`

function AdminFormModal({
  admin,
  onClose,
  onSubmit,
  isSaving,
  saveError,
}) {
  const { t } = useTranslation()

  const isEditing = Boolean(admin?.id)

  const [form, setForm] = useState({
    name: admin?.name || '',
    phone: admin?.phone || '',
    email: admin?.email || '',
    role: admin?.business_role || '',
    password: '',
    password_confirmation: '',
    permissions: admin?.permissions || [],
  })

  const {
    data: options,
    isLoading: optionsLoading,
    isError: optionsError,
    error: optionsErrorDetails,
    refetch: refetchOptions,
  } = useQuery({
    queryKey: ['admin-form-options'],
    queryFn: getAdminFormOptions,
    retry: false,
  })

  const {
    data: adminDetails,
    isLoading: adminLoading,
    isError: adminDetailsError,
    error: adminDetailsErrorDetails,
    refetch: refetchAdmin,
  } = useQuery({
    queryKey: ['admin-details', admin?.id],
    queryFn: () => getAdminById(admin.id),
    enabled: isEditing,
    retry: false,
  })

  // Populate the form with the latest admin data.
  useEffect(() => {
    if (!adminDetails || !isEditing) return

    setForm({
      name: adminDetails.name || '',
      phone: adminDetails.phone || '',
      email: adminDetails.email || '',
      role: adminDetails.business_role || '',
      password: '',
      password_confirmation: '',
      permissions: Array.isArray(adminDetails.permissions)
        ? adminDetails.permissions
        : [],
    })
  }, [adminDetails, isEditing])

  const roles = Array.isArray(options?.roles) ? options.roles : []
  const permissions = Array.isArray(options?.permissions)
    ? options.permissions
    : []

  const selectedRole = roles.find(
    (role) => role.name === form.role,
  )

  const inheritedPermissions = selectedRole?.permissions || []

  const inheritedPermissionNames = inheritedPermissions.map(
    (permission) => permission.name,
  )

  // Direct permissions that are not already inherited from the role.
  const directPermissions = permissions.filter(
    (permission) =>
      form.permissions.includes(permission.name) &&
      !inheritedPermissionNames.includes(permission.name),
  )

  const handleChange = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleRoleChange = (roleName) => {
    const nextRole = roles.find((role) => role.name === roleName)

    const nextInherited = (nextRole?.permissions || []).map(
      (permission) => permission.name,
    )

    setForm((current) => ({
      ...current,
      role: roleName,
      permissions: current.permissions.filter(
        (permission) => !nextInherited.includes(permission),
      ),
    }))
  }

  const handlePermissionChange = (permissionName, checked) => {
    setForm((current) => ({
      ...current,
      permissions: checked
        ? [...new Set([...current.permissions, permissionName])]
        : current.permissions.filter(
          (permission) => permission !== permissionName,
        ),
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      role: form.role,
      permissions: directPermissions.map(
        (permission) => permission.name,
      ),
    }

    if (!isEditing || form.password) {
      payload.password = form.password
      payload.password_confirmation = form.password_confirmation
    }

    onSubmit(payload)
  }

  const isDataLoading = optionsLoading || (isEditing && adminLoading)

  const hasDataError = optionsError || (isEditing && adminDetailsError)

  const retryData = () => {
    refetchOptions()

    if (isEditing) {
      refetchAdmin()
    }
  }

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        overflow-y-auto bg-black/50 p-3 backdrop-blur-sm
        sm:p-6
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose()
        }
      }}
    >
      <div
        className="
          my-auto w-full max-w-3xl overflow-hidden
          rounded-2xl border border-border
          bg-card shadow-2xl
        "
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-form-title"
      >
        {/* Modal Header */}
        <div className="
          flex items-center justify-between
          border-b border-border px-5 py-4 sm:px-6
        ">
          <div>
            <h2
              id="admin-form-title"
              className="text-lg font-bold text-foreground"
            >
              {isEditing
                ? t('admins.form.editTitle', {
                  defaultValue: 'Edit Administrator',
                })
                : t('admins.form.createTitle', {
                  defaultValue: 'Add Administrator',
                })}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {t('admins.form.description', {
                defaultValue: 'Manage administrator information and access.',
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="
              flex size-9 items-center justify-center
              rounded-lg text-muted transition-colors
              hover:bg-surface hover:text-foreground
              disabled:opacity-50
            "
            aria-label={t('actions.close', {
              defaultValue: 'Close',
            })}
          >
            <FiX className="size-5" />
          </button>
        </div>

        {isDataLoading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <div className="
              size-8 animate-spin rounded-full
              border-2 border-brand/20 border-t-brand
            " />

            <p className="text-sm text-muted">
              {t('admins.loading', {
                defaultValue: 'Loading...',
              })}
            </p>
          </div>
        ) : hasDataError ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-sm text-danger">
              {getErrorMessage(
                optionsErrorDetails || adminDetailsErrorDetails,
                t,
              )}
            </p>

            <Button
              icon={<FiRefreshCw />}
              onPress={retryData}
            >
              {t('states.retry', {
                defaultValue: 'Try again',
              })}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="max-h-[65vh] space-y-6 overflow-y-auto p-5 sm:p-6">

              {/* Basic Information */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <FiUsers className="size-4 text-brand" />

                  <h3 className="text-sm font-semibold text-foreground">
                    {t('admins.form.basicInfo', {
                      defaultValue: 'Basic Information',
                    })}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={t('admins.form.name', {
                      defaultValue: 'Full Name',
                    })}
                    required
                  >
                    <input
                      type="text"
                      required
                      maxLength={255}
                      value={form.name}
                      onChange={(event) =>
                        handleChange('name', event.target.value)
                      }
                      placeholder="John Doe"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField
                    label={t('admins.form.phone', {
                      defaultValue: 'Phone',
                    })}
                    required
                  >
                    <input
                      type="tel"
                      required
                      maxLength={20}
                      value={form.phone}
                      onChange={(event) =>
                        handleChange('phone', event.target.value)
                      }
                      placeholder="+20..."
                      className={inputClass}
                    />
                  </FormField>

                  <FormField
                    label={t('admins.form.email', {
                      defaultValue: 'Email Address',
                    })}
                    required
                  >
                    <input
                      type="email"
                      required
                      maxLength={255}
                      value={form.email}
                      onChange={(event) =>
                        handleChange('email', event.target.value)
                      }
                      placeholder="admin@example.com"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField
                    label={t('admins.form.role', {
                      defaultValue: 'Job Role',
                    })}
                    required
                  >
                    <select
                      required
                      value={form.role}
                      onChange={(event) =>
                        handleRoleChange(event.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">
                        {t('admins.form.selectRole', {
                          defaultValue: 'Select a role',
                        })}
                      </option>

                      {roles.map((role) => (
                        <option key={role.id} value={role.name}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>
              </section>

              {/* Password */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <FiLock className="size-4 text-brand" />

                  <h3 className="text-sm font-semibold text-foreground">
                    {t('admins.form.passwordSection', {
                      defaultValue: 'Password',
                    })}
                  </h3>
                </div>

                {isEditing && (
                  <p className="text-xs text-muted">
                    {t('admins.form.passwordHint', {
                      defaultValue: 'Leave these fields empty to keep the current password.',
                    })}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={t('admins.form.password', {
                      defaultValue: 'Password',
                    })}
                    required={!isEditing}
                  >
                    <input
                      type="password"
                      required={!isEditing}
                      minLength={8}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(event) =>
                        handleChange('password', event.target.value)
                      }
                      className={inputClass}
                      placeholder="••••••••"
                    />
                  </FormField>

                  <FormField
                    label={t('admins.form.passwordConfirmation', {
                      defaultValue: 'Confirm Password',
                    })}
                    required={!isEditing || Boolean(form.password)}
                  >
                    <input
                      type="password"
                      required={!isEditing || Boolean(form.password)}
                      minLength={8}
                      autoComplete="new-password"
                      value={form.password_confirmation}
                      onChange={(event) =>
                        handleChange(
                          'password_confirmation',
                          event.target.value,
                        )
                      }
                      className={inputClass}
                      placeholder="••••••••"
                    />
                  </FormField>
                </div>

                {form.password &&
                  form.password !== form.password_confirmation && (
                    <p className="text-xs text-danger">
                      {t('admins.form.passwordMismatch', {
                        defaultValue: 'Passwords do not match.',
                      })}
                    </p>
                  )}
              </section>

              {/* Inherited Permissions */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <FiShield className="size-4 text-brand" />

                  <h3 className="text-sm font-semibold text-foreground">
                    {t('admins.form.inheritedPermissions', {
                      defaultValue: 'Role Permissions',
                    })}
                  </h3>
                </div>

                <p className="text-xs text-muted">
                  {t('admins.form.inheritedDescription', {
                    defaultValue: 'These permissions are inherited automatically from the selected role.',
                  })}
                </p>

                {inheritedPermissions.length > 0 ? (
                  <div className="
                    grid grid-cols-1 gap-2
                    rounded-xl border border-border bg-surface p-3
                    sm:grid-cols-2
                  ">
                    {inheritedPermissions.map((permission) => (
                      <div
                        key={permission.id ?? permission.name}
                        className="flex items-center gap-2 text-sm text-muted"
                      >
                        <FiCheck className="size-4 shrink-0 text-success" />

                        <span>{permission.name}</span>

                        <span className="ms-auto text-[10px]">
                          {t('admins.form.inherited', {
                            defaultValue: 'Inherited',
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="
                    rounded-xl border border-dashed border-border
                    p-4 text-center text-xs text-muted
                  ">
                    {t('admins.form.noInheritedPermissions', {
                      defaultValue: 'Select a role to view its permissions.',
                    })}
                  </div>
                )}
              </section>

              {/* Direct Permissions */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <FiCheck className="size-4 text-brand" />

                  <h3 className="text-sm font-semibold text-foreground">
                    {t('admins.form.extraPermissions', {
                      defaultValue: 'Additional Permissions',
                    })}
                  </h3>
                </div>

                <p className="text-xs text-muted">
                  {t('admins.form.extraDescription', {
                    defaultValue: 'Choose additional permissions for this administrator.',
                  })}
                </p>

                {permissions.length > 0 ? (
                  <div className="
                    grid grid-cols-1 gap-2
                    rounded-xl border border-border p-3
                    sm:grid-cols-2
                  ">
                    {permissions
                      .filter(
                        (permission) =>
                          !inheritedPermissionNames.includes(permission.name),
                      )
                      .map((permission) => {
                        const checked = form.permissions.includes(
                          permission.name,
                        )

                        return (
                          <label
                            key={permission.id}
                            className="
                              flex cursor-pointer items-center gap-3
                              rounded-lg p-2.5 text-sm
                              transition-colors hover:bg-surface
                            "
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(event) =>
                                handlePermissionChange(
                                  permission.name,
                                  event.target.checked,
                                )
                              }
                              className="size-4 shrink-0 accent-brand"
                            />

                            <span className="break-all text-foreground">
                              {permission.name}
                            </span>
                          </label>
                        )
                      })}

                    {permissions.every((permission) =>
                      inheritedPermissionNames.includes(permission.name),
                    ) && (
                        <p className="col-span-full py-3 text-center text-xs text-muted">
                          {t('admins.form.allPermissionsInherited', {
                            defaultValue: 'All available permissions are already included in this role.',
                          })}
                        </p>
                      )}
                  </div>
                ) : (
                  <p className="rounded-xl border border-border p-4 text-center text-xs text-muted">
                    {t('admins.form.noPermissions', {
                      defaultValue: 'No permissions available.',
                    })}
                  </p>
                )}
              </section>

              {/* API Error */}
              {saveError && (
                <div className="
                  rounded-xl border border-danger/20
                  bg-danger/5 p-3 text-sm text-danger
                ">
                  {getErrorMessage(saveError, t)}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="
              flex flex-col-reverse gap-3
              border-t border-border p-5
              sm:flex-row sm:justify-end sm:px-6
            ">
              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className="
                  h-11 rounded-xl border border-border
                  px-5 text-sm font-medium text-foreground
                  transition-colors hover:bg-surface
                  disabled:opacity-50
                "
              >
                {t('actions.cancel', {
                  defaultValue: 'Cancel',
                })}
              </button>

              <button
                type="submit"
                disabled={
                  isSaving ||
                  !form.role ||
                  (Boolean(form.password) &&
                    form.password !== form.password_confirmation)
                }
                className="
                  flex h-11 items-center justify-center gap-2
                  rounded-xl bg-brand px-6
                  text-sm font-semibold text-white
                  transition-opacity hover:opacity-90
                  disabled:cursor-not-allowed disabled:opacity-50
                "
              >
                {isSaving && (
                  <span className="
                    size-4 animate-spin rounded-full
                    border-2 border-white/30 border-t-white
                  " />
                )}

                {isEditing
                  ? t('admins.form.saveChanges', {
                    defaultValue: 'Save Changes',
                  })
                  : t('admins.form.createAdmin', {
                    defaultValue: 'Create Administrator',
                  })}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default function Admins() {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()

  const isRTL = i18n.language.startsWith('ar')

  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)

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

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id
        ? updateAdmin({ id, ...payload })
        : createAdmin(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['admins'],
      })

      setIsModalOpen(false)
      setEditingAdmin(null)
    },
  })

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

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAdmins.length / PAGE_SIZE),
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedAdmins = filteredAdmins.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const activeAdminsCount = admins.filter(
    (admin) => getAdminStatus(admin) === 'Active',
  ).length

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

  const openCreateModal = () => {
    setEditingAdmin(null)
    saveMutation.reset()
    setIsModalOpen(true)
  }

  const openEditModal = (admin) => {
    setEditingAdmin(admin)
    saveMutation.reset()
    setIsModalOpen(true)
  }

  const closeModal = () => {
    if (saveMutation.isPending) return

    setIsModalOpen(false)
    setEditingAdmin(null)
    saveMutation.reset()
  }

  const handleFormSubmit = (payload) => {
    saveMutation.mutate({
      id: editingAdmin?.id,
      payload,
    })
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
          onPress={openCreateModal}
        >
          {t('admins.addAdmin')}
        </Button>
      </header>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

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
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
              placeholder={t('admins.searchPlaceholder')}
              className="
                h-full w-full bg-transparent
                text-sm text-foreground outline-none
                placeholder:text-muted
              "
            />
          </div>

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
                ${isFilterOpen || activeFilter !== 'All'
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
                <p className="px-3 py-2 text-xs font-semibold text-muted">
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
                        ${isActive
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
            {t('admins.found', {
              count: filteredAdmins.length,
            })}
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
              {isFetching
                ? t('admins.retrying')
                : t('states.retry')}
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
              onEdit={openEditModal}
            />

            <div className="
              flex flex-col gap-3
              sm:flex-row sm:items-center sm:justify-between
            ">
              <p className="text-sm text-muted">
                {t('admins.selected', {
                  count: selectedIds.length,
                })}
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

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <AdminFormModal
          key={editingAdmin?.id || 'new-admin'}
          admin={editingAdmin}
          onClose={closeModal}
          onSubmit={handleFormSubmit}
          isSaving={saveMutation.isPending}
          saveError={saveMutation.error}
        />
      )}
    </div>
  )
}
