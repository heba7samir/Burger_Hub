import { useLocation } from 'react-router-dom'
import { TbBell, TbLogout, TbMenu2, TbUser } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'
import { Button, Dropdown, SearchField } from '@/components/common'
import LanguageSwitcher from '@/components/dashboard/LanguageSwitcher'
import ThemeSwitcher from '@/components/dashboard/ThemeSwitcher'
import { useUIStore } from '@/store/useUIStore'
import { navItems } from './navItems'

// UI-only for now: search, notifications and the profile menu do nothing yet.
export default function Topbar({ onOpenDrawer }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)
  const current = navItems.find((item) => item.path === pathname)

  const profileItems = [
    { key: 'profile', label: t('topbar.profile'), icon: <TbUser /> },
    { key: 'separator', separator: true },
    { key: 'signOut', label: t('topbar.signOut'), icon: <TbLogout /> },
  ]

  return (
    <header className="sticky top-0 z-20 flex h-(--topbar-height) shrink-0 items-center gap-2 border-b border-border bg-surface px-4 sm:px-6">
      {/* Below lg the button opens the drawer; from lg up it collapses the sidebar. */}
      <Button
        isIconOnly
        variant="ghost"
        className="lg:hidden"
        aria-label={t('topbar.openMenu')}
        icon={<TbMenu2 className="size-5" />}
        onPress={onOpenDrawer}
      />
      <Button
        isIconOnly
        variant="ghost"
        className="hidden lg:inline-flex"
        aria-label={t('topbar.toggleSidebar')}
        icon={<TbMenu2 className="size-5" />}
        onPress={toggleSidebar}
      />

      <span className="truncate text-base font-semibold">
        {current ? t(`nav.${current.key}`) : t('app.adminPanel')}
      </span>

      <div className="ms-auto flex items-center gap-1">
        <div className="me-2 hidden w-64 md:block">
          <SearchField variant="secondary" />
        </div>
        <Button
          isIconOnly
          variant="ghost"
          aria-label={t('notifications.label')}
          icon={<TbBell className="size-5" />}
        />
        <LanguageSwitcher />
        <ThemeSwitcher />
        <Dropdown
          aria-label={t('topbar.userMenu')}
          items={profileItems}
          trigger={
            <Button
              isIconOnly
              variant="ghost"
              aria-label={t('topbar.userMenu')}
              icon={<TbUser className="size-5" />}
            />
          }
        />
      </div>
    </header>
  )
}
