import {
  TbBurger,
  TbCategory,
  TbChartBar,
  TbLayoutDashboard,
  TbReceipt2,
  TbSettings,
  TbSpeakerphone,
  TbUsers,
} from 'react-icons/tb'
import { PATHS } from '@/routes/paths'

// Sidebar entries. `key` is also the i18n key: t(`nav.${key}`).
// The Topbar uses the same list to find the title of the current page.
export const navItems = [
  { key: 'overview', path: PATHS.overview, icon: TbLayoutDashboard },
  { key: 'orders', path: PATHS.orders, icon: TbReceipt2 },
  { key: 'products', path: PATHS.products, icon: TbBurger },
  { key: 'categories', path: PATHS.categories, icon: TbCategory },
  { key: 'customers', path: PATHS.customers, icon: TbUsers },
  { key: 'analytics', path: PATHS.analytics, icon: TbChartBar },
  { key: 'marketing', path: PATHS.marketing, icon: TbSpeakerphone },
  { key: 'settings', path: PATHS.settings, icon: TbSettings },
]
