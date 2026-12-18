import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Btn, Checkbox, Modal } from '../../components/dashboard/kit'
import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { Icon } from '../../components/ui/Icon'
import {
  DEFAULT_RULES,
  RULE_OPTIONS,
  fmtBlock,
  fmtBlocks,
  formatRule,
  sameBlocks,
  useBookings,
  type Block,
  type Day,
  type Range,
  type Rules,
} from '../../lib/bookings'
import { UnavailableDaysModal } from './UnavailableDaysModal'

type Draft = { hours: Day[]; unavailable: Range[]; rules: Rules; timezone: string }

const TIMEZONES = ['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)', 'Asia/Singapore (SGT)']

/**
 * C5 — Availability & pricing · Availability tab, with
 * C25 add hours · C26/C26b copy hours · C27 unavailable days · C40/C40b save · C41/C42 unsaved changes.
 */
export function Availability() {
  const navigate = useNavigate()
  const { state, update, showToast } = useBookings()
  const saved = useMemo<Draft>(
    () => ({ hours: state.hours, unavailable: state.unavailable, rules: state.rules, timezone: state.timezone }),
    [state],
  )
  const [draft, setDraft] = useState<Draft>(saved)
  const [tab, setTab] = useState<'availability' | 'pricing'>('availability')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<{ day: number; index: number | null } | null>(null)
  const [copyFrom, setCopyFrom] = useState<number | null>(null)
  const [unavailableOpen, setUnavailableOpen] = useState(false)
  const [leaveTo, setLeaveTo] = useState<{ kind: 'route'; to: string } | { kind: 'tab' } | null>(null)

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)

  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const setDay = (i: number, patch: Partial<Day>) =>
    setDraft((d) => ({ ...d, hours: d.hours.map((day, j) => (j === i ? { ...day, ...patch } : day)) }))

  const save = async (after?: () => void) => {
    setSaving(true)
    setEditing(null)
    setCopyFrom(null)
    await new Promise((r) => setTimeout(r, 900))
    update({ hours: draft.hours, unavailable: draft.unavailable, rules: draft.rules, setupDone: true, timezone: draft.timezone })
    setSaving(false)
    showToast('Availability saved · Your booked calls stay as they are')
    after?.()
  }

  /** Guard navigation away from unsaved edits (C41). Returns true when navigation may continue. */
  const guard = (to: string) => {
    if (!dirty || saving) return true
    setLeaveTo({ kind: 'route', to })
    return false
  }

  return (
    <DashboardLayout mainClassName="pt-7 pr-10 pb-28 pl-[34px]" onNavigate={guard} floatingLink>
      <div className="flex flex-col gap-6">
        <button
          type="button"
          onClick={() => guard('/bookings') && navigate('/bookings')}
          className="flex items-center gap-1.5 self-start text-[13px] leading-[17px] font-medium text-text-secondary hover:text-ink"
        >
          <Icon name="ArrowLeft" size={14} />
          Bookings
        </button>

        <header className="flex items-center gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <h1 className="text-2xl leading-[31px] font-semibold text-ink">Availability &amp; pricing</h1>
            <p className="text-sm leading-[18px] text-text-secondary">Set when people can book you, and what your calls cost.</p>
          </div>
          <label className="relative flex items-center gap-2 rounded-[10px] border border-border-default bg-white px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-ink/15 hover:bg-[#fafaf8]">
            <Icon name="Globe" size={14} className="text-text-primary" />
            <span className="text-[13px] leading-[17px] font-medium text-text-primary">{draft.timezone}</span>
            <Icon name="CaretDown" size={12} className="text-text-primary" />
            <select
              aria-label="Timezone"
              value={draft.timezone}
              onChange={(e) => setDraft((d) => ({ ...d, timezone: e.target.value }))}
              className="absolute inset-0 cursor-pointer appearance-none opacity-0"
            >
              {TIMEZONES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <Btn size="md" disabled={!dirty && !saving} onClick={() => save()} className={saving ? 'bg-text-primary! text-white!' : ''}>
            {saving ? 'Saving…' : 'Save availability'}
          </Btn>
        </header>

        <div className="flex gap-1 self-start rounded-xl border border-border-default bg-white p-1" role="tablist">
          <TabButton active={tab === 'availability'} icon="Calendar" onClick={() => setTab('availability')}>
            Availability
          </TabButton>
          <TabButton
            active={tab === 'pricing'}
            icon="CurrencyCircleDollar"
            onClick={() => (tab === 'availability' && dirty ? setLeaveTo({ kind: 'tab' }) : setTab('pricing'))}
          >
            Pricing
          </TabButton>
        </div>

        {tab === 'availability' ? (
          <div className="flex items-start gap-6">
            {/* Weekly hours */}
            <section className="flex min-w-0 flex-1 flex-col gap-[18px] rounded-[14px] border border-border-default p-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-base leading-[21px] font-semibold text-ink">Weekly hours</h2>
                <p className="text-[13px] leading-[18px] text-text-secondary">
                  Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.
                </p>
              </div>
              <div className="flex flex-col">
                {draft.hours.map((day, i) => (
                  <div key={day.key}>
                    {i > 0 && <div className="h-px bg-border-default" />}
                    <DayRow
                      day={day}
                      editing={editing?.day === i ? editing.index : undefined}
                      copyOpen={copyFrom === i}
                      onToggle={(on) => setDay(i, on ? { on, blocks: day.blocks.length ? day.blocks : [{ start: 600, end: 1080 }] } : { on, blocks: [] })}
                      onAdd={() => {
                        setCopyFrom(null)
                        setEditing({ day: i, index: null })
                      }}
                      onEdit={(index) => {
                        setCopyFrom(null)
                        setEditing({ day: i, index })
                      }}
                      onCommit={(block, index) => {
                        const blocks = [...day.blocks]
                        if (index === null) blocks.push(block)
                        else blocks[index] = block
                        blocks.sort((a, b) => a.start - b.start)
                        setDay(i, { blocks, on: true })
                        setEditing(null)
                      }}
                      onRemove={(index) => {
                        const blocks = day.blocks.filter((_, j) => j !== index)
                        setDay(i, { blocks, on: blocks.length > 0 })
                        setEditing(null)
                      }}
                      onCancelEdit={() => setEditing(null)}
                      onCopy={() => {
                        setEditing(null)
                        setCopyFrom(copyFrom === i ? null : i)
                      }}
                      popover={
                        copyFrom === i ? (
                          <CopyHoursPopover
                            from={i}
                            hours={draft.hours}
                            onCancel={() => setCopyFrom(null)}
                            onCopy={(targets) => {
                              setDraft((d) => ({
                                ...d,
                                hours: d.hours.map((x, j) => (targets.includes(j) ? { ...x, on: true, blocks: d.hours[i].blocks.map((b) => ({ ...b })) } : x)),
                              }))
                              setCopyFrom(null)
                            }}
                          />
                        ) : null
                      }
                    />
                  </div>
                ))}
              </div>
              <p className="flex gap-2.5 rounded-[10px] bg-[#f5f6f9] px-3.5 py-3 text-xs leading-[18px] text-text-primary">
                <Icon name="Shield" size={14} className="mt-0.5 text-text-primary" />
                Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests
                expire after 48h or 2h before the call.
              </p>
            </section>

            {/* Right column */}
            <div className="flex w-[360px] shrink-0 flex-col gap-4">
              <section className="flex flex-col gap-3 rounded-[14px] border border-border-default p-5">
                <h2 className="text-[15px] leading-5 font-semibold text-ink">Unavailable days</h2>
                <p className="text-xs leading-4 text-text-secondary">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
                {draft.unavailable.map((r) => (
                  <UnavailableItem key={r.id} range={r} onRemove={() => setDraft((d) => ({ ...d, unavailable: d.unavailable.filter((x) => x.id !== r.id) }))} />
                ))}
                <Btn variant="secondary" className="w-full" onClick={() => setUnavailableOpen(true)}>
                  Add unavailable days
                </Btn>
              </section>

              <section className="flex flex-col gap-3.5 rounded-[14px] border border-border-default p-5">
                <h2 className="text-[15px] leading-5 font-semibold text-ink">Booking rules</h2>
                <p className="text-xs leading-4 text-text-secondary">Recommended settings — most creators keep these.</p>
                <RuleSelect label="Break between calls" field="breakMin" value={draft.rules.breakMin} onChange={(v) => setDraft((d) => ({ ...d, rules: { ...d.rules, breakMin: v } }))} />
                <RuleSelect label="Notice before a booking" field="noticeHours" value={draft.rules.noticeHours} onChange={(v) => setDraft((d) => ({ ...d, rules: { ...d.rules, noticeHours: v } }))} />
                <RuleSelect label="Book up to" field="aheadDays" value={draft.rules.aheadDays} onChange={(v) => setDraft((d) => ({ ...d, rules: { ...d.rules, aheadDays: v } }))} />
                <button
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, rules: DEFAULT_RULES }))}
                  className="self-start text-xs leading-4 font-semibold text-text-primary hover:text-ink"
                >
                  Reset to recommended
                </button>
              </section>

              <section className="flex flex-col gap-2.5 rounded-[14px] border border-border-default p-5">
                <h2 className="text-[15px] leading-5 font-semibold text-ink">Barter collaborations</h2>
                <p className="text-xs leading-4 text-text-secondary">
                  Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
                </p>
                <p className="flex items-center gap-2 text-[13px] leading-[17px] font-semibold text-ink">
                  <span className="size-2 shrink-0 rounded-full bg-ink" />
                  Available to you — under 10,000 Instagram followers
                </p>
                <p className="text-xs leading-4 text-text-secondary">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
              </section>
            </div>
          </div>
        ) : (
          <PricingTab />
        )}
      </div>

      {unavailableOpen && (
        <UnavailableDaysModal
          existing={draft.unavailable}
          onClose={() => setUnavailableOpen(false)}
          onAdd={(range) => {
            setDraft((d) => ({ ...d, unavailable: [...d.unavailable, range].sort((a, b) => a.start.localeCompare(b.start)) }))
            setUnavailableOpen(false)
          }}
        />
      )}

      {leaveTo && (
        <Modal onClose={() => setLeaveTo(null)} width={440} label="Save changes to availability?">
          <div className="flex flex-col gap-3.5 p-6">
            <h2 className="text-lg leading-[23px] font-semibold text-ink">Save changes to availability?</h2>
            <p className="text-sm leading-[21px] text-text-secondary">
              {leaveTo.kind === 'tab'
                ? 'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.'
                : 'You changed your weekly hours. If you leave now, these changes won’t be saved.'}
            </p>
            <div className="flex gap-2.5">
              <Btn
                variant="secondary"
                size="md"
                className="flex-1"
                onClick={() => {
                  setDraft(saved)
                  setLeaveTo(null)
                  if (leaveTo.kind === 'tab') setTab('pricing')
                  else navigate(leaveTo.to)
                }}
              >
                Discard
              </Btn>
              <Btn
                size="md"
                className="flex-1"
                onClick={() => {
                  const target = leaveTo
                  setLeaveTo(null)
                  save(() => (target.kind === 'tab' ? setTab('pricing') : navigate(target.to)))
                }}
              >
                {leaveTo.kind === 'tab' ? 'Save availability' : 'Save and leave'}
              </Btn>
            </div>
            <button type="button" onClick={() => setLeaveTo(null)} className="text-center text-[13px] leading-[17px] font-semibold text-text-primary hover:text-ink">
              {leaveTo.kind === 'tab' ? 'Stay on Availability' : 'Keep editing'}
            </button>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  )
}

function TabButton({ active, icon, onClick, children }: { active: boolean; icon: 'Calendar' | 'CurrencyCircleDollar'; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={[
        'flex items-center gap-2 rounded-[9px] px-[18px] py-[9px] text-sm leading-[18px] transition-colors',
        active ? 'bg-ink font-semibold text-white' : 'font-medium text-text-secondary hover:text-ink',
      ].join(' ')}
    >
      <Icon name={icon} size={15} />
      {children}
    </button>
  )
}

/* ---------------- Day row + inline editor (C25) ---------------- */

function DayRow({
  day,
  editing,
  copyOpen,
  onToggle,
  onAdd,
  onEdit,
  onCommit,
  onRemove,
  onCancelEdit,
  onCopy,
  popover,
}: {
  day: Day
  editing: number | null | undefined
  copyOpen: boolean
  onToggle: (on: boolean) => void
  onAdd: () => void
  onEdit: (index: number) => void
  onCommit: (b: Block, index: number | null) => void
  onRemove: (index: number) => void
  onCancelEdit: () => void
  onCopy: () => void
  popover: React.ReactNode
}) {
  const isEditing = editing !== undefined
  const others = editing === null || editing === undefined ? day.blocks : day.blocks.filter((_, j) => j !== editing)
  return (
    <div className="relative flex items-center gap-4 py-3">
      <Checkbox checked={day.on} onChange={onToggle} label={`${day.label} available`} />
      <span className={['w-[100px] shrink-0 text-sm leading-[18px]', day.on ? 'font-semibold text-ink' : 'font-medium text-[#8a8a96]'].join(' ')}>{day.label}</span>
      <div className={['flex flex-1 flex-wrap items-center gap-2', day.on || isEditing ? 'min-h-[33px]' : ''].join(' ')}>
        {!day.on && !isEditing && <span className="text-[13px] leading-[17px] text-[#8a8a96]">Unavailable</span>}
        {day.blocks.map((b, j) =>
          editing === j ? null : (
            <button
              key={`${b.start}-${b.end}`}
              type="button"
              onClick={() => onEdit(j)}
              title="Edit hours"
              className="rounded-lg border border-[#d8d5cf] bg-white px-3 py-[7px] text-[13px] leading-[17px] font-medium text-ink hover:border-text-tertiary"
            >
              {fmtBlock(b)}
            </button>
          ),
        )}
        {isEditing ? (
          <BlockEditor
            key={String(editing)}
            initial={editing === null ? suggestBlock(day.blocks) : day.blocks[editing]}
            others={others}
            isNew={editing === null}
            onCommit={(b) => onCommit(b, editing)}
            onCancel={() => (editing === null ? onCancelEdit() : onRemove(editing))}
            onDismiss={onCancelEdit}
          />
        ) : (
          day.on && (
            <button
              type="button"
              aria-label={`Add hours to ${day.label}`}
              onClick={onAdd}
              className="flex size-[30px] items-center justify-center rounded-lg border border-border-default text-base leading-[21px] font-medium text-text-primary hover:bg-[#f5f6f9]"
            >
              +
            </button>
          )
        )}
      </div>
      <button
        type="button"
        onClick={onCopy}
        disabled={!day.on}
        aria-expanded={copyOpen}
        className={['w-[30px] shrink-0 text-xs leading-4 font-medium disabled:cursor-default', copyOpen ? 'font-semibold text-ink' : 'text-[#8a8a96] hover:text-ink disabled:hover:text-[#8a8a96]'].join(' ')}
      >
        Copy
      </button>
      {popover}
    </div>
  )
}

function suggestBlock(blocks: Block[]): Block {
  const lastEnd = blocks.length ? Math.max(...blocks.map((b) => b.end)) : 540
  const start = Math.min(lastEnd + (blocks.length ? 60 : 60), 22 * 60)
  return { start, end: Math.min(start + 120, 23 * 60 + 30) }
}

const SLOTS = Array.from({ length: 48 }, (_, i) => i * 30)
const fmt = (m: number) => {
  const hh = Math.floor(m / 60)
  return `${hh % 12 === 0 ? 12 : hh % 12}:${String(m % 60).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`
}

function BlockEditor({
  initial,
  others,
  isNew,
  onCommit,
  onCancel,
  onDismiss,
}: {
  initial: Block
  others: Block[]
  isNew: boolean
  onCommit: (b: Block) => void
  onCancel: () => void
  onDismiss: () => void
}) {
  const [start, setStart] = useState(initial.start)
  const [end, setEnd] = useState(initial.end)
  const [open, setOpen] = useState<'start' | 'end' | null>('start')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (open) setOpen(null)
      else onDismiss()
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onDismiss])

  // a block's end time counts as taken too (Figma C25 greys out 6:00 PM next to a 3–6 PM block)
  const inUse = (m: number) => others.some((b) => m >= b.start && m <= b.end)
  const overlaps = (s: number, e: number) => others.some((b) => s < b.end && e > b.start)
  const valid = end > start && !overlaps(start, end)

  return (
    <div ref={ref} className="relative flex basis-full">
      <div className="flex items-center gap-1.5 rounded-[10px] bg-[#f3f2f0] px-1.5 py-1">
        <TimeSelect value={start} active={open === 'start'} onClick={() => setOpen(open === 'start' ? null : 'start')} label="Start time" />
        <span className="text-[13px] leading-[17px] text-text-secondary">–</span>
        <TimeSelect value={end} active={open === 'end'} onClick={() => setOpen(open === 'end' ? null : 'end')} label="End time" />
        <button
          type="button"
          aria-label="Save hours"
          disabled={!valid}
          onClick={() => onCommit({ start, end })}
          className="flex size-7 items-center justify-center rounded-lg bg-ink text-white disabled:opacity-40"
        >
          <Icon name="Check" size={14} />
        </button>
        <button
          type="button"
          aria-label={isNew ? 'Cancel' : 'Remove these hours'}
          title={isNew ? 'Cancel' : 'Remove these hours'}
          onClick={onCancel}
          className="flex size-7 items-center justify-center rounded-lg border border-[#e6e3de] text-text-secondary hover:bg-white"
        >
          <Icon name="X" size={10} />
        </button>
      </div>
      {!valid && <span className="ml-3 self-center text-xs leading-4 text-[#d94848]">{end <= start ? 'End time must be after start.' : 'Overlaps your other hours.'}</span>}

      {open && (
        <div
          role="listbox"
          className="anim-pop absolute top-[calc(100%+41px)] z-20 flex max-h-[247px] w-[190px] flex-col gap-0.5 overflow-hidden rounded-[10px] border border-[#e6e3de] bg-white px-1.5 pt-1.5 pb-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.14)]"
          style={{ left: open === 'start' ? 6 : 118 }}
        >
          <TimeOptions
            value={open === 'start' ? start : end}
            isDisabled={(m) => (open === 'start' ? inUse(m) : m <= start || overlaps(start, m))}
            options={open === 'start' ? SLOTS : [...SLOTS.slice(1), 1440 - 1]}
            onPick={(m) => {
              if (open === 'start') {
                setStart(m)
                if (end <= m) setEnd(Math.min(m + 60, 1439))
                setOpen('end')
              } else {
                setEnd(m)
                setOpen(null)
              }
            }}
          />
          <div className="mt-0.5 h-px shrink-0 bg-[#e6e3de]" />
          <p className="pt-0.5 text-[11px] leading-[14px] text-[#8a8a96]">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  )
}

function TimeSelect({ value, active, onClick, label }: { value: number; active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="listbox"
      aria-expanded={active}
      onClick={onClick}
      className={[
        'flex w-[92px] items-center justify-between gap-1.5 rounded-lg bg-white px-2.5 py-[7px] text-[13px] leading-[17px] font-medium text-ink',
        active ? 'border-[1.5px] border-ink py-[6.5px] pl-[9.5px]' : 'border border-[#e6e3de]',
      ].join(' ')}
    >
      {value === 1439 ? '11:59 PM' : fmt(value)}
      <Icon name="CaretDown" size={11} />
    </button>
  )
}

function TimeOptions({ value, options, isDisabled, onPick }: { value: number; options: number[]; isDisabled: (m: number) => boolean; onPick: (m: number) => void }) {
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // show the selected time as the third row, like the Figma list
    const list = listRef.current
    const el = list?.querySelector('[aria-selected="true"]') as HTMLElement | null
    if (el && list) list.scrollTop = el.offsetTop - list.offsetTop - 2 * 33
  }, [])
  return (
    <div ref={listRef} className="flex flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]" style={{ maxHeight: 196 }}>
      {options.map((m) => {
        const disabled = isDisabled(m)
        const selected = m === value
        return (
          <button
            key={m}
            type="button"
            role="option"
            aria-selected={selected}
            disabled={disabled}
            onClick={() => onPick(m)}
            className={[
              'flex h-[31px] shrink-0 items-center justify-between rounded-md px-2.5 text-left text-[13px] leading-[17px]',
              selected ? 'bg-[#f3f2f0] font-semibold text-ink' : disabled ? 'cursor-not-allowed text-[#bebdc4]' : 'text-ink hover:bg-[#f7f6f4]',
            ].join(' ')}
          >
            {m === 1439 ? '11:59 PM' : fmt(m)}
            {selected && <Icon name="Check" size={12} />}
            {disabled && !selected && <span className="text-[10px] leading-[13px] font-medium">In use</span>}
          </button>
        )
      })}
    </div>
  )
}

/* ---------------- Copy hours popover (C26 / C26b) ---------------- */

const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function CopyHoursPopover({ from, hours, onCancel, onCopy }: { from: number; hours: Day[]; onCancel: () => void; onCopy: (targets: number[]) => void }) {
  const src = hours[from]
  const same = hours.map((d, i) => i !== from && d.on && sameBlocks(d.blocks, src.blocks))
  const [picked, setPicked] = useState<number[]>(() => {
    const weekdays = [0, 1, 2, 3, 4].filter((i) => i !== from && !same[i])
    if (weekdays.length) return weekdays
    return hours.map((d, i) => (i !== from && d.on && !same[i] ? i : -1)).filter((i) => i >= 0)
  })
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (ref.current && !ref.current.contains(t) && !t.closest('[aria-expanded="true"]')) onCancel()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [onCancel])

  const sameNames = same.map((s, i) => (s ? SHORT[i] : '')).filter(Boolean)
  const sameText = sameNames.length > 1 ? `${sameNames.slice(0, -1).join(', ')} and ${sameNames.at(-1)}` : sameNames[0]
  const n = picked.length

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`Copy ${src.label}’s hours`}
      className="anim-pop absolute top-[calc(100%+26px)] right-0 z-20 flex w-[280px] flex-col gap-2.5 rounded-xl border border-[#e6e3de] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
    >
      <p className="text-sm leading-[18px] font-semibold text-ink">Copy {src.label}’s hours to</p>
      <p className="text-xs leading-4 text-text-secondary">{fmtBlocks(src.blocks)}</p>
      {sameNames.length > 0 && (
        <p className="rounded-lg bg-[#f3f2f0] px-2.5 py-2 text-xs leading-4 text-text-primary">
          {sameText} already {sameNames.length > 1 ? 'have' : 'has'} these hours — nothing to copy there.
        </p>
      )}
      {hours.map((d, i) =>
        i === from ? null : (
          <div key={d.key} className="flex h-[26px] items-center gap-2.5">
            <Checkbox
              size={18}
              disabled={same[i]}
              checked={picked.includes(i)}
              label={d.label}
              onChange={(v) => setPicked((p) => (v ? [...p, i].sort() : p.filter((x) => x !== i)))}
            />
            <span className={['flex-1 text-[13px] leading-[17px] font-medium', same[i] ? 'text-[#8a8a96]' : 'text-text-primary'].join(' ')}>{d.label}</span>
            {same[i] ? (
              <span className="text-[11px] leading-[14px] font-medium text-[#8a8a96]">Same hours</span>
            ) : (
              !d.on && <span className="text-[11px] leading-[14px] font-medium text-[#8a8a96]">Turns it on</span>
            )}
          </div>
        ),
      )}
      <p className="text-[11px] leading-[14px] text-[#8a8a96]">Replaces the hours on the days you pick.</p>
      <div className="flex justify-end gap-2">
        <Btn variant="secondary" onClick={onCancel} className="border-[#e6e3de]">
          Cancel
        </Btn>
        <Btn disabled={n === 0} onClick={() => onCopy(picked)}>
          {n === 1 ? `Copy to ${hours[picked[0]].label}` : `Copy to ${n} days`}
        </Btn>
      </div>
    </div>
  )
}

/* ---------------- Right column bits ---------------- */

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

function UnavailableItem({ range, onRemove }: { range: Range; onRemove: () => void }) {
  const s = new Date(range.start + 'T00:00')
  const e = new Date(range.end + 'T00:00')
  const days = s.getMonth() === e.getMonth() ? (s.getDate() === e.getDate() ? `${s.getDate()}` : `${s.getDate()}–${e.getDate()}`) : `${s.getDate()}–${e.getDate()}`
  return (
    <div className="flex items-center gap-3 rounded-[10px] bg-[#f5f6f9] px-3 py-2.5">
      <div className="flex w-11 shrink-0 flex-col items-center">
        <span className="text-[10px] leading-[13px] font-semibold text-[#8a8a96]">{MONTHS[s.getMonth()]}</span>
        <span className="text-[15px] leading-5 font-semibold whitespace-nowrap text-ink">{days}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] leading-[17px] font-semibold text-ink">{range.note || 'Unavailable'}</span>
        <span className="text-xs leading-4 text-text-secondary">Unavailable all day</span>
      </div>
      <button type="button" aria-label={`Remove ${range.note || 'unavailable days'}`} onClick={onRemove} className="flex size-6 items-center justify-center rounded text-[#8a8a96] hover:text-ink">
        <Icon name="X" size={11} />
      </button>
    </div>
  )
}

function RuleSelect({ label, field, value, onChange }: { label: string; field: keyof typeof RULE_OPTIONS; value: number; onChange: (v: number) => void }) {
  const id = `rule-${field}`
  return (
    <div className="flex items-center gap-2.5">
      <label htmlFor={id} className="flex-1 text-[13px] leading-[17px] font-medium text-text-primary">
        {label}
      </label>
      <span className="relative flex items-center gap-1.5 rounded-lg bg-[#f5f6f9] px-2.5 py-[7px] focus-within:ring-2 focus-within:ring-ink/15 hover:bg-[#eceef3]">
        <span className="text-[13px] leading-[17px] font-medium text-ink">{formatRule[field](value)}</span>
        <Icon name="CaretDown" size={11} className="text-text-secondary" />
        <select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))} className="absolute inset-0 cursor-pointer appearance-none opacity-0">
          {RULE_OPTIONS[field].map((o) => (
            <option key={o} value={o}>
              {formatRule[field](o)}
            </option>
          ))}
        </select>
      </span>
    </div>
  )
}

/** Pricing tab — not designed in Figma; kept minimal in the same visual language. */
function PricingTab() {
  const { state, update, showToast } = useBookings()
  const [video, setVideo] = useState(String(state.prices.video))
  const [voice, setVoice] = useState(String(state.prices.voice))
  const [saving, setSaving] = useState(false)
  const invalid = (v: string) => !v || Number(v) < 100 || Number(v) > 100000
  const changed = Number(video) !== state.prices.video || Number(voice) !== state.prices.voice
  const canSave = changed && !invalid(video) && !invalid(voice) && !saving

  return (
    <section className="flex max-w-[716px] flex-col gap-[18px] rounded-[14px] border border-border-default p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-base leading-[21px] font-semibold text-ink">Call prices</h2>
        <p className="text-[13px] leading-[18px] text-text-secondary">What fans pay for a 1:1 call. Brand calls are priced per collab.</p>
      </div>
      {[
        { label: 'Video call · 30 min', icon: 'VideoCamera' as const, v: video, set: setVideo },
        { label: 'Voice call · 15 min', icon: 'Phone' as const, v: voice, set: setVoice },
      ].map((r) => (
        <div key={r.label} className="flex flex-col gap-1.5 border-t border-border-default pt-3.5">
          <label className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#f5f6f9] text-text-primary">
              <Icon name={r.icon} size={15} />
            </span>
            <span className="flex-1 text-sm font-semibold text-ink">{r.label}</span>
            <span
              className={[
                'flex items-center gap-1 rounded-lg border px-3 py-[7px] text-[13px] font-medium text-ink',
                invalid(r.v) ? 'border-[#d94848]' : 'border-[#d8d5cf]',
              ].join(' ')}
            >
              ₹
              <input
                inputMode="numeric"
                aria-label={`${r.label} price`}
                aria-invalid={invalid(r.v)}
                value={r.v}
                onChange={(e) => r.set(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-16 outline-none"
              />
            </span>
          </label>
          {invalid(r.v) && <p className="text-right text-xs leading-4 text-[#be2828]">Enter a price between ₹100 and ₹1,00,000</p>}
        </div>
      ))}
      <div className="flex justify-end gap-2 border-t border-border-default pt-3.5">
        <Btn
          variant="secondary"
          disabled={!changed || saving}
          onClick={() => {
            setVideo(String(state.prices.video))
            setVoice(String(state.prices.voice))
          }}
        >
          Reset
        </Btn>
        <Btn
          disabled={!canSave}
          onClick={async () => {
            setSaving(true)
            await new Promise((r) => setTimeout(r, 600))
            update({ prices: { video: Number(video), voice: Number(voice) } })
            setSaving(false)
            showToast('Prices saved · New bookings use these prices')
          }}
        >
          {saving ? 'Saving…' : 'Save prices'}
        </Btn>
      </div>
    </section>
  )
}
