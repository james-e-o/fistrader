import Link from "next/link";

// Brand name is one word: FISTrader
export function Logo({ href = "/" }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 text-[21px] font-extrabold tracking-[-.04em]">
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="fislogo" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f0447f" />
            <stop offset="1" stopColor="#8b3ff0" />
          </linearGradient>
        </defs>
        <path d="M16 2 28 9v14L16 30 4 23V9z" fill="url(#fislogo)" />
        <path d="M9 20l4.5-5 3.5 3L23 11" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>
        FIS<span className="bg-[linear-gradient(110deg,#f0447f,#8b3ff0)] bg-clip-text text-transparent">Trader</span>
      </span>
    </Link>
  );
}

export default Logo;