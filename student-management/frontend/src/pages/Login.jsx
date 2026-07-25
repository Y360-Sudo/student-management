import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function validateLoginForm(username, password) {
  const errors = {}
  if (!username.trim()) {
    errors.username = 'Username is required'
  }
  if (!password) {
    errors.password = 'Password is required'
  }
  return errors
}

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true })
    setErrors(validateLoginForm(username, password))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const validationErrors = validateLoginForm(username, password)
    setErrors(validationErrors)
    setTouched({ username: true, password: true })

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setLoading(true)
    try {
      await login(username, password)
      navigate('/dashboard')
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const showError = (field) => touched[field] && errors[field]

  return (
    <div className="center-screen">
      <div className="card login-card">
        <h1>Admin Login</h1>
        <p className="subtitle">Student Management System</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => handleBlur('username')}
              autoFocus
            />
            {showError('username') && <p className="error-text">{errors.username}</p>}
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
            />
            {showError('password') && <p className="error-text">{errors.password}</p>}
          </div>

          {serverError && <p className="error-text">{serverError}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
