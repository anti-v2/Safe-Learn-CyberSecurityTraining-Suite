import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchUsers, deleteUser, updateUser, fetchAnalytics } from '../api/admin'
import { fetchAllModules, createModule, updateModule, deleteModule } from '../api/modules'
import {
  Users, BookOpen, Trash2, Shield, PlusCircle, Edit2, X, Check,
  ChevronDown, ChevronUp, Activity, Terminal, Eye, EyeOff, Plus
} from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY_MODULE = {
  title: '', description: '', content: '', type: 'lesson',
  difficulty: 'beginner', estimatedMinutes: 15, isPublished: false, questions: []
}
const EMPTY_Q = { text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', points: 10 }

function ModuleForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || EMPTY_MODULE)
  const [expandQ, setExpandQ] = useState(false)
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))
  const addQ = () => setForm(p => ({ ...p, questions: [...(p.questions || []), { ...EMPTY_Q, options: ['', '', '', ''] }] }))
  const removeQ = (i) => setForm(p => ({ ...p, questions: p.questions.filter((_, qi) => qi !== i) }))
  const setQ = (i, k, v) => setForm(p => ({ ...p, questions: p.questions.map((q, qi) => qi === i ? { ...q, [k]: v } : q) }))
  const setOpt = (qi, oi, v) => setForm(p => ({ ...p, questions: p.questions.map((q, i) => i === qi ? { ...q, options: q.options.map((o, j) => j === oi ? v : o) } : q) }))

  return (
    <div className="bg-gray-900 border border-green-500/30 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">{initial?._id ? 'Edit Module' : 'Create Module'}</h3>
        <button onClick={onCancel} className="text-gray-500 hover:text-white"><X size={18} /></button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">Title *</label>
          <input value={form.title} onChange={e => set('title', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">Description</label>
          <input value={form.description} onChange={e => set('description', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">Content * (Markdown supported)</label>
          <textarea rows={8} value={form.content} onChange={e => set('content', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-green-500 resize-y" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Type</label>
          <select value={form.type} onChange={e => set('type', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none">
            <option value="lesson">Lesson</option><option value="simulation">Simulation</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Difficulty</label>
          <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none">
            <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Est. Minutes</label>
          <input type="number" min={1} value={form.estimatedMinutes} onChange={e => set('estimatedMinutes', +e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none" />
        </div>
        <div className="flex items-end">
          <button onClick={() => set('isPublished', !form.isPublished)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-all
              ${form.isPublished ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-gray-800 border-gray-700 text-gray-400'}`}>
            {form.isPublished ? <Eye size={14} /> : <EyeOff size={14} />}
            {form.isPublished ? 'Published' : 'Draft'}
          </button>
        </div>
      </div>

      <div className="border border-gray-800 rounded-xl overflow-hidden">
        <button onClick={() => setExpandQ(p => !p)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gray-800 text-sm font-medium text-white">
          <span className="flex items-center gap-2"><BookOpen size={14} className="text-green-400" />Quiz Questions ({(form.questions || []).length})</span>
          {expandQ ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {expandQ && (
          <div className="p-4 space-y-4">
            {(form.questions || []).map((q, qi) => (
              <div key={qi} className="bg-gray-800 rounded-xl p-4 space-y-3 border border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400">Question {qi + 1}</span>
                  <button onClick={() => removeQ(qi)} className="text-gray-600 hover:text-red-400"><X size={14} /></button>
                </div>
                <input value={q.text} onChange={e => setQ(qi, 'text', e.target.value)} placeholder="Question text..."
                  className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500" />
                <div className="space-y-2">
                  {(q.options || []).map((opt, oi) => (
                    <div key={oi} className="flex gap-2 items-center">
                      <button onClick={() => setQ(qi, 'correctAnswer', opt)}
                        className={`shrink-0 w-4 h-4 rounded-full border-2 transition-colors ${q.correctAnswer === opt ? 'border-green-400 bg-green-400' : 'border-gray-600'}`} />
                      <input value={opt} onChange={e => setOpt(qi, oi, e.target.value)} placeholder={`Option ${oi + 1}`}
                        className="flex-1 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-green-500" />
                    </div>
                  ))}
                  <p className="text-xs text-gray-600">Click circle to mark correct answer</p>
                </div>
                <input value={q.explanation} onChange={e => setQ(qi, 'explanation', e.target.value)} placeholder="Explanation (shown after answering)..."
                  className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-green-500" />
              </div>
            ))}
            <button onClick={addQ}
              className="flex items-center gap-2 text-xs text-green-400 hover:text-green-300 border border-dashed border-green-500/30 hover:border-green-500/60 px-3 py-2 rounded-lg w-full justify-center transition-colors">
              <Plus size={12} /> Add Question
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button onClick={() => onSave(form)} disabled={!form.title || !form.content || saving}
          className="flex items-center gap-2 bg-green-500 hover:bg-green-400 disabled:opacity-40 text-gray-950 font-semibold px-6 py-2 rounded-lg text-sm transition-colors">
          <Check size={14} /> {saving ? 'Saving…' : (initial?._id ? 'Save Changes' : 'Create Module')}
        </button>
        <button onClick={onCancel} className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-700 rounded-lg transition-colors">Cancel</button>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [tab, setTab] = useState('overview')
  const [showForm, setShowForm] = useState(false)
  const [editingModule, setEditingModule] = useState(null)
  const qc = useQueryClient()

  const { data: usersData, refetch: refetchUsers } = useQuery({ queryKey: ['admin-users'], queryFn: fetchUsers })
  const { data: analyticsData } = useQuery({ queryKey: ['analytics'], queryFn: fetchAnalytics })
  const { data: modulesData } = useQuery({ queryKey: ['all-modules'], queryFn: fetchAllModules })

  const deleteUserMut = useMutation({ mutationFn: deleteUser, onSuccess: () => { qc.invalidateQueries(['admin-users']); toast.success('User deleted') }, onError: e => toast.error(e.response?.data?.message || 'Error') })
  const updateUserMut = useMutation({ mutationFn: ({ id, data }) => updateUser(id, data), onSuccess: () => { qc.invalidateQueries(['admin-users']); toast.success('User updated') } })
  const createModMut = useMutation({ mutationFn: createModule, onSuccess: () => { qc.invalidateQueries(['all-modules']); setShowForm(false); toast.success('Module created!') }, onError: e => toast.error(e.response?.data?.message || 'Error') })
  const updateModMut = useMutation({ mutationFn: ({ id, data }) => updateModule(id, data), onSuccess: () => { qc.invalidateQueries(['all-modules']); setEditingModule(null); toast.success('Module updated!') }, onError: e => toast.error(e.response?.data?.message || 'Error') })
  const deleteModMut = useMutation({ mutationFn: deleteModule, onSuccess: () => { qc.invalidateQueries(['all-modules']); toast.success('Module deleted') } })

  const analytics = analyticsData?.analytics
  const users = usersData?.users || []
  const modules = modulesData?.modules || []

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Shield size={22} className="text-green-400" />Admin Panel</h1>
        <p className="text-gray-400 text-sm mt-1">Manage users, content, and view analytics</p>
      </div>

      <div className="flex gap-1 border-b border-gray-800">
        {[
          { id: 'overview', label: 'Overview', icon: Activity },
          { id: 'users', label: `Users (${users.length})`, icon: Users },
          { id: 'modules', label: `Modules (${modules.length})`, icon: BookOpen },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => { setTab(id); setShowForm(false); setEditingModule(null) }}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px
              ${tab === id ? 'border-green-500 text-green-400' : 'border-transparent text-gray-500 hover:text-white'}`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {tab === 'overview' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: analytics.totalUsers, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { label: 'Total Modules', value: analytics.totalModules, icon: BookOpen, color: 'text-green-400', bg: 'bg-green-500/10' },
              { label: 'Admins', value: analytics.roleBreakdown?.find(r => r._id === 'admin')?.count || 0, icon: Shield, color: 'text-purple-400', bg: 'bg-purple-500/10' },
              { label: 'Learners', value: analytics.roleBreakdown?.find(r => r._id === 'learner')?.count || 0, icon: Activity, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}><Icon size={18} className={color} /></div>
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Role Breakdown</h3>
              {analytics.roleBreakdown?.map(({ _id, count }) => (
                <div key={_id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                  <span className="text-sm text-gray-400 capitalize">{_id}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-gray-800 rounded-full h-1.5">
                      <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${(count / (analytics.totalUsers || 1)) * 100}%` }} />
                    </div>
                    <span className="text-sm font-semibold text-white w-6 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Module Types</h3>
              {['lesson', 'simulation'].map(type => (
                <div key={type} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                  <div className="flex items-center gap-2">
                    {type === 'simulation' ? <Terminal size={14} className="text-red-400" /> : <BookOpen size={14} className="text-green-400" />}
                    <span className="text-sm text-gray-400 capitalize">{type}</span>
                  </div>
                  <span className="text-sm font-semibold text-white">{modules.filter(m => m.type === type).length}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-800 text-left text-xs text-gray-500">
              <th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th>
            </tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/40">
                  <td className="px-4 py-3 text-white font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{u.email}</td>
                  <td className="px-4 py-3">
                    <select value={u.role} onChange={e => updateUserMut.mutate({ id: u._id, data: { role: e.target.value } })}
                      className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none">
                      {['learner', 'instructor', 'admin'].map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => updateUserMut.mutate({ id: u._id, data: { isActive: !u.isActive } })}
                      className={`text-xs px-2 py-0.5 rounded-full transition-colors
                        ${u.isActive ? 'bg-green-500/10 text-green-400 hover:bg-red-500/10 hover:text-red-400' : 'bg-red-500/10 text-red-400 hover:bg-green-500/10 hover:text-green-400'}`}>
                      {u.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => { if (window.confirm(`Delete user "${u.name}"?`)) deleteUserMut.mutate(u._id) }}
                      className="text-gray-600 hover:text-red-400 transition-colors p-1 rounded"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <div className="text-center py-12 text-gray-600 text-sm">No users found.</div>}
        </div>
      )}

      {tab === 'modules' && (
        <div className="space-y-4">
          {!showForm && !editingModule && (
            <button onClick={() => setShowForm(true)}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
              <PlusCircle size={16} /> New Module
            </button>
          )}
          {showForm && <ModuleForm onSave={data => createModMut.mutate(data)} onCancel={() => setShowForm(false)} saving={createModMut.isPending} />}
          {editingModule && <ModuleForm initial={editingModule} onSave={data => updateModMut.mutate({ id: editingModule._id, data })} onCancel={() => setEditingModule(null)} saving={updateModMut.isPending} />}
          {!showForm && !editingModule && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-800 text-left text-xs text-gray-500">
                  <th className="px-4 py-3">Title</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Difficulty</th><th className="px-4 py-3">Questions</th><th className="px-4 py-3">Published</th><th className="px-4 py-3">Actions</th>
                </tr></thead>
                <tbody>
                  {modules.map(m => (
                    <tr key={m._id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/40">
                      <td className="px-4 py-3 text-white font-medium max-w-xs truncate">{m.title}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${m.type === 'simulation' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>{m.type}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 capitalize text-xs">{m.difficulty}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{m.questions?.length ?? '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${m.isPublished ? 'bg-green-500/10 text-green-400' : 'bg-gray-700 text-gray-500'}`}>{m.isPublished ? 'Live' : 'Draft'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => setEditingModule(m)} className="text-gray-500 hover:text-green-400 p-1 rounded hover:bg-green-500/10 transition-colors"><Edit2 size={14} /></button>
                          <button onClick={() => { if (window.confirm(`Delete "${m.title}"?`)) deleteModMut.mutate(m._id) }} className="text-gray-500 hover:text-red-400 p-1 rounded hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {modules.length === 0 && <div className="text-center py-12 text-gray-600 text-sm">No modules yet.</div>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
