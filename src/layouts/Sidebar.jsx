import { Drawer, Tooltip, cn } from '@heroui/react'
import { NavLink } from 'react-router-dom'
import { TbBurger, TbChevronsLeft, TbX } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/common'
import { useUIStore } from '@/store/useUIStore'
import { navItems } from './navItems'

// Shared look of every row in the sidebar (nav links and the collapse button).
const itemClass = 'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium'
const idleItemClass = 'text-muted hover:bg-default hover:text-foreground'

// Logo + navigation. Shared by the desktop sidebar and the mobile drawer.
//  - onToggleCollapse: desktop only, adds the collapse/expand button under the logo
//  - onClose: drawer only, adds a close button in the header
function SidebarContent({ collapsed = false, onNavigate, onToggleCollapse, onClose }) {
  const { t } = useTranslation()
  const toggleLabel = collapsed ? t('sidebar.expand') : t('sidebar.collapse')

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
        {onClose && (
          <Button
            isIconOnly
            variant="ghost"
            className="ms-auto"
            aria-label={t('actions.close')}
            icon={<TbX className="size-5" />}
            onPress={onClose}
          />
        )}
      </div>

      {onToggleCollapse && (
        <div className="px-3 pt-3">
          {/* The label is visible when expanded; when collapsed it moves into a tooltip. */}
          <Tooltip isDisabled={!collapsed} delay={300}>
            <Button
              variant="ghost"
              aria-label={toggleLabel}
              className={cn(itemClass, idleItemClass, 'w-full justify-start', collapsed && 'justify-center px-0')}
              // The chevron points toward the sidebar's edge when it will collapse, away from it
              // when it will expand. The base icon points left; flip it for RTL and when collapsed.
              // `mx-0` cancels HeroUI's -2px icon margin so it lines up with the nav icons.
              icon={
                <TbChevronsLeft
                  className={cn('mx-0 size-5 shrink-0', collapsed ? 'rotate-180 rtl:rotate-0' : 'rtl:rotate-180')}
                />
              }
              onPress={onToggleCollapse}
            >
              {!collapsed && <span className="truncate">{toggleLabel}</span>}
            </Button>
            <Tooltip.Content placement="end">{toggleLabel}</Tooltip.Content>
          </Tooltip>
        </div>
      )}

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
                      itemClass,
                      collapsed && 'justify-center px-0',
                      isActive ? 'bg-accent-soft text-accent-soft-foreground' : idleItemClass,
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
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)

  return (
    <>
      <aside
       className="sticky top-0 hidden h-dvh shrink-0 flex-col border-e border-border bg-surface transition-[width] duration-300 ease-in-out lg:flex"
        style={{
          width: collapsed ? 'var(--sidebar-width-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={toggleSidebar} />
      </aside>

      {/* "left" is the START edge: HeroUI positions it with logical flex alignment, so it
          lands on the right in RTL. Its slide animation is fixed by an RTL rule in styles/index.css. */}
      <Drawer.Backdrop isOpen={isDrawerOpen} onOpenChange={onDrawerOpenChange} className="lg:hidden">
        <Drawer.Content placement="left">
          <Drawer.Dialog aria-label={t('sidebar.label')} className="flex w-72 max-w-[85vw] flex-col p-0">
            <SidebarContent
              onNavigate={() => onDrawerOpenChange(false)}
              onClose={() => onDrawerOpenChange(false)}
            />
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </>
  )
}
