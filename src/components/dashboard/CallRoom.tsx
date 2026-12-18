import { useEffect, useState } from 'react'
import { kindLabel, useBookings } from '../../lib/bookings'
import { Btn, Modal } from './kit'

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

/**
 * The call room every "Join" button opens. The Figma file stops at the Join button,
 * so this is a simple stand-in: connecting → connected timer, mute / camera toggles, leave.
 */
export function CallRoom() {
  const { activeCall, leaveCall, showToast } = useBookings()
  if (!activeCall) return null
  return <Room key={activeCall.name} onLeave={(secs) => { leaveCall(); showToast(`Call ended · ${clock(secs)}`) }} />
}

function Room({ onLeave }: { onLeave: (secs: number) => void }) {
  const { activeCall } = useBookings()
  const [secs, setSecs] = useState(0)
  const [connected, setConnected] = useState(false)
  const [muted, setMuted] = useState(false)
  const [camera, setCamera] = useState(true)

  useEffect(() => {
    const c = setTimeout(() => setConnected(true), 1200)
    const t = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => {
      clearTimeout(c)
      clearInterval(t)
    }
  }, [])

  if (!activeCall) return null
  const video = activeCall.kind === 'video'
  const first = activeCall.name.split(' ')[0]

  return (
    <Modal label={`Call with ${activeCall.name}`} width={560} onClose={() => onLeave(secs)}>
      <div className="flex flex-col gap-4 p-5">
        <div className="relative flex h-[280px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[14px] bg-ink">
          <span className="flex size-20 items-center justify-center rounded-full bg-[#2e2d34] text-[28px] font-semibold text-white">{first[0]}</span>
          <p className="text-[15px] leading-5 font-semibold text-white">{activeCall.name}</p>
          <p className="text-xs leading-4 text-[#c8c7d0]" aria-live="polite">
            {connected ? `Connected · ${clock(secs)}` : `Connecting to ${first}…`}
          </p>
          {video && (
            <span className="absolute right-3 bottom-3 flex h-[72px] w-[104px] items-center justify-center rounded-[10px] border border-white/10 bg-[#2e2d34] text-[11px] text-[#c8c7d0]">
              {camera ? 'You' : 'Camera off'}
            </span>
          )}
        </div>
        <p className="text-[13px] leading-[17px] text-text-secondary">
          {kindLabel(activeCall.kind)} call · {activeCall.mins} min
        </p>
        <div className="flex gap-2">
          <Btn variant="secondary" aria-pressed={muted} onClick={() => setMuted((m) => !m)}>
            {muted ? 'Unmute' : 'Mute'}
          </Btn>
          {video && (
            <Btn variant="secondary" aria-pressed={!camera} onClick={() => setCamera((c) => !c)}>
              {camera ? 'Turn camera off' : 'Turn camera on'}
            </Btn>
          )}
          <span className="flex-1" />
          <Btn variant="danger" onClick={() => onLeave(secs)}>
            Leave call
          </Btn>
        </div>
      </div>
    </Modal>
  )
}
