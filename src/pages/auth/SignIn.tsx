import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/ui/FieldError'
import { TextField } from '../../components/ui/TextField'
import {
  accountExists,
  getFlow,
  isValidEmail,
  isValidPhone,
  normalizePhone,
  resetFlow,
  setFlow,
  wait,
} from '../../lib/auth'

/**
 * 3a — Sign In or Sign Up (Creator)
 *  - ACC-001 (email, empty)  · Filled (Active) · Error (Invalid Email)
 *  - ACC-001a (phone, empty) · Filled (Active)
 */
export function SignIn({ mode }: { mode: 'email' | 'phone' }) {
  const navigate = useNavigate()
  const flow = getFlow()
  const [value, setValue] = useState(mode === 'email' ? (flow.email ?? '') : (flow.phone ?? ''))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isEmail = mode === 'email'

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (isEmail) {
      if (!isValidEmail(value)) return setError('Please enter a valid email address.')
      setLoading(true)
      await wait(500)
      const email = value.trim().toLowerCase()
      const exists = accountExists(email)
      resetFlow() // a new sign-in never inherits the previous visitor's profile
      setFlow({ email, isNewUser: !exists })
      navigate(exists ? '/signin/password' : '/signup/password')
    } else {
      if (!isValidPhone(value)) return setError('Please enter a valid 10-digit mobile number.')
      setLoading(true)
      await wait(500)
      resetFlow()
      setFlow({ phone: normalizePhone(value), isNewUser: true })
      navigate('/verify')
    }
  }

  async function social() {
    setLoading(true)
    await wait(500)
    resetFlow()
    setFlow({ email: 'new.creator@example.com', isNewUser: true })
    navigate('/onboarding/profile')
  }

  return (
    <AuthLayout overlay="light" top={isEmail ? 174.5 : 262}>
      <div className="flex w-full max-w-[560px] flex-col items-start overflow-hidden rounded-3xl border border-border-default bg-surface-raised shadow-elev-md">
        <form
          onSubmit={onSubmit}
          noValidate
          className="flex w-full flex-col items-center gap-6 px-12 pt-12 pb-8"
        >
          <img src="/figma/brand-mark.png" alt="Creators.app" className="size-[72px] rounded-full object-cover" />

          <div className="flex w-full flex-col gap-1 text-center">
            <h1 className="text-xl leading-7 font-semibold text-text-primary">Welcome to Creators.app</h1>
            <p className="text-base leading-6 text-text-secondary">Please sign in or sign up below.</p>
          </div>

          <div className="flex w-full items-center justify-between">
            <label htmlFor="identifier" className="text-base leading-6 font-semibold text-text-primary">
              {isEmail ? 'Email' : 'Mobile number'}
            </label>
            <button
              type="button"
              onClick={() => navigate(isEmail ? '/signin/phone' : '/signin')}
              className="flex items-center gap-1.5 text-base leading-6 font-semibold text-text-secondary hover:text-text-primary"
            >
              <img
                src={isEmail ? '/figma/icon-mobile.svg' : '/figma/icon-envelope.svg'}
                alt=""
                className="size-4"
              />
              {isEmail ? 'Use Mobile Number' : 'Use Email'}
            </button>
          </div>

          <TextField
            id="identifier"
            autoFocus
            type={isEmail ? 'email' : 'tel'}
            inputMode={isEmail ? 'email' : 'tel'}
            autoComplete={isEmail ? 'email' : 'tel'}
            placeholder={isEmail ? 'you@email.com' : '+91 00000 00000'}
            value={value}
            error={!!error}
            aria-invalid={!!error}
            onChange={(e) => {
              setValue(e.target.value)
              setError('')
            }}
          />

          {error && <FieldError>{error}</FieldError>}

          <Button type="submit" disabled={!value.trim() || loading}>
            {loading ? 'Please wait…' : isEmail ? 'Continue with Email' : 'Send Code'}
          </Button>
        </form>

        <div className="h-px w-full bg-border-subtle" />

        {isEmail && (
          <div className="flex w-full flex-col gap-3 px-12 pt-8 pb-12">
            <SocialButton icon="/figma/google.svg" label="Sign in with Google" onClick={social} />
            <SocialButton icon="/figma/apple.svg" label="Sign in with Apple" onClick={social} />
          </div>
        )}
      </div>
    </AuthLayout>
  )
}

function SocialButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-border-default bg-action-secondary px-6 py-2 transition-colors hover:bg-surface-base"
    >
      <img src={icon} alt="" className="size-5" />
      <span className="text-base leading-6 font-semibold whitespace-nowrap text-text-primary">{label}</span>
    </button>
  )
}
