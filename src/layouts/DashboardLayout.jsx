import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { useOverlayState } from '@heroui/react'
import { LoadingState } from '@/components/common'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

// Frame (sidebar colour) + a rounded content panel that scrolls on its own, with the Topbar
// sticky inside it. Below lg the Sidebar is a fixed icon rail, so the panel reserves its width.
// The mobile drawer's open state is local here: it is temporary and should not be persisted.
// The desktop collapsed state lives in the UI store because it is a saved preference.
export default function DashboardLayout() {
  const drawer = useOverlayState()

  return (
    <div className="flex h-dvh bg-surface">
      <Sidebar isDrawerOpen={drawer.isOpen} onDrawerOpenChange={drawer.setOpen} />
      <div className="min-w-0 flex-1 py-2 pe-2 ps-(--rail-width) lg:py-3 lg:pe-3 lg:ps-0">
        <div className="flex h-full flex-col overflow-y-auto rounded-(--panel-radius) bg-background">
          <Topbar />
          <main className="flex-1 p-4 sm:p-6">
            <Suspense fallback={<LoadingState />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  )
}
