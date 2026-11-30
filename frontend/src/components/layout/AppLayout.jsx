import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const titles = {
  '/dashboard': 'Overview',
  '/reports': 'Reports & Analytics',
}

export default function AppLayout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={titles[pathname] || 'Workspace'} />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
        <footer className="border-t border-gray-200 px-6 py-4 text-xs text-gray-500 dark:border-white/10">
          © 2026 Innobot Health (Pvt) Ltd. Enterprise Revenue Cycle Management.
        </footer>
      </div>
    </div>
  )
}