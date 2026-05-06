import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LayoutDashboard, BookOpen, TrendingUp, Shield, Settings } from 'lucide-react'

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/modules', icon: BookOpen, label: 'Modules' },
  { to: '/progress', icon: TrendingUp, label: 'Progress' },
]

export default function Sidebar() {
  const { user } = useAuth()
  return (
    <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">
      <div className="h-14 flex items-center gap-3 px-5 border-b border-gray-800">
        <Shield size={22} className="text-green-400" />
        <span className="font-bold text-white tracking-wide">SafeLearn</span>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive ? 'bg-green-500/10 text-green-400 font-medium' : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
        {(user?.role === 'admin' || user?.role === 'instructor') && (
          <NavLink to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive ? 'bg-green-500/10 text-green-400 font-medium' : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }>
            <Settings size={16} />Admin Panel
          </NavLink>
        )}
      </nav>
      <div className="p-3 border-t border-gray-800">
        <div className="text-xs text-gray-600 text-center font-mono">v1.0.0 · SafeLearn</div>
      </div>
    </aside>
  )
}
