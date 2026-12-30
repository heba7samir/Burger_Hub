import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  FiPlus, FiUsers, FiChevronLeft, FiChevronRight, FiSearch,
  FiCheck, FiRefreshCw, FiX, FiShield, FiLock, FiMail, FiPhone, FiEdit2,
} from 'react-icons/fi'

import { Button, Card } from '@/components/common'
import {
  getAdmins, getAdminFormOptions, getAdminById, createAdmin, updateAdmin,
} from '@/services/admins'

const PAGE_SIZE = 6

const roleLabel = (name = '') => name.replace(/_/g, ' ')

const inputClass = 'h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10'
const spinnerClass = 'size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand'
const pageButtonClass = 'flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40'

// The API wraps everything in { data }. Works whether the service
// returns the axios response, the body, or the payload itself.
const unwrap = (res) => res?.data?.data ?? res?.data ?? res

function getAdminRole(admin) {
  if (admin.business_role) return admin.business_role

  return (admin.roles || [])
    .map((role) => (typeof role === 'string' ? role : role?.name))
    .filter(Boolean)
    .join(', ')
}

function getAdminTime(admin) {
  const time = new Date(admin.created_at || 0).getTime()
  return Number.isNaN(time) ? 0 : time
}

function matchesSearch(admin, search) {
  const term = search.trim().toLowerCase()
  if (!term) return true

  return [admin.name, admin.email, admin.phone, getAdminRole(admin)].some(
    (value) => String(value ?? '').toLowerCase().includes(term),
  )
}

function getErrorMessage(error, t) {
  const status = error?.response?.status
  const data = error?.response?.data

  if (status === 401) {
    return t('errors.unauthorized', { defaultValue: t('errors.generic') })
  }

  // Laravel validation errors
  if (status === 422 && data?.errors) {
    return Object.values(data.errors).flat().join(' ')
  }

  if (status === 403) return data?.message || t('errors.forbidden')

  return data?.message || error?.message || t('errors.generic')
}

function Pagination({ currentPage, totalPages, totalItems, onPageChange, t, isRTL }) {
  const from = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const to = Math.min(currentPage * PAGE_SIZE, totalItems)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted">
        {t('pagination.summary', { from, to, total: totalItems })}
      </p>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className={pageButtonClass}
          aria-label={t('pagination.previous')}
        >
          {isRTL ? <FiChevronRight /> : <FiChevronLeft />}
        </button>

        <span className="min-w-12 text-center text-sm text-foreground">
          {t('pagination.page', { current: currentPage, total: totalPages })}
        </span>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className={pageButtonClass}
          aria-label={t('pagination.next')}
        >
          {isRTL ? <FiChevronLeft /> : <FiChevronRight />}
        </button>
      </div>
    </div>
  )
}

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

function SectionTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 text-brand" />
      <h3 className="text-sm font-semibold text-foreground">{children}</h3>
    </div>
  )
}

function toForm(admin) {
  return {
    name: admin?.name || '',
    phone: admin?.phone || '',
    email: admin?.email || '',
    role: admin?.business_role || '',
    password: '',
    password_confirmation: '',
    permissions: Array.isArray(admin?.permissions) ? admin.permissions : [],
  }
}

function AdminFormModal({ admin, onClose, onSubmit, isSaving, saveError }) {
  const { t } = useTranslation()
  const isEditing = Boolean(admin?.id)
  const [form, setForm] = useState(() => toForm(admin))

  const optionsQuery = useQuery({
    queryKey: ['admin-form-options'],
    queryFn: async () => unwrap(await getAdminFormOptions()),
    retry: false,
  })

  const detailsQuery = useQuery({
    queryKey: ['admin-details', admin?.id],
    queryFn: async () => unwrap(await getAdminById(admin.id)),
    enabled: isEditing,
    retry: false,
  })

  const adminDetails = detailsQuery.data

  useEffect(() => {
    if (isEditing && adminDetails) setForm(toForm(adminDetails))
  }, [adminDetails, isEditing])

  const roles = optionsQuery.data?.roles || []
  const permissions = optionsQuery.data?.permissions || []

  const inherited = roles.find((role) => role.name === form.role)?.permissions || []
  const inheritedNames = inherited.map((permission) => permission.name)

  // { products: [...], categories: [...] }
  const groups = permissions.reduce((result, permission) => {
    const group = permission.name.split('.')[0]
    result[group] = [...(result[group] || []), permission]
    return result
  }, {})

  const passwordMismatch =
    Boolean(form.password) && form.password !== form.password_confirmation

  const setField = (field) => (event) => {
    const { value } = event.target
    setForm((current) => ({ ...current, [field]: value }))
  }

  const togglePermission = (name, checked) => {
    setForm((current) => ({
      ...current,
      permissions: checked
        ? [...new Set([...current.permissions, name])]
        : current.permissions.filter((item) => item !== name),
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      role: form.role,
      // Only direct permissions that the role does not already give.
      permissions: form.permissions.filter(
        (name) => !inheritedNames.includes(name),
      ),
    }

    if (!isEditing || form.password) {
      payload.password = form.password
      payload.password_confirmation = form.password_confirmation
    }

    onSubmit(payload)
  }

  const isDataLoading =
    optionsQuery.isLoading || (isEditing && detailsQuery.isLoading)
  const dataError = optionsQuery.error || (isEditing && detailsQuery.error)

  const retryData = () => {
    optionsQuery.refetch()
    if (isEditing) detailsQuery.refetch()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose()
      }}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col border-s border-border bg-card shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-form-title"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 id="admin-form-title" className="text-lg font-bold text-foreground">
              {isEditing
                ? t('admins.form.editTitle', { defaultValue: 'Edit Administrator' })
                : t('admins.form.createTitle', { defaultValue: 'Add Administrator' })}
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
            className="flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground disabled:opacity-50"
            aria-label={t('actions.close', { defaultValue: 'Close' })}
          >
            <FiX className="size-5" />
          </button>
        </div>

        {isDataLoading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <div className={spinnerClass} />
            <p className="text-sm text-muted">
              {t('admins.loading', { defaultValue: 'Loading...' })}
            </p>
          </div>
        ) : dataError ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-sm text-danger">{getErrorMessage(dataError, t)}</p>
            <Button icon={<FiRefreshCw />} onPress={retryData}>
              {t('states.retry', { defaultValue: 'Try again' })}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-7 overflow-y-auto p-5 sm:p-6">
              <section className="space-y-4">
                <SectionTitle icon={FiUsers}>
                  {t('admins.form.basicInfo', { defaultValue: 'Basic Information' })}
                </SectionTitle>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={t('admins.form.name', { defaultValue: 'Full Name' })}
                    required
                  >
                    <input
                      type="text"
                      required
                      maxLength={255}
                      value={form.name}
                      onChange={setField('name')}
                      placeholder="John Doe"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField
                    label={t('admins.form.phone', { defaultValue: 'Phone' })}
                    required
                  >
                    <input
                      type="tel"
                      required
                      maxLength={11}
                      value={form.phone}
                      onChange={setField('phone')}
                      placeholder="01xxxxxxxxx"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField
                    label={t('admins.form.email', { defaultValue: 'Email Address' })}
                    required
                  >
                    <input
                      type="email"
                      required
                      maxLength={255}
                      value={form.email}
                      onChange={setField('email')}
                      placeholder="admin@example.com"
                      className={inputClass}
                    />
                  </FormField>

                </div>
              </section>

              <section className="space-y-3">
                <SectionTitle icon={FiShield}>
                  {t('admins.form.role', { defaultValue: 'Job Role' })}
                </SectionTitle>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {roles.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      aria-pressed={form.role === role.name}
                      onClick={() => setForm((current) => ({ ...current, role: role.name }))}
                      className={`rounded-xl border p-3 text-start transition-colors ${form.role === role.name
                        ? 'border-brand bg-brand/10'
                        : 'border-border hover:border-brand'
                        }`}
                    >
                      <span className="block text-sm font-semibold capitalize text-foreground">
                        {roleLabel(role.name)}
                      </span>
                      <span className="text-xs text-muted">
                        {role.permissions?.length || 0}{' '}
                        {t('admins.form.permissionsCount', { defaultValue: 'permissions' })}
                      </span>
                    </button>
                  ))}
                </div>

                {roles.length === 0 && (
                  <p className="text-xs text-danger">
                    {t('admins.form.noRoles', {
                      defaultValue: 'No job roles found. Create a role first.',
                    })}
                  </p>
                )}
              </section>

              <section className="space-y-4">
                <SectionTitle icon={FiLock}>
                  {t('admins.form.passwordSection', { defaultValue: 'Password' })}
                </SectionTitle>

                {isEditing && (
                  <p className="text-xs text-muted">
                    {t('admins.form.passwordHint', {
                      defaultValue: 'Leave these fields empty to keep the current password.',
                    })}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={t('admins.form.password', { defaultValue: 'Password' })}
                    required={!isEditing}
                  >
                    <input
                      type="password"
                      required={!isEditing}
                      minLength={8}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={setField('password')}
                      placeholder="••••••••"
                      className={inputClass}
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
                      onChange={setField('password_confirmation')}
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </FormField>
                </div>

                {passwordMismatch && (
                  <p className="text-xs text-danger">
                    {t('admins.form.passwordMismatch', {
                      defaultValue: 'Passwords do not match.',
                    })}
                  </p>
                )}
              </section>

              <section className="space-y-3">
                <SectionTitle icon={FiCheck}>
                  {t('admins.form.permissions', { defaultValue: 'Permissions' })}
                </SectionTitle>
                <p className="text-xs text-muted">
                  {t('admins.form.permissionsHint', {
                    defaultValue: 'Permissions from the role are locked. Tap others to add them.',
                  })}
                </p>

                {Object.entries(groups).map(([group, items]) => (
                  <div key={group} className="rounded-xl border border-border p-3">
                    <p className="mb-2 text-xs font-semibold capitalize text-muted">{group}</p>
                    <div className="flex flex-wrap gap-2">
                      {items.map(({ name }) => {
                        const locked = inheritedNames.includes(name)
                        const active = locked || form.permissions.includes(name)

                        return (
                          <button
                            key={name}
                            type="button"
                            disabled={locked}
                            aria-pressed={active}
                            onClick={() => togglePermission(name, !active)}
                            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${active
                              ? 'border-brand bg-brand/10 text-brand'
                              : 'border-border text-foreground hover:border-brand'
                              } ${locked ? 'cursor-default opacity-60' : ''}`}
                          >
                            {locked ? <FiLock /> : active && <FiCheck />}
                            {name.split('.')[1] || name}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </section>

              {saveError && (
                <div className="rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger">
                  {getErrorMessage(saveError, t)}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-border p-5 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className="h-11 rounded-xl border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface disabled:opacity-50"
              >
                {t('actions.cancel', { defaultValue: 'Cancel' })}
              </button>

              <button
                type="submit"
                disabled={isSaving || !form.role || passwordMismatch}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving && (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                )}
                {isEditing
                  ? t('admins.form.saveChanges', { defaultValue: 'Save Changes' })
                  : t('admins.form.createAdmin', { defaultValue: 'Create Administrator' })}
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
  const [roleFilter, setRoleFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)

  const { data: admins = [], isLoading, isError, error, refetch, isFetching } =
    useQuery({
      queryKey: ['admins'],
      queryFn: async () => unwrap(await getAdmins()),
      retry: false,
    })

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id ? updateAdmin({ id, ...payload }) : createAdmin(payload),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admins'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-details'] }),
      ])
      setIsModalOpen(false)
      setEditingAdmin(null)
    },
  })

  const roleTabs = useMemo(
    () => ['all', ...new Set(admins.map((admin) => admin.business_role).filter(Boolean))],
    [admins],
  )

  const filteredAdmins = useMemo(
    () =>
      admins
        .filter((admin) => matchesSearch(admin, search))
        .filter((admin) => roleFilter === 'all' || admin.business_role === roleFilter)
        .sort((a, b) => getAdminTime(b) - getAdminTime(a)),
    [admins, search, roleFilter],
  )

  const totalPages = Math.max(1, Math.ceil(filteredAdmins.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginatedAdmins = filteredAdmins.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const openModal = (admin = null) => {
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

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold text-foreground">
            {t('admins.title')}
            <span className="rounded-full bg-brand/10 px-3 py-0.5 text-sm text-brand">
              {isLoading ? '—' : admins.length}
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted">{t('admins.description')}</p>
        </div>
        <Button icon={<FiPlus />} onPress={() => openModal()}>
          {t('admins.addAdmin')}
        </Button>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {roleTabs.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => { setRoleFilter(role); setPage(1) }}
              className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${roleFilter === role
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-card text-foreground hover:border-brand'
                }`}
            >
              {role === 'all' ? t('admins.filters.all') : roleLabel(role)}
            </button>
          ))}
        </div>

        <label className="flex h-11 w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 focus-within:border-brand lg:max-w-xs">
          <FiSearch className="size-4 shrink-0 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1) }}
            placeholder={t('admins.searchPlaceholder')}
            className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
          />
        </label>
      </div>

      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className={spinnerClass} />
        </div>
      ) : isError ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-danger">{getErrorMessage(error, t)}</p>
          <Button icon={<FiRefreshCw />} onPress={() => refetch()} isDisabled={isFetching}>
            {t('states.retry')}
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {paginatedAdmins.map((admin) => (
              <Card key={admin.id} className="!p-5 border border-border transition-all hover:border-brand hover:shadow-md">
                <div className="flex items-start gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-lg font-bold uppercase text-brand">
                    {admin.name?.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-foreground">{admin.name}</h3>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-xs capitalize text-muted">
                      {admin.business_role === 'super_admin' && <FiShield className="text-brand" />}
                      {roleLabel(getAdminRole(admin)) || '—'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal(admin)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted hover:border-brand hover:text-brand"
                    aria-label={t('actions.edit', { defaultValue: 'Edit' })}
                  >
                    <FiEdit2 />
                  </button>
                </div>

                <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted">
                  <p className="flex items-center gap-2"><FiMail className="shrink-0" /><span className="truncate" dir="ltr">{admin.email}</span></p>
                  <p className="flex items-center gap-2"><FiPhone className="shrink-0" /><span dir="ltr">{admin.phone}</span></p>
                </div>
              </Card>
            ))}
          </div>

          {filteredAdmins.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
              {t('admins.empty', { defaultValue: 'No administrators found.' })}
            </p>
          )}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredAdmins.length}
            onPageChange={setPage}
            t={t}
            isRTL={isRTL}
          />
        </>
      )}

      {isModalOpen && (
        <AdminFormModal
          key={editingAdmin?.id || 'new-admin'}
          admin={editingAdmin}
          onClose={closeModal}
          onSubmit={(payload) =>
            saveMutation.mutate({ id: editingAdmin?.id, payload })
          }
          isSaving={saveMutation.isPending}
          saveError={saveMutation.error}
        />
      )}
    </div>
  )
}