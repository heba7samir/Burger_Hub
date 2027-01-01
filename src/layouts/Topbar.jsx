import { useLocation } from 'react-router-dom'
import { TbBell, TbLogout, TbUser } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'
import { Button, Dropdown, SearchField } from '@/components/common'
import LanguageSwitcher from '@/components/dashboard/LanguageSwitcher'
import ThemeSwitcher from '@/components/dashboard/ThemeSwitcher'
import { useLogout } from '@/hooks/useAuth'
import { navItems } from './navItems'
import { useNavigate } from 'react-router-dom'
import { PATHS } from '@/routes/paths'

// UI-only for now: search, notifications and the "Profile" item do nothing yet. "Sign out" is wired to the API.
// The search box is a single element: on desktop it sits in the row, below md it wraps to its own row.
export default function Topbar() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const current = navItems.find((item) => item.path === pathname)
  const logout = useLogout()
  const navigate = useNavigate()

  const profileItems = [
    { key: 'profile', label: t('topbar.profile'), icon: <TbUser /> },
    { key: 'separator', separator: true },
    { key: 'signOut', label: t('topbar.signOut'), icon: <TbLogout />, isDisabled: logout.isPending },
  ]

  return (
    <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-3 bg-background px-3 py-3 sm:px-6 md:h-(--topbar-height) md:flex-nowrap md:py-0">
      {/* The title shrinks (and truncates) first on narrow screens; no control is ever hidden. */}
      <span className="min-w-0 flex-1 basis-0 truncate text-base font-semibold md:flex-none md:basis-auto">
        {current ? t(`nav.${current.key}`) : t('app.adminPanel')}
      </span>

      <div className="order-last w-full [--border-width-field:1px] [--field-border:var(--border)] [--field-radius:9999px] md:order-none md:w-72">
        <SearchField variant="secondary" />
      </div>

      <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <LanguageSwitcher />
        <ThemeSwitcher />
        <Button
          isIconOnly
          variant="ghost"
          className="size-9 min-w-0 rounded-full border border-border bg-surface sm:size-10"
          aria-label={t('notifications.label')}
          icon={<TbBell className="size-5" />}
        />
        <Dropdown
          aria-label={t('topbar.userMenu')}
          items={profileItems}
          onAction={(key) => {
  if (key === 'profile') navigate(PATHS.profile)
  if (key === 'signOut') logout.mutate()
}}
          trigger={
            <Button
              isIconOnly
              className="size-9 min-w-0 rounded-full sm:size-10"
              aria-label={t('topbar.userMenu')}
              isLoading={logout.isPending}
              icon={<TbUser className="size-5" />}
            />
          }
        />
      </div>
    </header>
  )
}
