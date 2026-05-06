import { useAuth } from '../../context/AuthContext'
import { Bell, LogOut, User, Shield, BookOpen, LayoutDashboard, Activity, Terminal } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const { user, logout } = useAuth()
  const loc = useLocation()
  const isActive = (path) => loc.pathname === path || loc.pathname.startsWith(path + '/')

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/modules', label: 'Modules', icon: BookOpen },
    { to: '/simulations', label: 'Simulations', icon: Terminal },
    { to: '/progress', label: 'Progress', icon: Activity },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin', icon: Shield }] : []),
  ]

  return (
    <header className="bg-gray-900 border-b border-gray-800 shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-green-400 font-mono text-sm">●</span>
            <span className="text-gray-200 text-sm font-mono font-bold">SafeLearn</span>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive(to) ? 'bg-green-500/10 text-green-400' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
                <Icon size={14} />{label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg">
            <User size={14} className="text-green-400" />
            <span className="text-sm font-medium text-white">{user?.name}</span>
            <span className="text-xs text-gray-500 capitalize bg-gray-700 px-2 py-0.5 rounded-full">{user?.role}</span>
          </div>
          <button onClick={logout} className="text-gray-400 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-gray-800">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
