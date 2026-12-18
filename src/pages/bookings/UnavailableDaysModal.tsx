import { useMemo, useState } from 'react'
import { Btn, CloseX, Modal } from '../../components/dashboard/kit'
import { Icon } from '../../components/ui/Icon'
import { BOOKED_CALLS, type Range } from '../../lib/bookings'

/** The mock "today" the Figma calendar is drawn against (Oct 1–11, 2026 are in the past). */
const TODAY = '2026-10-12'
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const parse = (s: string) => new Date(s + 'T00:00')
const label = (s: string) => {
  const d = parse(s)
  return `${DOW[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`
}
const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000) + 1

/** C27 — Availability: Add unavailable days (Modal). */
export function UnavailableDaysModal({ existing, onClose, onAdd }: { existing: Range[]; onClose: () => void; onAdd: (r: Range) => void }) {
  const [view, setView] = useState({ y: 2026, m: 9 })
  const [start, setStart] = useState<string | null>(null)
  const [end, setEnd] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const isBlocked = (d: string) => existing.some((r) => d >= r.start && d <= r.end)
  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1)
    const lead = (first.getDay() + 6) % 7
    const count = new Date(view.y, view.m + 1, 0).getDate()
    const out: (string | null)[] = Array(lead).fill(null)
    for (let d = 1; d <= count; d++) out.push(iso(view.y, view.m, d))
    while (out.length % 7) out.push(null)
    return out
  }, [view])

  const lo = start && end ? (start < end ? start : end) : start
  const hi = start && end ? (start < end ? end : start) : start

  const pick = (d: string) => {
    if (!start || end) {
      setStart(d)
      setEnd(null)
    } else {
      // don't let a range swallow already-unavailable days
      const a = d < start ? d : start
      const b = d < start ? start : d
      if (existing.some((r) => r.start <= b && r.end >= a)) {
        setStart(d)
        return
      }
      setEnd(d)
    }
  }

  const affected = lo && hi ? BOOKED_CALLS.filter((c) => c.date >= lo && c.date <= hi) : []
  const monthRanges = existing.filter((r) => parse(r.start).getMonth() === view.m && parse(r.start).getFullYear() === view.y)
  const shift = (delta: number) =>
    setView((v) => {
      const m = v.m + delta
      return { y: v.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 }
    })
  const canGoBack = view.y > 2026 || view.m > 9

  return (
    <Modal onClose={onClose} width={560} label="Add unavailable days" top={60}>
      <div className="flex flex-col gap-[18px] p-7">
        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <h2 className="text-xl leading-[26px] font-semibold text-ink">Add unavailable days</h2>
            <p className="text-[13px] leading-[17px] text-text-secondary">Pick the days you’re not available. No one can book you on these days.</p>
          </div>
          <CloseX onClick={onClose} className="size-5" />
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-[#e6e3de] p-4">
          <div className="flex items-center">
            <button type="button" aria-label="Previous month" disabled={!canGoBack} onClick={() => shift(-1)} className="rounded text-text-secondary hover:text-ink disabled:opacity-30">
              <Icon name="CaretLeft" size={14} />
            </button>
            <p className="flex-1 text-center text-sm leading-[18px] font-semibold text-ink" aria-live="polite">
              {MONTH_NAMES[view.m]} {view.y}
            </p>
            <button type="button" aria-label="Next month" onClick={() => shift(1)} className="rounded text-text-secondary hover:text-ink">
              <Icon name="CaretRight" size={14} />
            </button>
          </div>
          <div className="grid grid-cols-7">
            {WEEKDAYS.map((w) => (
              <span key={w} className="flex h-6 items-center justify-center text-[11px] leading-[14px] font-medium text-[#8a8a96]">
                {w}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1.5" role="grid">
            {cells.map((d, i) => {
              if (!d) return <span key={i} className="h-9" />
              const past = d < TODAY
              const blocked = isBlocked(d)
              const inRange = lo && hi ? d >= lo && d <= hi : d === start
              const isEdge = d === lo || d === hi
              const day = Number(d.slice(-2))
              return (
                <button
                  key={d}
                  type="button"
                  disabled={past || blocked}
                  aria-pressed={!!inRange}
                  aria-label={`${label(d)}${blocked ? ', already unavailable' : ''}`}
                  onClick={() => pick(d)}
                  className={[
                    'flex h-9 items-center justify-center text-[13px] leading-[17px] transition-colors',
                    past ? 'text-[#bebdc4]' : blocked ? 'text-[#8a8a96]' : 'text-ink',
                    inRange && isEdge ? 'bg-ink font-semibold text-white' : inRange ? 'bg-border-default font-semibold' : !past && !blocked ? 'rounded-lg hover:bg-[#f3f2f0]' : '',
                    inRange && d === lo ? 'rounded-l-lg' : '',
                    inRange && d === hi ? 'rounded-r-lg' : '',
                  ].join(' ')}
                >
                  {day}
                </button>
              )
            })}
          </div>
          {monthRanges.map((r) => (
            <p key={r.id} className="text-[11px] leading-[14px] text-[#8a8a96]">
              {SHORT_MONTHS[parse(r.start).getMonth()]} {parse(r.start).getDate()}–{parse(r.end).getDate()} is already unavailable ({r.note || 'Unavailable'})
            </p>
          ))}
        </div>

        {lo && hi && (
          <p className="flex items-center gap-2 rounded-[10px] bg-[#f3f2f0] px-3 py-2.5 text-[13px] leading-[17px] font-semibold text-ink">
            <Icon name="Calendar" size={14} />
            {lo === hi ? label(lo) : `${label(lo)} – ${label(hi)}`} · {daysBetween(lo, hi)} {daysBetween(lo, hi) === 1 ? 'day' : 'days'} unavailable
          </p>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="unavail-note" className="text-xs leading-4 font-semibold text-text-primary">
            Note for yourself (optional)
          </label>
          <input
            id="unavail-note"
            value={note}
            maxLength={40}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Goa shoot"
            className="h-10 rounded-[10px] border border-[#e6e3de] px-3 text-sm leading-[18px] text-ink outline-none placeholder:text-[#a09fa8] focus:border-ink"
          />
        </div>

        {affected.length > 0 && (
          <div className="flex flex-col gap-2.5 rounded-xl bg-[#fff4e5] px-4 py-3.5" role="alert">
            <p className="flex items-center gap-2 text-[13px] leading-[17px] font-semibold text-[#b06810]">
              <Icon name="Warning" size={14} />
              {affected.length} booked {affected.length === 1 ? 'call falls' : 'calls fall'} on these days
            </p>
            {affected.map((c) => (
              <p key={c.name} className="flex items-center gap-2">
                <span className="text-[13px] leading-[17px] font-semibold text-ink">{c.name}</span>
                <span className="text-xs leading-4 text-text-secondary">{c.label}</span>
              </p>
            ))}
            <p className="text-[13px] leading-[19px] text-[#b06810]">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2.5">
          <Btn variant="secondary" size="md" onClick={onClose} className="border-[#e6e3de]">
            Cancel
          </Btn>
          <Btn
            size="md"
            disabled={!lo}
            onClick={() => lo && onAdd({ id: `${lo}-${Date.now()}`, start: lo, end: hi ?? lo, note: note.trim() })}
          >
            Add unavailable days
          </Btn>
        </div>
      </div>
    </Modal>
  )
}
