import {  useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  FiPlus, FiUsers, FiChevronLeft, FiChevronRight, FiSearch,
  FiCheck, FiRefreshCw, FiX, FiShield, FiLock, FiMail, FiPhone,
  FiEdit2, FiTrash2, FiMoreVertical, FiCalendar, FiRotateCcw,
} from 'react-icons/fi'
import { toast } from 'sonner'

import { Button, Card } from '@/components/common'
import {
  getAdmins,
  getAdminFormOptions,
  getAdminById,
  createAdmin,
  updateAdmin,
  getDeletedAdmins,
  deleteAdmin,
  restoreAdmin,
} from '@/services/admins'

const PAGE_SIZE = 6

const roleLabel = (name = '') => name.replace(/_/g, ' ')

const inputClass = 'h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10'
const spinnerClass = 'size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand'
const pageButtonClass = 'flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40'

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
    return t('errors.unauthorized', { defaultValue: t('errors.generic', { defaultValue: 'You are not authorized.' }) })
  }

  if (status === 422 && data?.errors) {
    return Object.values(data.errors).flat().join(' ')
  }

  if (status === 403) return data?.message || t('errors.forbidden', { defaultValue: 'You do not have permission to perform this action.' })

  return data?.message || error?.message || t('errors.generic', { defaultValue: 'Something went wrong.' })
}

function formatDate(value, language) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat(language?.startsWith('ar') ? 'ar-EG' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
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
            <p className="text-sm text-danger">
              {getErrorMessage(dataError, t)}
            </p>
            <Button icon={<FiRefreshCw />} onPress={retryData}>
              {t('states.retry', { defaultValue: 'Try again' })}
            </Button>
          </div>
        ) : (
          <AdminFormContent
            key={admin?.id || 'new-admin'}
            admin={isEditing ? detailsQuery.data : null}
            roles={optionsQuery.data?.roles || []}
            permissions={optionsQuery.data?.permissions || []}
            isEditing={isEditing}
            onClose={onClose}
            onSubmit={onSubmit}
            isSaving={isSaving}
            saveError={saveError}
          />
        )}
      </div>
    </div>
  )
}

function AdminFormContent({
  admin,
  roles,
  permissions,
  isEditing,
  onClose,
  onSubmit,
  isSaving,
  saveError,
}) {
  const { t } = useTranslation()
  const [form, setForm] = useState(() => toForm(admin))

  const inherited =
    roles.find((role) => role.name === form.role)?.permissions || []

  const inheritedNames = inherited.map((permission) => permission.name)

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

  return (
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
                onClick={() =>
                  setForm((current) => ({ ...current, role: role.name }))
                }
                className={`rounded-xl border p-3 text-start transition-colors ${
                  form.role === role.name
                    ? 'border-brand bg-brand/10'
                    : 'border-border hover:border-brand'
                }`}
              >
                <span className="block text-sm font-semibold capitalize text-foreground">
                  {roleLabel(role.name)}
                </span>
                <span className="text-xs text-muted">
                  {role.permissions?.length || 0}{' '}
                  {t('admins.form.permissionsCount', {
                    defaultValue: 'permissions',
                  })}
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
              <p className="mb-2 text-xs font-semibold capitalize text-muted">
                {group}
              </p>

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
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        active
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
  )
}


function AdminDetailsModal({ admin, onClose, language }) {
  const { t } = useTranslation()

  const detailsQuery = useQuery({
    queryKey: ['admin-details', admin.id],
    queryFn: async () => unwrap(await getAdminById(admin.id)),
    retry: false,
  })

  const details = detailsQuery.data || admin
  const roles = Array.isArray(details.roles)
    ? details.roles.map((role) => typeof role === 'string' ? role : role?.name).filter(Boolean)
    : []
  const permissions = Array.isArray(details.permissions) ? details.permissions : []

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-details-title"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 id="admin-details-title" className="text-lg font-bold text-foreground">
              {t('admins.details.title', { defaultValue: 'Administrator Details' })}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {t('admins.details.description', { defaultValue: 'Complete administrator information.' })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground"
            aria-label={t('actions.close', { defaultValue: 'Close' })}
          >
            <FiX className="size-5" />
          </button>
        </div>

        {detailsQuery.isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className={spinnerClass} />
          </div>
        ) : detailsQuery.isError ? (
          <div className="space-y-3 p-6 text-center">
            <p className="text-sm text-danger">{getErrorMessage(detailsQuery.error, t)}</p>
            <Button icon={<FiRefreshCw />} onPress={() => detailsQuery.refetch()}>
              {t('states.retry', { defaultValue: 'Try again' })}
            </Button>
          </div>
        ) : (
          <div className="max-h-[calc(90vh-76px)] space-y-6 overflow-y-auto p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-xl font-bold uppercase text-brand">
                {details.name?.charAt(0) || '?'}
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-foreground">{details.name || '—'}</h3>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-xs capitalize text-muted">
                  {details.business_role === 'super_admin' && <FiShield className="text-brand" />}
                  {roleLabel(getAdminRole(details)) || '—'}
                </span>
              </div>
            </div>

            <section className="space-y-3">
              <SectionTitle icon={FiUsers}>
                {t('admins.details.basicInfo', { defaultValue: 'Basic Information' })}
              </SectionTitle>
              <div className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted">{t('admins.form.name', { defaultValue: 'Name' })}</p>
                  <p className="mt-1 break-words text-sm font-medium text-foreground">{details.name || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">{t('admins.form.email', { defaultValue: 'Email' })}</p>
                  <p className="mt-1 break-all text-sm font-medium text-foreground" dir="ltr">{details.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">{t('admins.form.phone', { defaultValue: 'Phone' })}</p>
                  <p className="mt-1 text-sm font-medium text-foreground" dir="ltr">{details.phone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">{t('admins.details.createdAt', { defaultValue: 'Created At' })}</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-foreground">
                    <FiCalendar className="shrink-0 text-muted" />
                    {formatDate(details.created_at, language)}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted">{t('admins.details.businessRole', { defaultValue: 'Business Role' })}</p>
                  <p className="mt-1 text-sm font-medium capitalize text-foreground">
                    {roleLabel(details.business_role || '') || '—'}
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <SectionTitle icon={FiShield}>
                {t('admins.details.roles', { defaultValue: 'Roles' })}
              </SectionTitle>
              {roles.length ? (
                <div className="flex flex-wrap gap-2">
                  {roles.map((role) => (
                    <span key={role} className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs capitalize text-foreground">
                      {roleLabel(role)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-border p-3 text-sm text-muted">
                  {t('admins.details.noRoles', { defaultValue: 'No roles available.' })}
                </p>
              )}
            </section>

            <section className="space-y-3">
              <SectionTitle icon={FiLock}>
                {t('admins.details.directPermissions', { defaultValue: 'Direct Permissions' })}
              </SectionTitle>
              <p className="text-xs text-muted">
                {t('admins.details.permissionsHint', { defaultValue: 'Additional permissions assigned directly to this administrator.' })}
              </p>
              {permissions.length ? (
                <div className="flex flex-wrap gap-2">
                  {permissions.map((permission) => {
                    const name = typeof permission === 'string' ? permission : permission?.name
                    return name ? (
                      <span key={name} className="rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-xs text-brand">
                        {name}
                      </span>
                    ) : null
                  })}
                </div>
              ) : (
                <p className="rounded-xl border border-border p-3 text-sm text-muted">
                  {t('admins.details.noDirectPermissions', { defaultValue: 'No direct permissions assigned.' })}
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

function ConfirmDeleteModal({ admin, isDeleting, error, onCancel, onConfirm }) {
  const { t } = useTranslation()

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) onCancel()
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-6" role="dialog" aria-modal="true">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
          <FiTrash2 className="size-5" />
        </div>
        <h2 className="mt-4 text-center text-lg font-bold text-foreground">
          {t('admins.delete.title', { defaultValue: 'Delete Administrator?' })}
        </h2>
        <p className="mt-2 text-center text-sm leading-6 text-muted">
          {t('admins.delete.message', {
            name: admin.name,
            defaultValue: `Are you sure you want to delete ${admin.name}? You can restore this administrator later.`,
          })}
        </p>

        {error && (
          <p className="mt-4 rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger">
            {getErrorMessage(error, t)}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="h-11 rounded-xl border border-border px-5 text-sm font-medium text-foreground hover:bg-surface disabled:opacity-50"
          >
            {t('actions.cancel', { defaultValue: 'Cancel' })}
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-danger px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {isDeleting && <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
            {t('admins.delete.confirm', { defaultValue: 'Delete Administrator' })}
          </button>
        </div>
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
  const [view, setView] = useState('active')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)
  const [detailsAdmin, setDetailsAdmin] = useState(null)
  const [deletingAdmin, setDeletingAdmin] = useState(null)

  const adminsQuery = useQuery({
    queryKey: ['admins'],
    queryFn: async () => unwrap(await getAdmins()),
    retry: false,
  })

  const deletedAdminsQuery = useQuery({
    queryKey: ['admins', 'deleted'],
    queryFn: async () => unwrap(await getDeletedAdmins()),
    enabled: view === 'deleted',
    retry: false,
  })

  const admins = useMemo(
  () => (Array.isArray(adminsQuery.data) ? adminsQuery.data : []),
  [adminsQuery.data],
)

const deletedAdmins = useMemo(
  () =>
    Array.isArray(deletedAdminsQuery.data)
      ? deletedAdminsQuery.data
      : [],
  [deletedAdminsQuery.data],
)

const isDeletedView = view === 'deleted'
const currentAdmins = isDeletedView ? deletedAdmins : admins
const currentQuery = isDeletedView ? deletedAdminsQuery : adminsQuery

  const invalidateAdminLists = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admins'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-details'] }),
    ])
  }

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id ? updateAdmin({ id, ...payload }) : createAdmin(payload),
    onSuccess: async () => {
      await invalidateAdminLists()
      setIsModalOpen(false)
      setEditingAdmin(null)
      toast.success(t('admins.messages.saved', { defaultValue: 'Administrator saved successfully.' }))
    },
    onError: (error) => toast.error(getErrorMessage(error, t)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteAdmin(id),
    onSuccess: async () => {
      await invalidateAdminLists()
      setDeletingAdmin(null)
      toast.success(t('admins.messages.deleted', { defaultValue: 'Administrator moved to deleted list.' }))
    },
  })

  const restoreMutation = useMutation({
    mutationFn: (id) => restoreAdmin(id),
    onSuccess: async () => {
      await invalidateAdminLists()
      toast.success(t('admins.messages.restored', { defaultValue: 'Administrator restored successfully.' }))
    },
    onError: (error) => toast.error(getErrorMessage(error, t)),
  })

  const roleTabs = useMemo(
    () => ['all', ...new Set(admins.map((admin) => admin.business_role).filter(Boolean))],
    [admins],
  )

  const filteredAdmins = useMemo(
    () =>
      currentAdmins
        .filter((admin) => matchesSearch(admin, search))
        .filter((admin) => isDeletedView || roleFilter === 'all' || admin.business_role === roleFilter)
        .sort((a, b) => getAdminTime(b) - getAdminTime(a)),
    [currentAdmins, search, roleFilter, isDeletedView],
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

  const changeView = (nextView) => {
    setView(nextView)
    setPage(1)
    setSearch('')
    setRoleFilter('all')
  }

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold text-foreground">
            {t('admins.title')}
            <span className="rounded-full bg-brand/10 px-3 py-0.5 text-sm text-brand">
              {currentQuery.isLoading ? '—' : currentAdmins.length}
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted">{t('admins.description')}</p>
        </div>
        {!isDeletedView && (
          <Button icon={<FiPlus />} onPress={() => openModal()}>
            {t('admins.addAdmin')}
          </Button>
        )}
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => changeView('active')}
          className={`rounded-full border px-4 py-2 text-sm transition-colors ${!isDeletedView
            ? 'border-brand bg-brand text-white'
            : 'border-border bg-card text-foreground hover:border-brand'
          }`}
        >
          {t('admins.tabs.active', { defaultValue: 'Active Admins' })}
        </button>
        <button
          type="button"
          onClick={() => changeView('deleted')}
          className={`rounded-full border px-4 py-2 text-sm transition-colors ${isDeletedView
            ? 'border-brand bg-brand text-white'
            : 'border-border bg-card text-foreground hover:border-brand'
          }`}
        >
          {t('admins.tabs.deleted', { defaultValue: 'Deleted Admins' })}
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {!isDeletedView ? (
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
        ) : <div />}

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

      {currentQuery.isLoading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className={spinnerClass} />
        </div>
      ) : currentQuery.isError ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-danger">{getErrorMessage(currentQuery.error, t)}</p>
          <Button
            icon={<FiRefreshCw />}
            onPress={() => currentQuery.refetch()}
            isDisabled={currentQuery.isFetching}
          >
            {t('states.retry')}
          </Button>
        </div>
      ) : (
        <>
          
<div className="grid grid-cols-1 justify-start gap-4 sm:grid-cols-[repeat(2,minmax(0,360px))]">
  {paginatedAdmins.map((admin) => (
    <Card
      key={admin.id}
      className="!p-4 w-full border border-border transition-all hover:border-brand hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-5">
        {/* Admin Info */}
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-lg font-bold uppercase text-brand">
            {admin.name?.charAt(0)}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-foreground">
              {admin.name}
            </h3>

            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-xs capitalize text-muted">
              {admin.business_role === 'super_admin' && (
                <FiShield className="text-brand" />
              )}
              {roleLabel(getAdminRole(admin)) || '—'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex shrink-0 items-center gap-1">
          {!isDeletedView && (
            <>
              <button
                type="button"
                onClick={() => openModal(admin)}
                className="flex size-9 items-center justify-center rounded-lg border border-border text-muted hover:border-brand hover:text-brand"
                aria-label={t('actions.edit', { defaultValue: 'Edit' })}
                title={t('actions.edit', { defaultValue: 'Edit' })}
              >
                <FiEdit2 />
              </button>

              <button
                type="button"
                onClick={() => {
                  deleteMutation.reset()
                  setDeletingAdmin(admin)
                }}
                className="flex size-9 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-danger hover:text-danger"
                aria-label={t('actions.delete', { defaultValue: 'Delete' })}
                title={t('actions.delete', { defaultValue: 'Delete' })}
              >
                <FiTrash2 />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setDetailsAdmin(admin)}
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-brand hover:text-brand"
            aria-label={t('admins.details.open', { defaultValue: 'View details' })}
            title={t('admins.details.open', { defaultValue: 'View details' })}
          >
            <FiMoreVertical />
          </button>

          {isDeletedView && (
            <button
              type="button"
              disabled={restoreMutation.isPending}
              onClick={() => restoreMutation.mutate(admin.id)}
              className="flex size-9 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
              aria-label={t('admins.actions.restore', { defaultValue: 'Restore' })}
              title={t('admins.actions.restore', { defaultValue: 'Restore' })}
            >
              <FiRotateCcw />
            </button>
          )}
        </div>
      </div>

      {/* Contact Info */}
      <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted">
        <p className="flex items-center gap-2">
          <FiMail className="shrink-0" />
          <span className="truncate" dir="ltr">{admin.email}</span>
        </p>

        <p className="flex items-center gap-2">
          <FiPhone className="shrink-0" />
          <span dir="ltr">{admin.phone}</span>
        </p>
      </div>
    </Card>
  ))}
</div>


          {filteredAdmins.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
              {isDeletedView
                ? t('admins.emptyDeleted', { defaultValue: 'No deleted administrators found.' })
                : t('admins.empty', { defaultValue: 'No administrators found.' })}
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

      {detailsAdmin && (
        <AdminDetailsModal
          admin={detailsAdmin}
          language={i18n.language}
          onClose={() => setDetailsAdmin(null)}
        />
      )}

      {deletingAdmin && (
        <ConfirmDeleteModal
          admin={deletingAdmin}
          isDeleting={deleteMutation.isPending}
          error={deleteMutation.error}
          onCancel={() => {
            if (!deleteMutation.isPending) {
              setDeletingAdmin(null)
              deleteMutation.reset()
            }
          }}
          onConfirm={() => deleteMutation.mutate(deletingAdmin.id)}
        />
      )}
    </div>
  )
}
