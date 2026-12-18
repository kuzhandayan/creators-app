import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  AuthCard,
  AuthLayout,
  BackButton,
  EmailChip,
  PasswordToggle,
  StepHeading,
} from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { useBookings } from '../../lib/bookings'
import { FieldError } from '../../components/ui/FieldError'
import { TextField } from '../../components/ui/TextField'
import { DEMO, getFlow, isStrongPassword, setFlow, wait } from '../../lib/auth'

/** 3b — Continue with Email (Existing Account): ACC-001 · Filled (Active) · Error (Incorrect Password) */
export function ExistingPassword() {
  const navigate = useNavigate()
  const { email } = getFlow()
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const bookings = useBookings()

  if (!email) return <Navigate to="/signin" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    await wait(600)
    setLoading(false)
    if (password !== DEMO.existingPassword) return setError('Incorrect password. Try again or reset it.')
    // Dev note on 3a: an already-registered creator skips 3f + 3g and lands on the dashboard.
    setFlow({ signedIn: true, isNewUser: false })
    bookings.reset(true)
    navigate('/bookings')
  }

  return (
    <AuthLayout top={251}>
      <AuthCard>
        <BackButton onClick={() => navigate('/signin')} />
        <EmailChip value={email} onEdit={() => navigate('/signin')} />
        <StepHeading title="Enter your password">Welcome back! Enter your password to continue.</StepHeading>

        <form id="login" onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-2">
          <TextField
            autoFocus
            type={shown ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-label="Password"
            value={password}
            error={!!error}
            aria-invalid={!!error}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            trailing={<PasswordToggle shown={shown} onToggle={() => setShown((s) => !s)} />}
          />
          {error && <FieldError>{error}</FieldError>}
          <div className="flex w-full justify-end">
            <button
              type="button"
              onClick={() => navigate('/signin/reset')}
              className="text-base leading-6 font-semibold whitespace-nowrap text-ink hover:underline"
            >
              Forgot password?
            </button>
          </div>
        </form>

        <Button type="submit" form="login" disabled={!password || loading}>
          {loading ? 'Logging in…' : 'Log In'}
        </Button>
      </AuthCard>
    </AuthLayout>
  )
}

/** 3c — Continue with Email (New Account): ACC-001 · Filled (Active) · Error (Weak Password) */
export function CreatePassword() {
  const navigate = useNavigate()
  const { email } = getFlow()
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)

  if (!email) return <Navigate to="/signin" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isStrongPassword(password)) return setError(true)
    setLoading(true)
    await wait(600)
    setFlow({ isNewUser: true })
    navigate('/onboarding/profile')
  }

  return (
    <AuthLayout top={267}>
      <AuthCard>
        <BackButton onClick={() => navigate('/signin')} />
        <EmailChip value={email} onEdit={() => navigate('/signin')} />
        <StepHeading title="Create a password">You&apos;re creating a new Creators.app account.</StepHeading>

        <form id="signup" onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-3">
          <TextField
            autoFocus
            type={shown ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a password"
            aria-label="Password"
            aria-describedby="pw-hint"
            value={password}
            className={error ? '!border !border-danger' : ''}
            aria-invalid={error}
            onChange={(e) => {
              setPassword(e.target.value)
              setError(false)
            }}
            trailing={<PasswordToggle shown={shown} onToggle={() => setShown((s) => !s)} />}
          />
          <div id="pw-hint">
            {error ? (
              <FieldError>
                Password must be 8+ characters and include a letter, a number, and a symbol.
              </FieldError>
            ) : (
              <p className="font-inter text-xs leading-[15px] text-text-tertiary">
                Use 8+ characters with a mix of letters, numbers &amp; symbols.
              </p>
            )}
          </div>
        </form>

        <Button type="submit" form="signup" disabled={!password || error || loading}>
          {loading ? 'Creating account…' : 'Create Account'}
        </Button>
      </AuthCard>
    </AuthLayout>
  )
}

/** 3b-recovery-1 — Reset Password (Request) — ACC-006 */
export function ResetRequest() {
  const navigate = useNavigate()
  const { email } = getFlow()
  const [loading, setLoading] = useState(false)
  if (!email) return <Navigate to="/signin" replace />

  return (
    <AuthLayout top={251}>
      <AuthCard>
        <BackButton onClick={() => navigate('/signin/password')} />
        <EmailChip value={email} onEdit={() => navigate('/signin')} />
        <StepHeading title="Reset your password">We&apos;ll send a reset link to the email above.</StepHeading>
        <Button
          disabled={loading}
          onClick={async () => {
            setLoading(true)
            await wait(600)
            navigate('/signin/check-inbox')
          }}
        >
          {loading ? 'Sending…' : 'Send Reset Link'}
        </Button>
      </AuthCard>
    </AuthLayout>
  )
}

/** 3b-recovery-2 — Check Your Inbox — ACC-006 */
export function CheckInbox() {
  const navigate = useNavigate()
  const { email } = getFlow()
  const [resend, setResend] = useState<'idle' | 'sending' | 'sent'>('idle')
  if (!email) return <Navigate to="/signin" replace />

  return (
    <AuthLayout top={251}>
      <AuthCard>
        <BackButton onClick={() => navigate('/signin/password')} />
        <EmailChip value={email} onEdit={() => navigate('/signin')} />
        <StepHeading title="Check your inbox">We&apos;ve sent a password reset link to {email}.</StepHeading>
        <Button onClick={() => navigate('/signin/password')}>Back to Log In</Button>
        <p className="font-inter text-[13px] leading-4 whitespace-nowrap text-text-tertiary" aria-live="polite">
          {resend === 'sent' ? (
            'New link sent. Check your inbox again.'
          ) : (
            <>
              Didn&apos;t get it?{' '}
              <button
                type="button"
                disabled={resend === 'sending'}
                onClick={async () => {
                  setResend('sending')
                  await wait(600)
                  setResend('sent')
                }}
                className="text-text-tertiary hover:text-text-primary hover:underline"
              >
                {resend === 'sending' ? 'Sending…' : 'Resend link'}
              </button>
            </>
          )}
        </p>
      </AuthCard>
    </AuthLayout>
  )
}
