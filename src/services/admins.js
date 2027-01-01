
import api from '@/services/api/client'

// Extract Laravel response data.
export function getPayload(response) {
  return response?.data?.data ?? response?.data ?? response
}

// Normalize list responses.
export function getList(response) {
  const payload = getPayload(response)

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.admins)) return payload.admins
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items

  return []
}

// GET: Admin list
export async function getAdmins() {
  const response = await api.get('/admin/admins')
  return getList(response)
}

// GET: Deleted admins
export async function getDeletedAdmins() {
  const response = await api.get('/admin/admins/soft-deleted')
  return getList(response)
}

// GET: Roles and permissions for the admin form
export async function getAdminFormOptions() {
  const response = await api.get('/admin/admin-form-options')
  return getPayload(response)
}

// GET: Single admin
export async function getAdminById(id) {
  const response = await api.get(`/admin/admins/${id}`)
  return getPayload(response)
}

// POST: Create admin
export async function createAdmin(payload) {
  const response = await api.post('/admin/admins', payload)
  return getPayload(response)
}

// PUT: Update admin
export async function updateAdmin({ id, ...payload }) {
  const response = await api.put(`/admin/admins/${id}`, payload)
  return getPayload(response)
}

// DELETE: Soft delete admin
export async function deleteAdmin(id) {
  const response = await api.delete(`/admin/admins/${id}`)
  return getPayload(response)
}

// PATCH: Restore deleted admin
export async function restoreAdmin(id) {
  const response = await api.patch(`/admin/admins/${id}/restore`)
  return getPayload(response)
}

// GET: Current logged-in admin profile
export async function getAdminProfile() {
  const response = await api.get('/admin/profile')
  return getPayload(response)
}

// PUT: Update current logged-in admin profile
export async function updateAdminProfile(payload) {
  const response = await api.put('/admin/profile', payload)
  return getPayload(response)
}