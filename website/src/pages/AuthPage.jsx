import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { CheckIcon, EyeIcon, EyeOffIcon } from '../components/Icons'
import {
  hashPassword,
  loadAccounts,
  loadRememberedEmail,
  saveAccounts,
  saveRememberedEmail,
  saveSession,
} from '../utils/authSession'

function getPasswordChecks(password) {
  return [
    { key: 'len', label: 'At least 4 characters', met: password.length >= 4 },
    { key: 'upper', label: 'One capital letter (A–Z)', met: /[A-Z]/.test(password) },
    { key: 'lower', label: 'One small letter (a–z)', met: /[a-z]/.test(password) },
    { key: 'num', label: 'One number (0–9)', met: /[0-9]/.test(password) },
    {
      key: 'special',
      label: 'One special character (@ # ! $ ...)',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ]
}

function validateAuth(values, mode) {
  const errors = {}

  if (mode === 'signup') {
    const trimmedName = values.name.trim()
    if (!trimmedName) {
      errors.name = 'Please enter your full name.'
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters.'
    }
  }

  const trimmedEmail = values.email.trim()
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.'
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email, like name@gmail.com'
  }

  if (!values.password) {
    errors.password = 'Please enter your password.'
  } else if (mode === 'signup') {
    const allMet = getPasswordChecks(values.password).every((c) => c.met)
    if (!allMet) {
      errors.password = 'Please meet all password requirements below.'
    }
  } else if (values.password.length < 4) {
    errors.password = 'Password must be at least 4 characters'
  }

  return errors
}

export default function AuthPage({
  initialMode = 'signup',
  onNavigateHome,
  onModeChange,
  onOpenDashboard,
}) {
  const [mode, setMode] = useState(initialMode)
  const [values, setValues] = useState(() => ({
    name: '',
    email: loadRememberedEmail(),
    password: '',
  }))
  const [touched, setTouched] = useState({ name: false, email: false, password: false })
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(() => Boolean(loadRememberedEmail()))
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    setMode(initialMode)
    setTouched({ name: false, email: false, password: false })
    setHasSubmitted(false)
    setAuthError('')
  }, [initialMode])

  const errors = validateAuth(values, mode)
  const passwordChecks = getPasswordChecks(values.password)
  const isSignUpValid = mode === 'signup' && Object.keys(errors).length === 0

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode)
    setTouched({ name: false, email: false, password: false })
    setHasSubmitted(false)
    setAuthError('')
    if (onModeChange) {
      onModeChange(nextMode)
    }
  }

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value
    setValues((prev) => ({ ...prev, [field]: nextValue }))
    setAuthError('')
  }

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setHasSubmitted(true)
    setAuthError('')

    const currentErrors = validateAuth(values, mode)
    if (Object.keys(currentErrors).length > 0) {
      return
    }

    const cleanEmail = values.email.trim().toLowerCase()
    const hashed = hashPassword(values.password)
    const accounts = loadAccounts()
    const existingAccount = accounts.find((acc) => acc.email === cleanEmail)

    if (mode === 'signup') {
      if (existingAccount) {
        setAuthError('An account with this email already exists. Please sign in.')
        return
      }
      const cleanName = values.name.trim()
      saveAccounts([
        ...accounts,
        { name: cleanName, email: cleanEmail, passwordHash: hashed },
      ])
      saveSession({ name: cleanName, email: cleanEmail }, true)
      if (onOpenDashboard) {
        onOpenDashboard(cleanName, cleanEmail)
      }
      return
    }

    if (!existingAccount) {
      setAuthError('No account found with this email. Please sign up first.')
      return
    }
    const matchesHash = existingAccount.passwordHash
      ? existingAccount.passwordHash === hashed
      : existingAccount.password === values.password
    if (!matchesHash) {
      setAuthError('Incorrect password. Please try again.')
      return
    }

    saveRememberedEmail(existingAccount.email, rememberMe)
    saveSession(
      { name: existingAccount.name, email: existingAccount.email },
      rememberMe
    )
    if (onOpenDashboard) {
      onOpenDashboard(existingAccount.name, existingAccount.email)
    }
  }

  const showNameError = mode === 'signup' && (touched.name || hasSubmitted) && errors.name
  const showEmailError = (touched.email || hasSubmitted) && errors.email
  const showPasswordError = (touched.password || hasSubmitted) && errors.password

  return (
    <div className="auth-page">
      <Navbar
        onNavigateHome={onNavigateHome}
        onOpenAuth={handleModeSwitch}
        activeAuthMode={mode}
      />

      <main className="auth-main">
        <div className="container auth-container">
          <div className="auth-card">
            <div className="auth-back-row">
              <button
                type="button"
                className="auth-back-link"
                onClick={() => onNavigateHome()}
              >
                <span aria-hidden="true">←</span> Back to Home
              </button>
            </div>

            <div className="auth-card__header">
              <div className="auth-toggle" role="tablist" aria-label="Authentication mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`auth-toggle__btn ${mode === 'signup' ? 'is-active' : ''}`}
                  onClick={() => handleModeSwitch('signup')}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  className={`auth-toggle__btn ${mode === 'signin' ? 'is-active' : ''}`}
                  onClick={() => handleModeSwitch('signin')}
                >
                  Sign In
                </button>
              </div>

              <h1 className="auth-card__title">
                {mode === 'signup' ? 'Create your NoorTrack account' : 'Welcome back to NoorTrack'}
              </h1>
              <p className="auth-card__subtitle">
                {mode === 'signup'
                  ? 'Start tracking your five daily prayers, habits, and gentle streaks.'
                  : 'Sign in to continue your daily prayer and habit rhythm.'}
              </p>
            </div>

            {authError && (
              <div className="auth-error-banner" role="alert">
                {authError}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {mode === 'signup' && (
                <div className="form-field">
                  <label htmlFor="auth-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={values.name}
                    onChange={handleChange('name')}
                    onBlur={handleBlur('name')}
                    className={`form-input ${showNameError ? 'is-invalid' : ''}`}
                    aria-invalid={Boolean(showNameError)}
                    aria-describedby={showNameError ? 'auth-name-error' : undefined}
                  />
                  {showNameError && (
                    <p id="auth-name-error" className="form-error">
                      {errors.name}
                    </p>
                  )}
                </div>
              )}

              <div className="form-field">
                <label htmlFor="auth-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@gmail.com"
                  value={values.email}
                  onChange={handleChange('email')}
                  onBlur={handleBlur('email')}
                  className={`form-input ${showEmailError ? 'is-invalid' : ''}`}
                  aria-invalid={Boolean(showEmailError)}
                  aria-describedby={showEmailError ? 'auth-email-error' : undefined}
                />
                {showEmailError && (
                  <p id="auth-email-error" className="form-error">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="auth-password" className="form-label">
                  Password
                </label>
                <div className="password-wrap">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    placeholder={
                      mode === 'signup' ? 'Create a strong password' : 'Enter your password'
                    }
                    value={values.password}
                    onChange={handleChange('password')}
                    onBlur={handleBlur('password')}
                    className={`form-input form-input--password ${
                      showPasswordError ? 'is-invalid' : ''
                    }`}
                    aria-invalid={Boolean(showPasswordError)}
                    aria-describedby={showPasswordError ? 'auth-password-error' : undefined}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                {showPasswordError && (
                  <p id="auth-password-error" className="form-error">
                    {errors.password}
                  </p>
                )}

                {mode === 'signup' && (
                  <ul className="password-checklist" aria-label="Password requirements">
                    {passwordChecks.map((rule) => (
                      <li
                        key={rule.key}
                        className={`password-check-item ${rule.met ? 'is-met' : ''}`}
                      >
                        <span className="password-check-icon" aria-hidden="true">
                          {rule.met ? <CheckIcon size={12} /> : '•'}
                        </span>
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {mode === 'signin' && (
                  <label className="remember-row">
                    <input
                      type="checkbox"
                      className="remember-checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember Me</span>
                  </label>
                )}
              </div>

              <button
                type="submit"
                className="btn btn--primary auth-submit"
                disabled={mode === 'signup' && !isSignUpValid}
              >
                {mode === 'signup' ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <p className="auth-switch">
              {mode === 'signup' ? 'Already have an account?' : 'New to NoorTrack?'}{' '}
              <button
                type="button"
                className="auth-switch__btn"
                onClick={() => handleModeSwitch(mode === 'signup' ? 'signin' : 'signup')}
              >
                {mode === 'signup' ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
