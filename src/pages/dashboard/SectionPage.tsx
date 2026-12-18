import { useLocation } from 'react-router-dom'
import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { NAV } from '../../lib/nav'
import { Icon } from '../../components/ui/Icon'

const bar = (w: number) => <span style={{ width: w }} className="block h-2.5 rounded-[5px] bg-border-default" />

/**
 * Sidebar sections that the Figma file does not design (Messages, Analytics, …).
 * They open a page in the same shell, so every menu item works and shows where you are.
 */
export function SectionPage() {
  const { pathname } = useLocation()
  const item = NAV.flatMap((g) => g.items).find((i) => i.to === pathname)
  const title = item?.label ?? 'Coming soon'

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          {item && (
            <span className="flex size-10 items-center justify-center rounded-xl border border-border-default bg-[#f5f6f9]">
              <Icon name={item.icon} size={20} className="text-text-primary" />
            </span>
          )}
          <h1 className="text-2xl leading-[31px] font-semibold text-ink">{title}</h1>
        </div>
        <div className="flex flex-col items-center gap-2 rounded-[14px] border border-dashed border-border-default bg-[#fafaf8] px-6 py-12 text-center">
          <p className="text-base leading-6 font-medium text-text-primary">{title} is coming soon</p>
          <p className="max-w-[420px] text-sm leading-5 text-text-secondary">
            This section isn’t part of the login and bookings flows in this build. Bookings and Availability are fully working.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex h-[150px] flex-col gap-3 rounded-[14px] border border-border-default bg-white p-5">
              {bar(120)}
              {bar(200)}
              {bar(160)}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
