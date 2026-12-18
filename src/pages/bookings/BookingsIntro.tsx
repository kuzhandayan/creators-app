import { useNavigate } from 'react-router-dom'
import { Btn, Initial } from '../../components/dashboard/kit'
import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { Icon } from '../../components/ui/Icon'

/** C0 (alt) — Bookings: First-time intro (Hero + Get started). */
export function BookingsIntro() {
  const navigate = useNavigate()
  const start = () => navigate('/bookings/availability')

  return (
    <DashboardLayout mainClassName="p-10">
      <div className="flex flex-col gap-5">
        <header className="flex flex-col gap-1">
          <h1 className="text-[28px] leading-9 font-semibold text-ink">Bookings</h1>
          <p className="text-sm leading-[18px] text-text-secondary">Get booked for 1:1 calls by fans and brands.</p>
        </header>

        {/* Intro Hero */}
        <section className="relative flex h-[404px] items-center gap-10 overflow-hidden rounded-3xl bg-ink px-14 py-[52px]">
          <div className="flex w-[582px] shrink-0 flex-col gap-[18px]">
            <p className="text-xs leading-4 font-semibold tracking-[2px] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</p>
            <h2 className="text-[38px] leading-[46px] font-semibold text-white">
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>
            <p className="w-[520px] text-base leading-[25px] text-[#c8c7d0]">
              Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve
              every request.
            </p>
            <div className="flex">
              <button
                type="button"
                onClick={start}
                className="flex items-center gap-2 rounded-xl bg-white px-[22px] py-3.5 text-[15px] leading-5 font-semibold text-ink transition-colors hover:bg-[#f5f6f9]"
              >
                Set up bookings
                <Icon name="ArrowUpRight" size={16} />
              </button>
            </div>
            <p className="text-[13px] leading-[17px] text-[#9695a0]">Takes about 3 minutes. Nothing goes live until you share your link.</p>
          </div>

          <div className="relative h-[300px] w-[360px] shrink-0" aria-hidden="true">
            <span className="absolute top-[-60px] left-5 size-[420px] rounded-full border-[1.5px] border-white/[0.07]" />
            <span className="absolute top-0 left-20 size-[300px] rounded-full border-[1.5px] border-white/[0.09]" />
            <span className="absolute top-[60px] left-[140px] size-[180px] rounded-full border-[1.5px] border-white/[0.12]" />

            <div className="absolute top-[70px] left-10 flex w-[260px] origin-top-left rotate-[3.3deg] flex-col gap-2.5 rounded-[14px] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
              <div className="flex items-center gap-2">
                <Initial letter="P" size={24} />
                <div className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="text-[13px] leading-[17px] font-semibold text-ink">Priya Sharma</span>
                  <span className="text-[11px] leading-[14px] whitespace-nowrap text-text-secondary">Video · 30 min · Thu 4:00 PM</span>
                </div>
                <span className="text-[13px] leading-[17px] font-semibold text-ink">₹1,500</span>
              </div>
              <div className="flex gap-1.5">
                <span className="flex h-[35px] flex-1 items-center justify-center rounded-[10px] border border-border-default text-[13px] font-semibold text-ink">Decline</span>
                <span className="flex h-[33px] flex-1 items-center justify-center rounded-[10px] bg-ink text-[13px] font-semibold text-white">Accept</span>
              </div>
            </div>

            <div className="absolute top-[210px] left-[150px] flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
              <Icon name="Handshake" size={12} className="text-ink" />
              <span className="text-[11px] leading-[14px] font-semibold whitespace-nowrap text-ink">Nike wants a collab call</span>
            </div>
          </div>
        </section>

        {/* Get started */}
        <section className="overflow-hidden rounded-[20px] border border-border-default">
          <div className="flex items-center gap-2.5 border-b border-border-default px-7 py-[18px]">
            <p className="text-xs leading-4 font-semibold tracking-[1.6px] text-text-secondary">GET STARTED · 2 STEPS + 1 OPTIONAL</p>
            <span className="flex-1" />
            <span className="flex gap-1">
              <span className="h-1 w-7 rounded-sm bg-border-default" />
              <span className="h-1 w-7 rounded-sm bg-border-default" />
            </span>
            <span className="ml-2.5 text-xs leading-4 font-medium text-text-secondary">0 of 2 done</span>
          </div>
          <div className="flex">
            <Step n="1" title="Set your hours & prices" text="Pick when people can book you and what each call costs — all on one page." bordered>
              <Btn icon="Calendar" onClick={start}>
                Set hours &amp; prices
              </Btn>
            </Step>
            <Step
              n="2"
              title="Let AI take brand calls"
              optional
              text="Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary."
            />
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}

function Step({ n, title, text, optional, bordered, children }: { n: string; title: string; text: string; optional?: boolean; bordered?: boolean; children?: React.ReactNode }) {
  return (
    <div className={['flex min-h-[202px] flex-1 flex-col items-start gap-2.5 px-7 pt-6 pb-7', bordered ? 'border-r border-border-default' : ''].join(' ')}>
      <span className="flex size-[30px] items-center justify-center rounded-lg bg-[#f5f6f9] text-[13px] font-semibold text-text-primary">{n}</span>
      <div className="flex items-center gap-2">
        <h3 className="text-[17px] leading-[22px] font-semibold text-ink">{title}</h3>
        {optional && <span className="rounded-full bg-[#f5f6f9] px-2.5 py-1 text-[11px] leading-[14px] font-medium text-text-primary">Optional</span>}
      </div>
      <p className="max-w-[490px] text-sm leading-[21px] text-text-secondary">{text}</p>
      {children && <div className="pt-[14px]">{children}</div>}
    </div>
  )
}
