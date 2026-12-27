import axios from 'axios'
import { toast } from 'sonner'
import i18n from '@/i18n'
import { useAuthStore } from '@/store/useAuthStore'

// The one Axios instance for the whole app. Every service imports this; do not create another.
// Set VITE_API_BASE_URL in .env (see .env.example).
const fromEnv = import.meta.env.VITE_API_BASE_URL
export const API_BASE_URL = (fromEnv || (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : '/api')).replace(/\/+$/, '')

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

// Per-request options (pass them in the Axios config):
//   skipAuth: true     do not send the Bearer token (the login request)
//   handle401: false   a 401 is handled by the caller, not by the interceptor below (the logout request)

api.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState()
  if (token && !config.skipAuth) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const sentToken = String(error.config?.headers?.Authorization ?? '').replace(/^Bearer /, '')

    // Only requests that carried a token are about the session (the login request never does).
    if (sentToken) {
      // 401: the session is gone. Clearing it is enough: the route guard sends the user to the login page.
      // Ignore a late 401 from an old token (e.g. a request that was in flight while signing out/in again).
      if (status === 401 && error.config.handle401 !== false && sentToken === useAuthStore.getState().token) {
        useAuthStore.getState().clearSession({ expired: true })
      }
      // 403: signed in but not allowed. Never a sign-out; just tell the user.
      if (status === 403) toast.error(i18n.t('errors.forbidden'), { id: 'forbidden' })
    }
    return Promise.reject(error)
  },
)

export default api
