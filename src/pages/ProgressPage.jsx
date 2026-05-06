import { useQuery } from '@tanstack/react-query'
import { fetchProgress } from '../api/progress'
import { CheckCircle, Clock, Award } from 'lucide-react'

export default function ProgressPage() {
  const { data, isLoading } = useQuery({ queryKey: ['progress'], queryFn: fetchProgress })
  const progress = data?.progress || []
  const completed = progress.filter(p => p.completed)
  const avgScore = completed.length ? Math.round(completed.reduce((a, p) => a + p.score, 0) / completed.length) : 0

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Your Progress</h1>
        <p className="text-gray-400 text-sm mt-1">Track your learning journey</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Completed', value: completed.length, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
          { label: 'Avg Score', value: `${avgScore}%`, icon: Award, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'In Progress', value: progress.length - completed.length, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-2`}><Icon size={18} className={color} /></div>
            <div className="text-xl font-bold text-white">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
      </div>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-white">Module History</h2>
        {isLoading ? <div className="text-gray-500 text-sm">Loading...</div> :
          progress.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-sm">No progress yet. Start a module!</div>
          ) : (
            progress.map(p => (
              <div key={p.moduleId?._id || p.moduleId} className="flex items-center justify-between py-3 border-b border-gray-800 last:border-0">
                <div>
                  <div className="text-sm font-medium text-white">{p.moduleId?.title || 'Module'}</div>
                  <div className="text-xs text-gray-500 capitalize">{p.moduleId?.type} · {p.moduleId?.difficulty}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-white">{p.score}%</div>
                    <div className="text-xs text-gray-600">{p.completedAt ? new Date(p.completedAt).toLocaleDateString() : ''}</div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${p.completed ? 'bg-green-400' : 'bg-yellow-400'}`} />
                </div>
              </div>
            ))
          )
        }
      </div>
    </div>
  )
}
