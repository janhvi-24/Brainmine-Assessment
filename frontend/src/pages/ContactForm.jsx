import { useState } from 'react'

function validateField(name, value) {
  switch (name) {
    case 'name':
      if (!value.trim()) return 'Name is required'
      if (value.trim().length < 2) return 'Name must be at least 2 characters'
      if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'Name can only contain letters and spaces'
      return ''

    case 'email':
      if (!value.trim()) return 'Email is required'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address'
      return ''

    case 'phone_number':
      if (!value.trim()) return 'Phone number is required'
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

function validateAll(formData) {
  const errors = {}
  Object.keys(formData).forEach(field => {
    const error = validateField(field, formData[field])
    if (error) errors[field] = error
  })
  return errors
}

function FormField({ label, name, type = 'text', value, onChange, onBlur, error, placeholder, as }) {
  const baseClasses = `
    w-full px-4 py-3 rounded-lg bg-slate-800 border text-white placeholder-slate-500
    focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent
    transition-colors text-sm
    ${error ? 'border-red-500' : 'border-slate-600 hover:border-slate-500'}
  `

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-slate-300">
        {label}
      </label>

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

      {error && (
        <p className="text-red-400 text-xs flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  )
}

export default function ContactForm() {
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
    setFormData(prev => ({ ...prev, [name]: value }))
    if (touched[name]) {
      const error = validateField(name, value)
      setErrors(prev => ({ ...prev, [name]: error }))
    }
  }

  function handleBlur(e) {
    const { name, value } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    const error = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: error }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setTouched({ name: true, email: true, phone_number: true, message: true })
    const allErrors = validateAll(formData)
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      return
    }
    setSubmitStatus('loading')
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      const data = await response.json()
      if (response.ok) {
        setSubmitStatus('success')
        setSubmitMessage(data.message || 'Submitted successfully!')
        setFormData({ name: '', email: '', phone_number: '', message: '' })
        setTouched({})
        setErrors({})
      } else {
        setSubmitStatus('error')
        setSubmitMessage(data.detail || 'Something went wrong. Please try again.')
      }
    } catch (err) {
      setSubmitStatus('error')
      setSubmitMessage('Cannot connect to server. Is the backend running?')
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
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

        <form onSubmit={handleSubmit} noValidate className="space-y-5">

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

          <p className="text-xs text-slate-500 text-right -mt-3">
            {formData.message.length}/1000
          </p>

          <button
            type="submit"
            disabled={submitStatus === 'loading'}
            className="w-full py-3.5 px-6 bg-amber-400 hover:bg-amber-300 disabled:bg-amber-400/50
                       text-slate-900 font-semibold rounded-lg transition-all text-sm
                       disabled:cursor-not-allowed"
          >
            {submitStatus === 'loading' ? 'Sending...' : 'Send Message'}
          </button>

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