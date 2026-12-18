/* eslint-disable react-refresh/only-export-components */
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon, type IconName } from '../ui/Icon'

/**
 * Dashboard building blocks shared by the Bookings frames.
 * Sizes follow the Figma "Button / *" frames: sm = 13px label, 8×14 padding; md = 14px label, 11×18 padding.
 */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'danger-outline' | 'white' | 'ghost-dark'
  size?: 'sm' | 'md'
  icon?: IconName
  iconSize?: number
  pill?: boolean
}

export function Btn({ variant = 'primary', size = 'sm', icon, iconSize, pill, className = '', children, ...rest }: BtnProps) {
  const sizes = size === 'md' ? 'px-[18px] py-[11px] text-sm leading-[18px] gap-2' : 'px-[14px] py-2 text-[13px] leading-[17px] gap-2'
  const variants: Record<NonNullable<BtnProps['variant']>, string> = {
    primary: 'bg-ink text-white hover:bg-[#2c2b33] disabled:bg-[#eceae7] disabled:text-[#a09fa8]',
    secondary: 'border border-border-default bg-white text-ink hover:bg-[#fafaf8]',
    danger: 'bg-[#d94848] text-white hover:bg-[#c73e3e]',
    'danger-outline': 'border border-[#d94848] bg-white text-[#d94848] hover:bg-[#fff5f5]',
    white: 'bg-white text-ink hover:bg-[#f5f6f9]',
    'ghost-dark': 'bg-[#2e2d34] text-[#c8c7d0]',
  }
  return (
    <button
      type="button"
      {...rest}
      className={[
        'inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed',
        pill ? 'rounded-full' : 'rounded-[10px]',
        sizes,
        variants[variant],
        className,
      ].join(' ')}
    >
      {icon && <Icon name={icon} size={iconSize ?? (size === 'md' ? 16 : 14)} />}
      {children}
    </button>
  )
}

export function Checkbox({
  checked,
  onChange,
  size = 20,
  disabled,
  label,
}: {
  checked: boolean
  onChange?: (v: boolean) => void
  size?: 18 | 20
  disabled?: boolean
  label?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      style={{ width: size, height: size }}
      className={[
        'flex shrink-0 items-center justify-center rounded-[5px] transition-colors',
        disabled
          ? 'border border-[#d8d5cf] bg-[#f3f2f0] text-[#bebdc4]'
          : checked
            ? 'bg-ink text-white'
            : size === 20
              ? 'border-[1.5px] border-[#d8d5cf] bg-white'
              : 'border border-[#d8d5cf] bg-white',
      ].join(' ')}
    >
      {(checked || disabled) && <Icon name="Check" size={size === 20 ? 13 : 12} />}
    </button>
  )
}

/** Initial-letter avatar (Figma "Avatar" frames: #f5f6f9 circle, Geist SemiBold). */
export function Initial({ letter, size = 24, dark, photo }: { letter: string; size?: number; dark?: boolean; photo?: string }) {
  const font = size >= 52 ? 'text-xl' : size >= 40 ? 'text-[15px]' : size >= 24 ? 'text-[13px]' : 'text-[9px]'
  if (photo) return <img src={photo} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
  return (
    <span
      style={{ width: size, height: size }}
      className={[
        'flex shrink-0 items-center justify-center rounded-full font-semibold',
        font,
        dark ? 'bg-[#2e2d34] text-white' : 'bg-[#f5f6f9] text-text-primary',
      ].join(' ')}
    >
      {letter}
    </span>
  )
}

export function Chip({ children, tone = 'white', icon, className = '' }: { children: ReactNode; tone?: 'white' | 'grey' | 'amber' | 'dark'; icon?: IconName; className?: string }) {
  const tones = {
    white: 'bg-white text-text-primary',
    grey: 'bg-[#f5f6f9] text-text-primary',
    amber: 'bg-[#fff4e5] text-[#b06810]',
    dark: 'bg-[#2e2d34] text-[#c8c7d0]',
  }
  return (
    <span className={['inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] leading-[14px] font-medium whitespace-nowrap', tones[tone], className].join(' ')}>
      {icon && <Icon name={icon} size={icon === 'Clock' ? 11 : 12} />}
      {children}
    </span>
  )
}

/** Centered modal on a 45% ink scrim (Figma "Scrim" #18171d @ .45, modal radius 18). */
/** `top` pins a tall modal at a fixed distance from the top (C27 sits at y=60) instead of centering it. */
export function Modal({ onClose, width, children, label, top }: { onClose: () => void; width: number; children: ReactNode; label: string; top?: number }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div
      className={['anim-fade fixed inset-0 z-50 flex justify-center overflow-y-auto bg-[#18171d]/45 p-6', top ? 'items-start' : 'items-center'].join(' ')}
      style={top ? { paddingTop: top } : undefined}
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={{ width }}
        className="anim-pop max-w-full rounded-[18px] bg-white font-geist shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function CloseX({ onClick, size = 15, className = '' }: { onClick: () => void; size?: number; className?: string }) {
  return (
    <button type="button" aria-label="Close" onClick={onClick} className={['flex shrink-0 items-center justify-center rounded-md text-text-secondary hover:text-ink', className].join(' ')}>
      <Icon name="X" size={size} />
    </button>
  )
}

export function SectionHead({ title, count, right }: { title: string; count?: number; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <p className="text-[11px] leading-[14px] font-semibold tracking-[0.6px] whitespace-nowrap text-text-secondary">{title}</p>
      {count !== undefined && (
        <span className="flex h-[18px] items-center rounded-full bg-[#f5f6f9] px-[7px] text-[11px] leading-[14px] font-semibold text-ink">{count}</span>
      )}
      <span className="flex-1" />
      {right}
    </div>
  )
}
