import { Search, Bell, Sun, Moon } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function Topbar({ title }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="flex items-center gap-4 border-b border-gray-200 bg-white px-6 py-3 dark:border-white/10 dark:bg-surface-dark">
      <p className="hidden text-sm text-gray-500 md:block">
        Workspace / <span className="font-medium text-gray-900 dark:text-white">{title}</span>
      </p>

      <div className="mx-auto flex w-full max-w-md items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 dark:border-white/10 dark:bg-black/20">
        <Search size={16} className="text-gray-400" />
        <input
          placeholder="Search claims, customers, tasks..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
        />
      </div>

      <button
        onClick={toggleTheme}
        className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold dark:border-white/10"
      >
        {theme === 'light' ? <Sun size={14} /> : <Moon size={14} />}
        {theme === 'light' ? 'LIGHT' : 'DARK'}
      </button>

      <button className="relative rounded-lg border border-gray-200 p-2 dark:border-white/10">
        <Bell size={16} />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
      </button>
    </header>
  )
}