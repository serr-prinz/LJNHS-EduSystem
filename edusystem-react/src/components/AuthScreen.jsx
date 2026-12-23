import { useState } from 'react'
import { login } from '@/lib/session'
import { apiPost } from '@/lib/api'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { sweepPage, sweepFrom } from '@/components/liquid-glass/glass-sweep'
import { toast } from '@/components/liquid-glass/glass-toast'

const ROLE_OPTIONS = [
  { value: 'student', label: 'Student' },
  { value: 'teacher', label: 'Teacher / Adviser' },
  { value: 'admin', label: 'Administrator' },
  { value: 'main_admin', label: 'Main Administrator' },
]

export function AuthScreen({ onAuthenticated }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const [forgotOpen, setForgotOpen] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [forgotPref, setForgotPref] = useState('email')
  const [forgotBusy, setForgotBusy] = useState(false)
  const [forgotMessage, setForgotMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const formEl = e.currentTarget
    if (busy) return
    if (!username.trim() || !password) {
      const msg = 'Enter your username and password.'
      setMessage(msg)
      toast(msg)
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const user = await login({ username: username.trim(), password, role })
      const work = Promise.resolve(user)
      const from = sweepFrom(formEl, { top: window.innerHeight * 0.7 })
      const played = sweepPage({ ...from, work, change: () => onAuthenticated(user) })
      if (!played) {
        work.then(() => onAuthenticated(user))
      }
    } catch (err) {
      const msg = err.message || 'Sign-in failed. Check your username, password, and account type.'
      setMessage(msg)
      toast(msg)
    } finally {
      setBusy(false)
    }
  }

  async function handleForgot(e) {
    e.preventDefault()
    if (forgotBusy) return
    if (!identifier.trim()) {
      setForgotMessage('Enter your username, email, or contact number.')
      return
    }
    setForgotBusy(true)
    setForgotMessage('')
    try {
      const data = await apiPost({
        action: 'forgot_credentials',
        identifier: identifier.trim(),
        contactPref: forgotPref,
      })
      if (data.sent === 'sms' && data.phone && data.smsBody) {
        setForgotMessage('SMS draft ready.')
        setTimeout(() => {
          window.location.href = 'sms:' + data.phone + '?body=' + encodeURIComponent(data.smsBody)
        }, 600)
      } else {
        setForgotMessage('Credentials sent. Check your recovery contact.')
      }
    } catch (err) {
      setForgotMessage(err.message || 'Could not send your credentials.')
    } finally {
      setForgotBusy(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card" data-glass-host>
        <div className="auth-brand">
          <img src="/ljnhs_logo.png" alt="LJNHS logo" className="auth-logo" />
          <h1>LJNHS EduSystem</h1>
          <p>Lopez Jaena National High School</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="auth-label" htmlFor="auth-username">Username</label>
          <GlassInput
            id="auth-username"
            value={username}
            onValueChange={setUsername}
            placeholder="Username"
            autoComplete="username"
            disabled={busy}
          />

          <label className="auth-label" htmlFor="auth-password">Password</label>
          <GlassInput
            id="auth-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onValueChange={setPassword}
            placeholder="Password"
            autoComplete="current-password"
            disabled={busy}
            end={
              <button
                type="button"
                className="auth-eye"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            }
          />

          <GlassSelect
            label="Account Type"
            options={ROLE_OPTIONS}
            value={role}
            onValueChange={setRole}
          />

          <GlassButton type="submit" size="lg" disabled={busy} className="auth-submit">
            {busy ? 'Signing in…' : 'Sign In'}
          </GlassButton>

          {message && <p className="auth-message" role="alert">{message}</p>}
        </form>

        <button
          type="button"
          className="auth-forgot-link"
          onClick={() => { setForgotOpen((v) => !v); setForgotMessage('') }}
        >
          Forgot username or password?
        </button>

        {forgotOpen && (
          <form onSubmit={handleForgot} className="auth-forgot">
            <label className="auth-label" htmlFor="forgot-identifier">Username, email, or contact number</label>
            <GlassInput
              id="forgot-identifier"
              value={identifier}
              onValueChange={setIdentifier}
              placeholder="Username, email, or contact number"
              disabled={forgotBusy}
            />
            <GlassSelect
              label="Send credentials via"
              options={[
                { value: 'email', label: 'Email' },
                { value: 'sms', label: 'SMS (opens a text draft)' },
              ]}
              value={forgotPref}
              onValueChange={setForgotPref}
            />
            <GlassButton type="submit" disabled={forgotBusy}>
              {forgotBusy ? 'Sending…' : 'Send'}
            </GlassButton>
            {forgotMessage && <p className="auth-message" role="alert">{forgotMessage}</p>}
          </form>
        )}
      </div>
    </div>
  )
}

export default AuthScreen
