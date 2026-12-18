import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Button } from '../ui/Button'

const PREVIEW = 376 // Figma "Crop Preview" size
const RING = 280 // Figma "Crop Ring" size
const OUTPUT = 400 // exported avatar size in px

type Props =
  | { state: 'crop'; src: string; onCancel: () => void; onSave: (dataUrl: string) => void }
  | { state: 'failed'; onCancel: () => void; onRetry: () => void }

/**
 * 3f — Crop Photo (After Upload) and Crop Photo (Upload Failed).
 * Drag to move the photo, use the slider to zoom. Saving exports a square PNG of the ring area.
 */
export function CropPhotoDialog(props: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-white/[0.17] px-4 pb-4" style={{ paddingTop: 'max(16px, calc(50vh - 320px))' }} role="dialog" aria-modal="true">
      <div className="flex w-full max-w-[440px] flex-col items-center gap-5 overflow-hidden rounded-[20px] bg-surface-raised p-8 shadow-modal font-inter">
        {props.state === 'crop' ? <Crop {...props} /> : <Failed {...props} />}
      </div>
    </div>
  )
}

function Crop({ src, onCancel, onSave }: { src: string; onCancel: () => void; onSave: (d: string) => void }) {
  const imgRef = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const [natural, setNatural] = useState({ w: 1, h: 1 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  // Base scale: image covers the preview square (object-cover).
  const base = Math.max(PREVIEW / natural.w, PREVIEW / natural.h)
  const scale = base * zoom
  const w = natural.w * scale
  const h = natural.h * scale

  // Keep the ring fully covered by the image.
  const clamp = (o: { x: number; y: number }) => {
    const mx = Math.max(0, (w - RING) / 2)
    const my = Math.max(0, (h - RING) / 2)
    return { x: Math.min(mx, Math.max(-mx, o.x)), y: Math.min(my, Math.max(-my, o.y)) }
  }

  useEffect(() => setOffset((o) => clamp(o)), [zoom, natural]) // eslint-disable-line react-hooks/exhaustive-deps

  function onPointerDown(e: PointerEvent) {
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
  }
  function onPointerMove(e: PointerEvent) {
    if (!drag.current) return
    const d = drag.current
    setOffset(clamp({ x: d.ox + e.clientX - d.x, y: d.oy + e.clientY - d.y }))
  }

  function save() {
    const img = imgRef.current
    if (!img) return
    const canvas = document.createElement('canvas')
    canvas.width = OUTPUT
    canvas.height = OUTPUT
    const ctx = canvas.getContext('2d')!
    // Ring top-left in image coordinates.
    const ringLeft = (w - RING) / 2 - offset.x
    const ringTop = (h - RING) / 2 - offset.y
    ctx.drawImage(img, ringLeft / scale, ringTop / scale, RING / scale, RING / scale, 0, 0, OUTPUT, OUTPUT)
    onSave(canvas.toDataURL('image/png'))
  }

  return (
    <>
      <h2 className="text-[22px] leading-[27px] font-bold whitespace-nowrap text-text-primary">Crop your photo</h2>
      <p className="w-full max-w-[376px] text-center text-[13px] leading-4 text-text-secondary">
        For best results, use a PNG or JPG image at least 300 × 300px.
      </p>

      <div
        className="relative aspect-square w-full max-w-[376px] cursor-grab touch-none overflow-hidden rounded-xl bg-surface-base active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <img
          ref={imgRef}
          src={src}
          alt="Uploaded photo"
          draggable={false}
          onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none select-none"
          style={{ width: w, height: h, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }}
        />
        {/* Dim outside the ring + white 2px ring with soft shadow (Figma "Crop Ring Dim" / "Crop Ring") */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 rounded-full border-2 border-white"
          style={{
            width: RING,
            height: RING,
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 0 0 9999px rgba(255,255,255,0.12), 0 2px 8px rgba(0,0,0,0.25)',
          }}
        />
      </div>

      <div className="flex h-5 w-full items-center gap-3.5">
        <img src="/figma/icon-image-sm.svg" alt="" className="size-4 shrink-0" />
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom"
          className="crop-zoom h-1 flex-1"
          style={{ ['--p' as string]: `${((zoom - 1) / 2) * 100}%` }}
        />
        <img src="/figma/icon-image-lg.svg" alt="" className="size-5 shrink-0" />
      </div>

      <div className="flex w-full items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex flex-1 items-center justify-center py-3.5 text-sm font-medium text-text-secondary hover:text-text-primary"
        >
          Cancel
        </button>
        <Button font="inter" className="flex-1" onClick={save}>
          Save Photo
        </Button>
      </div>
    </>
  )
}

function Failed({ onCancel, onRetry }: { onCancel: () => void; onRetry: () => void }) {
  return (
    <>
      <h2 className="text-[22px] leading-[27px] font-bold whitespace-nowrap text-text-primary">Upload failed</h2>
      <p className="w-full max-w-[376px] text-center text-[13px] leading-4 text-text-secondary">
        Check your connection and try again.
      </p>
      <div className="flex aspect-square w-full max-w-[376px] flex-col items-center justify-center gap-3.5 rounded-xl bg-surface-base pb-2.5">
        <div className="flex size-14 items-center justify-center rounded-full bg-surface-raised">
          <img src="/figma/icon-warning-28.svg" alt="" className="size-7" />
        </div>
        <p className="text-sm leading-[17px] font-medium text-text-primary">Upload failed</p>
      </div>
      <div className="flex w-full items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex flex-1 items-center justify-center py-3.5 text-sm font-medium text-text-secondary hover:text-text-primary"
        >
          Cancel
        </button>
        <Button font="inter" className="flex-1" onClick={onRetry}>
          Try Again
        </Button>
      </div>
    </>
  )
}
