import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useNavigate } from 'react-router-dom'
import { getFlow, resetFlow } from '../../lib/auth'
import { useBookings } from '../../lib/bookings'
import { NAV } from '../../lib/nav'
import { Icon } from '../ui/Icon'
import { CallRoom } from './CallRoom'
import { Btn, CloseX, Initial } from './kit'

const itemBase = 'flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 text-base leading-6 text-text-primary transition-colors'

/** Figma "Sidebar" (266 × 1024, #f5f6f9, 24/20 padding, 20 gap). */
export function Sidebar({ onNavigate }: { onNavigate?: (to: string) => boolean }) {
  const navigate = useNavigate()
  const flow = getFlow()
  const username = flow.username || 'aanya'
  // Figma shows a sample account; a creator who filled in their profile sees their own details.
  const name = flow.firstName ? `${flow.firstName} ${flow.lastName ?? ''}`.trim() : 'Karina Dang'
  const email = flow.firstName ? flow.email || (flow.phone ? `+91 ${flow.phone}` : '') : 'karinadang.design@gmail.com'
  const initials = (flow.firstName ? `${flow.firstName[0]}${flow.lastName?.[0] ?? ''}` : 'KD').toUpperCase()
  const go = (to: string) => {
    if (!onNavigate || onNavigate(to)) navigate(to)
  }
  return (
    <aside className="sticky top-0 flex h-screen w-[266px] shrink-0 flex-col gap-5 overflow-y-auto border border-black/20 bg-[#f5f6f9] px-5 py-6">
      <div className="flex items-center gap-2 pl-px">
        <span className="size-6 rounded-md bg-ink" />
        <span className="text-base leading-6 font-semibold text-text-primary">Creators.app</span>
      </div>

      <div className="flex flex-col gap-2">
        <p className="pt-1 pb-1.5 text-xs leading-4 text-text-tertiary">YOUR WEBSITE</p>
        <button
          type="button"
          onClick={() => go('/website')}
          className="flex h-14 w-full items-center gap-2.5 rounded-xl border border-border-default bg-white pr-3 pl-3 text-left hover:bg-[#fafaf8]"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-[#2b2b2b] font-manrope text-xs font-semibold tracking-[0.12px] text-white">
            {flow.firstName ? initials : 'AK'}
          </span>
          <span className="min-w-0 flex-1 truncate font-manrope text-[13px] font-medium text-text-primary">creators.app/{username}</span>
          <Icon name="CaretRight" size={14} className="text-text-secondary" />
        </button>
      </div>

      {NAV.map((group) => (
        <nav key={group.title} className="flex flex-col gap-0.5" aria-label={group.title}>
          <p className="pt-1 pb-1.5 pl-2.5 text-xs leading-4 text-text-tertiary">{group.title}</p>
          {group.items.map((item) => {
            const inner = (
              <>
                <span className="flex items-center gap-2.5">
                  <Icon name={item.icon} size={16} className="text-text-secondary" />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="flex size-[18px] items-center justify-center rounded-full bg-[#e5484d] text-xs leading-4 text-white">{item.badge}</span>
                )}
              </>
            )
            return (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={(e) => {
                  if (onNavigate && !onNavigate(item.to)) e.preventDefault()
                }}
                className={({ isActive }) =>
                  [itemBase, isActive ? 'h-11 border border-border-default bg-white' : 'h-[42px] hover:bg-black/[0.03]'].join(' ')
                }
              >
                {inner}
              </NavLink>
            )
          })}
        </nav>
      ))}

      <div className="flex-1" />

      <AccountMenu name={name} email={email} initials={initials} onGo={go} />
    </aside>
  )
}

/** Account card at the bottom of the sidebar; opens a small menu above it. */
function AccountMenu({ name, email, initials, onGo }: { name: string; email: string; initials: string; onGo: (to: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { reset } = useBookings()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const item = 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm leading-5 text-text-primary hover:bg-black/[0.04]'
  return (
    <div ref={ref} className="relative shrink-0">
      {open && (
        <div role="menu" aria-label="Account" className="absolute right-0 bottom-[calc(100%+6px)] left-0 z-40 rounded-xl border border-border-default bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <button type="button" role="menuitem" className={item} onClick={() => { setOpen(false); onGo('/website') }}>
            <Icon name="Globe" size={16} className="text-text-secondary" />
            View your website
          </button>
          <button type="button" role="menuitem" className={item} onClick={() => { setOpen(false); onGo('/bookings/availability') }}>
            <Icon name="Calendar" size={16} className="text-text-secondary" />
            Availability settings
          </button>
          <div className="my-1 h-px bg-border-default" />
          <button
            type="button"
            role="menuitem"
            className={[item, 'text-[#d13438]'].join(' ')}
            onClick={() => {
              setOpen(false)
              resetFlow()
              reset(false)
              navigate('/signin', { replace: true })
            }}
          >
            <Icon name="ArrowLeft" size={16} />
            Sign out
          </button>
        </div>
      )}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-[63px] w-full items-center justify-between rounded-xl border border-border-default bg-white px-2.5 py-[9px] text-left hover:bg-[#fafaf8]"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#2b2b2b] font-manrope text-xs font-semibold tracking-[0.12px] text-white">{initials}</span>
        <span className="flex w-[130px] flex-col">
          <span className="truncate font-manrope text-sm leading-6 font-semibold text-text-primary">{name}</span>
          <span className="truncate font-manrope text-[11px] leading-4 text-text-tertiary">{email}</span>
        </span>
        <span className="flex flex-col text-text-secondary">
          <Icon name="CaretUp" size={16} />
          <Icon name="CaretDown" size={16} />
        </span>
      </button>
    </div>
  )
}

export function DashboardLayout({
  children,
  mainClassName = 'pt-8 pr-10 pb-12 pl-[34px]',
  onNavigate,
  floatingLink,
}: {
  children: ReactNode
  mainClassName?: string
  onNavigate?: (to: string) => boolean
  floatingLink?: boolean
}) {
  return (
    <div className="flex min-h-screen min-w-[1180px] bg-white font-geist">
      <Sidebar onNavigate={onNavigate} />
      <main className={['min-w-0 flex-1', mainClassName].join(' ')}>
        <div className="mx-auto w-full max-w-[1100px]">{children}</div>
      </main>
      {floatingLink && <FloatingBookingLink />}
      <ToastHost />
      <CallNotification />
      <CallRoom />
    </div>
  )
}

/** Figma "Floating booking link" pill (bottom-right of availability frames). */
export function FloatingBookingLink() {
  const { showToast } = useBookings()
  return (
    <div className="fixed right-8 bottom-6 z-30 flex items-center gap-2.5 rounded-full border border-border-default bg-white py-2 pr-2 pl-4 shadow-[0_8px_24px_rgba(0,0,0,0.14)]">
      <Icon name="Globe" size={16} className="text-text-primary" />
      <span className="flex flex-col">
        <span className="text-[11px] leading-[14px] font-medium text-text-secondary">Your booking page</span>
        <span className="text-[13px] leading-[17px] font-semibold text-ink">creator.link/aisha</span>
      </span>
      <Btn
        variant="secondary"
        pill
        onClick={() => {
          navigator.clipboard?.writeText('https://creator.link/aisha').catch(() => {})
          showToast('Link copied · creator.link/aisha')
        }}
      >
        Copy
      </Btn>
      <Btn pill icon="ArrowUpRight" onClick={() => window.open('/website', '_blank')}>
        Open
      </Btn>
    </div>
  )
}

/** Green status toast centered at the bottom (Figma "Toast", #2e9260 / #1a9e58). */
function ToastHost() {
  const { toast, hideToast } = useBookings()
  if (!toast) return null
  return createPortal(
    <div
      key={toast.id}
      role="status"
      className={[
        'anim-toast fixed bottom-8 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3 font-geist text-[13px] leading-[17px] font-medium whitespace-nowrap text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]',
        toast.undo ? 'bg-[#1a9e58]' : 'bg-[#2e9260]',
      ].join(' ')}
    >
      <Icon name="Check" size={16} />
      {toast.text}
      {toast.undo && (
        <button
          type="button"
          className="font-bold underline"
          onClick={() => {
            toast.undo?.()
            hideToast()
          }}
        >
          Undo
        </button>
      )}
    </div>,
    document.body,
  )
}

/**
 * C51 / C51b — "Any page" call notification (top-right). Shown when the next call
 * is about to start (`?call=soon`) or has started (`?call=live`).
 */
function CallNotification() {
  const { callPhase, state, joinCall, showToast } = useBookings()
  const dismissKey = 'creators-app/notif-dismissed'
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(dismissKey))
  const kabir = state.upcoming.find((u) => u.id === 'kabir')
  if (callPhase === 'scheduled' || !kabir || dismissed === callPhase) return null
  const live = callPhase === 'live'
  const dismiss = () => {
    sessionStorage.setItem(dismissKey, callPhase)
    setDismissed(callPhase)
  }
  return createPortal(
    <div className="anim-pop fixed top-6 right-6 z-[55] flex w-[360px] flex-col gap-3 rounded-2xl border border-border-default bg-white p-4 font-geist shadow-[0_12px_32px_rgba(0,0,0,0.18)]" role="alert">
      <div className="flex gap-3">
        <Initial letter="K" size={40} />
        <div className="flex flex-1 flex-col gap-[3px]">
          <p className={['flex items-center gap-1.5 text-[11px] leading-[14px] font-semibold tracking-[0.4px]', live ? 'text-[#be2828]' : 'text-text-secondary'].join(' ')}>
            {live && <span className="size-2 rounded-full bg-[#d94848]" />}
            {live ? 'LIVE NOW' : 'STARTS IN 10 MIN'}
          </p>
          <p className="text-[15px] leading-5 font-semibold text-ink">{live ? 'Kabir is waiting — your call has started' : 'Your call with Kabir is coming up'}</p>
          <p className="text-xs leading-4 text-text-secondary">Kabir Singh · Video · 30 min</p>
        </div>
        <CloseX onClick={dismiss} size={12} className="size-4 text-[#8a8a96]" />
      </div>
      <div className="flex gap-2">
        <Btn
          variant="secondary"
          className="flex-1"
          onClick={() => {
            dismiss()
            if (!live) showToast('We’ll remind you 5 min before the call')
          }}
        >
          {live ? 'Dismiss' : 'Remind me in 5 min'}
        </Btn>
        <Btn
          variant={live ? 'danger' : 'primary'}
          icon="VideoCamera"
          className="flex-1"
          onClick={() => {
            dismiss()
            joinCall({ name: kabir.name, kind: kabir.kind, mins: kabir.mins })
          }}
        >
          {live ? 'Join now' : 'Open lobby'}
        </Btn>
      </div>
    </div>,
    document.body,
  )
}
