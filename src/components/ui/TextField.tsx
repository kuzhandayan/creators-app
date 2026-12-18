import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean
  /** Slot rendered inside the field on the right (e.g. password visibility toggle). */
  trailing?: ReactNode
  font?: 'geist' | 'inter'
}

/**
 * Figma component "Textfield" (node 1:96): 56px tall, 16px side padding, 8px radius,
 * 1px #e2e0e6 border. Error state = 1.5px #db332e border.
 */
export const TextField = forwardRef<HTMLInputElement, Props>(function TextField(
  { error, trailing, font = 'geist', className = '', ...rest },
  ref,
) {
  return (
    <div
      className={[
        'relative flex h-14 w-full shrink-0 items-center rounded-lg bg-surface-raised px-4 transition-colors',
        error
          ? 'border-[1.5px] border-danger'
          : 'border border-border-default focus-within:border-text-tertiary',
        className,
      ].join(' ')}
    >
      <input
        ref={ref}
        {...rest}
        className={[
          'min-w-0 flex-1 bg-transparent text-base leading-6 text-text-primary outline-none placeholder:text-text-tertiary',
          font === 'inter' ? 'font-inter' : 'font-geist',
          trailing ? 'pr-8' : '',
        ].join(' ')}
      />
      {trailing}
    </div>
  )
})
