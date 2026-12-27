import { Outlet } from 'react-router-dom'


// Frame for pages shown before sign-in: the same frame + rounded panel as the dashboard,
// with the language and theme switchers so the page works in both languages and themes.
export default function AuthLayout() {
  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col">

  <Outlet />
</div>
  )
}
