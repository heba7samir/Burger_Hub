import { lazy } from 'react'
import { PATHS } from './paths'

// Each page is loaded on demand; DashboardLayout shows a loading state meanwhile.
const Overview = lazy(() => import('@/pages/dashboard/Overview'))
const Orders = lazy(() => import('@/pages/dashboard/Orders'))
const Products = lazy(() => import('@/pages/dashboard/Products'))
const Categories = lazy(() => import('@/pages/dashboard/Categories'))
const Customers = lazy(() => import('@/pages/dashboard/Customers'))
const Analytics = lazy(() => import('@/pages/dashboard/Analytics'))
const Marketing = lazy(() => import('@/pages/dashboard/Marketing'))
const Settings = lazy(() => import('@/pages/dashboard/Settings'))
const ComponentsPreview = lazy(() => import('@/pages/ComponentsPreview'))
const Admins = lazy(() => import('@/pages/dashboard/Admins'))
const Roles = lazy(() => import('@/pages/dashboard/Roles'))
const Profile = lazy(() => import('@/pages/dashboard/Profile'))

// Children of <DashboardLayout />.
export const dashboardRoutes = [
  { path: PATHS.overview, Component: Overview },
  { path: PATHS.orders, Component: Orders },
  { path: PATHS.products, Component: Products },
  { path: PATHS.categories, Component: Categories },
  { path: PATHS.customers, Component: Customers },
  { path: PATHS.analytics, Component: Analytics },
  { path: PATHS.marketing, Component: Marketing },
  { path: PATHS.settings, Component: Settings },
  { path: '/components-preview', Component: ComponentsPreview },
  { path: PATHS.admins, Component: Admins },
  { path: PATHS.roles, Component: Roles },
  { path: PATHS.profile, Component: Profile },
 ]
