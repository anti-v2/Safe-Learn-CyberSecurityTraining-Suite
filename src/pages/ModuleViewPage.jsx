import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchModule } from '../api/modules'
import { updateProgress } from '../api/progress'
import { ArrowLeft, CheckCircle, XCircle, ChevronRight, Terminal, BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ModuleViewPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  const { data, isLoading } = useQuery({ queryKey: ['module', id], queryFn: () => fetchModule(id) })
  const mod = data?.module

  const progressMutation = useMutation({
    mutationFn: updateProgress,
    onSuccess: () => { qc.invalidateQueries(['progress']); qc.invalidateQueries(['modules']) },
  })

  const handleSubmit = () => {
    // Simulations and lessons with no questions: mark complete at 100%
    if (mod.type === 'simulation' || !mod?.questions?.length) {
      progressMutation.mutate({ moduleId: id, score: 100 })
      toast.success('Module completed!')
      navigate('/modules')
      return
    }
    // Lessons with quiz
    let correct = 0
    mod.questions.forEach(q => { if (answers[q._id] === q.correctAnswer) correct++ })
    const pct = Math.round((correct / mod.questions.length) * 100)
    setScore(pct)
    setSubmitted(true)
    progressMutation.mutate({ moduleId: id, score: pct })
    toast.success(`Quiz complete! Score: ${pct}%`)
  }

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="text-gray-500">Loading...</div></div>
  if (!mod) return <div className="text-gray-500 text-center py-16">Module not found.</div>

  const isSimulation = mod.type === 'simulation'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate(isSimulation ? '/simulations' : '/modules')}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
        <ArrowLeft size={16} /> Back to {isSimulation ? 'Simulations' : 'Modules'}
      </button>

      {/* Module content */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-1">
          {isSimulation
            ? <Terminal size={16} className="text-red-400" />
            : <BookOpen size={16} className="text-green-400" />}
          <span className={`text-xs font-semibold uppercase tracking-wider ${isSimulation ? 'text-red-400' : 'text-green-400'}`}>
            {isSimulation ? 'Simulation' : 'Lesson'}
          </span>
        </div>
        <h1 className="text-xl font-bold text-white mb-2">{mod.title}</h1>
        <div className="flex gap-2 mb-6">
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 capitalize">{mod.difficulty}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">{mod.estimatedMinutes}m</span>
        </div>
        <div className="prose prose-invert prose-sm max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">
          {mod.content}
        </div>
      </div>

      {/* LESSONS only: quiz if questions exist */}
      {!isSimulation && mod.questions?.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-6">
          <h2 className="font-semibold text-white">Knowledge Check</h2>
          {mod.questions.map((q, i) => (
            <div key={q._id} className="space-y-3">
              <p className="text-sm text-white font-medium">{i + 1}. {q.text}</p>
              <div className="space-y-2">
                {q.options.map(opt => {
                  const selected = answers[q._id] === opt
                  const correct = submitted && opt === q.correctAnswer
                  const wrong = submitted && selected && opt !== q.correctAnswer
                  return (
                    <button key={opt} disabled={submitted}
                      onClick={() => setAnswers(p => ({ ...p, [q._id]: opt }))}
                      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm border transition-all flex items-center justify-between
                        ${correct ? 'border-green-500 bg-green-500/10 text-green-400' :
                          wrong ? 'border-red-500 bg-red-500/10 text-red-400' :
                          selected ? 'border-green-400 bg-green-500/5 text-white' :
                          'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-500'}`}>
                      {opt}
                      {correct && <CheckCircle size={14} className="text-green-400" />}
                      {wrong && <XCircle size={14} className="text-red-400" />}
                    </button>
                  )
                })}
              </div>
              {submitted && q.explanation && (
                <p className="text-xs text-gray-500 bg-gray-800 px-3 py-2 rounded-lg">{q.explanation}</p>
              )}
            </div>
          ))}
          {submitted ? (
            <div className="flex items-center justify-between bg-gray-800 rounded-xl p-4">
              <div>
                <div className="text-lg font-bold text-white">{score}%</div>
                <div className="text-xs text-gray-500">Final score</div>
              </div>
              <button onClick={() => navigate('/modules')}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                Continue <ChevronRight size={14} />
              </button>
            </div>
          ) : (
            <button onClick={handleSubmit}
              disabled={Object.keys(answers).length < mod.questions.length}
              className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-40 text-gray-950 font-semibold py-2.5 rounded-lg transition-colors text-sm">
              Submit Answers
            </button>
          )}
        </div>
      )}

      {/* LESSONS with no questions — simple complete */}
      {!isSimulation && (!mod.questions || mod.questions.length === 0) && (
        <button onClick={handleSubmit}
          className="w-full bg-green-500 hover:bg-green-400 text-gray-950 font-semibold py-2.5 rounded-lg transition-colors text-sm">
          Mark as Complete
        </button>
      )}

      {/* SIMULATIONS — no quiz, just complete button */}
      {isSimulation && (
        <button onClick={handleSubmit}
          className="w-full bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 font-semibold py-2.5 rounded-lg transition-colors text-sm">
          Mark Simulation as Complete
        </button>
      )}
    </div>
  )
}
