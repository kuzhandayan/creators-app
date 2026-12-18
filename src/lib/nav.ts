import type { IconName } from '../components/ui/Icon'

export type NavItem = { label: string; icon: IconName; to: string; badge?: number }

/** Sidebar sections (Figma "Sidebar"). Pages read their title and icon from here. */
export const NAV: { title: string; items: NavItem[] }[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Home', icon: 'House', to: '/home' },
      { label: 'Bookings', icon: 'Calendar', to: '/bookings' },
      { label: 'Messages', icon: 'ChatCircleDots', to: '/messages' },
      { label: 'Analytics', icon: 'ChartBar', to: '/analytics' },
    ],
  },
  {
    title: 'MAIN',
    items: [
      { label: 'Brands & Work', icon: 'Handshake', to: '/brands', badge: 3 },
      { label: 'DM Automation', icon: 'Lightning', to: '/dm-automation' },
      { label: 'Scheduling Posts', icon: 'Images', to: '/scheduling' },
    ],
  },
  {
    title: 'MORE',
    items: [
      { label: 'Wallet & Earnings', icon: 'Wallet', to: '/wallet' },
      { label: 'Learn & Earn', icon: 'BookOpen', to: '/learn' },
    ],
  },
]

