// ============================================================
// ViewData.jsx — View All Submissions Page
// ============================================================
//
// CONCEPTS DEMONSTRATED IN THIS FILE:
//
// 1. useEffect — React hook to run side effects
//    A "side effect" is anything that interacts with the outside world:
//    - Fetching data from an API
//    - Setting up event listeners
//    - Updating document.title
//    - Timers/intervals
//    
//    Why not fetch in the component body?
//    The component function runs on EVERY render. If you put fetch()
//    directly in the body, it'd run every time state changes → infinite loop.
//    useEffect with [] runs only ONCE after first render — perfect for data fetching.
//
//    Syntax: useEffect(callback, dependencyArray)
//    - [] empty array → run once after mount
//    - [x, y] → re-run when x or y changes
//    - no array → run after EVERY render (rarely what you want)
//
// 2. Loading States
//    Good UX requires showing the user what's happening:
//    - loading: show a spinner
//    - error: show an error message
//    - data: show the actual content
//
// 3. Conditional Rendering
//    Rendering different JSX based on state values.
//    Uses if/ternary/&& patterns.
//
// 4. Array.map() for lists
//    React renders lists by mapping data arrays to JSX arrays.
//    Each item needs a unique "key" prop — React uses this to
//    efficiently update only the items that changed.
// ============================================================

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

// ============================================================
// Helper: Format date strings nicely
// Supabase returns ISO 8601 format: "2024-09-15T10:30:00.000Z"
// We convert that to "Sep 15, 2024, 10:30 AM"
// ============================================================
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

// ============================================================
// SubmissionCard Component
// Renders one submission as a card.
// Separate component = cleaner, reusable, easier to test.
// ============================================================
function SubmissionCard({ record, index }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-colors">
      
      {/* Card Header: index + timestamp */}
      <div className="flex items-start justify-between mb-4">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-bold">
          #{index + 1}
        </span>
        <span className="text-xs text-slate-500">{formatDate(record.created_at)}</span>
      </div>

      {/* Fields Grid */}
      <div className="space-y-3">
        <DataRow label="Name" value={record.name} />
        <DataRow label="Email" value={record.email} />
        <DataRow label="Phone" value={record.phone_number} />
        
        {/* Message gets its own block since it can be long */}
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

// Small helper component for inline data rows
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

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================
export default function ViewData() {

  // Three pieces of state needed for a data-fetching page:
  const [submissions, setSubmissions] = useState([])   // The actual data
  const [loading, setLoading] = useState(true)         // Is data still loading?
  const [error, setError] = useState(null)             // Any error message

  // --------------------------------------------------------
  // CONCEPT: useEffect for Data Fetching
  // This runs ONCE after the component first appears on screen.
  // [] = empty dependency array = "run once on mount, never re-run"
  //
  // The async/await inside useEffect is wrapped in an inner function
  // because useEffect's callback cannot be async directly
  // (async functions return Promises, useEffect expects void or cleanup).
  // --------------------------------------------------------
  useEffect(() => {
    // Define the async function inside useEffect
    async function fetchSubmissions() {
      try {
        const response = await fetch('/api/submissions')

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`)
        }

        // Parse JSON response body
        const data = await response.json()
        setSubmissions(data)

      } catch (err) {
        setError(err.message)
      } finally {
        // "finally" runs whether try succeeded or catch ran.
        // Always stop loading regardless of outcome.
        setLoading(false)
      }
    }

    fetchSubmissions()
  }, [])  // [] = run once on mount

  // --------------------------------------------------------
  // CONDITIONAL RENDERING based on state
  // --------------------------------------------------------

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Loading submissions...</p>
      </div>
    )
  }

  // Error state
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

  // Empty state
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

  // Data loaded — render the list
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-16">
      <div className="max-w-3xl mx-auto">

        {/* Page Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white mb-2"
              style={{fontFamily: "'Playfair Display', serif"}}>
            All Submissions
          </h1>
          <p className="text-slate-400 text-sm">
            {submissions.length} {submissions.length === 1 ? 'entry' : 'entries'} stored in the database
          </p>
        </div>

        {/* 
          CONCEPT: Array.map() for lists
          submissions.map((record, index) => <SubmissionCard ... />)
          
          .map() transforms each item in the array into JSX.
          React renders the resulting array as a list of elements.
          
          CRITICAL: key prop
          React needs a unique "key" on each list item to track
          which items changed, were added, or removed.
          Never use array index as key if items can be reordered.
          Use a stable unique ID (like record.id from the database).
        */}
        <div className="grid gap-4">
          {submissions.map((record, index) => (
            <SubmissionCard
              key={record.id}      // Unique key from database
              record={record}
              index={index}
            />
          ))}
        </div>

        {/* Back to form link */}
        <div className="mt-10 text-center">
          <Link
            to="/"
            className="text-sm text-slate-500 hover:text-amber-400 transition-colors"
          >
            ← Back to contact form
          </Link>
        </div>
      </div>
    </div>
  )
}