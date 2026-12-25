import { useId, useState } from 'react'
import { Drawer, Tooltip, cn } from '@heroui/react'
import { NavLink, useLocation } from 'react-router-dom'
import { TbBurger, TbChevronDown, TbChevronsLeft } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/common'
import { useUIStore } from '@/store/useUIStore'
import { navGroups, navItems } from './navItems'

// Shared look of every row in the sidebar (nav links and the collapse button).
const itemClass = 'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium'
const idleItemClass =
  'text-sidebar-foreground hover:bg-white/10 hover:text-white'
// The active page in the desktop sidebar is a "tab" that merges into the content panel
// (the curves come from .nav-tab in styles/index.css).
const tabClass = 'nav-tab relative -me-3 rounded-e-none bg-background text-accent-soft-foreground'

// Nav entries grouped under their section label ("Main", "Management").
// An entry is either a page or a group: an expandable parent ("Menu", "Team") that collects the
// pages declaring `group: '<key>'` in navItems. The group sits where its first page is.
const sections = ['main', 'management'].map((section) => {
  const entries = []
  for (const item of navItems.filter((navItem) => navItem.section === section)) {
    if (!item.group) {
      entries.push({ item })
      continue
    }
    let entry = entries.find((existing) => existing.group === item.group)
    if (!entry) {
      entry = { group: item.group, items: [] }
      entries.push(entry)
    }
    entry.items.push(item)
  }
  return { section, entries }
})

// One page link. An item without a path (e.g. Admin, which has no page yet) is shown disabled
// instead of pointing to a route that does not exist.
function NavLeaf({ item, collapsed, tab, onNavigate }) {
  const { t } = useTranslation()
  const { key, path, icon: Icon } = item
  const label = t(`nav.${key}`)
  const content = (
    <>
      <Icon className="size-5 shrink-0" />
      {/* Kept in the DOM when collapsed so the link keeps its accessible name */}
      <span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span>
    </>
  )

  if (!path) {
    return (
      <a
        role="link"
        aria-disabled="true"
        title={collapsed ? label : undefined}
        className={cn(itemClass, collapsed && 'justify-center px-0', 'cursor-not-allowed text-sidebar-muted opacity-50')}
      >
        {content}
      </a>
    )
  }

  return (
    <NavLink
      to={path}
      end
      title={collapsed ? label : undefined}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          itemClass,
          collapsed && 'justify-center px-0',
          isActive
            ? tab
              ? // Extends over the nav padding to touch the panel; the extra end padding
                // keeps the icon and label exactly where they were.
                cn(tabClass, collapsed ? 'pe-3' : 'pe-6')
              : 'bg-accent-soft text-accent-soft-foreground'
            : idleItemClass,
        )
      }
    >
      {content}
    </NavLink>
  )
}

// An expandable parent item with its children. The parent shows as active whenever one of its
// children is the current page. When the sidebar is icon-only (collapsed sidebar, mobile rail)
// there is no room for the parent row, so the children are listed directly as icons.
function NavGroup({ groupKey, items, collapsed, tab, onNavigate }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const listId = useId()
  const Icon = navGroups[groupKey].icon
  const label = t(`nav.${groupKey}`)
  const hasActiveChild = items.some((item) => item.path === pathname)

  // Starts open when it contains the current page, and opens by itself when the user navigates into it.
  const [open, setOpen] = useState(hasActiveChild)
  const [wasActive, setWasActive] = useState(hasActiveChild)
  if (hasActiveChild !== wasActive) {
    setWasActive(hasActiveChild)
    if (hasActiveChild) setOpen(true)
  }

  if (collapsed) {
    return items.map((item) => (
      <li key={item.key}>
        <NavLeaf item={item} collapsed tab={tab} onNavigate={onNavigate} />
      </li>
    ))
  }

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={cn(
          itemClass,
          'w-full',
          hasActiveChild
            ? open
              ? // The active child shows the highlight; the parent only takes the accent colour.
                'text-accent-soft-foreground hover:bg-default'
              : // Children are hidden, so the parent carries the highlight for the current page.
                tab
                ? // A button does not stretch like a link, so the tab's 12px overhang is set as a width.
                  cn(tabClass, 'w-[calc(100%+0.75rem)] pe-6')
                : 'bg-accent-soft text-accent-soft-foreground'
            : idleItemClass,
        )}
      >
        <Icon className="size-5 shrink-0" />
        <span className="truncate">{label}</span>
        <TbChevronDown className={cn('ms-auto size-4 shrink-0', open && 'rotate-180')} />
      </button>
      <ul id={listId} hidden={!open} className="ms-5 mt-1 flex flex-col gap-1 border-s border-border ps-3">
        {items.map((item) => (
          <li key={item.key}>
            <NavLeaf item={item} tab={tab} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </li>
  )
}

// Logo + navigation. Used by the desktop sidebar, the mobile icon rail and the mobile drawer.
//  - collapsed: icons only (the desktop collapsed state, and always the mobile rail)
//  - compact: tighter padding for the narrow mobile rail
//  - tab: desktop only, the active item merges into the content panel
//  - onToggleCollapse: adds the arrow button under the logo
//      desktop: collapse / expand, rail: open the drawer, drawer: close it
//  - toggleArrowClass: arrow rotation when it differs from the desktop default
//  - animated: mobile arrows reuse the hover / press micro-interactions of the old menu button
function SidebarContent({
  collapsed = false,
  compact = false,
  tab = false,
  onNavigate,
  onToggleCollapse,
  toggleArrowClass,
  animated = false,
}) {
  const { t } = useTranslation()
  const toggleLabel = collapsed ? t('sidebar.expand') : t('sidebar.collapse')
  const arrow = (
    <TbChevronsLeft
      className={cn(
        'mx-0 size-5 shrink-0',
        // The base icon points left; flip it for RTL and when collapsed.
        toggleArrowClass ?? (collapsed ? 'rotate-180 rtl:rotate-0' : 'rtl:rotate-180'),
      )}
    />
  )

  return (
    <>
      <div
        className={cn(
          'flex h-(--topbar-height) shrink-0 items-center gap-2 px-4',
          collapsed && 'justify-center px-0',
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground">
          <TbBurger className="size-5" />
        </span>
        {!collapsed && <span className="truncate text-base font-semibold text-sidebar-foreground">{t('app.name')}</span>}
      </div>

      {onToggleCollapse && (
        <div className={compact ? 'px-2 pt-3' : 'px-3 pt-3'}>
          {/* The label is visible when expanded; when collapsed it moves into a tooltip. */}
          <Tooltip isDisabled={!collapsed} delay={300}>
            <Button
              variant="ghost"
              aria-label={toggleLabel}
              className={cn(
                itemClass,
                idleItemClass,
                'w-full justify-start',
                collapsed && 'justify-center px-0',
                animated && 'group transition-colors duration-200',
              )}
              // The chevron points toward the sidebar's edge when it will collapse, away from it
              // when it will expand. `mx-0` cancels HeroUI's -2px icon margin so it lines up with
              // the nav icons.
              icon={
                animated ? (
                  <span className="inline-flex transition-all duration-300 ease-out group-hover:scale-110 group-active:scale-90 group-active:rotate-6">
                    {arrow}
                  </span>
                ) : (
                  arrow
                )
              }
              onPress={onToggleCollapse}
            >
              {!collapsed && <span className="truncate">{toggleLabel}</span>}
            </Button>
            <Tooltip.Content placement="end">{toggleLabel}</Tooltip.Content>
          </Tooltip>
        </div>
      )}

      <nav aria-label={t('sidebar.label')} className={cn('flex-1 overflow-y-auto', compact ? 'p-2' : 'p-3')}>
        {sections.map(({ section, entries }, index) => {
          const sectionLabel = t(`sidebar.sections.${section}`)
          return (
            <div key={section}>
              {collapsed ? (
                // No room for the label: a short divider separates the groups instead.
                index > 0 && <hr className="mx-auto my-2 w-6 border-border" />
              ) : (
               <p className="px-3 pb-1 pt-4 text-xs font-semibold text-sidebar-muted">{sectionLabel}</p>
              )}
              <ul aria-label={sectionLabel} className="flex flex-col gap-1">
                {entries.map((entry) =>
                  entry.group ? (
                    <NavGroup
                      key={entry.group}
                      groupKey={entry.group}
                      items={entry.items}
                      collapsed={collapsed}
                      tab={tab}
                      onNavigate={onNavigate}
                    />
                  ) : (
                    <li key={entry.item.key}>
                      <NavLeaf item={entry.item} collapsed={collapsed} tab={tab} onNavigate={onNavigate} />
                    </li>
                  ),
                )}
              </ul>
            </div>
          )
        })}
      </nav>
    </>
  )
}

// Desktop (lg+): sidebar that can collapse to icons (state is saved in the UI store).
// Below lg: a fixed icon rail on the start edge that never disappears. Its arrow opens the full
// sidebar as a drawer that slides in over the rail and the page from the same (start) edge:
// the left in English, the right in Arabic.
export default function Sidebar({ isDrawerOpen, onDrawerOpenChange }) {
  const { t } = useTranslation()
  const collapsed = useUIStore((state) => state.sidebarCollapsed)
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)

  return (
    <>
      <aside
        className="sticky top-0 hidden h-dvh shrink-0 flex-col bg-sidebar transition-[width] duration-300 ease-in-out lg:flex"
        style={{
          width: collapsed ? 'var(--sidebar-width-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <SidebarContent collapsed={collapsed} tab onToggleCollapse={toggleSidebar} />
      </aside>

      {/* Mobile rail: the arrow points the way the drawer will move (toward the end edge). */}
      <aside className="fixed inset-y-0 start-0 z-30 flex w-(--rail-width) flex-col bg-sidebar lg:hidden">
        <SidebarContent
          collapsed
          compact
          animated
          onToggleCollapse={() => onDrawerOpenChange(true)}
        />
      </aside>

      {/* "left" is the START edge: HeroUI positions it with logical flex alignment, so it lands on the
          right in RTL. Its slide animation is fixed physical, so an RTL rule in styles/index.css
          mirrors it. The arrow points the way the drawer moves when it closes (toward the start edge). */}
      <Drawer.Backdrop isOpen={isDrawerOpen} onOpenChange={onDrawerOpenChange} className="lg:hidden">
        <Drawer.Content placement="left">
         <Drawer.Dialog
  aria-label={t('sidebar.label')}
  className="flex w-72 max-w-[85vw] flex-col bg-sidebar p-0"
>
            <SidebarContent
              animated
              onNavigate={() => onDrawerOpenChange(false)}
              onToggleCollapse={() => onDrawerOpenChange(false)}
            />
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </>
  )
}
