
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import {
  FiShield, FiPlus, FiEdit2, FiTrash2, FiCheck, FiLock, FiRefreshCw,
} from 'react-icons/fi'

import {
  Button, Card, Modal, ConfirmDialog, EmptyState, LoadingState,
  SearchField, Input,
} from '@/components/common'

import {
  getRoles,
  getPermissions,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  addRolePermissions,
  removeRolePermission,
  createPermission,
  updatePermission,
  deletePermission,
} from '@/services/rolesService'

// Must match app/Support/Access.php
const SYSTEM_ROLES = ['super_admin', 'admin', 'customer']

const CORE_PERMISSIONS = [
  'admins.manage', 'roles.manage',
  'customers.view', 'customers.create', 'customers.update', 'customers.delete',
  'categories.view', 'categories.create', 'categories.update', 'categories.delete',
  'products.view', 'products.create', 'products.update', 'products.delete',
]

const unwrap = (res) => res?.data?.data ?? res?.data ?? res

const getErrorMessage = (error) => {
  const data = error?.response?.data

  if (data?.errors) return Object.values(data.errors).flat().join(' ')

  return data?.message || error?.message || 'Something went wrong'
}

const formatName = (value = '') =>
  value.replace(/[_-]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())

const groupByResource = (items) =>
  items.reduce((groups, item) => {
    const group = item.name.split('.')[0]
    groups[group] = [...(groups[group] || []), item]
    return groups
  }, {})

export default function Roles() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  const tx = (key, fallback) => t(key, { defaultValue: fallback })

  const translateRole = (name) =>
    tx(`roles.roleNames.${name}`, formatName(name))

  const translateGroup = (name) =>
    tx(`roles.permissionGroups.${name}`, formatName(name))

  const translateAction = (name) => {
    const action = name.split('.').slice(1).join('.') || name
    return tx(`roles.permissionActions.${action}`, formatName(action))
  }

  const [tab, setTab] = useState('roles')
  const [search, setSearch] = useState('')
  const [roleForm, setRoleForm] = useState(null)
  const [permissionForm, setPermissionForm] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Queries
  const rolesQuery = useQuery({
    queryKey: ['admin-roles'],
    queryFn: getRoles,
  })

  const permissionsQuery = useQuery({
    queryKey: ['admin-permissions'],
    queryFn: getPermissions,
  })

  const roles = rolesQuery.data || []
  const permissions = permissionsQuery.data || []

  const term = search.trim().toLowerCase()

  const visibleRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(term),
  )

  const visiblePermissions = permissions.filter((permission) =>
    permission.name.toLowerCase().includes(term),
  )

  // Refresh related data
  const refreshAll = () =>
    Promise.all(
      ['admin-roles', 'admin-permissions', 'admin-form-options', 'admins'].map(
        (key) => queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    )

  const onError = (error) => toast.error(getErrorMessage(error))

  // Create / Update role and synchronize permissions
  const roleMutation = useMutation({
    mutationFn: async ({ id, name, permissions: selectedPermissions }) => {
      // Create role
      if (!id) {
        const response = await createRole({ name })
        const createdRole = unwrap(response)
        const roleId = createdRole?.id

        if (!roleId) {
          throw new Error('Role created but its ID was not returned.')
        }

        if (selectedPermissions.length > 0) {
          await addRolePermissions({
            id: roleId,
            permissions: selectedPermissions,
          })
        }

        return response
      }

      // Update role name only
      await updateRole({ id, name })

      // Fetch latest role permissions
      const response = await getRoleById(id)
      const currentRole = unwrap(response)

      const currentPermissions = (currentRole?.permissions || []).map(
        (permission) => permission.name,
      )

      // Find permissions to add and remove
      const toAdd = selectedPermissions.filter(
        (permission) => !currentPermissions.includes(permission),
      )

      const toRemove = currentPermissions.filter(
        (permission) => !selectedPermissions.includes(permission),
      )

      // Add selected permissions
      if (toAdd.length > 0) {
        await addRolePermissions({
          id,
          permissions: toAdd,
        })
      }

      // Remove unselected permissions
      for (const permissionName of toRemove) {
        const permission = permissions.find(
          (item) => item.name === permissionName,
        )

        if (!permission) {
          throw new Error(`Permission not found: ${permissionName}`)
        }

        await removeRolePermission({
          roleId: id,
          permissionId: permission.id,
        })
      }

      return true
    },

    onSuccess: async (_, { id }) => {
      toast.success(
        id
          ? tx('roles.messages.roleUpdated', 'Role updated successfully')
          : tx('roles.messages.roleCreated', 'Role created successfully'),
      )

      setRoleForm(null)
      await refreshAll()
    },

    onError,
  })

  // Create / Update permission
  const permissionMutation = useMutation({
    mutationFn: ({ id, name }) =>
      id
        ? updatePermission({ id, name })
        : createPermission({ name }),

    onSuccess: async (_, { id }) => {
      toast.success(
        id
          ? tx('roles.messages.permissionUpdated', 'Permission updated successfully')
          : tx('roles.messages.permissionCreated', 'Permission created successfully'),
      )

      setPermissionForm(null)
      await refreshAll()
    },

    onError,
  })

  // Delete role / permission
  const deleteMutation = useMutation({
    mutationFn: ({ type, item }) =>
      type === 'role'
        ? deleteRole(item.id)
        : deletePermission(item.id),

    onSuccess: async (_, { type }) => {
      toast.success(
        type === 'role'
          ? tx('roles.messages.roleDeleted', 'Role deleted successfully')
          : tx('roles.messages.permissionDeleted', 'Permission deleted successfully'),
      )

      setDeleteTarget(null)
      await refreshAll()
    },

    onError,
  })

  // Open role form
  const openRole = (role) => {
    setRoleForm({
      id: role?.id,
      name: role?.name || '',
      permissions: (role?.permissions || []).map(
        (permission) => permission.name,
      ),
    })
  }

  // Toggle selected permissions
  const togglePermissions = (names, add) => {
    setRoleForm((current) => ({
      ...current,
      permissions: add
        ? [...new Set([...current.permissions, ...names])]
        : current.permissions.filter((name) => !names.includes(name)),
    }))
  }

  // Submit role
  const submitRole = (event) => {
    event?.preventDefault?.()

    const name = roleForm.name.trim()

    if (!name) {
      toast.error(
        tx('roles.validation.roleName', 'Role name is required'),
      )
      return
    }

    roleMutation.mutate({
      ...roleForm,
      name,
    })
  }

  // Submit permission
  const submitPermission = (event) => {
    event?.preventDefault?.()

    const name = permissionForm.name.trim()

    if (!/^[a-z_]+\.[a-z_]+$/.test(name)) {
      toast.error(
        tx(
          'roles.validation.permissionName',
          'Enter a permission name in group.action format',
        ),
      )
      return
    }

    permissionMutation.mutate({
      ...permissionForm,
      name,
    })
  }

  // Loading
  if (rolesQuery.isLoading || permissionsQuery.isLoading) {
    return <LoadingState />
  }

  // Error
  if (rolesQuery.isError || permissionsQuery.isError) {
    return (
      <Card className="py-10">
        <EmptyState
          icon={<FiRefreshCw className="size-7" />}
          title={tx('roles.messages.loadError', 'Unable to load data')}
          description={getErrorMessage(
            rolesQuery.error || permissionsQuery.error,
          )}
          action={
            <Button
              variant="primary"
              icon={<FiRefreshCw />}
              onPress={() => {
                rolesQuery.refetch()
                permissionsQuery.refetch()
              }}
            >
              {tx('actions.retry', 'Try again')}
            </Button>
          }
        />
      </Card>
    )
  }

  const tabs = [
    {
      key: 'roles',
      label: tx('roles.sections.roles', 'Roles'),
      count: roles.length,
    },
    {
      key: 'permissions',
      label: tx('roles.sections.permissions', 'Permissions'),
      count: permissions.length,
    },
  ]

  const footer = (onCancel, onSave, pending) => (
    <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button
        variant="tertiary"
        onPress={onCancel}
        isDisabled={pending}
      >
        {tx('actions.cancel', 'Cancel')}
      </Button>

      <Button
        variant="primary"
        onPress={onSave}
        isLoading={pending}
      >
        {tx('actions.saveChanges', 'Save changes')}
      </Button>
    </div>
  )

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {tx('roles.title', 'Roles & Permissions')}
          </h1>

          <p className="mt-1 text-sm text-muted">
            {tx(
              'roles.subtitle',
              'Manage roles and control what each role can access.',
            )}
          </p>
        </div>

        <Button
          variant="primary"
          icon={<FiPlus />}
          onPress={() =>
            tab === 'roles'
              ? openRole()
              : setPermissionForm({ name: '' })
          }
        >
          {tab === 'roles'
            ? tx('roles.addRole', 'Add Role')
            : tx('roles.addPermission', 'Add Permission')}
        </Button>
      </header>

      {/* Tabs and Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {tabs.map(({ key, label, count }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key)
                setSearch('')
              }}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                tab === key
                  ? 'border-brand bg-brand text-white'
                  : 'border-border bg-card text-foreground hover:border-brand'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        <div className="w-full sm:max-w-xs">
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder={
              tab === 'roles'
                ? tx('roles.searchRoles', 'Search roles...')
                : tx('roles.searchPermissions', 'Search permissions...')
            }
          />
        </div>
      </div>

      {/* Roles */}
      {tab === 'roles' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleRoles.map((role) => {
            const locked = SYSTEM_ROLES.includes(role.name)

            return (
              <Card
                key={role.id}
                className="flex flex-col gap-4 !p-5 border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    {locked ? <FiLock /> : <FiShield />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-foreground">
                      {translateRole(role.name)}
                    </h3>

                    <p className="text-xs text-muted">
                      {locked
                        ? tx('roles.systemRole', 'System role')
                        : `${role.permissions?.length || 0} ${tx(
                            'roles.permissionCount',
                            'permissions',
                          )}`}
                    </p>
                  </div>

                  {!locked && (
                    <div className="flex gap-1">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="tertiary"
                        aria-label={tx('actions.edit', 'Edit')}
                        onPress={() => openRole(role)}
                      >
                        <FiEdit2 className="size-4" />
                      </Button>

                      <Button
                        isIconOnly
                        size="sm"
                        variant="tertiary"
                        aria-label={tx('actions.delete', 'Delete')}
                        onPress={() =>
                          setDeleteTarget({ type: 'role', item: role })
                        }
                      >
                        <FiTrash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-border pt-3">
                  {Object.entries(
                    groupByResource(role.permissions || []),
                  ).map(([group, items]) => (
                    <p key={group} className="text-xs text-muted">
                      <span className="font-semibold text-foreground">
                        {translateGroup(group)}:{' '}
                      </span>

                      {items
                        .map((permission) =>
                          translateAction(permission.name),
                        )
                        .join(' · ')}
                    </p>
                  ))}

                  {!role.permissions?.length && (
                    <p className="text-xs text-muted">
                      {tx(
                        'roles.noAssignedPermissions',
                        'No permissions assigned yet.',
                      )}
                    </p>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Permissions */}
      {tab === 'permissions' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {Object.entries(
            groupByResource(visiblePermissions),
          ).map(([group, items]) => (
            <Card
              key={group}
              className="!p-5 border border-border"
            >
              <h3 className="mb-3 font-semibold text-foreground">
                {translateGroup(group)}
              </h3>

              <div className="divide-y divide-border">
                {items.map((permission) => (
                  <div
                    key={permission.id}
                    className="flex min-h-11 items-center justify-between gap-3 py-1.5"
                  >
                    <span
                      className="truncate text-sm text-foreground"
                      dir="ltr"
                    >
                      {permission.name}
                    </span>

                    {CORE_PERMISSIONS.includes(permission.name) ? (
                      <FiLock className="shrink-0 text-muted" />
                    ) : (
                      <div className="flex gap-1">
                        <Button
                          isIconOnly
                          size="sm"
                          variant="tertiary"
                          aria-label={tx('actions.edit', 'Edit')}
                          onPress={() =>
                            setPermissionForm({
                              id: permission.id,
                              name: permission.name,
                            })
                          }
                        >
                          <FiEdit2 className="size-4" />
                        </Button>

                        <Button
                          isIconOnly
                          size="sm"
                          variant="tertiary"
                          aria-label={tx('actions.delete', 'Delete')}
                          onPress={() =>
                            setDeleteTarget({
                              type: 'permission',
                              item: permission,
                            })
                          }
                        >
                          <FiTrash2 className="size-4 text-danger" />
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {(tab === 'roles' ? visibleRoles : visiblePermissions).length === 0 && (
        <Card>
          <EmptyState
            title={
              tab === 'roles'
                ? tx('roles.noRoles', 'No roles found')
                : tx('roles.noPermissions', 'No permissions found')
            }
          />
        </Card>
      )}

      {/* Role Modal */}
      <Modal
        isOpen={Boolean(roleForm)}
        onOpenChange={(open) => !open && setRoleForm(null)}
        title={
          roleForm?.id
            ? tx('roles.editRole', 'Edit Role')
            : tx('roles.createRole', 'Create Role')
        }
        size="2xl"
        footer={footer(
          () => setRoleForm(null),
          submitRole,
          roleMutation.isPending,
        )}
      >
        {roleForm && (
          <form onSubmit={submitRole} className="space-y-5">
            <Input
              label={tx('roles.fields.roleName', 'Role name')}
              placeholder={tx(
                'roles.fields.roleNamePlaceholder',
                'e.g. manager',
              )}
              value={roleForm.name}
              onChange={(name) =>
                setRoleForm((current) => ({
                  ...current,
                  name,
                }))
              }
              isRequired
            />

            <div className="max-h-80 space-y-3 overflow-y-auto pe-1">
              {Object.entries(
                groupByResource(permissions),
              ).map(([group, items]) => {
                const names = items.map((permission) => permission.name)

                const all = names.every((name) =>
                  roleForm.permissions.includes(name),
                )

                return (
                  <div
                    key={group}
                    className="rounded-xl border border-border p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-foreground">
                        {translateGroup(group)}
                      </h4>

                      <button
                        type="button"
                        className="text-xs font-medium text-brand hover:underline"
                        onClick={() => togglePermissions(names, !all)}
                      >
                        {all
                          ? tx('roles.deselectAll', 'Deselect all')
                          : tx('roles.selectAll', 'Select all')}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {names.map((name) => {
                        const active =
                          roleForm.permissions.includes(name)

                        return (
                          <button
                            key={name}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              togglePermissions([name], !active)
                            }
                            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                              active
                                ? 'border-brand bg-brand/10 text-brand'
                                : 'border-border text-foreground hover:border-brand'
                            }`}
                          >
                            {active && <FiCheck />}
                            {translateAction(name)}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </form>
        )}
      </Modal>

      {/* Permission Modal */}
      <Modal
        isOpen={Boolean(permissionForm)}
        onOpenChange={(open) => !open && setPermissionForm(null)}
        title={
          permissionForm?.id
            ? tx('roles.editPermission', 'Edit Permission')
            : tx('roles.createPermission', 'Create Permission')
        }
        size="md"
        footer={footer(
          () => setPermissionForm(null),
          submitPermission,
          permissionMutation.isPending,
        )}
      >
        {permissionForm && (
          <form onSubmit={submitPermission}>
            <Input
              label={tx('roles.fields.permissionName', 'Permission name')}
              placeholder="orders.view"
              value={permissionForm.name}
              onChange={(name) =>
                setPermissionForm((current) => ({
                  ...current,
                  name,
                }))
              }
              isRequired
              description={tx(
                'roles.fields.permissionHint',
                'Use the group.action format, for example orders.view.',
              )}
            />
          </form>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeleteTarget(null)
          }
        }}
        title={tx('actions.confirmDelete', 'Confirm deletion')}
        description={
          deleteTarget?.type === 'role'
            ? tx(
                'roles.deleteRoleHint',
                'Are you sure you want to delete this role? This action cannot be undone.',
              )
            : tx(
                'roles.deletePermissionHint',
                'Are you sure you want to delete this permission? This action cannot be undone.',
              )
        }
        confirmLabel={tx('actions.delete', 'Delete')}
        cancelLabel={tx('actions.cancel', 'Cancel')}
        status="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget && deleteMutation.mutate(deleteTarget)
        }
      />
    </div>
  )
}
