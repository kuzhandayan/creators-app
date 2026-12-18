/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/**
 * Mock bookings "backend". Everything lives in sessionStorage so the flow survives reloads
 * but starts fresh in a new tab. Data mirrors the Figma frames (C0–C51b).
 */

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
export type Block = { start: number; end: number } // minutes from midnight
export type Day = { key: DayKey; label: string; on: boolean; blocks: Block[] }
export type Range = { id: string; start: string; end: string; note: string } // ISO dates, inclusive
export type Rules = { breakMin: number; noticeHours: number; aheadDays: number }
export type CallKind = 'video' | 'voice'

export type Request = {
  id: string
  name: string
  initial: string
  photo?: string
  handle: string
  meta: string // e.g. "First-time booking"
  fanSince: string
  kind: CallKind
  mins: number
  price: number
  when: string // "Thu, Oct 8 · 4:00 – 4:30 PM"
  respondIn: string
  conflict?: boolean
  message: string
}

export type Upcoming = {
  id: string
  name: string
  initial: string
  photo?: string
  dayLabel: string // TODAY / WED / SAT
  dayNum: string
  time: string
  kind: CallKind
  mins: number
  price: number
  today?: boolean
}

export type CallPhase = 'scheduled' | 'soon' | 'live'

export const DAY_LABELS: Record<DayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
}

const h = (hh: number, mm = 0) => hh * 60 + mm

export const DEFAULT_HOURS: Day[] = [
  { key: 'mon', label: 'Monday', on: true, blocks: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
  { key: 'tue', label: 'Tuesday', on: true, blocks: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
  { key: 'wed', label: 'Wednesday', on: true, blocks: [{ start: h(10), end: h(18) }] },
  { key: 'thu', label: 'Thursday', on: true, blocks: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
  { key: 'fri', label: 'Friday', on: true, blocks: [{ start: h(10), end: h(16) }] },
  { key: 'sat', label: 'Saturday', on: true, blocks: [{ start: h(11), end: h(14) }] },
  { key: 'sun', label: 'Sunday', on: false, blocks: [] },
]

export const DEFAULT_RULES: Rules = { breakMin: 15, noticeHours: 24, aheadDays: 30 }

export const RULE_OPTIONS = {
  breakMin: [0, 5, 10, 15, 30],
  noticeHours: [2, 6, 12, 24, 48],
  aheadDays: [7, 14, 30, 60, 90],
}

export const formatRule = {
  breakMin: (v: number) => (v === 0 ? 'No break' : `${v} min`),
  noticeHours: (v: number) => `${v} hours`,
  aheadDays: (v: number) => `${v} days ahead`,
}

const REQUESTS: Request[] = [
  {
    id: 'priya',
    name: 'Priya Sharma',
    initial: 'P',
    photo: '/figma/av-priya.png',
    handle: '@priya.wellness',
    meta: 'First-time booking',
    fanSince: 'Fan since Aug 2026',
    kind: 'video',
    mins: 30,
    price: 1500,
    when: 'Thu, Oct 8 · 4:00 – 4:30 PM',
    respondIn: 'Respond in 22h',
    conflict: true,
    message: '“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”',
  },
  {
    id: 'rohan',
    name: 'Rohan Mehta',
    initial: 'R',
    photo: '/figma/av-rohan.png',
    handle: '@rohan.lifts',
    meta: 'Booked 2 calls before',
    fanSince: 'Fan since Mar 2026',
    kind: 'voice',
    mins: 15,
    price: 800,
    when: 'Fri, Oct 9 · 11:00 – 11:15 AM',
    respondIn: 'Respond in 40h',
    message: '“Quick fitness Q&A, following up on your last reel.”',
  },
]

const UPCOMING: Upcoming[] = [
  { id: 'kabir', name: 'Kabir Singh', initial: 'K', photo: '/figma/av-kabir.png', dayLabel: 'TODAY', dayNum: '5', time: '4:00 – 4:30 PM', kind: 'video', mins: 30, price: 1500, today: true },
  { id: 'ananya', name: 'Ananya Rao', initial: 'A', photo: '/figma/av-ananya.png', dayLabel: 'WED', dayNum: '7', time: '6:00 – 6:15 PM', kind: 'voice', mins: 15, price: 800 },
  { id: 'meera', name: 'Meera Iyer', initial: 'M', photo: '/figma/av-meera.png', dayLabel: 'SAT', dayNum: '10', time: '12:00 – 12:30 PM', kind: 'video', mins: 30, price: 1500 },
]

/** Calls already booked inside October — used by the "Add unavailable days" warning (C27). */
export const BOOKED_CALLS = [
  { name: 'Ananya Rao', date: '2026-10-21', label: 'Wed, Oct 21 · 6:00 PM · Voice' },
  { name: 'Mamaearth', date: '2026-10-22', label: 'Thu, Oct 22 · 2:00 PM · Video' },
]

export type BookingsState = {
  setupDone: boolean
  hours: Day[]
  unavailable: Range[]
  rules: Rules
  requests: Request[]
  upcoming: Upcoming[]
  declinedOnce: boolean
  timezone: string
  prices: { video: number; voice: number }
}

const fresh = (setupDone: boolean): BookingsState => ({
  setupDone,
  hours: DEFAULT_HOURS,
  unavailable: [{ id: 'travel', start: '2026-10-15', end: '2026-10-18', note: 'Travelling' }],
  rules: DEFAULT_RULES,
  requests: REQUESTS,
  upcoming: UPCOMING,
  declinedOnce: false,
  timezone: 'Asia/Kolkata (IST)',
  prices: { video: 1500, voice: 800 },
})

const KEY = 'creators-app/bookings'

function load(): BookingsState {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) return { ...fresh(false), ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return fresh(false)
}


export type Toast = { id: number; text: string; tone: 'success' | 'dark'; undo?: () => void }

type Ctx = {
  state: BookingsState
  update: (patch: Partial<BookingsState> | ((s: BookingsState) => Partial<BookingsState>)) => void
  toast: Toast | null
  showToast: (text: string, opts?: { tone?: Toast['tone']; undo?: () => void }) => void
  hideToast: () => void
  callPhase: CallPhase
  setCallPhase: (p: CallPhase) => void
  /** Called by the sign-in flow: registered creators land on a set-up Bookings page (C1),
   *  new creators see the first-time intro (C0). */
  reset: (setupDone: boolean) => void
  /** The call room dialog opened by any "Join" button. */
  activeCall: ActiveCall | null
  joinCall: (call: ActiveCall) => void
  leaveCall: () => void
}

export type ActiveCall = { name: string; kind: CallKind; mins: number }

const BookingsContext = createContext<Ctx | null>(null)

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BookingsState>(load)
  const [toast, setToast] = useState<Toast | null>(null)
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null)
  const [callPhase, setCallPhase] = useState<CallPhase>(() => {
    const q = new URLSearchParams(location.search).get('call')
    return q === 'soon' || q === 'live' ? q : ((sessionStorage.getItem(KEY + '/call') as CallPhase) ?? 'scheduled')
  })

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify(state))
  }, [state])
  useEffect(() => {
    sessionStorage.setItem(KEY + '/call', callPhase)
  }, [callPhase])

  const update = useCallback<Ctx['update']>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }))
  }, [])

  const showToast = useCallback<Ctx['showToast']>((text, opts) => {
    setToast({ id: Date.now(), text, tone: opts?.tone ?? 'success', undo: opts?.undo })
  }, [])
  const hideToast = useCallback(() => setToast(null), [])
  const reset = useCallback((setupDone: boolean) => {
    setState(fresh(setupDone))
    setCallPhase('scheduled')
    setActiveCall(null)
  }, [])
  const joinCall = useCallback((call: ActiveCall) => setActiveCall(call), [])
  const leaveCall = useCallback(() => setActiveCall(null), [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast((cur) => (cur?.id === toast.id ? null : cur)), toast.undo ? 6000 : 3500)
    return () => clearTimeout(t)
  }, [toast])

  const value = useMemo(
    () => ({ state, update, toast, showToast, hideToast, callPhase, setCallPhase, reset, activeCall, joinCall, leaveCall }),
    [state, update, toast, showToast, hideToast, callPhase, reset, activeCall, joinCall, leaveCall],
  )
  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>
}

export function useBookings() {
  const ctx = useContext(BookingsContext)
  if (!ctx) throw new Error('useBookings must be used inside <BookingsProvider>')
  return ctx
}

/* ---------- time helpers ---------- */

export function fmtTime(min: number, withMeridiem = true) {
  const hh = Math.floor(min / 60) % 24
  const mm = min % 60
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  const base = `${h12}:${String(mm).padStart(2, '0')}`
  return withMeridiem ? `${base} ${hh < 12 ? 'AM' : 'PM'}` : base
}

/** "10:00 AM – 1:00 PM", or "3:00 – 6:00 PM" when both ends share AM/PM (as in Figma). */
export function fmtBlock(b: Block) {
  const sameHalf = b.start < 720 === b.end < 720
  return `${fmtTime(b.start, !sameHalf)} – ${fmtTime(b.end)}`
}

export const fmtBlocks = (bs: Block[]) => bs.map(fmtBlock).join(', ')
export const sameBlocks = (a: Block[], b: Block[]) =>
  a.length === b.length && a.every((x, i) => x.start === b[i].start && x.end === b[i].end)

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN')
export const kindLabel = (k: CallKind) => (k === 'video' ? 'Video' : 'Voice')
