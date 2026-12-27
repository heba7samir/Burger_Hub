import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/useAuthStore'
import { PATHS } from './paths'

// Wraps every page that needs a signed-in admin. Without a session the user is sent to the login
// page, remembering where they were going. This is the only place that redirects on sign-out:
// the Axios 401 handler and the logout button just clear the session and this reacts to it.
export function ProtectedRoute() {
  const location = useLocation()
  const queryClient = useQueryClient()
  const isAuthenticated = useAuthStore((state) => Boolean(state.token))

  // Cached server data belongs to the session that loaded it: drop it when the session ends.
  useEffect(() => {
    if (!isAuthenticated) queryClient.clear()
  }, [isAuthenticated, queryClient])

  if (!isAuthenticated) {
    const { pathname, search, hash } = location
    return <Navigate to={PATHS.login} replace state={{ from: { pathname, search, hash } }} />
  }
  return <Outlet />
}

// Wraps the login page: someone who is already signed in goes to the page they wanted
// (or the dashboard) instead of seeing the form.
export function GuestRoute() {
  const location = useLocation()
  const isAuthenticated = useAuthStore((state) => Boolean(state.token))
  if (!isAuthenticated) return <Outlet />

  const from = location.state?.from
  const isInternal = typeof from?.pathname === 'string' && from.pathname.startsWith('/') && !from.pathname.startsWith('//')
  const destination = isInternal && from.pathname !== PATHS.login ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : PATHS.overview
  return <Navigate to={destination} replace />
}
