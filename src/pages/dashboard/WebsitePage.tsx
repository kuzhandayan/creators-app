import { useNavigate } from 'react-router-dom'
import { Btn } from '../../components/dashboard/kit'
import { getFlow } from '../../lib/auth'
import { useThemedSite } from '../../lib/site'

/** The creator's public site, with the colour and font picked in onboarding (3g). */
export function WebsitePage() {
  const navigate = useNavigate()
  const flow = getFlow()
  const username = flow.username || 'aanya'
  const { svg, themed } = useThemedSite(flow.siteColor ?? '#592eff', flow.siteFont ?? 'Geist')

  return (
    <div className="min-h-screen bg-surface-base font-geist">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border-default bg-white px-6">
        <Btn variant="secondary" icon="ArrowLeft" onClick={() => navigate('/bookings')}>
          Back to dashboard
        </Btn>
        <span className="rounded-full bg-surface-base px-3 py-1 text-xs leading-[15px] text-text-tertiary">creators.app/{username}</span>
        <span className="w-[150px]" />
      </header>
      <main className="flex justify-center px-6 py-8">
        <div
          className="w-[791px] overflow-hidden rounded-2xl border border-border-default bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-opacity"
          style={{ opacity: svg ? 1 : 0 }}
          role="img"
          aria-label={`creators.app/${username}`}
          dangerouslySetInnerHTML={{ __html: themed }}
        />
      </main>
    </div>
  )
}
