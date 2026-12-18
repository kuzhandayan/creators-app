import { Link } from 'react-router-dom'

/**
 * Figma frame 1:1604 "Landing Page — Lo-Fi (Dummy)".
 * A placeholder marketing page; its "Join as a Creator" button opens 3a Sign In.
 * It is also rendered (blurred) behind every auth card, like in the design.
 */
export function Landing({ inert = false }: { inert?: boolean }) {
  return (
    <div className="min-h-screen bg-[#fafafa] font-inter" aria-hidden={inert || undefined}>
      <header className="flex h-16 items-center justify-between bg-[#f5f5f5] px-6">
        <div className="h-6 w-[110px] bg-[#c4c4c4]" />
        <nav className="flex gap-9 bg-white px-0.5 text-sm text-[#555]">
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </nav>
        {inert ? (
          <span className="flex h-8 items-center rounded bg-[#1e1e1e] px-4 text-sm text-white">
            Join as a Creator
          </span>
        ) : (
          <Link
            to="/signin"
            className="flex h-8 items-center rounded bg-[#1e1e1e] px-4 text-sm text-white hover:bg-black"
          >
            Join as a Creator
          </Link>
        )}
      </header>

      <main className="flex flex-col items-center px-6 pt-24 pb-24 text-center">
        <p className="text-xs leading-4 tracking-[0.12em] text-[#888]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mt-[19px] max-w-[680px] text-5xl leading-[60px] font-bold text-[#333]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="mt-4 max-w-[540px] text-lg leading-[23px] text-[#666]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real
          messaging until content is finalized.
        </p>
        <div className="mt-[18px] flex gap-3">
          {inert ? (
            <span className="flex h-10 w-[126px] items-center justify-center rounded-[3px] bg-[#4a4a4a] text-sm text-white">
              Get Started
            </span>
          ) : (
            <Link
              to="/signin"
              className="flex h-10 w-[126px] items-center justify-center rounded-[3px] bg-[#4a4a4a] text-sm text-white hover:bg-[#333]"
            >
              Get Started
            </Link>
          )}
          <span className="flex h-10 w-[126px] items-center justify-center rounded-[3px] border border-[#999] bg-white text-sm text-[#333]">
            Learn More
          </span>
        </div>
        <div className="mt-[23px] flex h-[460px] w-full max-w-[1001px] items-center justify-center bg-[#d9d9d9] text-sm text-[#888]">
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  )
}
