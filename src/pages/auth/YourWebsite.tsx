import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { getFlow, setFlow } from '../../lib/auth'
import { useBookings } from '../../lib/bookings'
import { useThemedSite } from '../../lib/site'

const COLORS = [
  { name: 'Purple', hex: '#592eff' },
  { name: 'Charcoal', hex: '#000100' },
  { name: 'Orange', hex: '#ff4d00' },
  { name: 'Red', hex: '#e9281f' },
] as const

const FONTS = ['Geist', 'Figtree', 'DM Sans', 'Urbanist'] as const

/**
 * 3g — Your Website (Preview + Customize) — New.
 * The site preview is the Figma frame "1a — Creator Website Home" exported as SVG with live text,
 * so the chosen accent colour and font are applied to the real preview.
 */
export function YourWebsite() {
  const navigate = useNavigate()
  const bookings = useBookings()
  const flow = getFlow()
  const username = flow.username || 'aanya'
  const [color, setColor] = useState<string>(flow.siteColor ?? COLORS[0].hex)
  const [font, setFont] = useState<string>(flow.siteFont ?? FONTS[0])
  const { svg, themed } = useThemedSite(color, font)

  const finish = () => {
    setFlow({ signedIn: true, siteColor: color, siteFont: font })
    bookings.reset(false)
    navigate('/bookings')
  }

  return (
    <div className="min-h-screen bg-white font-inter">
      <div className="mx-auto w-[1440px] max-w-full px-12 pt-10 pb-16">
        <h1 className="text-center text-[30px] leading-9 font-bold text-text-primary">Here's your website</h1>
        <p className="mt-1 text-center text-[15px] leading-[18px] text-text-secondary">Preview and customize the look — you can always change this later.</p>

        <div className="mt-[42px] flex items-start gap-[23px]">
          {/* Browser Chrome */}
          <div className="flex h-[763px] w-[800px] shrink-0 flex-col overflow-hidden rounded-2xl border border-border-default bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
            <div className="flex h-11 items-center gap-2 bg-surface-base pl-4">
              <span className="size-2 rounded-full bg-[#d1d1d1]" />
              <span className="size-2 rounded-full bg-[#d1d1d1]" />
              <span className="size-2 rounded-full bg-[#d1d1d1]" />
              <span className="ml-0 rounded-full bg-white px-3 py-[5px] text-xs leading-[15px] text-text-tertiary">creators.app/{username}</span>
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <div
                className="h-[700px] w-[791px] transition-opacity"
                style={{ opacity: svg ? 1 : 0 }}
                aria-label={`Preview of creators.app/${username}`}
                role="img"
                dangerouslySetInnerHTML={{ __html: themed }}
              />
              <span className="absolute top-0 right-0 h-full w-[9px] rounded-full bg-[#d9d9d9]" aria-hidden="true" />
              <span className="absolute top-[5px] right-px h-[51px] w-[7px] rounded-full bg-[#8a8a94]" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-1 flex w-[512px] shrink-0 flex-col gap-[13px]">
            {/* Customize Panel */}
            <section className="flex h-[574px] flex-col gap-6 rounded-2xl border border-border-default bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
              <h2 className="text-xl leading-6 font-bold text-text-primary">Make it yours</h2>
              <p className="text-[13px] leading-4 text-text-secondary">Pick a look for your site. You can change this anytime.</p>
              <p className="text-[13px] leading-4 font-medium text-text-secondary">Color</p>
              <div className="flex gap-4" role="radiogroup" aria-label="Color">
                {COLORS.map((c) => (
                  <button key={c.name} type="button" role="radio" aria-checked={color === c.hex} onClick={() => setColor(c.hex)} className="flex w-12 flex-col items-center gap-1.5">
                    <span className={['flex size-12 items-center justify-center rounded-full', color === c.hex ? 'border-2 border-[#17171c]' : ''].join(' ')}>
                      <span className="size-9 rounded-full" style={{ background: c.hex }} />
                    </span>
                    <span className="text-[11px] leading-[13px] text-text-tertiary">{c.name}</span>
                  </button>
                ))}
              </div>
              <p className="text-[13px] leading-4 font-medium text-text-secondary">Font</p>
              <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Font">
                {FONTS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={font === f}
                    onClick={() => setFont(f)}
                    className={[
                      'flex h-[45px] items-center gap-3 rounded-[10px] bg-surface-base px-3.5 text-left',
                      font === f ? 'border-[1.5px] border-[#17171c]' : 'border border-border-default hover:border-text-tertiary',
                    ].join(' ')}
                  >
                    <span className="text-lg leading-[22px] text-text-primary" style={{ fontFamily: f }}>
                      Aa
                    </span>
                    <span className="text-[13px] leading-4 text-text-primary">{f}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="flex h-[172px] flex-col gap-6 rounded-2xl border border-border-default bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
              <Perk icon="Image">Post exclusive content for your subscribers</Perk>
              <Perk icon="CreditCard">Sell memberships &amp; one-off unlocks</Perk>
              <Perk icon="LinkSimple">Replace every other bio link with this one</Perk>
            </section>
          </div>
        </div>

        <div className="mt-[42px] flex gap-[17px]">
          <button
            type="button"
            onClick={finish}
            style={{ background: color }}
            className="flex h-16 w-[278px] items-center justify-center rounded-lg whitespace-nowrap text-base leading-[19px] font-medium text-white transition-[filter] hover:brightness-110"
          >
            Complete Building the Website
          </button>
          <button
            type="button"
            onClick={finish}
            className="flex h-16 w-[217px] items-center justify-center rounded-lg border border-border-default bg-action-secondary px-6 text-base leading-[19px] text-text-primary hover:bg-[#f3f2ee]"
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}

function Perk({ icon, children }: { icon: 'Image' | 'CreditCard' | 'LinkSimple'; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-base leading-[19px] text-text-secondary">
      <Icon name={icon} size={19} className="text-text-secondary" />
      {children}
    </p>
  )
}
