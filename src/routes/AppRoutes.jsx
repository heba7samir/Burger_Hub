import { createBrowserRouter, Navigate } from 'react-router-dom'
import DashboardLayout from '@/layouts/DashboardLayout'
import { dashboardRoutes } from './dashboardRoutes'
import { PATHS } from './paths'

const router = createBrowserRouter([
  { path: '/', element: <Navigate to={PATHS.overview} replace /> },
  { element: <DashboardLayout />, children: dashboardRoutes },
  // Unknown URLs go back to the dashboard until a dedicated 404 page exists.
  { path: '*', element: <Navigate to={PATHS.overview} replace /> },
])

export default router
