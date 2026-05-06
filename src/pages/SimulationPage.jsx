import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchModules } from '../api/modules'
import { updateProgress } from '../api/progress'
import { fetchProgress } from '../api/progress'
import { Terminal, Shield, Database, Lock, CheckCircle, XCircle, Play, RotateCcw, ChevronRight, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

// ─── XSS Lab ─────────────────────────────────────────────────────────────────
function XSSLab({ onComplete }) {
  const [input, setInput] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [step, setStep] = useState(0)
  const [phaseResults, setPhaseResults] = useState([])

  const phases = [
    {
      title: 'Detect the Vulnerability',
      instruction: 'A comment box reflects input without sanitization. Try a basic XSS payload to confirm the vulnerability.',
      hint: 'Try: <script>alert("xss")</script>',
      validate: (val) => val.toLowerCase().includes('<script') || val.includes('javascript:') || val.toLowerCase().includes('onerror') || val.toLowerCase().includes('onload'),
      feedback: {
        pass: '✅ Correct! The application reflected your script tag. This would execute in a real browser.',
        fail: 'Try an HTML tag with JavaScript. Hint: <script>alert(1)</script>',
      },
    },
    {
      title: 'Bypass a Simple Filter',
      instruction: 'The dev added a basic filter: it removes the word "script". Bypass it.',
      hint: 'Try: <img src=x onerror=alert(1)> or <sCrIpT>',
      validate: (val) => {
        const lower = val.toLowerCase()
        return (lower.includes('<img') && lower.includes('onerror')) ||
          lower.includes('<svg') ||
          lower.includes('<iframe') ||
          (lower.includes('script') && val.includes('<') && val !== val.replace(/script/gi, ''))
      },
      feedback: {
        pass: '✅ Excellent! Event-handler attributes like onerror bypass naive string filters.',
        fail: 'Hint: You can use event handlers on HTML tags like <img onerror=...>',
      },
    },
    {
      title: 'Write the Fix',
      instruction: 'Now write the safe code to display user input. Choose the correct property.',
      hint: 'Use textContent or DOMPurify.sanitize — NOT innerHTML',
      validate: (val) => val.includes('textContent') || val.toLowerCase().includes('dompurify') || val.toLowerCase().includes('sanitize') || val.toLowerCase().includes('encodeuri'),
      feedback: {
        pass: '✅ Perfect! textContent and DOMPurify.sanitize() both prevent XSS by treating input as text, not HTML.',
        fail: 'Hint: The safe DOM property is textContent (not innerHTML)',
      },
    },
  ]

  const handleCheck = () => {
    const phase = phases[step]
    const passed = phase.validate(input)
    const newResults = [...phaseResults, { passed, input }]
    setPhaseResults(newResults)
    setSubmitted(true)
    if (passed && step === phases.length - 1) {
      const score = Math.round((newResults.filter(r => r.passed).length / phases.length) * 100)
      setTimeout(() => onComplete(score), 1200)
    }
  }

  const nextStep = () => {
    if (step < phases.length - 1) {
      setStep(s => s + 1)
      setInput('')
      setSubmitted(false)
    }
  }

  const reset = () => { setStep(0); setInput(''); setSubmitted(false); setPhaseResults([]) }

  const phase = phases[step]

  return (
    <div className="space-y-4">
      {/* Progress dots */}
      <div className="flex gap-2 items-center">
        {phases.map((p, i) => (
          <div key={i} className={`flex items-center gap-1`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all
              ${i < step ? 'bg-green-500 text-gray-950' :
                i === step ? 'bg-green-500/20 border border-green-500 text-green-400' :
                'bg-gray-800 text-gray-600'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            {i < phases.length - 1 && <div className={`w-8 h-px ${i < step ? 'bg-green-500' : 'bg-gray-700'}`} />}
          </div>
        ))}
        <span className="text-xs text-gray-500 ml-2">Phase {step + 1} of {phases.length}</span>
      </div>

      <div className="bg-gray-800 rounded-xl p-5 space-y-3">
        <h3 className="font-semibold text-white">{phase.title}</h3>
        <p className="text-sm text-gray-300">{phase.instruction}</p>
        <div className="bg-gray-950 border border-gray-700 rounded-lg p-3 text-xs text-green-400 font-mono">
          {phase.hint}
        </div>

        {/* Simulated vulnerable comment box */}
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
          <div className="text-xs text-gray-500 mb-2 flex items-center gap-1"><Terminal size={11} /> Simulated Input Field</div>
          <textarea
            rows={3}
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={submitted}
            placeholder="Enter your payload here..."
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-green-500 resize-none disabled:opacity-60"
          />
          {submitted && input && (
            <div className="mt-2 border border-gray-700 rounded p-2 text-xs text-gray-400">
              <span className="text-gray-600">Reflected output (sanitized for safety): </span>
              <span className="text-orange-400 font-mono">{input.slice(0, 80)}{input.length > 80 ? '…' : ''}</span>
            </div>
          )}
        </div>

        {!submitted ? (
          <button onClick={handleCheck} disabled={!input.trim()}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-400 disabled:opacity-40 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
            <Play size={14} /> Run Test
          </button>
        ) : (
          <div className="space-y-3">
            <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${phaseResults[step]?.passed ? 'bg-green-500/10 border border-green-500/30 text-green-300' : 'bg-red-500/10 border border-red-500/30 text-red-300'}`}>
              {phaseResults[step]?.passed ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> : <XCircle size={16} className="shrink-0 mt-0.5" />}
              {phaseResults[step]?.passed ? phase.feedback.pass : phase.feedback.fail}
            </div>
            {step < phases.length - 1 && phaseResults[step]?.passed && (
              <button onClick={nextStep}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                Next Phase <ChevronRight size={14} />
              </button>
            )}
            {!phaseResults[step]?.passed && (
              <button onClick={() => { setInput(''); setSubmitted(false) }}
                className="flex items-center gap-2 text-gray-400 hover:text-white border border-gray-700 px-4 py-2 rounded-lg text-sm transition-colors">
                <RotateCcw size={14} /> Try Again
              </button>
            )}
            {step === phases.length - 1 && phaseResults[step]?.passed && (
              <div className="text-center py-2 text-green-400 font-semibold text-sm animate-pulse">
                🎉 Lab Complete! Calculating score…
              </div>
            )}
          </div>
        )}
      </div>

      <button onClick={reset} className="text-xs text-gray-600 hover:text-gray-400 flex items-center gap-1">
        <RotateCcw size={11} /> Restart Lab
      </button>
    </div>
  )
}

// ─── SQL Injection Lab ────────────────────────────────────────────────────────
function SQLiLab({ onComplete }) {
  const [step, setStep] = useState(0)
  const [input, setInput] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [phaseResults, setPhaseResults] = useState([])

  const phases = [
    {
      title: 'Classic Auth Bypass',
      instruction: "A login form uses: SELECT * FROM users WHERE email='EMAIL' AND password='PASS'. Craft an injection to bypass the password check.",
      hint: "Try: admin@test.com' OR '1'='1' --",
      validate: (val) => val.includes("'") && (val.toLowerCase().includes(' or ') || val.includes("'='") || val.includes("1=1")) && (val.includes('--') || val.includes('#') || val.includes("''")),
      feedback: {
        pass: "✅ Classic bypass! The ' OR '1'='1' -- makes the WHERE clause always true, logging in as any user.",
        fail: "Hint: Use a single quote to break out of the string, then add OR logic, then comment out the rest with --",
      },
    },
    {
      title: 'UNION-Based Data Extraction',
      instruction: "The search box query is: SELECT id,name FROM products WHERE name LIKE '%QUERY%'. Use UNION to extract database version.",
      hint: "Try: ' UNION SELECT 1,version() --",
      validate: (val) => val.toLowerCase().includes('union') && val.toLowerCase().includes('select') && val.includes("'") && val.includes('--'),
      feedback: {
        pass: "✅ UNION attack successful! You appended a second SELECT to leak database information.",
        fail: "Hint: Use UNION SELECT with the same number of columns as the original query.",
      },
    },
    {
      title: 'Parameterized Query (The Fix)',
      instruction: "Rewrite the vulnerable query using parameterized syntax. Use ? as the placeholder for user input.",
      hint: "db.query('SELECT * FROM users WHERE email = ?', [userEmail])",
      validate: (val) => (val.includes('?') || val.toLowerCase().includes('$1') || val.toLowerCase().includes(':email')) && (val.toLowerCase().includes('query') || val.toLowerCase().includes('prepare') || val.toLowerCase().includes('execute')),
      feedback: {
        pass: "✅ Correct! Parameterized queries separate code from data — the database treats user input as literal text, never as SQL.",
        fail: "Hint: Use a ? placeholder: db.query('SELECT * FROM users WHERE email = ?', [userEmail])",
      },
    },
  ]

  const handleCheck = () => {
    const phase = phases[step]
    const passed = phase.validate(input)
    const newResults = [...phaseResults, { passed }]
    setPhaseResults(newResults)
    setSubmitted(true)
    if (passed && step === phases.length - 1) {
      const score = Math.round((newResults.filter(r => r.passed).length / phases.length) * 100)
      setTimeout(() => onComplete(score), 1200)
    }
  }

  const nextStep = () => { setStep(s => s + 1); setInput(''); setSubmitted(false) }
  const reset = () => { setStep(0); setInput(''); setSubmitted(false); setPhaseResults([]) }
  const phase = phases[step]

  // Simulate query output
  const getQueryPreview = () => {
    if (step === 0) return `SELECT * FROM users WHERE email='${input || '...'}' AND password='...'`
    if (step === 1) return `SELECT id,name FROM products WHERE name LIKE '%${input || '...'}%'`
    return input || '// Write your parameterized query here'
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-center">
        {phases.map((_, i) => (
          <div key={i} className="flex items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all
              ${i < step ? 'bg-green-500 text-gray-950' : i === step ? 'bg-green-500/20 border border-green-500 text-green-400' : 'bg-gray-800 text-gray-600'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            {i < phases.length - 1 && <div className={`w-8 h-px ${i < step ? 'bg-green-500' : 'bg-gray-700'}`} />}
          </div>
        ))}
        <span className="text-xs text-gray-500 ml-2">Phase {step + 1} of {phases.length}</span>
      </div>

      <div className="bg-gray-800 rounded-xl p-5 space-y-3">
        <h3 className="font-semibold text-white">{phase.title}</h3>
        <p className="text-sm text-gray-300">{phase.instruction}</p>
        <div className="bg-gray-950 border border-gray-700 rounded-lg p-3 text-xs text-yellow-400 font-mono">{phase.hint}</div>

        {/* Live query preview */}
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
          <div className="text-xs text-gray-500 mb-2 flex items-center gap-1"><Database size={11} /> Live Query Preview</div>
          <div className="font-mono text-xs text-blue-300 break-all">{getQueryPreview()}</div>
        </div>

        <textarea
          rows={2}
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={submitted}
          placeholder="Enter your payload..."
          className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-green-500 resize-none disabled:opacity-60"
        />

        {!submitted ? (
          <button onClick={handleCheck} disabled={!input.trim()}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-400 disabled:opacity-40 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
            <Play size={14} /> Execute
          </button>
        ) : (
          <div className="space-y-3">
            <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${phaseResults[step]?.passed ? 'bg-green-500/10 border border-green-500/30 text-green-300' : 'bg-red-500/10 border border-red-500/30 text-red-300'}`}>
              {phaseResults[step]?.passed ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> : <XCircle size={16} className="shrink-0 mt-0.5" />}
              {phaseResults[step]?.passed ? phase.feedback.pass : phase.feedback.fail}
            </div>
            {step < phases.length - 1 && phaseResults[step]?.passed && (
              <button onClick={nextStep} className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                Next Phase <ChevronRight size={14} />
              </button>
            )}
            {!phaseResults[step]?.passed && (
              <button onClick={() => { setInput(''); setSubmitted(false) }}
                className="flex items-center gap-2 text-gray-400 hover:text-white border border-gray-700 px-4 py-2 rounded-lg text-sm transition-colors">
                <RotateCcw size={14} /> Try Again
              </button>
            )}
            {step === phases.length - 1 && phaseResults[step]?.passed && (
              <div className="text-center py-2 text-green-400 font-semibold text-sm animate-pulse">🎉 Lab Complete!</div>
            )}
          </div>
        )}
      </div>
      <button onClick={reset} className="text-xs text-gray-600 hover:text-gray-400 flex items-center gap-1"><RotateCcw size={11} /> Restart Lab</button>
    </div>
  )
}

// ─── CSRF Lab ─────────────────────────────────────────────────────────────────
function CSRFLab({ onComplete }) {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [phaseResults, setPhaseResults] = useState([])

  const phases = [
    {
      title: 'Identify the Attack Vector',
      question: 'A bank site processes transfers via GET /transfer?amount=500&to=attacker. An attacker emails a link to a logged-in user. What happens when the user clicks it?',
      options: [
        'Nothing — GET requests are safe',
        'The transfer executes using the victim\'s session cookie',
        'The browser blocks cross-origin GET requests',
        'The server rejects it because the referrer is wrong',
      ],
      correct: 1,
      explanation: 'GET requests that cause side effects are dangerous. The browser automatically includes session cookies, so the attacker\'s link executes the transfer with the victim\'s authenticated session.',
    },
    {
      title: 'Recognize a CSRF Token',
      question: 'Which of these form implementations is protected against CSRF?',
      options: [
        '<form action="/transfer"> with no hidden fields',
        '<form> with <input type="hidden" name="csrf" value="a3f9...randomtoken...">',
        '<form> that submits via JavaScript fetch()',
        'A form that checks the user\'s IP address',
      ],
      correct: 1,
      explanation: 'A random, server-verified CSRF token in a hidden field cannot be guessed by the attacker. The forged request from another site won\'t have the correct token.',
    },
    {
      title: 'SameSite Cookie Defense',
      question: 'Setting a session cookie with SameSite=Strict means:',
      options: [
        'The cookie is encrypted end-to-end',
        'The cookie is only sent on HTTPS connections',
        'The cookie is not sent on cross-site requests, blocking CSRF',
        'The cookie expires when the browser closes',
      ],
      correct: 2,
      explanation: 'SameSite=Strict prevents the browser from sending the cookie on any cross-site request — the attacker\'s forged request arrives with no session cookie, so it\'s rejected.',
    },
  ]

  const handleSelect = (idx) => {
    if (submitted) return
    setSelected(idx)
  }

  const handleCheck = () => {
    const phase = phases[step]
    const passed = selected === phase.correct
    const newResults = [...phaseResults, { passed }]
    setPhaseResults(newResults)
    setSubmitted(true)
    if (step === phases.length - 1) {
      const score = Math.round((newResults.filter(r => r.passed).length / phases.length) * 100)
      setTimeout(() => onComplete(score), 1500)
    }
  }

  const nextStep = () => { setStep(s => s + 1); setSelected(null); setSubmitted(false) }
  const reset = () => { setStep(0); setSelected(null); setSubmitted(false); setPhaseResults([]) }
  const phase = phases[step]

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-center">
        {phases.map((_, i) => (
          <div key={i} className="flex items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
              ${i < step ? 'bg-green-500 text-gray-950' : i === step ? 'bg-green-500/20 border border-green-500 text-green-400' : 'bg-gray-800 text-gray-600'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            {i < phases.length - 1 && <div className={`w-8 h-px ${i < step ? 'bg-green-500' : 'bg-gray-700'}`} />}
          </div>
        ))}
        <span className="text-xs text-gray-500 ml-2">Phase {step + 1} of {phases.length}</span>
      </div>

      <div className="bg-gray-800 rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-white">{phase.title}</h3>
        <p className="text-sm text-gray-300">{phase.question}</p>
        <div className="space-y-2">
          {phase.options.map((opt, i) => {
            const isCorrect = submitted && i === phase.correct
            const isWrong = submitted && i === selected && i !== phase.correct
            const isSelected = selected === i
            return (
              <button key={i} onClick={() => handleSelect(i)} disabled={submitted}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm border transition-all flex items-center justify-between
                  ${isCorrect ? 'border-green-500 bg-green-500/10 text-green-300' :
                    isWrong ? 'border-red-500 bg-red-500/10 text-red-300' :
                    isSelected ? 'border-green-400/50 bg-green-500/5 text-white' :
                    'border-gray-700 bg-gray-900 text-gray-300 hover:border-gray-500 disabled:cursor-not-allowed'}`}>
                <span>{opt}</span>
                {isCorrect && <CheckCircle size={14} className="text-green-400 shrink-0" />}
                {isWrong && <XCircle size={14} className="text-red-400 shrink-0" />}
              </button>
            )
          })}
        </div>

        {!submitted ? (
          <button onClick={handleCheck} disabled={selected === null}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-400 disabled:opacity-40 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
            <Play size={14} /> Check Answer
          </button>
        ) : (
          <div className="space-y-3">
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs text-gray-300">{phase.explanation}</div>
            {step < phases.length - 1 && (
              <button onClick={nextStep} className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                Next Phase <ChevronRight size={14} />
              </button>
            )}
            {step === phases.length - 1 && (
              <div className="text-center py-2 text-green-400 font-semibold text-sm animate-pulse">🎉 Lab Complete!</div>
            )}
          </div>
        )}
      </div>
      <button onClick={reset} className="text-xs text-gray-600 hover:text-gray-400 flex items-center gap-1"><RotateCcw size={11} /> Restart Lab</button>
    </div>
  )
}

// ─── Lab registry ─────────────────────────────────────────────────────────────
const BUILT_IN_LABS = [
  {
    id: 'xss',
    title: 'XSS Attack Lab',
    description: 'Detect, exploit, and fix Cross-Site Scripting vulnerabilities through 3 hands-on phases.',
    difficulty: 'intermediate',
    icon: Terminal,
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    tags: ['XSS', 'Browser Security', 'DOM'],
    estimatedMinutes: 15,
    component: XSSLab,
  },
  {
    id: 'sqli',
    title: 'SQL Injection Lab',
    description: 'Execute auth bypasses, UNION attacks, and learn to write parameterized queries.',
    difficulty: 'intermediate',
    icon: Database,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    tags: ['SQLi', 'Database', 'Parameterized Queries'],
    estimatedMinutes: 20,
    component: SQLiLab,
  },
  {
    id: 'csrf',
    title: 'CSRF Defense Lab',
    description: 'Understand Cross-Site Request Forgery attacks and the defenses that prevent them.',
    difficulty: 'beginner',
    icon: Shield,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    tags: ['CSRF', 'Cookies', 'SameSite'],
    estimatedMinutes: 10,
    component: CSRFLab,
  },
]

const diffColor = {
  beginner: 'text-green-400 bg-green-500/10',
  intermediate: 'text-yellow-400 bg-yellow-500/10',
  advanced: 'text-red-400 bg-red-500/10',
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SimulationPage() {
  const [activeLab, setActiveLab] = useState(null)
  const [completedLabs, setCompletedLabs] = useState({})
  const qc = useQueryClient()

  // Pull simulation modules from DB too
  const { data: moduleData } = useQuery({
    queryKey: ['modules', { type: 'simulation' }],
    queryFn: () => fetchModules({ type: 'simulation' }),
  })
  const { data: progressData } = useQuery({ queryKey: ['progress'], queryFn: fetchProgress })
  const progressMap = {}
  ;(progressData?.progress || []).forEach(p => { progressMap[p.moduleId?._id || p.moduleId] = p })

  const progressMut = useMutation({
    mutationFn: updateProgress,
    onSuccess: () => qc.invalidateQueries(['progress']),
  })

  const handleLabComplete = (labId, moduleId, score) => {
    setCompletedLabs(prev => ({ ...prev, [labId]: score }))
    if (moduleId) {
      progressMut.mutate({ moduleId, score })
    }
    toast.success(`Lab complete! Score: ${score}%`, { icon: '🎯' })
    setTimeout(() => setActiveLab(null), 800)
  }

  if (activeLab) {
    const lab = BUILT_IN_LABS.find(l => l.id === activeLab)
    const LabComponent = lab.component
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <button onClick={() => setActiveLab(null)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
          ← Back to Simulations
        </button>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className={`p-2 rounded-lg ${lab.bg}`}>
              <lab.icon size={20} className={lab.color} />
            </div>
            <h1 className="text-xl font-bold text-white">{lab.title}</h1>
          </div>
          <p className="text-sm text-gray-400 ml-11">{lab.description}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <LabComponent onComplete={(score) => handleLabComplete(lab.id, null, score)} />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Zap size={22} className="text-yellow-400" /> Attack Simulations
        </h1>
        <p className="text-gray-400 text-sm mt-1">Hands-on labs simulating real-world web attacks. Learn by doing.</p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Labs', value: BUILT_IN_LABS.length + (moduleData?.modules?.length || 0) },
          { label: 'Completed', value: Object.keys(completedLabs).length },
          { label: 'Avg Score', value: Object.values(completedLabs).length ? Math.round(Object.values(completedLabs).reduce((a, b) => a + b, 0) / Object.values(completedLabs).length) + '%' : '—' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <div className="text-xl font-bold text-white">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Interactive Labs</h2>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {BUILT_IN_LABS.map(lab => {
          const done = completedLabs[lab.id] !== undefined
          const score = completedLabs[lab.id]
          return (
            <div key={lab.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-all group flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${lab.bg}`}>
                  <lab.icon size={18} className={lab.color} />
                </div>
                {done && (
                  <div className="flex items-center gap-1 bg-green-500/10 border border-green-500/30 rounded-full px-2 py-0.5">
                    <CheckCircle size={10} className="text-green-400" />
                    <span className="text-xs text-green-400">{score}%</span>
                  </div>
                )}
              </div>
              <h3 className="font-semibold text-white mb-1 group-hover:text-green-400 transition-colors">{lab.title}</h3>
              <p className="text-xs text-gray-500 mb-4 flex-1">{lab.description}</p>
              <div className="flex flex-wrap gap-1 mb-4">
                {lab.tags.map(t => (
                  <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-500">{t}</span>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${diffColor[lab.difficulty]}`}>{lab.difficulty}</span>
                  <span className="text-xs text-gray-600">{lab.estimatedMinutes}m</span>
                </div>
                <button onClick={() => setActiveLab(lab.id)}
                  className="flex items-center gap-1.5 bg-green-500/10 hover:bg-green-500 text-green-400 hover:text-gray-950 font-semibold px-3 py-1.5 rounded-lg text-xs transition-all">
                  <Play size={12} /> {done ? 'Retry' : 'Start'}
                </button>
              </div>
            </div>
          )
        })}

        {/* DB simulation modules */}
        {(moduleData?.modules || []).map(mod => {
          const prog = progressMap[mod._id]
          return (
            <div key={mod._id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-all group flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-purple-500/10"><Terminal size={18} className="text-purple-400" /></div>
                {prog?.completed && (
                  <div className="flex items-center gap-1 bg-green-500/10 border border-green-500/30 rounded-full px-2 py-0.5">
                    <CheckCircle size={10} className="text-green-400" />
                    <span className="text-xs text-green-400">{prog.score}%</span>
                  </div>
                )}
              </div>
              <h3 className="font-semibold text-white mb-1 group-hover:text-green-400 transition-colors">{mod.title}</h3>
              <p className="text-xs text-gray-500 mb-4 flex-1">{mod.description}</p>
              <div className="flex items-center justify-between mt-auto">
                <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${diffColor[mod.difficulty]}`}>{mod.difficulty}</span>
                <a href={`/modules/${mod._id}`}
                  className="flex items-center gap-1.5 bg-green-500/10 hover:bg-green-500 text-green-400 hover:text-gray-950 font-semibold px-3 py-1.5 rounded-lg text-xs transition-all">
                  <Play size={12} /> {prog?.completed ? 'Retry' : 'Start'}
                </a>
              </div>
            </div>
          )
        })}
      </div>

      {/* Tips */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Lock size={14} className="text-green-400" /> Safety Notice</h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          All simulations run entirely in your browser. No real attacks are performed. Payloads are validated against patterns for educational feedback only.
          The goal is to understand how attackers think so you can build better defenses.
        </p>
      </div>
    </div>
  )
}
