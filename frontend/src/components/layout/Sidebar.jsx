import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FileText, XSquare, ListChecks, Banknote,
  History, BarChart3, Users, Bot,
} from 'lucide-react'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/claims', label: 'Claims Management', icon: FileText },
  { to: '/denials', label: 'Denial Management', icon: XSquare },
  { to: '/tasks', label: 'Follow-up Tasks', icon: ListChecks },
  { to: '/payments', label: 'Payment Tracking', icon: Banknote },
  { to: '/audit', label: 'Audit Trail', icon: History },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/users', label: 'User & Role Management', icon: Users },
  { to: '/chatbot', label: 'AI Chatbot', icon: Bot },
]

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-white/10 dark:bg-surface-dark">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-ink font-black">
          i
        </div>
        <div className="leading-tight">
          <p className="font-semibold">innobot <span className="dark:text-brand">health</span></p>
          <p className="text-[10px] tracking-wide text-gray-500">ENTERPRISE RCM</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                isActive
                  ? 'bg-brand-soft font-semibold text-ink dark:bg-brand/10 dark:text-brand'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="m-3 flex items-center gap-3 rounded-xl border border-gray-200 p-3 dark:border-white/10">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-ink text-xs font-bold text-brand">
          NF
        </div>
        <div className="min-w-0 text-xs">
          <p className="truncate font-semibold">Nimal Fernando</p>
          <p className="truncate text-gray-500">Claims Processing Officer</p>
        </div>
      </div>
    </aside>
  )
}