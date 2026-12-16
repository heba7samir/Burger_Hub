
import { createBrowserRouter, Navigate } from 'react-router-dom'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/dashboard',
    element: <h1>Dashboard Overview</h1>,
  },
  {
    path: '/dashboard/orders',
    element: <h1>Orders</h1>,
  },
])

export default router
