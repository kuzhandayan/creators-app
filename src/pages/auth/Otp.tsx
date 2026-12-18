import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AuthCard, AuthLayout, BackButton, StepHeading } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/ui/FieldError'
import { DEMO, formatPhone, getFlow, wait } from '../../lib/auth'

const LENGTH = 6
const RESEND_SECONDS = 30

/** 3e — OTP Verification: ACC-004 · Filled (Active) · Error (Incorrect Code) */
export function Otp() {
  const navigate = useNavigate()
  const { phone } = getFlow()
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [seconds, setSeconds] = useState(RESEND_SECONDS)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  if (!phone) return <Navigate to="/signin/phone" replace />

  const code = digits.join('')
  const complete = code.length === LENGTH

  function update(next: string[]) {
    setDigits(next)
    setError(false)
  }

  function onChange(i: number, raw: string) {
    const v = raw.replace(/\D/g, '')
    if (!v) return update(digits.map((d, j) => (j === i ? '' : d)))
    const next = [...digits]
    v.split('').forEach((ch, k) => {
      if (i + k < LENGTH) next[i + k] = ch
    })
    update(next)
    refs.current[Math.min(i + v.length, LENGTH - 1)]?.focus()
  }

  function onKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < LENGTH - 1) refs.current[i + 1]?.focus()
  }

  function onPaste(e: ClipboardEvent) {
    const v = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (!v) return
    e.preventDefault()
    update(Array.from({ length: LENGTH }, (_, k) => v[k] ?? ''))
    refs.current[Math.min(v.length, LENGTH - 1)]?.focus()
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    await wait(600)
    setLoading(false)
    if (code !== DEMO.otp) return setError(true)
    navigate('/onboarding/profile')
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <AuthLayout top={287}>
      <AuthCard>
        <BackButton onClick={() => navigate('/signin/phone')} />
        <StepHeading title="Enter verification code">
          We sent a 6-digit code to {formatPhone(phone)}.
        </StepHeading>

        <form id="otp" onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-6">
          <div className="flex w-full items-start justify-between" onPaste={onPaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el
                }}
                autoFocus={i === 0}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                aria-label={`Digit ${i + 1}`}
                maxLength={LENGTH}
                value={d}
                onChange={(e) => onChange(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(i, e)}
                onFocus={(e) => e.target.select()}
                className={[
                  'size-14 rounded-lg bg-surface-raised text-center font-inter text-xl font-medium outline-none transition-colors',
                  error
                    ? 'border-[1.5px] border-danger text-danger'
                    : 'border border-border-default text-text-primary focus:border-text-tertiary',
                ].join(' ')}
              />
            ))}
          </div>
          {error && <FieldError>That code didn&apos;t match. Try again.</FieldError>}
        </form>

        <div className="flex w-full items-start justify-center gap-1 text-xs leading-4 whitespace-nowrap">
          <span className="text-text-secondary">Didn&apos;t get a code?</span>
          {seconds > 0 ? (
            <span className="text-text-primary">
              Resend in {mm}:{ss}
            </span>
          ) : (
            <button
              type="button"
              className="text-text-primary hover:underline"
              onClick={() => {
                setSeconds(RESEND_SECONDS)
                update(Array(LENGTH).fill(''))
                refs.current[0]?.focus()
              }}
            >
              Resend code
            </button>
          )}
        </div>

        <Button type="submit" form="otp" disabled={!complete || loading}>
          {loading ? 'Verifying…' : 'Verify'}
        </Button>
      </AuthCard>
    </AuthLayout>
  )
}
