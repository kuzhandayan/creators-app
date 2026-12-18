import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { CropPhotoDialog } from '../../components/auth/CropPhotoDialog'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/ui/FieldError'
import { TextField } from '../../components/ui/TextField'
import { getFlow, isUsernameTaken, setFlow, suggestUsernames, wait } from '../../lib/auth'

const MAX_BYTES = 5 * 1024 * 1024

type Dialog = { state: 'crop'; src: string } | { state: 'failed' } | null

/**
 * 3f — Profile Completion (Creator)
 * PRO-001 · Filled (Active) · Upload Error (Invalid File) · Crop Photo (After Upload)
 * Crop Photo (Upload Failed) · Error (Username Taken) · PRO-002
 */
export function ProfileCompletion() {
  const navigate = useNavigate()
  const flow = getFlow()
  const fileRef = useRef<HTMLInputElement>(null)

  const [first, setFirst] = useState(flow.firstName ?? '')
  const [last, setLast] = useState(flow.lastName ?? '')
  const [username, setUsername] = useState(flow.username ?? '')
  const [avatar, setAvatar] = useState(flow.avatar ?? '')
  const [photoError, setPhotoError] = useState('')
  const [usernameError, setUsernameError] = useState(false)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [loading, setLoading] = useState(false)

  const filled = first.trim() && last.trim() && username.trim()

  function pickFile() {
    fileRef.current?.click()
  }

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > MAX_BYTES) {
      return setPhotoError(
        file.size > MAX_BYTES
          ? 'This file is too large. Please use a PNG or JPG under 5MB.'
          : 'Unsupported file. Please use a PNG or JPG under 5MB.',
      )
    }
    setPhotoError('')
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      const probe = new Image()
      probe.onload = () => setDialog({ state: 'crop', src })
      probe.onerror = () => setDialog({ state: 'failed' })
      probe.src = src
    }
    reader.onerror = () => setDialog({ state: 'failed' })
    reader.readAsDataURL(file)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!avatar) return setPhotoError('A profile photo is required')
    if (isUsernameTaken(username)) return setUsernameError(true)
    setLoading(true)
    await wait(600)
    setFlow({ firstName: first.trim(), lastName: last.trim(), username: username.trim().toLowerCase(), avatar })
    navigate('/onboarding/website')
  }

  const suggestions = usernameError ? suggestUsernames(first, last, username) : []

  return (
    <AuthLayout top={222}>
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex w-full max-w-[440px] flex-col items-center gap-6 overflow-hidden rounded-2xl border border-border-default bg-surface-raised px-10 py-12 font-inter shadow-card"
      >
        <h1 className="text-center text-[28px] leading-[34px] font-bold whitespace-nowrap text-text-primary">
          Complete your profile
        </h1>
        <p className="text-center text-sm leading-[17px] whitespace-nowrap text-text-secondary">
          This is how fans will see you.
        </p>

        {/* Avatar Upload — PRO-001 (empty, "+" badge) / PRO-002 (photo + "Replace Photo") */}
        {avatar ? (
          <div className="flex flex-col items-center gap-1.5">
            <button type="button" onClick={pickFile} aria-label="Replace profile photo" className="size-[90px]">
              <img src={avatar} alt="Your profile photo" className="size-[85px] rounded-full object-cover" />
            </button>
            <button type="button" onClick={pickFile} className="text-[13px] leading-4 font-medium text-text-secondary underline underline-offset-2 hover:text-text-primary">
              Replace Photo
            </button>
          </div>
        ) : (
          <button type="button" onClick={pickFile} aria-label="Upload profile photo" className="group relative size-[90px] shrink-0 rounded-full">
            <span
              className={[
                'flex size-[90px] items-center justify-center overflow-hidden rounded-full bg-[#d9d9d9]',
                photoError ? 'border-2 border-border-error' : '',
              ].join(' ')}
            >
              <img src="/figma/icon-user-45.svg" alt="" className="size-[45px]" />
            </span>
            <span className="absolute top-[68px] left-[calc(50%+34px)] flex size-[22px] -translate-x-1/2 items-center justify-center rounded-full bg-text-primary text-sm leading-none font-bold text-white transition-transform group-hover:scale-110">
              +
            </span>
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={onFile} />

        {photoError && (
          <div role="alert" className="flex items-start gap-1.5">
            <img src="/figma/icon-warning-16.svg" alt="" className="size-4 shrink-0" />
            <p className="max-w-[331px] text-center text-xs leading-[15px] text-text-error">{photoError}</p>
          </div>
        )}

        <div className="flex w-full items-start gap-3">
          <Field label="First Name" id="first">
            <TextField id="first" font="inter" placeholder="First name" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} />
          </Field>
          <Field label="Last Name" id="last">
            <TextField id="last" font="inter" placeholder="Last name" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} />
          </Field>
        </div>

        <Field label="Username" id="username">
          <TextField
            id="username"
            font="inter"
            placeholder="Choose a username"
            autoComplete="username"
            value={username}
            error={usernameError}
            aria-invalid={usernameError}
            onChange={(e) => {
              setUsername(e.target.value.replace(/\s/g, ''))
              setUsernameError(false)
            }}
          />
          {usernameError && (
            <>
              <FieldError>This username is already taken.</FieldError>
              <div className="flex flex-wrap items-start gap-2">
                <p className="text-xs leading-[15px] whitespace-nowrap text-[#73737a]">Try:</p>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setUsername(s)
                      setUsernameError(false)
                    }}
                    className="rounded-full bg-[#f2f2f5] px-2.5 py-1 text-xs leading-[15px] whitespace-nowrap text-[#17171c] hover:bg-[#e6e6ea]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}
        </Field>

        <p className="text-xs leading-[15px] whitespace-nowrap text-text-tertiary">
          creators.app/{username.trim().toLowerCase() || 'username'}
        </p>

        <Button
          type="submit"
          font="inter"
          muted={!!photoError && !avatar}
          disabled={!filled || loading}
          className={avatar && filled ? 'bg-[#592eff]! hover:bg-[#4a22e6]!' : ''}
        >
          {loading ? 'Saving…' : 'Continue'}
        </Button>
      </form>

      {dialog && dialog.state === 'crop' && (
        <CropPhotoDialog
          state="crop"
          src={dialog.src}
          onCancel={() => setDialog(null)}
          onSave={(d) => {
            setAvatar(d)
            setPhotoError('')
            setDialog(null)
          }}
        />
      )}
      {dialog && dialog.state === 'failed' && (
        <CropPhotoDialog
          state="failed"
          onCancel={() => setDialog(null)}
          onRetry={() => {
            setDialog(null)
            pickFile()
          }}
        />
      )}
    </AuthLayout>
  )
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 self-stretch">
      <label htmlFor={id} className="text-[13px] leading-4 font-medium whitespace-nowrap text-text-secondary">
        {label}
      </label>
      {children}
    </div>
  )
}
