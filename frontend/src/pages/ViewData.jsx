import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function formatDate(isoString) {
  if (!isoString) return 'Unknown'
  return new Date(isoString).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SubmissionCard({ record, index }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-bold">
          #{index + 1}
        </span>
        <span className="text-xs text-slate-500">{formatDate(record.created_at)}</span>
      </div>

      <div className="space-y-3">
        <DataRow label="Name" value={record.name} />
        <DataRow label="Email" value={record.email} />
        <DataRow label="Phone" value={record.phone_number} />
        <div className="pt-2 border-t border-slate-700/50">
          <p className="text-xs text-slate-500 mb-1.5 flex items-center gap-1.5">
            <span></span> Message
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">{record.message}</p>
        </div>
      </div>
    </div>
  )
}

function DataRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-base">{icon}</span>
      <div>
        <span className="text-xs text-slate-500">{label}: </span>
        <span className="text-sm text-slate-200">{value}</span>
      </div>
    </div>
  )
}

export default function ViewData() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  useEffect(() => {
    async function fetchSubmissions() {
      try {
        const response = await fetch('/api/submissions')
        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`)
        }
        const data = await response.json()
        setSubmissions(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchSubmissions()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Loading submissions...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-white mb-2">Failed to Load</h2>
          <p className="text-slate-400 text-sm mb-6">{error}</p>
          <p className="text-slate-500 text-xs">Is the backend server running on port 8000?</p>
        </div>
      </div>
    )
  }

  if (submissions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-5xl mb-5">📭</div>
          <h2 className="text-xl font-semibold text-white mb-3"
              style={{fontFamily: "'Playfair Display', serif"}}>
            No submissions yet
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            Be the first to reach out!
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm hover:bg-amber-300 transition-colors"
          >
            Go to Form
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-16">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white mb-2"
              style={{fontFamily: "'Playfair Display', serif"}}>
            All Submissions
          </h1>
          <p className="text-slate-400 text-sm">
            {submissions.length} {submissions.length === 1 ? 'entry' : 'entries'} stored in the database
          </p>
        </div>

        <div className="grid gap-4">
          {submissions.map((record, index) => (
            <SubmissionCard
              key={record.id}
              record={record}
              index={index}
            />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/" className="text-sm text-slate-500 hover:text-amber-400 transition-colors">
            ← Back to contact form
          </Link>
        </div>
      </div>
    </div>
  )
}