import { createBrowserRouter, Navigate } from 'react-router-dom'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import Login from '@/pages/auth/Login'
import { dashboardRoutes } from './dashboardRoutes'
import { PATHS } from './paths'
import { GuestRoute, ProtectedRoute } from './ProtectedRoute'

const router = createBrowserRouter([
  // Public: the login page (signed-in admins are sent on to the dashboard).
  {
    element: <GuestRoute />,
    children: [{ element: <AuthLayout />, children: [{ path: PATHS.login, element: <Login /> }] }],
  },
  // Everything else needs a signed-in admin.
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/', element: <Navigate to={PATHS.overview} replace /> },
      { element: <DashboardLayout />, children: dashboardRoutes },
      // Unknown URLs go back to the dashboard until a dedicated 404 page exists.
      { path: '*', element: <Navigate to={PATHS.overview} replace /> },
    ],
  },
])

export default router
