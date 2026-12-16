import { RouterProvider } from 'react-router-dom'
import router from './routes/AppRoutes'
import { usePreferencesSync } from '@/hooks/usePreferencesSync'

function App() {
  usePreferencesSync()
  return <RouterProvider router={router} />
}

export default App
