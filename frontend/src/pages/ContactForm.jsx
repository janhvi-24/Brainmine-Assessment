// ============================================================
// ContactForm.jsx — The Contact Form Page
// ============================================================
//
// CONCEPTS DEMONSTRATED IN THIS FILE:
//
// 1. useState — React hook for component-level state
//    State = data that, when changed, causes the component to re-render.
//    const [value, setValue] = useState(initialValue)
//    - value: current state value (read-only — never mutate directly)
//    - setValue: function to update state (triggers re-render)
//    - useState(init): initial value on first render
//
// 2. Controlled Components
//    An input where React controls its value via state.
//    The input's value comes from state, and onChange updates state.
//    This keeps React as the "single source of truth" for form data.
//
// 3. Client-Side Validation
//    Checking form data IN THE BROWSER before sending to server.
//    Benefits: instant feedback, no round-trip to server needed.
//    Note: server ALSO validates — client validation is just UX.
//
// 4. fetch API
//    Browser's built-in way to make HTTP requests.
//    Returns a Promise — async/await makes it readable.
//
// 5. async/await
//    Syntactic sugar for Promises.
//    "await somePromise" pauses execution until the Promise resolves.
//    Makes async code look and feel like synchronous code.
//
// 6. Event Handlers
//    Functions called when user interactions happen:
//    onChange={handler} → called every time input value changes
//    onSubmit={handler}  → called when form is submitted
//    e.preventDefault()  → stops the default browser behavior (page reload)
// ============================================================

import { useState } from 'react'

// ============================================================
// VALIDATION LOGIC
// Defined outside the component so it doesn't get recreated
// on every render. Pure functions — no side effects.
// ============================================================

/**
 * Validates a single field and returns an error message string,
 * or empty string "" if valid.
 * 
 * CONCEPT: Regular Expressions (Regex)
 * Patterns to test/match strings.
 * /pattern/.test(string) → returns true if string matches.
 * Examples:
 *   /\S+@\S+\.\S+/ matches "something@something.something" (basic email)
 *   /^\+?\d{7,15}$/ matches optional + then 7-15 digits
 */
function validateField(name, value) {
  switch (name) {
    case 'name':
      if (!value.trim()) return 'Name is required'
      if (value.trim().length < 2) return 'Name must be at least 2 characters'
      if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'Name can only contain letters and spaces'
      return ''

    case 'email':
      if (!value.trim()) return 'Email is required'
      // This regex checks for basic email format: chars @ chars . chars
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address'
      return ''

    case 'phone_number':
      if (!value.trim()) return 'Phone number is required'
      // Optional +, then 7-15 digits
      if (!/^\+?\d{7,15}$/.test(value.trim())) return 'Phone must be 10 digits'
      return ''

    case 'message':
      if (!value.trim()) return 'Message is required'
      if (value.trim().length < 10) return 'Message must be at least 10 characters'
      if (value.trim().length > 1000) return 'Message must be under 1000 characters'
      return ''

    default:
      return ''
  }
}

// Validates all fields and returns an errors object.
// Returns {} (empty) if everything is valid.
function validateAll(formData) {
  const errors = {}
  Object.keys(formData).forEach(field => {
    const error = validateField(field, formData[field])
    if (error) errors[field] = error
  })
  return errors
}

// ============================================================
// INPUT COMPONENT
// A reusable component for each form field.
// Props are like HTML attributes — the parent passes data down.
//
// CONCEPT: Props
// Props (properties) are how parent components pass data to children.
// They're read-only — a child never modifies its own props.
// ============================================================
function FormField({ label, name, type = 'text', value, onChange, onBlur, error, placeholder, as }) {
  // Shared class string for inputs — Tailwind utilities
  const baseClasses = `
    w-full px-4 py-3 rounded-lg bg-slate-800 border text-white placeholder-slate-500
    focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent
    transition-colors text-sm
    ${error ? 'border-red-500' : 'border-slate-600 hover:border-slate-500'}
  `

  return (
    <div className="flex flex-col gap-1.5">
      {/* Label — htmlFor links it to the input via id for accessibility */}
      <label htmlFor={name} className="text-sm font-medium text-slate-300">
        {label}
      </label>

      {/*
        CONCEPT: Conditional Rendering
        {as === 'textarea' ? <textarea> : <input>}
        The ternary operator renders different elements based on a condition.
        as="textarea" is a prop the parent passes to switch to <textarea>.
      */}
      {as === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          rows={4}
          className={`${baseClasses} resize-none`}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={baseClasses}
        />
      )}

      {/*
        Show error message only if error string is non-empty.
        CONCEPT: Short-circuit rendering
        {condition && <element>} renders element only when condition is truthy.
        "" (empty string) is falsy → no element rendered.
      */}
      {error && (
        <p className="text-red-400 text-xs flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  )
}

// ============================================================
// MAIN FORM COMPONENT
// ============================================================
export default function ContactForm() {

  // --------------------------------------------------------
  // STATE DECLARATIONS
  // --------------------------------------------------------

  // formData holds the current value of each input field.
  // Object state — one object for all fields (not separate useState per field).
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone_number: '',
    message: '',
  })

  // errors holds validation error messages for each field.
  // {} = no errors initially.
  const [errors, setErrors] = useState({})

  // touched tracks which fields the user has interacted with.
  // We only show errors for touched fields (better UX than showing
  // errors before user has had a chance to fill in the form).
  const [touched, setTouched] = useState({})

  // Status of the API submission.
  // null = not submitted yet, 'loading' = in progress, 'success' or 'error'
  const [submitStatus, setSubmitStatus] = useState(null)

  // Message to show after submission (success or error text)
  const [submitMessage, setSubmitMessage] = useState('')


  // --------------------------------------------------------
  // EVENT HANDLERS
  // --------------------------------------------------------

  /**
   * Called on every keystroke in any input field.
   * Updates formData state and re-validates the changed field.
   * 
   * CONCEPT: Computed Property Names
   * [e.target.name] uses the variable's VALUE as the object key.
   * If input has name="email", this sets formData.email = newValue.
   *
   * CONCEPT: Spread Operator (...)
   * { ...prev, [e.target.name]: e.target.value }
   * Copies all existing fields from prev, then overrides the one that changed.
   * This is how you update one field in an object without losing others.
   */
  function handleChange(e) {
    const { name, value } = e.target

    // Update the form data
    setFormData(prev => ({ ...prev, [name]: value }))

    // Validate this field in real-time (only if already touched)
    if (touched[name]) {
      const error = validateField(name, value)
      setErrors(prev => ({ ...prev, [name]: error }))
    }
  }

  /**
   * Called when an input loses focus (user clicks away).
   * Marks the field as "touched" so we can start showing its error.
   * onBlur is the focus-leaving event — fires when user tabs/clicks away.
   */
  function handleBlur(e) {
    const { name, value } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    // Validate immediately when leaving the field
    const error = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: error }))
  }

  /**
   * Called when the form is submitted.
   * 
   * Steps:
   * 1. preventDefault — stop browser from reloading the page
   * 2. Mark all fields as touched (show all errors if any)
   * 3. Validate everything
   * 4. If valid, send to backend via fetch
   * 5. Handle response
   */
  async function handleSubmit(e) {
    e.preventDefault()  // CRITICAL: prevents page reload on form submit

    // Mark all fields as touched so errors appear
    setTouched({ name: true, email: true, phone_number: true, message: true })

    // Validate all fields
    const allErrors = validateAll(formData)

    // If there are any errors, show them and stop here
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      return  // Don't submit
    }

    // --------------------------------------------------------
    // CONCEPT: fetch API
    // fetch(url, options) makes an HTTP request.
    // Returns a Promise that resolves to a Response object.
    //
    // options:
    //   method: 'POST'          → HTTP POST request
    //   headers: {Content-Type} → Tell server we're sending JSON
    //   body: JSON.stringify()  → Convert JS object to JSON string
    //
    // Two awaits needed:
    //   1. await fetch(...)     → Wait for HTTP response headers
    //   2. await res.json()     → Wait for response body to be parsed
    // --------------------------------------------------------
    setSubmitStatus('loading')

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',  // Tell server: body is JSON
        },
        body: JSON.stringify(formData),         // Convert object → JSON string
      })

      // CONCEPT: Response.json()
      // The HTTP response body is a stream. .json() reads it and parses it.
      const data = await response.json()

      if (response.ok) {
        // response.ok is true for 200–299 status codes
        setSubmitStatus('success')
        setSubmitMessage(data.message || 'Submitted successfully!')
        // Reset form to empty
        setFormData({ name: '', email: '', phone_number: '', message: '' })
        setTouched({})
        setErrors({})
      } else {
        // Server returned 4xx or 5xx
        setSubmitStatus('error')
        setSubmitMessage(data.detail || 'Something went wrong. Please try again.')
      }
    } catch (err) {
      // Network error (server not running, no internet, etc.)
      setSubmitStatus('error')
      setSubmitMessage('Cannot connect to server. Is the backend running?')
    }
  }

  // --------------------------------------------------------
  // RENDER
  // --------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/20 mb-5">
            <span className="text-2xl">✉</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2"
              style={{fontFamily: "'Playfair Display', serif"}}>
            Get in Touch
          </h1>
          <p className="text-slate-400 text-sm">
            Fill out the form below and we'll get back to you shortly.
          </p>
        </div>

        {/* 
          CONCEPT: onSubmit on <form>
          Putting onSubmit on the form (not the button) is correct.
          This also triggers on Enter key in any input.
          The button type="submit" triggers the form's onSubmit.
        */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/*
            noValidate disables the browser's built-in validation UI.
            We handle validation ourselves for full control over the UX.
          */}

          <FormField
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.name ? errors.name : ''}
            placeholder="Janhvi Katkadhond"
          />

          <FormField
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.email ? errors.email : ''}
            placeholder="janhvikatakdhond@gmail.com"
          />

          <FormField
            label="Phone Number"
            name="phone_number"
            type="tel"
            value={formData.phone_number}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.phone_number ? errors.phone_number : ''}
            placeholder="+91 9876543210"
          />

          <FormField
            label="Message"
            name="message"
            as="textarea"
            value={formData.message}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.message ? errors.message : ''}
            placeholder="Write your message here..."
          />

          {/* Character counter for message */}
          <p className="text-xs text-slate-500 text-right -mt-3">
            {formData.message.length}/1000
          </p>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitStatus === 'loading'}
            className="w-full py-3.5 px-6 bg-amber-400 hover:bg-amber-300 disabled:bg-amber-400/50
                       text-slate-900 font-semibold rounded-lg transition-all text-sm
                       disabled:cursor-not-allowed"
          >
            {submitStatus === 'loading' ? 'Sending...' : 'Send Message'}
          </button>

          {/* Success / Error Feedback */}
          {submitStatus === 'success' && (
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
              ✓ {submitMessage}
            </div>
          )}
          {submitStatus === 'error' && (
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              ✕ {submitMessage}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}