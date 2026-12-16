import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { useOverlayState } from '@heroui/react'
import { LoadingState } from '@/components/common'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

// Sidebar + Topbar + page content.
// The mobile drawer's open state is local here: it is temporary and should not be persisted.
// The desktop collapsed state lives in the UI store because it is a saved preference.
export default function DashboardLayout() {
  const drawer = useOverlayState()

  return (
    <div className="flex min-h-dvh">
      <Sidebar isDrawerOpen={drawer.isOpen} onDrawerOpenChange={drawer.setOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenDrawer={drawer.open} />
        <main className="flex-1 p-4 sm:p-6">
          <Suspense fallback={<LoadingState />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
