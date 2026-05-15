import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import ContactForm from './pages/ContactForm.jsx'
import ViewData from './pages/ViewData.jsx'

function Navbar() {
  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        
        {/* Brand */}
        <span className="text-white text-xl font-semibold tracking-tight"
              style={{fontFamily: "'Playfair Display', serif"}}>
          Reach Out
        </span>
 
        {/* Navigation Links */}
        <div className="flex gap-6">
          {/*
            NavLink adds className dynamically based on whether the route is active.
            isActive is a boolean — true when the current URL matches this link's `to`.
            This is how we highlight the current page in the nav.
          */}
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-sm font-medium transition-colors ${
                isActive
                  ? 'text-amber-400'           // Active: highlighted color
                  : 'text-slate-400 hover:text-white'  // Inactive: muted
              }`
            }
          >
            Contact Form
          </NavLink>
          
          <NavLink
            to="/submissions"
            className={({ isActive }) =>
              `text-sm font-medium transition-colors ${
                isActive ? 'text-amber-400' : 'text-slate-400 hover:text-white'
              }`
            }
          >
            View Submissions
          </NavLink>
        </div>
      </div>
    </nav>
  )
}
 
export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-white">
        
        {/* Navbar renders on every page */}
        <Navbar />
 
        {/* 
          Main content area — Routes renders whichever Route matches.
          Only ONE route renders at a time.
        */}
        <main>
          <Routes>
            {/* "/" (root path) → show the contact form */}
            <Route path="/" element={<ContactForm />} />
            
            {/* "/submissions" → show all stored data */}
            <Route path="/submissions" element={<ViewData />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}