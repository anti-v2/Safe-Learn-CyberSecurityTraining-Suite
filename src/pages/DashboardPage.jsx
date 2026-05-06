import { useQuery } from '@tanstack/react-query'
import { BookOpen, CheckCircle, Trophy, Clock, Terminal, Zap, ArrowRight, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { fetchProgress } from '../api/progress'
import { fetchModules } from '../api/modules'

export default function DashboardPage() {
  const { user } = useAuth()
  const { data: progressData } = useQuery({ queryKey: ['progress'], queryFn: fetchProgress })
  const { data: modulesData } = useQuery({ queryKey: ['modules', {}], queryFn: () => fetchModules() })

  const progress = progressData?.progress || []
  const modules = modulesData?.modules || []
  const completed = progress.filter(p => p.completed)
  const avgScore = completed.length ? Math.round(completed.reduce((s, p) => s + p.score, 0) / completed.length) : 0
  const lessons = modules.filter(m => m.type === 'lesson')
  const simulations = modules.filter(m => m.type === 'simulation')

  const getProgress = (id) => progress.find(p => (p.moduleId?._id || p.moduleId) === id)

  const diffColor = { beginner: 'text-green-400 bg-green-500/10', intermediate: 'text-yellow-400 bg-yellow-500/10', advanced: 'text-red-400 bg-red-500/10' }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-400 mt-1">Continue your cybersecurity learning journey.</p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/admin" className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/30 text-purple-400 hover:bg-purple-500/20 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
            <Shield size={14} /> Admin Panel
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Total Modules', value: modules.length, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { icon: CheckCircle, label: 'Completed', value: completed.length, color: 'text-green-400', bg: 'bg-green-500/10' },
          { icon: Trophy, label: 'Avg Score', value: `${avgScore}%`, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { icon: Clock, label: 'Remaining', value: modules.length - completed.length, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-center gap-4">
            <div className={`p-2.5 rounded-lg ${bg}`}><Icon size={20} className={color} /></div>
            <div>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="text-xl font-bold text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick access */}
      <div className="grid md:grid-cols-2 gap-4">
        <Link to="/simulations" className="bg-gradient-to-br from-red-950/40 to-gray-900 border border-red-500/20 hover:border-red-500/40 rounded-xl p-5 transition-all group">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-red-500/10 rounded-lg"><Zap size={20} className="text-red-400" /></div>
            <ArrowRight size={16} className="text-gray-600 group-hover:text-red-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="font-semibold text-white mb-1">Attack Simulations</h3>
          <p className="text-xs text-gray-500">Hands-on XSS, SQLi, and CSRF labs</p>
        </Link>
        <Link to="/progress" className="bg-gradient-to-br from-green-950/40 to-gray-900 border border-green-500/20 hover:border-green-500/40 rounded-xl p-5 transition-all group">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-green-500/10 rounded-lg"><Trophy size={20} className="text-green-400" /></div>
            <ArrowRight size={16} className="text-gray-600 group-hover:text-green-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="font-semibold text-white mb-1">Your Progress</h3>
          <p className="text-xs text-gray-500">{completed.length} completed · {avgScore}% avg score</p>
        </Link>
      </div>

      {/* Continue learning */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Continue Learning</h2>
          <Link to="/modules" className="text-sm text-green-400 hover:text-green-300 flex items-center gap-1">View all <ArrowRight size={12} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.slice(0, 6).map(mod => {
            const prog = getProgress(mod._id)
            return (
              <Link key={mod._id} to={`/modules/${mod._id}`}
                className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-1.5 rounded-lg ${mod.type === 'simulation' ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
                    {mod.type === 'simulation' ? <Terminal size={14} className="text-red-400" /> : <BookOpen size={14} className="text-green-400" />}
                  </div>
                  {prog?.completed && <CheckCircle size={14} className="text-green-400" />}
                </div>
                <h3 className="font-medium text-white group-hover:text-green-400 transition-colors text-sm mb-1">{mod.title}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-3">{mod.description}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${diffColor[mod.difficulty]}`}>{mod.difficulty}</span>
                  <span className="text-xs text-gray-600">{mod.estimatedMinutes}m</span>
                  {prog?.completed && <span className="text-xs text-green-400 ml-auto font-semibold">{prog.score}%</span>}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
