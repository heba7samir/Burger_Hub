
import {useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  FiUser, FiMail, FiPhone, FiShield,
  FiEdit2, FiX, FiRefreshCw, FiSave,
} from 'react-icons/fi'
import { toast } from 'sonner'

import { Button, Card } from '@/components/common'
import { getAdminProfile, updateAdminProfile } from '@/services/admins'
import { useAuthStore } from '@/store/useAuthStore'

const inputClass =
  'h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10'

const spinnerClass =
  'size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand'

function getErrorMessage(error, t) {
  const status = error?.response?.status
  const data = error?.response?.data

  if (status === 401) {
    return t('errors.unauthorized', {
      defaultValue: 'You are not authorized.',
    })
  }

  if (status === 422 && data?.errors) {
    return Object.values(data.errors).flat().join(' ')
  }

  if (status === 403) {
    return data?.message || 'You do not have permission to perform this action.'
  }

  return data?.message || error?.message || 'Something went wrong.'
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 text-brand" />
      <h3 className="text-sm font-semibold text-foreground">{children}</h3>
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </label>
  )
}

function getRoles(roles) {
  if (!Array.isArray(roles)) return []

  return roles
    .map((role) => typeof role === 'string' ? role : role?.name)
    .filter(Boolean)
}

export default function Profile() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const updateAdmin = useAuthStore((state) => state.updateAdmin)

  const [isEditing, setIsEditing] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
  })

  const profileQuery = useQuery({
    queryKey: ['admin-profile'],
    queryFn: getAdminProfile,
    retry: false,
  })

  const profile = profileQuery.data
  const roles = getRoles(profile?.roles)

 const handleEdit = () => {
  setForm({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
  })

  setIsEditing(true)
}

  const updateMutation = useMutation({
    mutationFn: updateAdminProfile,

    onSuccess: (updatedProfile) => {
      updateAdmin(updatedProfile)

      queryClient.setQueryData(['admin-profile'], updatedProfile)
      queryClient.invalidateQueries({ queryKey: ['admins'] })

      setIsEditing(false)

      toast.success(
        t('profile.messages.updated', {
          defaultValue: 'Profile updated successfully.',
        }),
      )
    },

    onError: (error) => {
      toast.error(getErrorMessage(error, t))
    },
  })

  const handleSubmit = (event) => {
    event.preventDefault()

    updateMutation.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    })
  }

  const openEditModal = () => {
    setForm({
      name: profile.name || '',
      email: profile.email || '',
      phone: profile.phone || '',
    })
    updateMutation.reset()
    setIsEditing(true)
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Page Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('profile.title', { defaultValue: 'My Profile' })}
          </h1>

          <p className="mt-1 text-sm text-muted">
            {t('profile.description', {
              defaultValue: 'View and manage your personal account information.',
            })}
          </p>
        </div>

        {profile && (
          <Button icon={<FiEdit2 />}  onPress={handleEdit}>
            {t('profile.edit', { defaultValue: 'Edit Profile' })}
          </Button>
        )}
      </header>

      {/* Loading */}
      {profileQuery.isLoading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className={spinnerClass} />
        </div>
      ) : profileQuery.isError ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-danger">
            {getErrorMessage(profileQuery.error, t)}
          </p>

          <Button
            icon={<FiRefreshCw />}
            onPress={() => profileQuery.refetch()}
            isDisabled={profileQuery.isFetching}
          >
            {t('states.retry', { defaultValue: 'Try again' })}
          </Button>
        </div>
      ) : profile ? (
        <>
          {/* Profile Summary */}
          <Card className="!p-5 border border-border">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-2xl font-bold uppercase text-brand">
                {profile.name?.charAt(0) || '?'}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-bold text-foreground">
                  {profile.name}
                </h2>

                <p className="mt-1 text-sm text-muted" dir="ltr">
                  {profile.email}
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {roles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1 text-xs capitalize text-brand"
                    >
                      {role === 'super_admin' && <FiShield />}
                      {role.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Personal Information */}
          <Card className="!p-5 space-y-5 border border-border">
            <div className="flex items-center justify-between gap-3">
              <SectionTitle icon={FiUser}>
                {t('profile.personalInfo', {
                  defaultValue: 'Personal Information',
                })}
              </SectionTitle>

              <button
                type="button"
                onClick={openEditModal}
                className="flex size-9 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-brand hover:text-brand"
                title={t('profile.edit', { defaultValue: 'Edit Profile' })}
                aria-label={t('profile.edit', { defaultValue: 'Edit Profile' })}
              >
                <FiEdit2 />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2 text-muted">
                  <FiUser className="size-4 text-brand" />
                  <span className="text-xs">
                    {t('profile.name', { defaultValue: 'Full Name' })}
                  </span>
                </div>

                <p className="mt-2 break-words text-sm font-semibold text-foreground">
                  {profile.name || '—'}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2 text-muted">
                  <FiMail className="size-4 text-brand" />
                  <span className="text-xs">
                    {t('profile.email', { defaultValue: 'Email Address' })}
                  </span>
                </div>

                <p className="mt-2 break-all text-sm font-semibold text-foreground" dir="ltr">
                  {profile.email || '—'}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2 text-muted">
                  <FiPhone className="size-4 text-brand" />
                  <span className="text-xs">
                    {t('profile.phone', { defaultValue: 'Phone Number' })}
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-foreground" dir="ltr">
                  {profile.phone || '—'}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2 text-muted">
                  <FiShield className="size-4 text-brand" />
                  <span className="text-xs">
                    {t('profile.accountId', { defaultValue: 'Account ID' })}
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-foreground">
                  #{profile.id}
                </p>
              </div>

            </div>
          </Card>
        </>
      ) : null}

      {/* Edit Profile Modal */}
      {isEditing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !updateMutation.isPending) {
              setIsEditing(false)
            }
          }}
        >
          <div
            className="flex h-full w-full max-w-xl flex-col border-s border-border bg-card shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-edit-title"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="profile-edit-title"
                  className="text-lg font-bold text-foreground"
                >
                  {t('profile.editTitle', { defaultValue: 'Edit Profile' })}
                </h2>

                <p className="mt-1 text-xs text-muted">
                  {t('profile.editDescription', {
                    defaultValue: 'Update your personal account information.',
                  })}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEditing(false)}
                disabled={updateMutation.isPending}
                className="flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground disabled:opacity-50"
                aria-label={t('actions.close', { defaultValue: 'Close' })}
              >
                <FiX className="size-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">

                <section className="space-y-4">
                  <SectionTitle icon={FiUser}>
                    {t('profile.personalInfo', {
                      defaultValue: 'Personal Information',
                    })}
                  </SectionTitle>

                  <FormField
                    label={t('profile.name', { defaultValue: 'Full Name' })}
                  >
                    <input
                      type="text"
                      required
                      maxLength={255}
                      value={form.name}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      className={inputClass}
                      placeholder="Your name"
                    />
                  </FormField>

                  <FormField
                    label={t('profile.email', { defaultValue: 'Email Address' })}
                  >
                    <input
                      type="email"
                      required
                      maxLength={255}
                      value={form.email}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                      className={inputClass}
                      placeholder="admin@example.com"
                      dir="ltr"
                    />
                  </FormField>

                  <FormField
                    label={t('profile.phone', { defaultValue: 'Phone Number' })}
                  >
                    <input
                      type="tel"
                      required
                      maxLength={11}
                      value={form.phone}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          phone: event.target.value,
                        }))
                      }
                      className={inputClass}
                      placeholder="01xxxxxxxxx"
                      dir="ltr"
                    />
                  </FormField>
                </section>

                {updateMutation.isError && (
                  <div className="rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger">
                    {getErrorMessage(updateMutation.error, t)}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse gap-3 border-t border-border p-5 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  disabled={updateMutation.isPending}
                  onClick={() => setIsEditing(false)}
                  className="h-11 rounded-xl border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface disabled:opacity-50"
                >
                  {t('actions.cancel', { defaultValue: 'Cancel' })}
                </button>

                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updateMutation.isPending ? (
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <FiSave />
                  )}

                  {t('profile.saveChanges', {
                    defaultValue: 'Save Changes',
                  })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
