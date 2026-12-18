import type { ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { getFlow, type FlowState } from './lib/auth'
import { BookingsProvider } from './lib/bookings'
import { Landing } from './pages/Landing'
import { Home } from './pages/Home'
import { SignIn } from './pages/auth/SignIn'
import { CheckInbox, CreatePassword, ExistingPassword, ResetRequest } from './pages/auth/Password'
import { Otp } from './pages/auth/Otp'
import { ProfileCompletion } from './pages/auth/ProfileCompletion'
import { YourWebsite } from './pages/auth/YourWebsite'
import { BookingsPage } from './pages/bookings/BookingsPage'
import { Availability } from './pages/bookings/Availability'
import { SectionPage } from './pages/dashboard/SectionPage'
import { WebsitePage } from './pages/dashboard/WebsitePage'

/**
 * Sends the visitor back to the right step when they open a page out of order,
 * e.g. the dashboard before signing in or the website step before the profile.
 */
function Guard({ when, to, children }: { when: (f: FlowState) => boolean; to: string; children: ReactElement }) {
  return when(getFlow()) ? children : <Navigate to={to} replace />
}

const signedIn = (f: FlowState) => !!f.signedIn
const hasContact = (f: FlowState) => !!(f.email || f.phone)
const hasProfile = (f: FlowState) => !!f.username

const SECTIONS = ['/messages', '/analytics', '/brands', '/dm-automation', '/scheduling', '/wallet', '/learn']

export default function App() {
  const app = (el: ReactElement) => (
    <Guard when={signedIn} to="/signin">
      {el}
    </Guard>
  )

  return (
    <BrowserRouter>
      <BookingsProvider>
        <Routes>
          <Route path="/" element={<Landing />} />

          {/* 01 — Creator Registration & Login */}
          <Route path="/signin" element={<SignIn key="email" mode="email" />} />
          <Route path="/signin/phone" element={<SignIn key="phone" mode="phone" />} />
          <Route path="/signin/password" element={<ExistingPassword />} />
          <Route path="/signin/check-inbox" element={<CheckInbox />} />
          <Route path="/signin/reset" element={<ResetRequest />} />
          <Route path="/signup/password" element={<CreatePassword />} />
          <Route path="/verify" element={<Otp />} />
          <Route
            path="/onboarding/profile"
            element={
              <Guard when={hasContact} to="/signin">
                <ProfileCompletion />
              </Guard>
            }
          />
          <Route
            path="/onboarding/website"
            element={
              <Guard when={hasProfile} to="/onboarding/profile">
                <YourWebsite />
              </Guard>
            }
          />

          {/* Dashboard — signed-in creators only */}
          <Route path="/home" element={app(<Home />)} />
          <Route path="/bookings" element={app(<BookingsPage />)} />
          <Route path="/bookings/availability" element={app(<Availability />)} />
          <Route path="/website" element={app(<WebsitePage />)} />
          {SECTIONS.map((p) => (
            <Route key={p} path={p} element={app(<SectionPage />)} />
          ))}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BookingsProvider>
    </BrowserRouter>
  )
}
