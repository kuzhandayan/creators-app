import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Btn, Checkbox, Chip, CloseX, Initial, Modal, SectionHead } from '../../components/dashboard/kit'
import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { Icon } from '../../components/ui/Icon'
import { kindLabel, rupees, useBookings, type Request, type Upcoming } from '../../lib/bookings'

/**
 * C1 — Calls: Landing (Fans), plus its states:
 * C23 side panel · C36 decline modal · C32 after decline · C49 more menu · C48 join window · C50 call started.
 */
export function BookingsHome() {
  const navigate = useNavigate()
  const { state, update, showToast, callPhase } = useBookings()
  const [panel, setPanel] = useState<{ type: 'request'; req: Request } | { type: 'upcoming'; up: Upcoming } | null>(null)
  const [declining, setDeclining] = useState<Request | null>(null)
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [sheet, setSheet] = useState<'past' | 'agent' | null>(null)

  const accept = (req: Request) => {
    const prev = state
    update((s) => ({
      requests: s.requests.filter((r) => r.id !== req.id),
      upcoming: [
        ...s.upcoming,
        {
          id: req.id,
          name: req.name,
          initial: req.initial,
          photo: req.photo,
          dayLabel: req.when.slice(0, 3).toUpperCase(),
          dayNum: req.when.match(/\b(\d{1,2})\b/)?.[1] ?? '',
          time: req.when.split(' · ')[1],
          kind: req.kind,
          mins: req.mins,
          price: req.price,
        },
      ],
    }))
    setPanel(null)
    showToast(`Request accepted · ${req.name.split(' ')[0]} is booked`, { undo: () => update(prev) })
  }

  const decline = (req: Request) => {
    const prev = state
    update((s) => ({ requests: s.requests.filter((r) => r.id !== req.id), declinedOnce: true }))
    setDeclining(null)
    setPanel(null)
    showToast(`Request declined · ${req.name.split(' ')[0]} is refunded ${rupees(req.price)}`, { undo: () => update(prev) })
  }

  const cancelAll = () => {
    const prev = state
    const n = state.upcoming.length
    update({ upcoming: [] })
    setMenuFor(null)
    showToast(`${n} upcoming calls cancelled · Everyone is refunded`, { undo: () => update(prev) })
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <header className="flex items-center gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <h1 className="text-2xl leading-[31px] font-semibold text-ink">Bookings</h1>
            <p className="text-sm leading-[18px] text-text-secondary">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
          </div>
          <Btn variant="secondary" size="md" icon="Calendar" onClick={() => navigate('/bookings/availability')}>
            Manage availability &amp; Pricing
          </Btn>
        </header>

        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-4 gap-6 pr-[7px]">
            {['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings'].map((t) => (
              <StatTile key={t} label={t} />
            ))}
          </div>
          <div className="mr-[7px] -mb-px h-px bg-[#ededed]" />
        </div>

        <div className="flex items-start gap-6">
          {/* Left column */}
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            <div className="flex justify-end">
              <button type="button" onClick={() => setSheet('past')} className="flex items-center gap-1 text-sm leading-[18px] font-medium text-text-primary hover:text-ink">
                Past calls <Icon name="CaretRight" size={12} />
              </button>
            </div>

            {state.requests.length > 0 && (
              <section className="flex flex-col gap-3">
                <SectionHead
                  title="NEEDS YOUR RESPONSE"
                  count={state.requests.length}
                  right={<span className="text-xs leading-4 text-[#8a8a96]">Unanswered requests expire after 48h, or 2h before the call</span>}
                />
                {state.requests.map((r) => (
                  <RequestCard
                    key={r.id}
                    req={r}
                    showMessage={state.declinedOnce}
                    selected={panel?.type === 'request' && panel.req.id === r.id}
                    onDetails={() => setPanel({ type: 'request', req: r })}
                    onDecline={() => setDeclining(r)}
                    onAccept={() => accept(r)}
                  />
                ))}
              </section>
            )}

            <section className="flex flex-col gap-3">
              <SectionHead title="UPCOMING" count={state.upcoming.length} />
              {state.upcoming.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-border-default px-5 py-10 text-center text-[13px] text-text-secondary">
                  No upcoming calls. New bookings will show up here.
                </div>
              ) : (
                <div className="overflow-visible rounded-[14px] border border-border-default">
                  {state.upcoming.map((u, i) => (
                    <div key={u.id}>
                      {i > 0 && <div className="h-px bg-border-default" />}
                      <UpcomingRow
                        up={u}
                        phase={u.today ? callPhase : 'scheduled'}
                        menuOpen={menuFor === u.id}
                        onMore={() => setMenuFor(menuFor === u.id ? null : u.id)}
                        onCloseMenu={() => setMenuFor(null)}
                        onCancelAll={cancelAll}
                        onDetails={() => setPanel({ type: 'upcoming', up: u })}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right column */}
          <aside className="flex w-[340px] shrink-0 flex-col gap-4">
            {state.declinedOnce && <ResponseStats pending={state.requests.length} />}
            <NextCallCard />
            <div className="flex items-center gap-3 rounded-xl border border-border-default px-4 py-3">
              <Icon name="Sparkle" size={16} className="text-ink" />
              <p className="w-[201px] text-[13px] leading-[17px] font-medium text-ink">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
              <button type="button" onClick={() => setSheet('agent')} className="ml-auto flex shrink-0 items-center gap-1 text-[13px] leading-[17px] font-semibold whitespace-nowrap text-ink hover:underline">
                View all <Icon name="CaretRight" size={12} />
              </button>
            </div>
          </aside>
        </div>
      </div>

      {panel?.type === 'request' && (
        <RequestPanel req={panel.req} onClose={() => setPanel(null)} onDecline={() => {
            setDeclining(panel.req)
            setPanel(null)
          }} onAccept={() => accept(panel.req)} />
      )}
      {panel?.type === 'upcoming' && <UpcomingPanel up={panel.up} onClose={() => setPanel(null)} />}
      {declining && <DeclineModal req={declining} onClose={() => setDeclining(null)} onConfirm={() => decline(declining)} />}
      {sheet === 'past' && <PastCallsModal onClose={() => setSheet(null)} />}
      {sheet === 'agent' && <AgentModal onClose={() => setSheet(null)} onOpenBrands={() => navigate('/brands')} />}
    </DashboardLayout>
  )
}

function StatTile({ label }: { label: string }) {
  return (
    <div className="flex h-[134px] flex-col gap-5 overflow-hidden rounded-[7px] border border-[#ededed] bg-white px-2.5 pt-2.5 pb-6">
      <div className="flex h-16 shrink-0 gap-[5px] rounded bg-[#f5f5f5] p-1.5">
        <span className="flex size-[19px] items-center justify-center rounded bg-[#e5deeb] text-[#613584]">
          <Icon name="Broadcast" size={15} />
        </span>
        <div className="flex flex-col gap-[3px]">
          <span className="text-[15px] leading-[1.4] text-[#757575]">{label}</span>
          <span className="text-lg leading-5 font-semibold text-black">1,000</span>
        </div>
      </div>
      <p className="flex shrink-0 items-center gap-1 text-base leading-[22px] whitespace-pre">
        <span className="p-0.5">
          <Icon name="TrendUp" size={17} className="text-[#339933]" />
        </span>
        <span>
          <span className="font-medium text-[#339933]">+12</span> <span className="text-[#929292]">from last week</span>
        </span>
      </p>
    </div>
  )
}

function RequestCard({
  req,
  showMessage,
  selected,
  onDetails,
  onDecline,
  onAccept,
}: {
  req: Request
  showMessage?: boolean
  selected?: boolean
  onDetails: () => void
  onDecline: () => void
  onAccept: () => void
}) {
  return (
    <article className={['flex flex-col gap-3.5 rounded-[14px] p-5', selected ? 'border-2 border-ink p-[19px]' : 'border border-border-default'].join(' ')}>
      <div className="flex gap-3.5">
        <div className="flex min-w-0 flex-1 gap-2">
          <Initial letter={req.initial} photo={req.photo} size={24} />
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-[15px] leading-5 font-semibold text-ink">{req.name}</span>
              <Chip icon={req.kind === 'video' ? 'VideoCamera' : 'Phone'}>
                {kindLabel(req.kind)} · {req.mins} min
              </Chip>
            </div>
            <p className="text-[13px] leading-[17px] text-text-secondary">
              {req.handle} · {req.meta}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-[15px] leading-5 font-semibold text-ink">{rupees(req.price)}</span>
          <Chip tone="amber" icon="Clock">
            {req.respondIn}
          </Chip>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-[13px] leading-[17px] font-medium text-text-primary">
          <Icon name="Calendar" size={14} className="text-text-secondary" />
          {req.when}
        </p>
        {req.conflict && (
          <p className="flex items-center gap-1.5 self-start rounded-md bg-[#f5f6f9] px-2 py-1 text-[11px] leading-[14px] font-medium text-text-primary">
            <Icon name="Clock" size={11} className="text-text-secondary" />1 other request for this time · the first one you accept gets the slot
          </p>
        )}
        {showMessage && <p className="text-[13px] leading-[19px] text-text-secondary">"{req.message.replace(/[“”]/g, '').split('!')[0]}{req.message.includes('!') ? '!' : ''}"</p>}
      </div>

      <div className="flex items-center gap-2.5">
        <button type="button" onClick={onDetails} className="flex items-center gap-1 text-[13px] leading-[17px] font-medium text-text-primary hover:text-ink">
          View details <Icon name="CaretRight" size={12} />
        </button>
        <span className="flex-1" />
        <Btn variant="secondary" onClick={onDecline}>
          Decline
        </Btn>
        <Btn onClick={onAccept} icon={showMessage ? 'Check' : undefined}>
          Accept
        </Btn>
      </div>
    </article>
  )
}

function UpcomingRow({
  up,
  phase,
  menuOpen,
  onMore,
  onCloseMenu,
  onCancelAll,
  onDetails,
}: {
  up: Upcoming
  phase: 'scheduled' | 'soon' | 'live'
  menuOpen: boolean
  onMore: () => void
  onCloseMenu: () => void
  onCancelAll: () => void
  onDetails: () => void
}) {
  const { joinCall } = useBookings()
  const moreRef = useRef<HTMLButtonElement>(null)
  return (
    <div className="flex h-[86px] items-center gap-4 px-5 py-4">
      <div className={['flex size-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px]', up.today ? 'bg-ink' : 'bg-[#f5f6f9]'].join(' ')}>
        <span className={['text-[10px] leading-[13px] font-semibold tracking-[0.5px]', up.today ? 'text-[#c8c7d0]' : 'text-[#8a8a96]'].join(' ')}>{up.dayLabel}</span>
        <span className={['text-lg leading-[23px] font-semibold', up.today ? 'text-white' : 'text-ink'].join(' ')}>{up.dayNum}</span>
      </div>
      <div className="flex min-w-0 flex-1 gap-2">
        <Initial letter={up.initial} photo={up.photo} size={24} />
        <div className="flex flex-col gap-1">
          <span className="text-sm leading-[18px] font-semibold text-ink">{up.name}</span>
          <span className="flex items-center gap-2 text-[13px] leading-[17px] text-text-secondary">
            <Icon name={up.kind === 'video' ? 'VideoCamera' : 'Phone'} size={13} />
            {up.time} · {kindLabel(up.kind)} · {up.mins} min · {rupees(up.price)}
          </span>
        </div>
      </div>

      {up.today && phase === 'scheduled' && (
        <span className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-xs leading-4 font-medium text-text-primary">
          <Icon name="Clock" size={12} />
          Starts in 2h 15m
        </span>
      )}
      {up.today && phase === 'soon' && (
        <>
          <span className="flex items-center gap-1.5 rounded-full bg-[#eafaf0] px-2.5 py-1.5 text-xs leading-4 font-medium text-[#2e9260]">
            <Icon name="Clock" size={12} />
            Starts in 8 min
          </span>
          <Btn icon="VideoCamera" onClick={() => joinCall({ name: up.name, kind: up.kind, mins: up.mins })}>
            Join
          </Btn>
        </>
      )}
      {up.today && phase === 'live' && (
        <>
          <span className="flex items-center gap-1.5 rounded-full bg-[#ffebeb] px-2.5 py-1.5 text-xs leading-4 font-medium text-[#be2828]">
            <span className="size-1.5 rounded-full bg-[#d94848]" />
            Live
          </span>
          <Btn variant="danger" icon="VideoCamera" onClick={() => joinCall({ name: up.name, kind: up.kind, mins: up.mins })}>
            Join now
          </Btn>
        </>
      )}
      {!up.today && (
        <Btn variant="secondary" onClick={onDetails}>
          Details
        </Btn>
      )}

      <div className="relative">
        <button
          ref={moreRef}
          type="button"
          aria-label={`More actions for ${up.name}`}
          aria-expanded={menuOpen}
          onClick={onMore}
          className="flex size-[34px] items-center justify-center rounded-lg text-base font-bold text-text-primary hover:bg-[#f5f6f9]"
        >
          ⋯
        </button>
        {menuOpen && <MoreMenu anchor={moreRef} onClose={onCloseMenu} onCancelAll={onCancelAll} />}
      </div>
    </div>
  )
}

/** C49 — "Menu / More": universal "Cancel all upcoming calls" action. */
function MoreMenu({ anchor, onClose, onCancelAll }: { anchor: React.RefObject<HTMLButtonElement | null>; onClose: () => void; onCancelAll: () => void }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  useEffect(() => {
    const r = anchor.current?.getBoundingClientRect()
    if (r) setPos({ top: r.bottom + window.scrollY + 6, left: r.right + window.scrollX - 200 })
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-more-menu]') && e.target !== anchor.current) onClose()
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', close)
    window.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [anchor, onClose])
  if (!pos) return null
  return createPortal(
    <div
      data-more-menu
      role="menu"
      style={{ top: pos.top, left: pos.left }}
      className="anim-pop absolute z-40 w-[200px] rounded-xl border border-border-default bg-[#e5484d] p-1.5 font-geist"
    >
      <button type="button" role="menuitem" onClick={onCancelAll} className="w-full rounded-lg px-2.5 py-[9px] text-center text-[13px] leading-[17px] font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white">
        Cancel all upcoming calls
      </button>
    </div>,
    document.body,
  )
}

function NextCallCard() {
  const { callPhase, state, joinCall } = useBookings()
  const kabir = state.upcoming.find((u) => u.id === 'kabir')
  if (!kabir) return null
  const join = () => joinCall({ name: kabir.name, kind: kabir.kind, mins: kabir.mins })
  const live = callPhase === 'live'
  const soon = callPhase === 'soon'
  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] bg-ink p-5">
      <div className="flex items-center gap-2">
        <Chip tone="dark">{live ? 'Live now' : 'Next call'}</Chip>
        <span className="flex-1" />
        <span className="text-xs leading-4 font-medium text-[#c8c7d0]">{live ? 'Started 2 min ago' : soon ? 'in 8 min' : 'in 2h 15m'}</span>
      </div>
      <div className="flex items-center gap-3">
        <Initial letter="K" size={40} dark />
        <div className="flex flex-col gap-[3px]">
          <span className="text-[15px] leading-5 font-semibold text-white">Kabir Singh</span>
          <span className="text-xs leading-4 text-[#c8c7d0]">Today · 4:00 PM · Video · 30 min</span>
        </div>
      </div>
      {live ? (
        <Btn variant="danger" className="w-full" onClick={join}>
          Join now
        </Btn>
      ) : soon ? (
        <Btn variant="white" className="w-full" onClick={join}>
          Join call
        </Btn>
      ) : (
        <Btn variant="ghost-dark" className="w-full" disabled title="You can join 10 minutes before the call">
          Opens at 3:50 PM
        </Btn>
      )}
      <p className="text-[11px] leading-[14px] text-[#8a8a96]">
        {live ? 'Kabir is waiting for you.' : soon ? 'Check your camera and mic in the lobby before Kabir joins.' : 'You can join 10 minutes before the call.'}
      </p>
    </div>
  )
}

/** C32 right-column stats shown after a request is declined. */
function ResponseStats({ pending }: { pending: number }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <SmallStat icon="Bell" label="Needs your response" value={String(pending + 2).padStart(2, '0')} hint="2 from fans · 2 from brands" />
        <SmallStat icon="Calendar" label="Upcoming this week" value="05" hint="Next: Today, 4:00 PM" />
      </div>
      <div className="flex flex-col gap-2 rounded-[14px] border border-border-default p-5">
        <p className="flex items-center gap-2 text-[13px] leading-[17px] font-medium text-text-secondary">
          <Icon name="Wallet" size={16} />
          Earned from calls · Oct
        </p>
        <p className="text-2xl leading-[31px] font-semibold text-ink">₹24,300</p>
        <p className="text-xs leading-4 text-[#8a8a96]">+18% vs September</p>
      </div>
    </div>
  )
}

function SmallStat({ icon, label, value, hint }: { icon: 'Bell' | 'Calendar'; label: string; value: string; hint: string }) {
  return (
    <div className="flex h-[139px] flex-1 flex-col gap-2 rounded-[14px] border border-border-default p-3">
      <p className="flex items-start gap-2 text-[13px] leading-[17px] font-medium text-text-secondary">
        <Icon name={icon} size={16} className="mt-px" />
        <span className="w-[110px]">{label}</span>
      </p>
      <p className="text-2xl leading-[31px] font-semibold text-ink">{value}</p>
      <p className="text-xs leading-4 text-[#8a8a96]">{hint}</p>
    </div>
  )
}

/** C23 — View details · Fan request (Side panel). */
function SidePanel({ onClose, children, footer, label }: { onClose: () => void; children: React.ReactNode; footer: React.ReactNode; label: string }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return createPortal(
    <div className="anim-fade fixed inset-0 z-40 bg-[#18171d]/[0.22]" onMouseDown={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onMouseDown={(e) => e.stopPropagation()}
        className="anim-slide absolute top-0 right-0 flex h-full w-[500px] flex-col gap-5 rounded-l-2xl bg-white p-7 font-geist shadow-[-8px_0_32px_rgba(0,0,0,0.16)]"
      >
        {children}
        <div className="flex-1" />
        <div className="flex items-center justify-end gap-2.5 border-t border-border-default pt-4">{footer}</div>
      </aside>
    </div>,
    document.body,
  )
}

function DetailRow({ icon, label, value, hint }: { icon: 'VideoCamera' | 'Phone' | 'Calendar' | 'Wallet'; label: string; value: string; hint?: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f5f6f9] text-text-primary">
        <Icon name={icon} size={15} />
      </span>
      <div className="flex flex-col gap-0.5">
        <span className="text-xs leading-4 text-text-secondary">{label}</span>
        <span className="text-sm leading-[18px] font-semibold text-ink">{value}</span>
        {hint && <span className="text-xs leading-[17px] text-[#8a8a96]">{hint}</span>}
      </div>
    </div>
  )
}

function RequestPanel({ req, onClose, onDecline, onAccept }: { req: Request; onClose: () => void; onDecline: () => void; onAccept: () => void }) {
  const first = req.name.split(' ')[0]
  return (
    <SidePanel
      label={`${req.name} request details`}
      onClose={onClose}
      footer={
        <>
          <Btn variant="danger-outline" size="md" onClick={onDecline}>
            Decline
          </Btn>
          <Btn size="md" onClick={onAccept}>
            Accept
          </Btn>
        </>
      }
    >
      <div className="flex gap-3.5">
        <Initial letter={req.initial} size={52} />
        <div className="flex flex-1 flex-col gap-1">
          <h2 className="text-[19px] leading-[25px] font-semibold text-ink">{req.name}</h2>
          <p className="text-[13px] leading-[17px] text-text-secondary">
            {req.handle} · {req.fanSince}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <Chip tone="grey">{req.meta}</Chip>
            <Chip tone="amber" icon="Clock">
              {req.respondIn}
            </Chip>
          </div>
        </div>
        <CloseX onClick={onClose} size={16} className="size-5 self-start" />
      </div>
      <div className="h-px bg-border-default" />
      <div className="flex flex-col gap-3.5">
        <DetailRow icon={req.kind === 'video' ? 'VideoCamera' : 'Phone'} label="Call" value={`${kindLabel(req.kind)} call · ${req.mins} min`} />
        <DetailRow
          icon="Calendar"
          label="When"
          value={`${req.when} IST`}
          hint={req.conflict ? '1 other request for this time — the first one you accept gets the slot' : undefined}
        />
        <DetailRow
          icon="Wallet"
          label="Payment"
          value={`${rupees(req.price)} paid`}
          hint={`Held safely until you accept. Refunded to ${first} automatically if you decline.`}
        />
      </div>
      <div className="flex flex-col gap-1.5 rounded-xl bg-[#f5f6f9] px-4 py-3.5">
        <p className="text-xs leading-4 font-semibold text-text-secondary">Message from {first}</p>
        <p className="text-sm leading-[21px] text-text-primary">{req.message}</p>
      </div>
    </SidePanel>
  )
}

function UpcomingPanel({ up, onClose }: { up: Upcoming; onClose: () => void }) {
  return (
    <SidePanel
      label={`${up.name} call details`}
      onClose={onClose}
      footer={
        <Btn variant="secondary" size="md" onClick={onClose}>
          Close
        </Btn>
      }
    >
      <div className="flex gap-3.5">
        <Initial letter={up.initial} size={52} />
        <div className="flex flex-1 flex-col gap-1">
          <h2 className="text-[19px] leading-[25px] font-semibold text-ink">{up.name}</h2>
          <div className="flex gap-1.5">
            <Chip tone="grey">Confirmed</Chip>
          </div>
        </div>
        <CloseX onClick={onClose} size={16} className="size-5 self-start" />
      </div>
      <div className="h-px bg-border-default" />
      <div className="flex flex-col gap-3.5">
        <DetailRow icon={up.kind === 'video' ? 'VideoCamera' : 'Phone'} label="Call" value={`${kindLabel(up.kind)} call · ${up.mins} min`} />
        <DetailRow icon="Calendar" label="When" value={`${up.dayLabel === 'TODAY' ? 'Today' : up.dayLabel[0] + up.dayLabel.slice(1).toLowerCase()}, Oct ${up.dayNum} · ${up.time} IST`} />
        <DetailRow icon="Wallet" label="Payment" value={`${rupees(up.price)} paid`} hint="Paid out to your wallet after the call." />
      </div>
    </SidePanel>
  )
}

const REASONS = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']

/** C36 — Decline · Fan (Modal). */
function DeclineModal({ req, onClose, onConfirm }: { req: Request; onClose: () => void; onConfirm: () => void }) {
  const first = req.name.split(' ')[0]
  const [reason, setReason] = useState(REASONS[0])
  const [msg, setMsg] = useState('')
  const [sendLink, setSendLink] = useState(true)
  const [busy, setBusy] = useState(false)
  const day = req.when.split(' · ')[0]
  const start = req.when.split(' · ')[1].split(' – ')[0]
  const startTime = start.includes('M') ? start : `${start} ${req.when.slice(-2)}`

  return (
    <Modal onClose={onClose} width={560} label={`Decline ${first}’s request`}>
      <div className="flex flex-col gap-[18px] p-7">
        <div className="flex items-center gap-3">
          <div className="flex flex-1 flex-col gap-[3px]">
            <h2 className="text-[19px] leading-[25px] font-semibold text-ink">Decline {first}’s request?</h2>
            <p className="text-[13px] leading-[17px] text-text-secondary">
              {day} · {startTime} · {kindLabel(req.kind)} · {req.mins} min · {rupees(req.price)}
            </p>
          </div>
          <CloseX onClick={onClose} />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-[13px] leading-[17px] font-semibold text-text-primary">Reason</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Reason">
            {REASONS.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={reason === r}
                onClick={() => setReason(r)}
                className={[
                  'rounded-full px-3 py-[7px] text-[13px] leading-[17px] font-medium transition-colors',
                  reason === r ? 'bg-ink text-white' : 'border border-border-default bg-white py-2 text-text-primary hover:bg-[#fafaf8]',
                ].join(' ')}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="decline-msg" className="flex gap-1.5 text-[13px] leading-[17px]">
            <span className="font-semibold text-text-primary">Message for {first}</span>
            <span className="text-[#8a8a96]">(optional)</span>
          </label>
          <p className="text-xs leading-[17px] text-text-secondary">{first} will see this. A short note on why helps.</p>
          <div className="flex flex-col gap-2.5 rounded-[10px] border-[1.5px] border-border-default px-3.5 pt-3 pb-2.5 focus-within:border-ink">
            <textarea
              id="decline-msg"
              autoFocus
              maxLength={300}
              rows={2}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
              className="resize-none text-sm leading-[21px] text-ink outline-none placeholder:text-[#a09fa8]"
            />
            <span className="self-end text-[11px] leading-[14px] text-[#8a8a96]">{msg.length} / 300</span>
          </div>
        </div>

        <div className="flex gap-2.5">
          <Checkbox size={18} checked={sendLink} onChange={setSendLink} label="Send my booking link" />
          <div className="flex flex-col gap-0.5">
            <p className="text-sm leading-[18px] font-medium text-ink">Send my booking link so {first} can pick another time</p>
            <p className="text-xs leading-4 text-text-secondary">They’ll see your open times for the next 30 days.</p>
          </div>
        </div>

        <p className="flex items-center gap-2 rounded-[10px] bg-[#f5f6f9] px-3 py-2.5 text-xs leading-[17px] text-text-primary">
          <Icon name="Wallet" size={14} />
          {first} gets {req.id === 'priya' ? 'her ' : ''}{rupees(req.price)} back automatically. The slot opens up for others.
        </p>

        <div className="flex justify-end gap-2.5">
          <Btn variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="danger"
            size="md"
            disabled={busy}
            onClick={() => {
              setBusy(true)
              setTimeout(onConfirm, 500)
            }}
          >
            {busy ? 'Declining…' : 'Decline request'}
          </Btn>
        </div>
      </div>
    </Modal>
  )
}

const PAST_CALLS = [
  { name: 'Ishaan Verma', when: 'Mon, Oct 5 · 6:00 PM', kind: 'video' as const, mins: 30, price: 1500 },
  { name: 'Sneha Patil', when: 'Sat, Oct 3 · 11:00 AM', kind: 'voice' as const, mins: 15, price: 800 },
  { name: 'Arjun Nair', when: 'Thu, Oct 1 · 7:30 PM', kind: 'video' as const, mins: 30, price: 1500 },
]

/** "Past calls" link: calls that already happened (not drawn in Figma, kept in the same style). */
function PastCallsModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal label="Past calls" width={480} onClose={onClose}>
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg leading-6 font-semibold text-ink">Past calls</h2>
          <CloseX onClick={onClose} />
        </div>
        <ul className="flex flex-col divide-y divide-border-default rounded-xl border border-border-default">
          {PAST_CALLS.map((c) => (
            <li key={c.name} className="flex items-center gap-3 px-4 py-3">
              <Initial letter={c.name[0]} size={32} />
              <span className="flex flex-1 flex-col">
                <span className="text-sm leading-5 font-semibold text-ink">{c.name}</span>
                <span className="text-xs leading-4 text-text-secondary">
                  {c.when} · {kindLabel(c.kind)} · {c.mins} min
                </span>
              </span>
              <span className="text-sm leading-5 font-semibold text-ink">{rupees(c.price)}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs leading-4 text-text-tertiary">Earnings from completed calls are paid out to your wallet.</p>
      </div>
    </Modal>
  )
}

/** AI agent banner "View all": the brand conversations the agent handled. */
function AgentModal({ onClose, onOpenBrands }: { onClose: () => void; onOpenBrands: () => void }) {
  const chats = [
    { brand: 'Zomato', note: 'Asked about a 30-min video call for a food collab. Shared your rates and booking link.' },
    { brand: 'Lenskart', note: 'Wants a barter collab for the new frames launch. Waiting for your reply.' },
  ]
  return (
    <Modal label="AI agent conversations" width={480} onClose={onClose}>
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg leading-6 font-semibold text-ink">
            <Icon name="Sparkle" size={18} /> Your AI agent
          </h2>
          <CloseX onClick={onClose} />
        </div>
        <ul className="flex flex-col gap-2">
          {chats.map((c) => (
            <li key={c.brand} className="flex flex-col gap-1 rounded-xl border border-border-default px-4 py-3">
              <span className="text-sm leading-5 font-semibold text-ink">{c.brand}</span>
              <span className="text-[13px] leading-[17px] text-text-secondary">{c.note}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-end gap-2">
          <Btn variant="secondary" onClick={onClose}>
            Close
          </Btn>
          <Btn onClick={onOpenBrands}>Open Brands &amp; Work</Btn>
        </div>
      </div>
    </Modal>
  )
}
