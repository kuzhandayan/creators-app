import { useState } from 'react'
import { DashboardLayout } from '../components/dashboard/DashboardLayout'
import { getFlow } from '../lib/auth'

const bar = (w: number, dark = false) => <span style={{ width: w }} className={['block h-2.5 rounded-[5px]', dark ? 'bg-[#d8d5cf]' : 'bg-border-default'].join(' ')} />

/** Dashboard home (placeholder content, as drawn behind C51 / C51b). */
export function Home() {
  const [greeting] = useState(() => {
    const h = new Date().getHours()
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
  })
  const name = getFlow().firstName || 'Aanya'
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl leading-[31px] font-semibold text-ink">
          {greeting}, {name}
        </h1>
        <p className="text-sm leading-[18px] text-text-secondary">Here’s what’s happening with your page today.</p>
        <div className="grid grid-cols-4 gap-4" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex h-[110px] flex-col gap-2.5 rounded-[14px] border border-border-default bg-white p-5">
              {bar(90, true)}
              <span className="block h-[22px] w-[60px] rounded-md bg-border-default" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className="flex h-[380px] flex-col gap-3 rounded-[14px] border border-border-default bg-white p-5">
              {bar(320, true)}
              {bar(220)}
              {bar(320)}
              {bar(220)}
              {bar(320)}
              {bar(220)}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
