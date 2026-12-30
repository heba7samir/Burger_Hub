
import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import {
  FiShield,
  FiKey,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiUsers,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiLock,
  FiRefreshCw,
} from 'react-icons/fi'

import {
  Button,
  Card,
  Modal,
  ConfirmDialog,
  EmptyState,
  LoadingState,
  SearchField,
  Input,
} from '@/components/common'

import {
  getRoles,
  getPermissions,
  createRole,
  updateRole,
  deleteRole,
  createPermission,
  updatePermission,
  deletePermission,
} from '@/services/rolesService'

const ROLE_QUERY_KEY = ['admin-roles']
const PERMISSION_QUERY_KEY = ['admin-permissions']

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.name?.[0] ||
  error?.message ||
  'Something went wrong'

const getGroupName = (permissionName) =>
  permissionName?.split('.')[0] || 'other'

const getActionName = (permissionName) =>
  permissionName?.split('.').slice(1).join('.') || permissionName

export default function Roles() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  const [roleSearch, setRoleSearch] = useState('')
  const [permissionSearch, setPermissionSearch] = useState('')

  const [roleModalOpen, setRoleModalOpen] = useState(false)
  const [permissionModalOpen, setPermissionModalOpen] = useState(false)

  const [selectedRole, setSelectedRole] = useState(null)
  const [selectedPermission, setSelectedPermission] = useState(null)

  const [roleName, setRoleName] = useState('')
  const [selectedPermissionIds, setSelectedPermissionIds] = useState([])

  const [permissionName, setPermissionName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [expandedGroups, setExpandedGroups] = useState({})

  // Translation helpers
  function tx(key, fallback) {
    return t(key, { defaultValue: fallback })
  }

  const formatName = (value) =>
    value
      ?.replaceAll('_', ' ')
      ?.replaceAll('-', ' ')
      ?.replace(/\b\w/g, (char) => char.toUpperCase())

  const translateRole = (roleName) =>
    tx(`roles.roleNames.${roleName}`, formatName(roleName))

  const translateGroup = (groupName) =>
    tx(`roles.permissionGroups.${groupName}`, formatName(groupName))

  const translateAction = (actionName) =>
    tx(`roles.permissionActions.${actionName}`, formatName(actionName))

  const translatePermission = (permissionName) => {
    const [group, ...actions] = permissionName.split('.')

    return `${translateGroup(group)} · ${actions
      .map(translateAction)
      .join('.')}`
  }

  // Queries
  const {
    data: roles = [],
    isLoading: rolesLoading,
    isError: rolesError,
    refetch: refetchRoles,
  } = useQuery({
    queryKey: ROLE_QUERY_KEY,
    queryFn: getRoles,
  })

  const {
    data: permissions = [],
    isLoading: permissionsLoading,
    isError: permissionsError,
    refetch: refetchPermissions,
  } = useQuery({
    queryKey: PERMISSION_QUERY_KEY,
    queryFn: getPermissions,
  })

  const isLoading = rolesLoading || permissionsLoading

  // Group permissions
  const permissionGroups = useMemo(() => {
    return permissions.reduce((groups, permission) => {
      const groupName = getGroupName(permission.name)

      if (!groups[groupName]) {
        groups[groupName] = []
      }

      groups[groupName].push(permission)
      return groups
    }, {})
  }, [permissions])

  const groupEntries = Object.entries(permissionGroups)

  // Filter roles
  const filteredRoles = useMemo(() => {
    const search = roleSearch.trim().toLowerCase()

    if (!search) return roles

    return roles.filter((role) =>
      role.name.toLowerCase().includes(search),
    )
  }, [roles, roleSearch])

  // Filter permissions
  const filteredPermissionGroups = useMemo(() => {
    const search = permissionSearch.trim().toLowerCase()

    if (!search) return groupEntries

    return groupEntries
      .map(([groupName, groupPermissions]) => {
        const filtered = groupPermissions.filter(
          (permission) =>
            permission.name.toLowerCase().includes(search) ||
            groupName.toLowerCase().includes(search),
        )

        return [groupName, filtered]
      })
      .filter(([, groupPermissions]) => groupPermissions.length > 0)
  }, [groupEntries, permissionSearch])

  // Reset forms
  function resetRoleForm() {
    setRoleName('')
    setSelectedPermissionIds([])
    setSelectedRole(null)
  }

  function resetPermissionForm() {
    setPermissionName('')
    setSelectedPermission(null)
  }

  // Role mutation
  const roleMutation = useMutation({
    mutationFn: (payload) =>
      selectedRole
        ? updateRole({ id: selectedRole.id, ...payload })
        : createRole(payload),

    onSuccess: async () => {
      toast.success(
        selectedRole
          ? tx('roles.messages.roleUpdated', 'Role updated successfully')
          : tx('roles.messages.roleCreated', 'Role created successfully'),
      )

      setRoleModalOpen(false)
      resetRoleForm()

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ROLE_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: PERMISSION_QUERY_KEY }),
      ])
    },

    onError: (error) => toast.error(getErrorMessage(error)),
  })

  // Permission mutation
  const permissionMutation = useMutation({
    mutationFn: (payload) =>
      selectedPermission
        ? updatePermission({
            id: selectedPermission.id,
            ...payload,
          })
        : createPermission(payload),

    onSuccess: async () => {
      toast.success(
        selectedPermission
          ? tx(
              'roles.messages.permissionUpdated',
              'Permission updated successfully',
            )
          : tx(
              'roles.messages.permissionCreated',
              'Permission created successfully',
            ),
      )

      setPermissionModalOpen(false)
      resetPermissionForm()

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ROLE_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: PERMISSION_QUERY_KEY }),
      ])
    },

    onError: (error) => toast.error(getErrorMessage(error)),
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: ({ type, item }) =>
      type === 'role'
        ? deleteRole(item.id)
        : deletePermission(item.id),

    onSuccess: async (_, variables) => {
      toast.success(
        variables.type === 'role'
          ? tx('roles.messages.roleDeleted', 'Role deleted successfully')
          : tx(
              'roles.messages.permissionDeleted',
              'Permission deleted successfully',
            ),
      )

      setDeleteTarget(null)

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ROLE_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: PERMISSION_QUERY_KEY }),
      ])
    },

    onError: (error) => toast.error(getErrorMessage(error)),
  })

  // Role handlers
  function openCreateRole() {
    resetRoleForm()
    setRoleModalOpen(true)
  }

  function openEditRole(role) {
    setSelectedRole(role)
    setRoleName(role.name)

    setSelectedPermissionIds(
      (role.permissions || []).map((permission) => permission.id),
    )

    setRoleModalOpen(true)
  }

  function handleRoleSubmit(event) {
    event.preventDefault()

    const name = roleName.trim()

    if (!name) {
      toast.error(tx('roles.validation.roleName', 'Role name is required'))
      return
    }

    roleMutation.mutate({
      name,
      permissions: selectedPermissionIds,
    })
  }

  // Permission handlers
  function openCreatePermission() {
    resetPermissionForm()
    setPermissionModalOpen(true)
  }

  function openEditPermission(permission) {
    setSelectedPermission(permission)
    setPermissionName(permission.name)
    setPermissionModalOpen(true)
  }

  function handlePermissionSubmit(event) {
    event.preventDefault()

    const name = permissionName.trim()

    if (!name || !name.includes('.')) {
      toast.error(
        tx(
          'roles.validation.permissionName',
          'Enter a permission name in group.action format',
        ),
      )
      return
    }

    permissionMutation.mutate({ name })
  }

  // Permission selection
  function togglePermission(permissionId) {
    setSelectedPermissionIds((current) =>
      current.includes(permissionId)
        ? current.filter((id) => id !== permissionId)
        : [...current, permissionId],
    )
  }

  function togglePermissionGroup(groupPermissions) {
    const groupIds = groupPermissions.map((permission) => permission.id)

    const allSelected = groupIds.every((id) =>
      selectedPermissionIds.includes(id),
    )

    setSelectedPermissionIds((current) =>
      allSelected
        ? current.filter((id) => !groupIds.includes(id))
        : [...new Set([...current, ...groupIds])],
    )
  }

  function toggleGroupExpanded(groupName) {
    setExpandedGroups((current) => ({
      ...current,
      [groupName]: !current[groupName],
    }))
  }

  function handleDeleteConfirm() {
    if (!deleteTarget) return
    deleteMutation.mutate(deleteTarget)
  }

  // Statistics
  const activeRoleCount = roles.filter(
    (role) => role.permissions?.length > 0,
  ).length

  const totalRoleAssignments = roles.reduce(
    (total, role) => total + (role.permissions?.length || 0),
    0,
  )

  if (isLoading) {
    return <LoadingState />
  }

  if (rolesError || permissionsError) {
    return (
      <Card className="py-10">
        <EmptyState
          icon={<FiRefreshCw className="size-7" />}
          title={tx('roles.messages.loadError', 'Unable to load data')}
          description={tx(
            'roles.messages.loadErrorHint',
            'Something went wrong while loading roles and permissions.',
          )}
          action={
            <Button
              variant="primary"
              icon={<FiRefreshCw />}
              onPress={() => {
                refetchRoles()
                refetchPermissions()
              }}
            >
              {tx('actions.retry', 'Try again')}
            </Button>
          }
        />
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FiShield className="size-5 text-brand" />
            <h1 className="text-2xl font-semibold text-foreground">
              {tx('roles.title', 'Roles & Permissions')}
            </h1>
          </div>

          <p className="mt-2 text-sm text-muted">
            {tx(
              'roles.subtitle',
              'Manage roles and control what each role can access.',
            )}
          </p>
        </div>

        <Button
          variant="primary"
          icon={<FiPlus />}
          onPress={openCreateRole}
        >
          {tx('roles.addRole', 'Add Role')}
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex size-10 items-center justify-center rounded-sm bg-brand/10 text-brand">
              <FiShield className="size-5" />
            </div>
            <span className="text-xs text-muted">
              {tx('roles.stats.total', 'Total')}
            </span>
          </div>

          <div>
            <p className="text-3xl font-semibold text-foreground">
              {roles.length}
            </p>
            <p className="mt-1 text-sm text-muted">
              {tx('roles.stats.roles', 'Total roles')}
            </p>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex size-10 items-center justify-center rounded-sm bg-info/10 text-info">
              <FiKey className="size-5" />
            </div>
            <span className="text-xs text-muted">
              {tx('roles.stats.available', 'Available')}
            </span>
          </div>

          <div>
            <p className="text-3xl font-semibold text-foreground">
              {permissions.length}
            </p>
            <p className="mt-1 text-sm text-muted">
              {tx('roles.stats.permissions', 'Total permissions')}
            </p>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex size-10 items-center justify-center rounded-sm bg-success/10 text-success">
              <FiCheck className="size-5" />
            </div>
            <span className="text-xs text-muted">
              {tx('roles.stats.assigned', 'Assigned')}
            </span>
          </div>

          <div>
            <p className="text-3xl font-semibold text-foreground">
              {activeRoleCount}
            </p>
            <p className="mt-1 text-sm text-muted">
              {tx('roles.stats.activeRoles', 'Roles with permissions')}
            </p>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex size-10 items-center justify-center rounded-sm bg-warning/10 text-warning">
              <FiUsers className="size-5" />
            </div>
            <span className="text-xs text-muted">
              {tx('roles.stats.totalAssignments', 'Total')}
            </span>
          </div>

          <div>
            <p className="text-3xl font-semibold text-foreground">
              {totalRoleAssignments}
            </p>
            <p className="mt-1 text-sm text-muted">
              {tx('roles.stats.assignments', 'Permission assignments')}
            </p>
          </div>
        </Card>
      </div>

      {/* Roles Section */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {tx('roles.sections.roles', 'Roles')}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {tx(
                'roles.sections.rolesHint',
                'Create and manage access roles.',
              )}
            </p>
          </div>

          <div className="w-full sm:max-w-xs">
            <SearchField
              value={roleSearch}
              onChange={setRoleSearch}
              placeholder={tx('roles.searchRoles', 'Search roles...')}
            />
          </div>
        </div>

        {filteredRoles.length === 0 ? (
          <Card>
            <EmptyState
              title={tx('roles.noRoles', 'No roles found')}
              description={tx(
                'roles.noRolesHint',
                'Try another search or create a new role.',
              )}
              action={
                !roleSearch && (
                  <Button
                    variant="primary"
                    icon={<FiPlus />}
                    onPress={openCreateRole}
                  >
                    {tx('roles.addRole', 'Add Role')}
                  </Button>
                )
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {filteredRoles.map((role) => (
              <Card key={role.id} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-brand/10 text-brand">
                      <FiShield className="size-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-foreground">
                        {translateRole(role.name)}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {role.permissions?.length || 0}{' '}
                        {tx('roles.permissionCount', 'permissions')}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      isIconOnly
                      variant="tertiary"
                      size="sm"
                      aria-label={tx('actions.edit', 'Edit')}
                      onPress={() => openEditRole(role)}
                    >
                      <FiEdit2 className="size-4" />
                    </Button>

                    <Button
                      isIconOnly
                      variant="tertiary"
                      size="sm"
                      aria-label={tx('actions.delete', 'Delete')}
                      onPress={() =>
                        setDeleteTarget({ type: 'role', item: role })
                      }
                    >
                      <FiTrash2 className="size-4 text-danger" />
                    </Button>
                  </div>
                </div>

                <div className="h-px bg-border" />

                <div className="flex-1">
                  <p className="mb-3 text-xs font-medium text-muted">
                    {tx('roles.assignedPermissions', 'Assigned permissions')}
                  </p>

                  {role.permissions?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {role.permissions.slice(0, 6).map((permission) => (
                        <span
                          key={permission.id}
                          className="rounded-sm border border-border bg-default px-2.5 py-1 text-xs text-foreground"
                        >
                          {translatePermission(permission.name)}
                        </span>
                      ))}

                      {role.permissions.length > 6 && (
                        <span className="rounded-sm bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand">
                          +{role.permissions.length - 6}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted">
                      {tx(
                        'roles.noAssignedPermissions',
                        'No permissions assigned yet.',
                      )}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs text-muted">
                    {tx('roles.roleId', 'Role ID')}: #{role.id}
                  </span>

                  <Button
                    size="sm"
                    variant="tertiary"
                    onPress={() => openEditRole(role)}
                  >
                    {tx('roles.managePermissions', 'Manage permissions')}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Permissions Section */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {tx('roles.sections.permissions', 'Permissions')}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {tx(
                'roles.sections.permissionsHint',
                'Manage the available permissions in your system.',
              )}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="w-full sm:w-56">
              <SearchField
                value={permissionSearch}
                onChange={setPermissionSearch}
                placeholder={tx(
                  'roles.searchPermissions',
                  'Search permissions...',
                )}
              />
            </div>

            <Button
              variant="primary"
              icon={<FiPlus />}
              onPress={openCreatePermission}
            >
              {tx('roles.addPermission', 'Add Permission')}
            </Button>
          </div>
        </div>

        {filteredPermissionGroups.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FiKey className="size-7" />}
              title={tx('roles.noPermissions', 'No permissions found')}
              description={tx(
                'roles.noPermissionsHint',
                'Try another search or add a new permission.',
              )}
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPermissionGroups.map(([groupName, groupPermissions]) => {
              const isExpanded = expandedGroups[groupName] !== false

              return (
                <Card key={groupName} className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center gap-3 text-start"
                      onClick={() => toggleGroupExpanded(groupName)}
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-brand/10 text-brand">
                        <FiLock className="size-5" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-foreground">
                          {translateGroup(groupName)}
                        </h3>
                        <p className="mt-1 text-xs text-muted">
                          {groupPermissions.length}{' '}
                          {tx('roles.permissionCount', 'permissions')}
                        </p>
                      </div>

                      {isExpanded ? (
                        <FiChevronUp className="ms-auto size-4 text-muted" />
                      ) : (
                        <FiChevronDown className="ms-auto size-4 text-muted" />
                      )}
                    </button>

                    <span className="shrink-0 rounded-sm bg-default px-2.5 py-1 text-xs text-muted">
                      {groupPermissions.length}
                    </span>
                  </div>

                  {isExpanded && (
                    <>
                      <div className="h-px bg-border" />

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {groupPermissions.map((permission) => (
                          <div
                            key={permission.id}
                            className="flex items-center justify-between gap-3 rounded-sm border border-border p-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-foreground">
                                {translateAction(getActionName(permission.name))}
                              </p>
                              <p className="mt-1 truncate text-xs text-muted">
                                {permission.name}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <Button
                                isIconOnly
                                size="sm"
                                variant="tertiary"
                                aria-label={tx('actions.edit', 'Edit')}
                                onPress={() =>
                                  openEditPermission(permission)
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
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* Create / Edit Role Modal */}
      <Modal
        isOpen={roleModalOpen}
        onOpenChange={(open) => {
          setRoleModalOpen(open)
          if (!open) resetRoleForm()
        }}
        title={
          selectedRole
            ? tx('roles.editRole', 'Edit Role')
            : tx('roles.createRole', 'Create Role')
        }
        size="2xl"
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="tertiary"
              onPress={() => setRoleModalOpen(false)}
              isDisabled={roleMutation.isPending}
            >
              {tx('actions.cancel', 'Cancel')}
            </Button>

            <Button
              variant="primary"
              isLoading={roleMutation.isPending}
              onPress={() =>
                handleRoleSubmit({ preventDefault: () => {} })
              }
            >
              {selectedRole
                ? tx('actions.saveChanges', 'Save changes')
                : tx('roles.createRole', 'Create Role')}
            </Button>
          </div>
        }
      >
        <form
          id="role-form"
          onSubmit={handleRoleSubmit}
          className="space-y-5"
        >
          <Input
            label={tx('roles.fields.roleName', 'Role name')}
            placeholder={tx(
              'roles.fields.roleNamePlaceholder',
              'e.g. manager',
            )}
            value={roleName}
            onChange={setRoleName}
            isRequired
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {tx('roles.fields.permissions', 'Permissions')}
                </h3>
                <p className="mt-1 text-xs text-muted">
                  {tx(
                    'roles.fields.permissionsHint',
                    'Select the permissions assigned to this role.',
                  )}
                </p>
              </div>

              <span className="shrink-0 rounded-sm bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand">
                {selectedPermissionIds.length} / {permissions.length}
              </span>
            </div>

            {permissions.length === 0 ? (
              <EmptyState
                title={tx(
                  'roles.noPermissions',
                  'No permissions available',
                )}
              />
            ) : (
              <div className="max-h-80 space-y-3 overflow-y-auto pe-1">
                {groupEntries.map(([groupName, groupPermissions]) => {
                  const allSelected = groupPermissions.every((permission) =>
                    selectedPermissionIds.includes(permission.id),
                  )

                  return (
                    <div
                      key={groupName}
                      className="rounded-sm border border-border p-3"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h4 className="text-sm font-semibold text-foreground">
                          {translateGroup(groupName)}
                        </h4>

                        <button
                          type="button"
                          className="text-xs font-medium text-brand hover:underline"
                          onClick={() =>
                            togglePermissionGroup(groupPermissions)
                          }
                        >
                          {allSelected
                            ? tx('roles.deselectAll', 'Deselect all')
                            : tx('roles.selectAll', 'Select all')}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {groupPermissions.map((permission) => {
                          const checked = selectedPermissionIds.includes(
                            permission.id,
                          )

                          return (
                            <label
                              key={permission.id}
                              className="flex cursor-pointer items-center gap-2 rounded-sm p-2 transition-colors hover:bg-default"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  togglePermission(permission.id)
                                }
                                className="size-4 shrink-0 accent-[var(--brand)]"
                              />

                              <span className="min-w-0 text-sm text-foreground">
                                {translatePermission(permission.name)}
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </form>
      </Modal>

      {/* Create / Edit Permission Modal */}
      <Modal
        isOpen={permissionModalOpen}
        onOpenChange={(open) => {
          setPermissionModalOpen(open)
          if (!open) resetPermissionForm()
        }}
        title={
          selectedPermission
            ? tx('roles.editPermission', 'Edit Permission')
            : tx('roles.createPermission', 'Create Permission')
        }
        size="md"
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="tertiary"
              onPress={() => setPermissionModalOpen(false)}
              isDisabled={permissionMutation.isPending}
            >
              {tx('actions.cancel', 'Cancel')}
            </Button>

            <Button
              variant="primary"
              isLoading={permissionMutation.isPending}
              onPress={() =>
                handlePermissionSubmit({ preventDefault: () => {} })
              }
            >
              {selectedPermission
                ? tx('actions.saveChanges', 'Save changes')
                : tx('roles.createPermission', 'Create Permission')}
            </Button>
          </div>
        }
      >
        <form
          id="permission-form"
          onSubmit={handlePermissionSubmit}
          className="space-y-4"
        >
          <Input
            label={tx('roles.fields.permissionName', 'Permission name')}
            placeholder="products.view"
            value={permissionName}
            onChange={setPermissionName}
            isRequired
            description={tx(
              'roles.fields.permissionHint',
              'Use the group.action format, for example products.view.',
            )}
          />
        </form>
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
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
