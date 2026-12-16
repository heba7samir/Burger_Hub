import { I18nProvider } from '@heroui/react'
import { RouterProvider } from 'react-router-dom'
import router from './routes/AppRoutes'
import { Toaster } from '@/components/common'
import { usePreferencesSync } from '@/hooks/usePreferencesSync'
import { useUIStore } from '@/store/useUIStore'
import { LANGUAGES } from '@/utils/constants'

function App() {
  usePreferencesSync()
  // React Aria (HeroUI's behaviour layer) otherwise follows the browser's language,
  // which breaks popover placement and arrow-key direction when the app language differs.
  const locale = useUIStore((state) => LANGUAGES[state.language].locale)

  return (
    <I18nProvider locale={locale}>
      <RouterProvider router={router} />
      <Toaster />
    </I18nProvider>
  )
}

export default App
