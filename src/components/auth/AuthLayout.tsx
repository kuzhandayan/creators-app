import type { ReactNode } from 'react'
import { Landing } from '../../pages/Landing'

type Props = {
  children: ReactNode
  /**
   * Overlay style over the blurred landing page.
   * "light" = 3a Sign In (white 80% + 2px blur), "frosted" = every later step (white 50% + 9.3px blur).
   */
  overlay?: 'light' | 'frosted'
  /**
   * Card top in the 1440×960 Figma frame, for steps whose card is pinned rather than centered
   * (3c at 267, reset/inbox at 251 like 3b, profile at 222). Kept relative to the viewport centre.
   */
  top?: number
}

export function AuthLayout({ children, overlay = 'frosted', top }: Props) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 select-none">
        <Landing inert />
      </div>
      <div
        className={
          overlay === 'light'
            ? 'absolute inset-0 bg-white/80 backdrop-blur-[2px]'
            : 'absolute inset-0 bg-white/50 backdrop-blur-[9.3px]'
        }
      />
      {top === undefined ? (
        <div className="relative flex min-h-screen items-center justify-center px-4 py-10">{children}</div>
      ) : (
        <div className="relative flex min-h-screen items-start justify-center px-4 pb-10" style={{ paddingTop: `max(40px, calc(50vh - ${480 - top}px))` }}>
          {children}
        </div>
      )}
    </div>
  )
}

/** Figma "Auth Card": 560px wide, 24px radius, 1px border, Elevation/MD shadow. */
export function AuthCard({ children, padded = true }: { children: ReactNode; padded?: boolean }) {
  return (
    <div
      className={[
        'flex w-full max-w-[560px] flex-col items-start overflow-hidden rounded-3xl border border-border-default bg-surface-raised shadow-elev-md',
        padded ? 'gap-6 p-12' : '',
      ].join(' ')}
    >
      {children}
    </div>
  )
}

/** Figma "Back Row": a 16px arrow-left icon. */
export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="-m-1 flex items-center rounded p-1 hover:bg-surface-base"
    >
      <img src="/figma/icon-arrow-left.svg" alt="" className="size-4" />
    </button>
  )
}

/** Figma "Email Chip": #f1f0ec surface, 56px tall, value + "Edit" link. */
export function EmailChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="flex h-14 w-full items-center justify-between rounded-lg bg-surface-base px-4 whitespace-nowrap">
      <p className="truncate text-base leading-6 text-text-primary">{value}</p>
      <button
        type="button"
        onClick={onEdit}
        className="ml-3 text-base leading-6 font-semibold text-ink hover:underline"
      >
        Edit
      </button>
    </div>
  )
}

/** Figma "Heading Group" used on step screens: Subheading (Geist Medium 18/28) + Body. */
export function StepHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-1">
      <h1 className="text-lg leading-7 font-medium text-text-primary">{title}</h1>
      <p className="text-base leading-6 text-text-secondary">{children}</p>
    </div>
  )
}

/** Figma "Password Visibility Toggle": 20px eye icon inside the field. */
export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'Hide password' : 'Show password'}
      className={[
        'absolute top-1/2 right-4 size-5 -translate-y-1/2 transition-opacity',
        shown ? 'opacity-50' : '',
      ].join(' ')}
    >
      <img src="/figma/icon-eye.svg" alt="" className="size-5" />
    </button>
  )
}
