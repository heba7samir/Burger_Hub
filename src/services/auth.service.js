import api from './api/client'

// Thrown when the login request succeeded but the body has no token we can use.
export class AuthResponseError extends Error {
  constructor() {
    super('Login response did not contain a token')
    this.name = 'AuthResponseError'
  }
}

const firstDefined = (...values) => values.find((value) => value !== undefined && value !== null && value !== '')

// Reads the session out of the login response, kept in ONE place.
// The API wraps responses as { success, message, data }. The field names inside are looked up in
// the places Laravel APIs conventionally use, so confirm them against a real response and, if
// needed, adjust only this function.
export function parseLoginResponse(body) {
  const data = body?.data && typeof body.data === 'object' ? body.data : body
  const token = firstDefined(data?.token, data?.access_token, data?.accessToken, data?.plainTextToken)
  if (typeof token !== 'string') {
    // Log the shape (never the values) to make a mismatch easy to diagnose.
    console.error('Unexpected login response. Top-level keys:', Object.keys(body ?? {}), 'data keys:', Object.keys(data ?? {}))
    throw new AuthResponseError()
  }
  const admin = firstDefined(data?.admin, data?.user, body?.admin, body?.user) ?? null
  return { token, admin: typeof admin === 'object' ? admin : null }
}

// POST /admin-auth/login  (email + password; never phone). Sent without any Authorization header.
export async function loginAdmin({ email, password }) {
  const { data } = await api.post('/admin-auth/login', { email, password }, { skipAuth: true })
  return parseLoginResponse(data)
}

// POST /admin-auth/logout  (Bearer token added by the client). A 401 here is handled by useLogout.
export async function logoutAdmin() {
  await api.post('/admin-auth/logout', null, { handle401: false })
}
