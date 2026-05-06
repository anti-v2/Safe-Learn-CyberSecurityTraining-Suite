import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchModules } from '../api/modules'
import { Link } from 'react-router-dom'
import { BookOpen, Terminal, Clock, ChevronRight, Search } from 'lucide-react'

const diffColor = { beginner: 'text-green-400 bg-green-500/10', intermediate: 'text-yellow-400 bg-yellow-500/10', advanced: 'text-red-400 bg-red-500/10' }

export default function ModulesPage() {
  const [filter, setFilter] = useState({ type: '', difficulty: '', search: '' })
  const { data, isLoading } = useQuery({
    queryKey: ['modules', filter],
    queryFn: () => fetchModules({ type: filter.type || undefined, difficulty: filter.difficulty || undefined }),
  })
  const modules = (data?.modules || []).filter(m =>
    !filter.search || m.title.toLowerCase().includes(filter.search.toLowerCase())
  )

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Learning Modules</h1>
        <p className="text-gray-400 text-sm mt-1">Interactive lessons and hands-on simulations</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={filter.search} onChange={e => setFilter(p => ({ ...p, search: e.target.value }))}
            placeholder="Search modules..." className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-green-500" />
        </div>
        {[
          { key: 'type', options: [['', 'All Types'], ['lesson', 'Lessons'], ['simulation', 'Simulations']] },
          { key: 'difficulty', options: [['', 'All Levels'], ['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']] },
        ].map(({ key, options }) => (
          <select key={key} value={filter[key]} onChange={e => setFilter(p => ({ ...p, [key]: e.target.value }))}
            className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500">
            {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">{Array(4).fill(0).map((_, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 animate-pulse">
            <div className="h-4 bg-gray-800 rounded w-3/4 mb-3" />
            <div className="h-3 bg-gray-800 rounded w-1/2" />
          </div>
        ))}</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {modules.map(mod => (
            <Link to={`/modules/${mod._id}`} key={mod._id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${mod.type === 'simulation' ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
                  {mod.type === 'simulation' ? <Terminal size={18} className="text-red-400" /> : <BookOpen size={18} className="text-green-400" />}
                </div>
                <ChevronRight size={16} className="text-gray-600 group-hover:text-green-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-semibold text-white mb-1 group-hover:text-green-400 transition-colors">{mod.title}</h3>
              <p className="text-xs text-gray-500 mb-4 line-clamp-2">{mod.description}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${diffColor[mod.difficulty]}`}>{mod.difficulty}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 capitalize">{mod.type}</span>
                <span className="text-xs text-gray-600 flex items-center gap-1 ml-auto"><Clock size={11} />{mod.estimatedMinutes}m</span>
              </div>
            </Link>
          ))}
          {modules.length === 0 && (
            <div className="col-span-2 text-center py-16 text-gray-600">
              <BookOpen size={40} className="mx-auto mb-3 opacity-40" />
              <p>No modules found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
