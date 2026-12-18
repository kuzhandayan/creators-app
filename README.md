# Creators.app: login and booking flows

This is a build of the **login/onboarding** and **bookings** flows from the assignment's Figma file. Each screen was checked against its Figma frame at 1440px wide: text position, size, weight and colour, plus box sizes.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| UI | React 19 + TypeScript | Typed components for a screen-heavy flow |
| Build | Vite 8 | Instant dev server, small static output |
| Styling | Tailwind CSS v4 (`@theme` tokens) | Figma values (colours, radii, spacing) map 1:1 to classes |
| Routing | React Router 7 | Each Figma step has its own URL |
| Serving | Docker: multi-stage Node build → nginx | ~80 MB image, SPA fallback, cached assets |

The app is front end only. The state that a backend would own (session, bookings, availability) lives in `sessionStorage`, so every flow works end to end and survives a refresh.

## Run it

Without Docker:

```bash
npm install
npm run dev          # http://localhost:5173
```

With Docker (one `Dockerfile`, two services in `docker-compose.yml`):

```bash
docker compose up dev    # hot reload on http://localhost:5173: edit files and the page updates
docker compose up prod   # production build served by nginx on http://localhost:8080
```

To deploy on a server, `docker build -t creators-app .` gives the nginx image, which listens on port 80. Vercel works with no setup: framework is Vite, output is `dist`, and `vercel.json` sends every route to `index.html`.

End-to-end tests (Playwright, using the Chrome installed on the machine): `npm run test:e2e`.

## Demo data

| What | Value |
| --- | --- |
| Existing account | `aanya@example.com` / `Creator@123` → logs straight into Bookings |
| Any other email | New account → create password → profile → website → Bookings intro |
| Phone sign-in OTP | `123456` (any other code shows the error state) |
| Taken usernames | `aanya`, `creator`, `admin` |
| Call notification | Add `?call=soon` or `?call=live` to any dashboard URL |

## Flows and routes

**Login / onboarding**
- `/signin`: email (invalid email error). `/signin/phone`: mobile number.
- `/signin/password`: existing account. Covers wrong password, "Forgot password?" → `/signin/reset` → `/signin/check-inbox` (resend in place).
- `/signup/password`: new account, with the weak-password rule.
- `/verify`: 6-digit OTP. Supports paste, arrow keys, wrong-code error and resend timer.
- `/onboarding/profile`: photo upload with crop and zoom, invalid type / too large / failed upload states, required photo, taken username with suggestions.
- `/onboarding/website`: live site preview with colour and font customisation, "Complete Building the Website" and "Skip to Dashboard".

**Bookings**
- `/bookings`: intro for new creators, or the bookings home with these features:
  - Stats, pending requests (accept, or decline with reasons, a refund note and Undo), and a request detail panel.
  - Upcoming calls with scheduled, soon and live states, a details panel, and "Cancel all upcoming calls" with Undo.
  - Response-rate card after a decline.
- `/bookings/availability`:
  - Weekly hours: add, edit and remove time blocks; overlaps are prevented.
  - Copy hours to other days, and turn days on or off.
  - Timezone and booking rules.
  - Unavailable days, with a calendar range and an "affected calls" warning.
  - Barter card and Pricing tab.
  - Unsaved-changes guard on tab switch, sidebar navigation and page unload. Save shows a "Saving…" state and a toast.
- `/home`: dashboard home with a time-of-day greeting, plus the incoming-call notification.
  - Every Join button opens a simple call room (mute, camera, leave).
  - "Past calls" and the AI agent's "View all" open their lists.

**Menus**
- Every sidebar item opens its page and is highlighted.
  - Messages, Analytics, Brands & Work, DM Automation, Scheduling Posts, Wallet & Earnings and Learn & Earn aren't designed in Figma, so they show a "coming soon" page.
- The "Your website" card and the floating "Open" button show the public site at `/website`, in the colour and font picked during onboarding.
- The account card opens a menu: View your website, Availability settings, Sign out.
- Dashboard pages require sign-in, and onboarding steps can't be skipped. Unknown addresses go to the landing page.

## Where the Figma frames disagree

The design has a few iterations that conflict. These are the choices taken:

- **Availability title.** Some frames show "Availability" with no tabs; later ones (C27/C41/C42) show "Availability & pricing" with an Availability/Pricing tab bar. The later version is used, because the unsaved-changes modal for tab switching only makes sense with tabs.
- **Pricing tab.** It has no Figma frame, so it follows the same style: video and voice call prices that are checked (₹100 to ₹1,00,000), saved, and kept after a reload.
- **Response-stats card (C32).** It uses slightly different spacing from C1. C1's spacing is kept so the page doesn't jump after a decline.
- **Decline modal (C36).** Centred in the viewport rather than pinned at Figma's 245px top.
- **Barter card copy.** The text overflows its box in Figma; here it wraps.
- **Typos.** One fixed: "GET STARTED · 2 STEPS + 1 OPTIONAL".
- **Sign-up path.** Email sign-up goes straight to "Create password". OTP is used for the phone path, as in the frames.
