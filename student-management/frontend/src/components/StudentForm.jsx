import { useState } from 'react'

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  course: '',
  enrollmentDate: '',
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^[0-9+\-\s]{7,15}$/

function validateForm(form) {
  const errors = {}

  if (!form.firstName.trim()) {
    errors.firstName = 'First name is required'
  } else if (form.firstName.trim().length > 50) {
    errors.firstName = 'First name must not exceed 50 characters'
  }

  if (!form.lastName.trim()) {
    errors.lastName = 'Last name is required'
  } else if (form.lastName.trim().length > 50) {
    errors.lastName = 'Last name must not exceed 50 characters'
  }

  if (!form.email.trim()) {
    errors.email = 'Email is required'
  } else if (!EMAIL_REGEX.test(form.email.trim())) {
    errors.email = 'Enter a valid email address'
  } else if (form.email.trim().length > 100) {
    errors.email = 'Email must not exceed 100 characters'
  }

  if (form.phone && form.phone.trim() && !PHONE_REGEX.test(form.phone.trim())) {
    errors.phone = 'Phone must be 7-15 digits (may include + and -)'
  }

  if (form.course && form.course.trim().length > 100) {
    errors.course = 'Course must not exceed 100 characters'
  }

  if (form.enrollmentDate) {
    const today = new Date().toISOString().split('T')[0]
    if (form.enrollmentDate > today) {
      errors.enrollmentDate = 'Enrollment date cannot be in the future'
    }
  }

  return errors
}

export default function StudentForm({ initialValues, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(initialValues || emptyForm)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    const nextForm = { ...form, [name]: value }
    setForm(nextForm)
    // Re-validate live once a field has been touched, so the error
    // clears as soon as the user fixes it instead of waiting for submit.
    if (touched[name]) {
      setErrors(validateForm(nextForm))
    }
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched({ ...touched, [name]: true })
    setErrors(validateForm(form))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const validationErrors = validateForm(form)
    setErrors(validationErrors)
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      course: true,
      enrollmentDate: true,
    })

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(form)
    } catch (err) {
      // Backend validation is the source of truth — surface any field
      // errors it returns even if the client-side check missed them
      // (e.g. a duplicate email, which only the server can know about).
      const backendFieldErrors = err.response?.data?.fieldErrors
      if (backendFieldErrors) {
        setErrors((prev) => ({ ...prev, ...backendFieldErrors }))
      }
      const message =
        err.response?.data?.message ||
        Object.values(backendFieldErrors || {})[0] ||
        'Something went wrong. Please try again.'
      setServerError(message)
    } finally {
      setSubmitting(false)
    }
  }

  const showError = (field) => touched[field] && errors[field]

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="form-group">
          <label>First Name</label>
          <input
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {showError('firstName') && <p className="error-text">{errors.firstName}</p>}
        </div>
        <div className="form-group">
          <label>Last Name</label>
          <input
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {showError('lastName') && <p className="error-text">{errors.lastName}</p>}
        </div>
      </div>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {showError('email') && <p className="error-text">{errors.email}</p>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Phone</label>
          <input
            name="phone"
            value={form.phone || ''}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {showError('phone') && <p className="error-text">{errors.phone}</p>}
        </div>
        <div className="form-group">
          <label>Course</label>
          <input
            name="course"
            value={form.course || ''}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {showError('course') && <p className="error-text">{errors.course}</p>}
        </div>
      </div>

      <div className="form-group">
        <label>Enrollment Date</label>
        <input
          type="date"
          name="enrollmentDate"
          value={form.enrollmentDate || ''}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {showError('enrollmentDate') && <p className="error-text">{errors.enrollmentDate}</p>}
      </div>

      {serverError && <p className="error-text">{serverError}</p>}

      <div className="modal-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={submitting} style={{ width: 'auto' }}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
