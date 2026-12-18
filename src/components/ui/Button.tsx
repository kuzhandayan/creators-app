import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Font family used for the label. Auth screens use Geist, profile screens use Inter. */
  font?: 'geist' | 'inter'
  /** Figma "disabled-but-loud" variant (grey #8a8a94) used when a required field is missing. */
  muted?: boolean
}

/**
 * Figma component "Button" (node 1:141): 48px tall, 8px radius, 24px side padding.
 * Default = #18171d / white, Disabled = #e5e5e8 / #a6a6ad.
 */
export function Button({ font = 'geist', muted, className = '', children, ...rest }: Props) {
  const label = font === 'inter' ? 'font-inter font-medium' : 'font-geist font-semibold'
  return (
    <button
      {...rest}
      className={[
        'flex h-12 w-full shrink-0 items-center justify-center rounded-lg px-6 py-2 text-base leading-6 whitespace-nowrap transition-colors',
        label,
        muted
          ? 'bg-[#8a8a94] text-white'
          : 'bg-ink text-white hover:bg-ink-hover disabled:bg-disabled-bg disabled:text-disabled-text',
        className,
      ].join(' ')}
    >
      {children}
    </button>
  )
}
