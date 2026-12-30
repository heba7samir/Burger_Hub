import {
  TbBurger,
  TbCategory,
  TbChartBar,
  TbLayoutDashboard,
  TbReceipt2,
  TbSettings,
  TbSpeakerphone,
  TbToolsKitchen2,
  TbUserShield,
  TbUsers,
  TbUsersGroup,
    TbKey,
} from 'react-icons/tb'
import { PATHS } from '@/routes/paths'

// Sidebar entries. `key` is also the i18n key: t(`nav.${key}`).
// `section` groups entries under a label in the sidebar: t(`sidebar.sections.${section}`).
// The Topbar uses the same list to find the title of the current page.
//
// `group` puts an entry under an expandable parent item (see `navGroups` below). The parent is shown
// where its first child sits in this list.
// An entry without a `path` has no page yet: the sidebar shows it disabled instead of linking to a
// route that does not exist. Add `path: PATHS.<name>` once the route is created.
export const navItems = [
  { key: 'overview', section: 'main', path: PATHS.overview, icon: TbLayoutDashboard },
  { key: 'orders', section: 'main', path: PATHS.orders, icon: TbReceipt2 },
  { key: 'products', section: 'main', group: 'menu', path: PATHS.products, icon: TbBurger },
  { key: 'categories', section: 'main', group: 'menu', path: PATHS.categories, icon: TbCategory },
  { key: 'customers', section: 'main', path: PATHS.customers, icon: TbUsers },
  { key: 'analytics', section: 'management', path: PATHS.analytics, icon: TbChartBar },
  { key: 'marketing', section: 'management', path: PATHS.marketing, icon: TbSpeakerphone },
 { key: 'admin', section: 'management', group: 'team', path: PATHS.admins, icon: TbUserShield },
 { key: 'roles', section: 'management', group: 'team', path: PATHS.roles, icon: TbKey },
  { key: 'settings', section: 'management', path: PATHS.settings, icon: TbSettings },
]

// Expandable parent items. `key` is also the i18n key: t(`nav.${key}`).
export const navGroups = {
  menu: { icon: TbToolsKitchen2 },
  team: { icon: TbUsersGroup },
}
