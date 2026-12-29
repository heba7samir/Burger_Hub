
import api from './api/client'

// GET /api/admin/customers
export async function getCustomers() {
  const { data } = await api.get('/admin/customers')
  return data.data
}

// GET /api/admin/customers/{id}
export async function getCustomer(id) {
  const { data } = await api.get(`/admin/customers/${id}`)
  return data.data
}

// POST /api/admin/customers
export async function createCustomer(customerData) {
  const { data } = await api.post('/admin/customers', customerData)
  return data.data
}

// PUT /api/admin/customers/{id}
export async function updateCustomer(id, customerData) {
  const { data } = await api.put(`/admin/customers/${id}`, customerData)
  return data.data
}

// DELETE /api/admin/customers/{id}
export async function deleteCustomer(id) {
  const { data } = await api.delete(`/admin/customers/${id}`)
  return data
}
