import { Drawer, cn } from '@heroui/react'
import { NavLink } from 'react-router-dom'
import { TbBurger } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'
import { useUIStore } from '@/store/useUIStore'
import { navItems } from './navItems'

// Logo + navigation. Shared by the desktop sidebar and the mobile drawer.
function SidebarContent({ collapsed = false, onNavigate }) {
  const { t } = useTranslation()

  return (
    <>
      <div
        className={cn(
          'flex h-(--topbar-height) shrink-0 items-center gap-2 border-b border-border px-4',
          collapsed && 'justify-center px-0',
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground">
          <TbBurger className="size-5" />
        </span>
        {!collapsed && <span className="truncate text-base font-semibold">{t('app.name')}</span>}
      </div>

      <nav aria-label={t('sidebar.label')} className="flex-1 overflow-y-auto p-3">
        <ul className="flex flex-col gap-1">
          {navItems.map(({ key, path, icon: Icon }) => {
            const label = t(`nav.${key}`)
            return (
              <li key={key}>
                <NavLink
                  to={path}
                  end
                  title={collapsed ? label : undefined}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium',
                      collapsed && 'justify-center px-0',
                      isActive
                        ? 'bg-accent-soft text-accent-soft-foreground'
                        : 'text-muted hover:bg-default hover:text-foreground',
                    )
                  }
                >
                  <Icon className="size-5 shrink-0" />
                  {/* Kept in the DOM when collapsed so the link keeps its accessible name */}
                  <span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}

// Desktop (lg+): fixed sidebar that can collapse to icons (state is saved in the UI store).
// Below lg: hidden, replaced by a drawer opened from the Topbar.
export default function Sidebar({ isDrawerOpen, onDrawerOpenChange }) {
  const { t } = useTranslation()
  const collapsed = useUIStore((state) => state.sidebarCollapsed)

  return (
    <>
      <aside
        className="sticky top-0 hidden h-dvh shrink-0 flex-col border-e border-border bg-surface lg:flex"
        style={{
          width: collapsed ? 'var(--sidebar-width-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      {/* "left" is the START edge: HeroUI positions it with logical flex alignment, so it
          lands on the right in RTL. Its slide animation is fixed by an RTL rule in styles/index.css. */}
      <Drawer.Backdrop isOpen={isDrawerOpen} onOpenChange={onDrawerOpenChange} className="lg:hidden">
        <Drawer.Content placement="left">
          <Drawer.Dialog aria-label={t('sidebar.label')} className="flex w-72 max-w-[85vw] flex-col p-0">
            <SidebarContent onNavigate={() => onDrawerOpenChange(false)} />
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </>
  )
}
