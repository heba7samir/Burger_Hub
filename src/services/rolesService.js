
import api from '@/services/api/client'

// Extract Laravel response data.
function getPayload(response) {
  return response?.data?.data ?? response?.data ?? response
}

// Normalize roles and permissions lists.
function getCollection(response, key) {
  const payload = getPayload(response)

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.[key])) return payload[key]
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items

  return []
}

// ==============================
// Roles
// ==============================

// GET: All roles
export async function getRoles() {
  const response = await api.get('/admin/roles')
  return getCollection(response, 'roles')
}

// POST: Create role
export async function createRole(payload) {
  const response = await api.post('/admin/roles', payload)
  return getPayload(response)
}

// PUT: Update role
export async function updateRole({ id, ...payload }) {
  const response = await api.put(`/admin/roles/${id}`, payload)
  return getPayload(response)
}

// DELETE: Delete role
export async function deleteRole(id) {
  const response = await api.delete(`/admin/roles/${id}`)
  return getPayload(response)
}

// Role details
export async function getRoleById(id) {
  const response = await api.get(`/admin/roles/${id}`)
  return getPayload(response)
}

// Add permissions to role
export async function addRolePermissions({ id, permissions }) {
  const response = await api.post(`/admin/roles/${id}/permissions`, {
    permissions,
  })
  return getPayload(response)
}

// Remove permission from role
export async function removeRolePermission({ roleId, permissionId }) {
  const response = await api.delete(
    `/admin/roles/${roleId}/permissions/${permissionId}`,
  )
  return getPayload(response)
}

// ==============================
// Permissions
// ==============================

// GET: All permissions
export async function getPermissions() {
  const response = await api.get('/admin/permissions')
  return getCollection(response, 'permissions')
}

// POST: Create permission
export async function createPermission(payload) {
  const response = await api.post('/admin/permissions', payload)
  return getPayload(response)
}

// PUT: Update permission
export async function updatePermission({ id, ...payload }) {
  const response = await api.put(`/admin/permissions/${id}`, payload)
  return getPayload(response)
}

// DELETE: Delete permission
export async function deletePermission(id) {
  const response = await api.delete(`/admin/permissions/${id}`)
  return getPayload(response)
}
