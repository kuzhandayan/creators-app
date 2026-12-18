/**
 * Mock auth "backend" for the assignment. There is no real server, so this file
 * stands in for the checks the Figma dev notes describe.
 *
 * Demo data:
 *  - Existing account: aanya@example.com / Creator@123  (goes straight to the dashboard)
 *  - Any other valid email is treated as a new account (goes through profile + website setup)
 *  - OTP code for phone sign-in: 123456
 *  - Taken username: "aanya"
 */

export const DEMO = {
  existingEmail: 'aanya@example.com',
  existingPassword: 'Creator@123',
  otp: '123456',
  takenUsernames: ['aanya', 'creator', 'admin'],
}

const KEY = 'creators-app/flow'

export type FlowState = {
  email?: string
  phone?: string
  isNewUser?: boolean
  firstName?: string
  lastName?: string
  username?: string
  avatar?: string
  signedIn?: boolean
  siteColor?: string
  siteFont?: string
}

export function getFlow(): FlowState {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as FlowState
  } catch {
    return {}
  }
}

export function setFlow(patch: Partial<FlowState>) {
  const next = { ...getFlow(), ...patch }
  sessionStorage.setItem(KEY, JSON.stringify(next))
  return next
}

export function resetFlow() {
  sessionStorage.removeItem(KEY)
}

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

/** 10-digit Indian mobile number, with or without +91 / spaces. */
export const normalizePhone = (v: string) => v.replace(/[^\d]/g, '').replace(/^91(?=\d{10}$)/, '')
export const isValidPhone = (v: string) => /^[6-9]\d{9}$/.test(normalizePhone(v))
export const formatPhone = (v: string) => {
  const d = normalizePhone(v)
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`
}

export const accountExists = (email: string) =>
  email.trim().toLowerCase() === DEMO.existingEmail

/** Figma copy: "8+ characters and include a letter, a number, and a symbol." */
export const isStrongPassword = (v: string) =>
  v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v)

export const isUsernameTaken = (u: string) => DEMO.takenUsernames.includes(u.trim().toLowerCase())

export function suggestUsernames(first: string, last: string, base: string) {
  const f = (first || base).toLowerCase().replace(/[^a-z0-9]/g, '')
  const l = last.toLowerCase().replace(/[^a-z0-9]/g, '')
  const out = [l ? `${f}.${l}` : `${f}.creator`, l ? `${f}_${l[0]}` : `${f}_1`, `its${f}`]
  return out.filter((s) => !isUsernameTaken(s))
}

/** Simulated network latency for button loading states. */
export const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms))
