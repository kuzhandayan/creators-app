import type { ReactNode } from 'react'

/** Figma "Email Error Row": 14px warning icon + Inter 12px #db332e message, 6px gap. */
export function FieldError({ children, wrap }: { children: ReactNode; wrap?: boolean }) {
  return (
    <div role="alert" className="flex w-full items-center gap-1.5">
      <img src="/figma/icon-warning-14.svg" alt="" className="size-3.5 shrink-0" />
      <p
        className={[
          'font-inter text-xs leading-[15px] text-danger',
          wrap ? '' : 'whitespace-nowrap',
        ].join(' ')}
      >
        {children}
      </p>
    </div>
  )
}
