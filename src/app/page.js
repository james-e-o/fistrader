import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Logo } from "@/components/Logo";
import { signals } from "@/lib/data";

/* ---------- Shared class strings (Tailwind v4 spacing scale: n = px / 4) ---------- */
const wrap = "mx-auto w-[calc(100%-3rem)] max-w-290 max-[700px]:w-[calc(100%-2.125rem)] max-[700px]:max-w-140";
const grad = "bg-[linear-gradient(110deg,#f0447f_0%,#8b3ff0_100%)]";
const eyebrowCls = "text-[11px] font-extrabold uppercase tracking-[.15em] text-[#ff8cad] before:mr-2 before:tracking-[-.1em] before:text-(--pink) before:content-['///']";
const accentCls = "font-serif font-normal italic text-[#ff85aa] [text-shadow:0_0_22px_rgba(240,68,127,.45)]";
const card = "relative overflow-hidden rounded-lg border border-(--line) bg-(--surface) transition hover:border-[rgba(240,68,127,.35)]";
const clipBtn = "[clip-path:polygon(12px_0,100%_0,calc(100%-12px)_100%,0_100%)]";
const btn = `inline-flex min-h-11 items-center justify-center gap-2 px-6.5 text-[12.5px] font-extrabold uppercase tracking-[.06em] transition hover:brightness-125 ${clipBtn}`;
const btnSm = `inline-flex min-h-9.5 items-center justify-center gap-2 px-5 text-[11.5px] font-extrabold uppercase tracking-[.06em] transition hover:brightness-125 ${clipBtn}`;
const th = "whitespace-nowrap border-b border-white/6 px-5.25 py-4 text-[11px] font-bold uppercase tracking-[.08em] text-(--muted)";
const td = "whitespace-nowrap border-b border-white/6 px-5.25 py-4 text-[13px] tabular-nums";
const badge = "inline-flex items-center gap-1.5 rounded-sm px-2.25 py-1.25 text-[10px] font-extrabold uppercase tracking-[.06em]";
const chip = "rounded-sm border border-(--line) px-2.25 py-1.5 text-[10px] font-bold uppercase tracking-[.04em] text-[#d7cee7]";

// 4 copies so the marquee (translateX -50%) loops seamlessly on wide screens
const tickerItems = [...signals, ...signals, ...signals, ...signals];

const statusBadge = (status) =>
  status === "Active" ? "bg-[rgba(251,191,36,.12)] text-(--amber)"
  : status === "TP hit" ? "bg-[rgba(52,211,153,.12)] text-(--green)"
  : "bg-[rgba(251,113,133,.12)] text-(--red)";

export default function Home() {
  return <main className="overflow-x-clip">
    <SpeedBackdrop />

    <header className="sticky top-0 z-20 border-b border-white/6 bg-[rgba(18,10,36,.78)] backdrop-blur-lg">
      <div className={`${wrap} flex h-19 items-center justify-between gap-6 max-[700px]:h-16.5`}>
        <Logo />
        <nav className="flex items-center gap-6.5 text-[13px] font-bold text-(--muted) max-[700px]:hidden" aria-label="Main navigation">
          <a className="transition hover:text-(--text)" href="#signals">Signals</a><a className="transition hover:text-(--text)" href="#how-it-works">How it works</a><a className="transition hover:text-(--text)" href="#journal">Journal</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link className="inline-flex min-h-9.5 items-center justify-center rounded-md px-3.5 text-[13px] font-bold text-(--muted) hover:bg-white/7 max-[460px]:hidden" href="/login">Log in</Link>
          <Link className={`${btnSm} ${grad}`} href="/signup">Get started <Icon name="arrow" size={15} /></Link>
        </div>
      </div>
    </header>

    <section className="relative isolate flex min-h-[calc(100svh-4.75rem)] items-center overflow-hidden pt-10 pb-36 max-[700px]:pb-28">
      <HeroScene />
      <div className={`${wrap} relative z-10`}>
        <div className="max-w-152.5">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-(--line) bg-white/5 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[.12em] text-(--muted)"><span className="size-1.5 rounded-full bg-(--green) shadow-[0_0_10px_var(--green)]" />Built for MetaTrader 4 &amp; 5</span>
          <h1 className="text-[clamp(44px,6.2vw,88px)] font-black leading-[.95] tracking-[-.055em]">Trade the signal.<br /><span className={accentCls}>Track the edge.</span></h1>
          <p className="mt-6 max-w-132.5 text-[17px] leading-[1.7] text-(--muted) max-[700px]:text-[15px]">FISTrader gives you automated forex signals and a trading journal that syncs with your MetaTrader account, all in one dashboard.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className={`${btn} ${grad}`} href="/signup">Get started <Icon name="arrow" size={16} /></Link>
            <a className={`${btn} bg-white/10`} href="#how-it-works">See how it works</a>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-3 max-[560px]:grid-cols-1">
            {[
              ["chart", "Automated signals", "Entry, SL and TP on every setup."],
              ["book", "Forex journal", "Trades log themselves from your account."],
              ["shield", "MT4 / MT5 sync", "Read-only. We never place trades."],
            ].map(([icon, title, copy]) => <div className={`${card} p-4`} key={title}><div className="mb-3 grid size-9 place-items-center rounded-md bg-[rgba(240,68,127,.14)] text-[#ff83a8]"><Icon name={icon} size={18} /></div><h3 className="mb-1 text-[14px] font-extrabold tracking-[-.01em]">{title}</h3><p className="m-0 text-[12px] leading-[1.5] text-(--muted)">{copy}</p></div>)}
          </div>
        </div>
      </div>
    </section>

    {/* Speed band: scrolling sample signals */}
    <div className={`relative z-10 -my-8.5 overflow-hidden shadow-[0_0_40px_rgba(240,68,127,.35)] [transform:skewY(-1.8deg)] max-[700px]:-my-4.5 ${grad}`} aria-hidden="true">
      <div className="flex w-max animate-[marquee_38s_linear_infinite] motion-reduce:animate-none">
        {tickerItems.map((s, i) => (
          <span className="inline-flex items-center gap-2.5 whitespace-nowrap border-r border-white/30 px-7.5 py-3.75 text-[13px] font-black uppercase tracking-[.08em] text-white tabular-nums" key={i}>
            {s.pair} <span>{s.direction === "BUY" ? "▲" : "▼"}</span> {s.direction} <small className="text-xs font-bold opacity-80">{s.entry}</small>
          </span>
        ))}
      </div>
    </div>

    <section className="pt-32.5 pb-23 max-[700px]:pt-25 max-[700px]:pb-17" id="services">
      <div className={wrap}>
        <SectionHead eyebrow="The FISTrader signal service" copy="Our main focus is forex signals generated by the FISTrader team. Each idea includes the levels and context you need to assess it for yourself.">Every setup, <span className={accentCls}>clearly</span> defined.</SectionHead>
        <div className="grid grid-cols-2 gap-4.5 max-[700px]:grid-cols-1">
          <article className={`${card} min-h-67.5 p-7.25`}><Edge /><div className="grid size-12 place-items-center rounded-md bg-[rgba(240,68,127,.14)] text-[#ff83a8]"><Icon name="chart" size={23} /></div><h3 className="mt-5.5 mb-2.25 text-[23px] font-extrabold tracking-[-.035em]">Automated forex trading signals</h3><p className="max-w-112.5 leading-[1.65] text-(--muted)">View BUY and SELL setups with entry, stop loss, take profit, timeframe, risk-to-reward and status updates from active through to close.</p><div className="mt-4.5 flex flex-wrap gap-2"><span className={chip}>Major forex pairs</span><span className={chip}>Clear entry &amp; exit levels</span><span className={chip}>Active / TP / SL status</span></div><div className="mt-5.25"><a className={`${btnSm} ${grad}`} href="#signals">See sample signals <Icon name="arrow" size={14} /></a></div></article>
          <article className={`${card} min-h-55 p-7.25`}><Edge /><div className="grid size-12 place-items-center rounded-md bg-[rgba(240,68,127,.14)] text-[#ff83a8]"><Icon name="plus" size={23} /></div><h3 className="mt-5.5 mb-2.25 text-[23px] font-extrabold tracking-[-.035em]">Your own signals</h3><p className="max-w-112.5 leading-[1.65] text-(--muted)">Create and manage your own setups alongside our signal feed.</p><div className="mt-3.75 text-xs font-extrabold uppercase tracking-[.08em] text-[#ff9ab7]">Coming soon</div></article>
        </div>
        <div className="mt-5.5 flex items-center justify-center gap-2.25 text-center text-xs text-(--muted) max-[700px]:flex-wrap max-[700px]:items-start max-[700px]:leading-6" id="journal"><Icon name="book" size={17} /><span><strong className="text-[#dcd5e8]">Also available:</strong> a forex journal that syncs your trades from MT4 or MT5 accounts.</span><Link className="inline-flex items-center gap-1.25 font-extrabold text-[#ff8cad]" href="/signup">Explore FISTrader <Icon name="arrow" size={13} /></Link></div>
      </div>
    </section>

    <section className="relative bg-[linear-gradient(180deg,#1f1238,#150c2a)] py-37.5 [clip-path:polygon(0_60px,100%_0,100%_calc(100%-60px),0_100%)] max-[700px]:py-27.5 max-[700px]:[clip-path:polygon(0_32px,100%_0,100%_calc(100%-32px),0_100%)]" id="how-it-works">
      <div className={wrap}>
        <SectionHead eyebrow="A simple signal workflow">Stay focused on <span className={accentCls}>your</span> plan.</SectionHead>
        <div className="grid grid-cols-3 gap-4.5 max-[700px]:grid-cols-1">
          {[["01", "Find the setup", "Browse the latest forex pairs and signal direction from one clear feed."], ["02", "Review the levels", "Check entry, stop loss, take profit, timeframe and risk-to-reward."], ["03", "Make your own call", "Use the information to support your own research and trading decisions."]].map(([number, title, copy]) => <article className={`${card} p-6.25 hover:-translate-y-1`} key={number}><Edge /><span className="block text-[40px] font-black italic uppercase leading-none tracking-[-.04em] text-transparent [-webkit-text-stroke:1px_#f0447f]">{number}</span><h3 className="mt-4.5 mb-2.25 text-[19px] font-extrabold">{title}</h3><p className="m-0 leading-[1.65] text-(--muted)">{copy}</p></article>)}
        </div>
      </div>
    </section>

    <section className="py-23 max-[700px]:py-17" id="signals">
      <div className={wrap}>
        <SectionHead eyebrow="Signal desk" copy="A preview of the details included with every signal. Examples are illustrative, not recommendations.">Clarity in every <span className={accentCls}>setup.</span></SectionHead>
        <div className={card}>
          <div className="flex items-center justify-between border-b border-(--line) px-5.5 py-4.75"><strong>Latest signals</strong><Link className="text-xs font-extrabold text-[#ff8cad]" href="/dashboard/signals">See all signals →</Link></div>
          <div className="overflow-x-auto"><table className="w-full border-collapse text-left"><thead><tr><th className={th}>Pair</th><th className={th}>Direction</th><th className={th}>Entry</th><th className={th}>Stop loss</th><th className={th}>Take profit</th><th className={th}>R : R</th><th className={th}>Status</th></tr></thead><tbody>
            {signals.slice(0, 3).map((signal) => <tr className="transition hover:bg-[rgba(240,68,127,.07)]" key={signal.id}><td className={td}><strong>{signal.pair}</strong><div className="mt-1 text-[10px] text-(--muted)">{signal.timeframe} · {signal.time}</div></td><td className={`${td} font-extrabold ${signal.direction === "BUY" ? "text-(--green)" : "text-(--red)"}`}>{signal.direction}</td><td className={td}>{signal.entry}</td><td className={td}>{signal.stopLoss}</td><td className={td}>{signal.takeProfit}</td><td className={td}>{signal.rr}</td><td className={td}><span className={`${badge} ${statusBadge(signal.status)}`}>{signal.status}</span></td></tr>)}
          </tbody></table></div>
        </div>
      </div>
    </section>

    <section className="pt-2 pb-23 max-[700px]:pb-17">
      <div className={wrap}><div className={`flex items-center justify-between gap-6 bg-[linear-gradient(115deg,rgba(240,68,127,.22),rgba(139,63,240,.16))] p-9 [clip-path:polygon(0_0,calc(100%-40px)_0,100%_40px,100%_100%,40px_100%,0_calc(100%-40px))] max-[700px]:flex-col max-[700px]:items-start max-[700px]:p-6.5`}><div><h2 className="m-0 origin-bottom-left -skew-x-6 text-[clamp(26px,4vw,38px)] font-black tracking-[-.05em]">Find your next forex <span className={accentCls}>setup.</span></h2><p className="mt-2.25 text-(--muted)">Review clear signal examples and build a process that works for you.</p></div><Link className={`${btn} ${grad}`} href="/signup">Get started <Icon name="arrow" size={16} /></Link></div></div>
    </section>

    <footer className="border-t border-(--line) py-8 pb-7">
      <div className={wrap}>
        <div className="flex items-center justify-between gap-7.5 max-[700px]:flex-col max-[700px]:items-start"><Logo /><div className="text-[11px] text-(--muted)">© 2026 FISTrader. All rights reserved.</div></div>
        <p className="mt-5 max-w-190 text-[11px] leading-[1.6] text-[#817995]"><strong>Forex risk warning:</strong> Trading foreign exchange carries a high level of risk and may not be suitable for all investors. You could lose some or all of your investment. Signals and information provided by FISTrader are for educational and informational purposes only, are not financial advice, and do not guarantee results. Always do your own research and consider seeking independent advice.</p>
      </div>
    </footer>
  </main>;
}

/* =====================================================================
   Page components (kept in this file on purpose)
   ===================================================================== */

// Centered section heading with the slanted "zap" bar underneath
function SectionHead({ eyebrow, copy, children }) {
  return <div className="mx-auto mb-10.5 text-center max-[700px]:mb-7.5">
    <span className={eyebrowCls}>{eyebrow}</span>
    <h2 className="mt-3.25 origin-bottom -skew-x-6 text-[clamp(30px,4vw,48px)] font-black leading-[1.05] tracking-[-.05em]">{children}</h2>
    {copy && <p className="mx-auto mt-3.5 max-w-152.5 text-base leading-[1.7] text-(--muted)">{copy}</p>}
    <div className={`mx-auto mt-5.5 h-1 w-24 shadow-[0_0_16px_rgba(240,68,127,.8)] [transform:skewX(-35deg)] ${grad}`} aria-hidden="true" />
  </div>;
}

// Hot-pink glowing edge on the left of a card
function Edge({ className = "" }) {
  return <span className={`absolute top-4.5 left-0 h-9.5 w-0.75 shadow-[0_0_14px_#f0447f] ${grad} ${className}`} aria-hidden="true" />;
}

// Slow, blurred star layers (depth) + a few faint speed streaks. Static values avoid hydration mismatches.
function makeStars(count, seed, tints) {
  let a = seed;
  const rnd = () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; };
  return Array.from({ length: count }, () => `${(rnd() * 110 - 5).toFixed(2)}vw ${(rnd() * 100).toFixed(2)}vh 0 ${(rnd() * 0.5).toFixed(2)}px ${tints[Math.floor(rnd() * tints.length)]}`).join(",");
}

const STAR_LAYERS = [
  { shadow: makeStars(150, 11, ["rgba(255,255,255,.85)", "rgba(205,195,255,.75)"]), dx: 28, cls: "size-px blur-[.6px] opacity-60 animate-[drift_240s_ease-in-out_infinite_alternate]" },
  { shadow: makeStars(70, 29, ["rgba(255,255,255,.8)", "rgba(255,190,215,.7)", "rgba(190,170,255,.7)"]), dx: 50, cls: "size-0.5 blur-[1.2px] opacity-55 animate-[drift_170s_ease-in-out_infinite_alternate_reverse]" },
  { shadow: makeStars(24, 47, ["rgba(255,255,255,.8)", "rgba(200,180,255,.7)"]), dx: 90, cls: "size-0.75 blur-[2.4px] opacity-45 animate-[drift_120s_ease-in-out_infinite_alternate]" },
];

// Streaks are spread evenly, each with its own speed and start phase (plus an idle gap in the keyframes).
const STREAKS = [
  { top: "9%", w: 300, h: 1, d: 13, delay: 4, v: false },
  { top: "21%", w: 180, h: 2, d: 9, delay: 1, v: true },
  { top: "33%", w: 380, h: 1, d: 16, delay: 10, v: false },
  { top: "45%", w: 240, h: 2, d: 11, delay: 6.5, v: true },
  { top: "57%", w: 420, h: 1, d: 14, delay: 2, v: false },
  { top: "69%", w: 200, h: 2, d: 8.5, delay: 7.5, v: false },
  { top: "81%", w: 340, h: 1, d: 12, delay: 9, v: true },
  { top: "93%", w: 260, h: 2, d: 15, delay: 5, v: false },
];

function SpeedBackdrop() {
  return <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
    {STAR_LAYERS.map((l, i) => (
      <div key={i} className={`absolute top-0 left-0 rounded-full motion-reduce:animate-none ${l.cls}`} style={{ boxShadow: l.shadow, "--dx": `${l.dx}px` }} />
    ))}
    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,10,36,0)_55%,rgba(18,10,36,.85)_100%)]" />
    {STREAKS.map((s, i) => (
      <span
        key={i}
        className={`absolute left-0 block rounded-full opacity-35 will-change-transform motion-reduce:hidden ${s.v
          ? "bg-[linear-gradient(90deg,transparent,rgba(139,63,240,.55)_70%,#f1e3ff)] shadow-[0_0_12px_1px_rgba(139,63,240,.7)]"
          : "bg-[linear-gradient(90deg,transparent,rgba(240,68,127,.55)_70%,#fff)] shadow-[0_0_12px_1px_rgba(240,68,127,.7)]"}`}
        style={{ top: s.top, width: s.w, height: s.h, animation: `zap ${s.d}s linear -${s.delay}s infinite` }}
      />
    ))}
  </div>;
}

// Hero art: a road of light curving to a glowing horizon, with the rear of a supercar fading out at the bottom.
// Original illustration (generic car, no brand). Pulses run along the light trails.
function HeroScene() {
  return <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[64%] [mask-image:linear-gradient(90deg,transparent,#000_32%)] max-[860px]:w-full max-[860px]:opacity-45" aria-hidden="true">
<svg className="h-full w-full" viewBox="0 0 900 640" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs>
<linearGradient id="hs-tg" gradientUnits="userSpaceOnUse" x1="0" y1="205" x2="0" y2="680">
<stop offset="0" stopColor="#ffffff"/><stop offset=".1" stopColor="#ffb3cf"/><stop offset=".35" stopColor="#f0447f"/><stop offset=".72" stopColor="#8b3ff0" stopOpacity=".85"/><stop offset="1" stopColor="#8b3ff0" stopOpacity="0"/>
</linearGradient>
<linearGradient id="hs-tp" gradientUnits="userSpaceOnUse" x1="0" y1="205" x2="0" y2="680">
<stop offset="0" stopColor="#fff"/><stop offset=".5" stopColor="#ffd0e1"/><stop offset="1" stopColor="#fff" stopOpacity="0"/>
</linearGradient>
<radialGradient id="hs-vp"><stop offset="0" stopColor="#fff"/><stop offset=".1" stopColor="#ffc2d8" stopOpacity=".85"/><stop offset=".3" stopColor="#f0447f" stopOpacity=".35"/><stop offset="1" stopColor="#8b3ff0" stopOpacity="0"/></radialGradient>
<linearGradient id="hs-lens" x1="0" x2="1"><stop offset="0" stopColor="#f0447f" stopOpacity="0"/><stop offset=".5" stopColor="#fff"/><stop offset="1" stopColor="#8b3ff0" stopOpacity="0"/></linearGradient>
<filter id="hs-b6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="hs-b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="hs-b12" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
<linearGradient id="hs-cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3786"/><stop offset=".45" stopColor="#22163f"/><stop offset="1" stopColor="#0d0720"/></linearGradient>
<linearGradient id="hs-cc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#46347c"/><stop offset="1" stopColor="#1a1036"/></linearGradient>
<linearGradient id="hs-rim" x1="0" x2="1"><stop offset="0" stopColor="#ff85aa" stopOpacity="0"/><stop offset=".5" stopColor="#ff9cc0" stopOpacity=".8"/><stop offset="1" stopColor="#b98cff" stopOpacity="0"/></linearGradient>
<linearGradient id="hs-tl" x1="0" x2="1"><stop offset="0" stopColor="#f0447f"/><stop offset=".5" stopColor="#ff9cc0"/><stop offset="1" stopColor="#f0447f"/></linearGradient>
<linearGradient id="hs-fadeY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff"/><stop offset=".58" stopColor="#fff"/><stop offset=".92" stopColor="#000"/></linearGradient>
<linearGradient id="hs-fadeX" x1="0" x2="1"><stop offset="0" stopColor="#000"/><stop offset=".12" stopColor="#fff"/><stop offset=".88" stopColor="#fff"/><stop offset="1" stopColor="#000"/></linearGradient>
<mask id="hs-carMask" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="390"><rect width="800" height="390" fill="url(#hs-fadeY)"/></mask>
<mask id="hs-carMaskX" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="390"><rect width="800" height="390" fill="url(#hs-fadeX)"/></mask>
<radialGradient id="hs-ground"><stop offset="0" stopColor="#f0447f" stopOpacity=".5"/><stop offset="1" stopColor="#f0447f" stopOpacity="0"/></radialGradient>

</defs>
<circle cx="700" cy="212" r="190" fill="url(#hs-vp)" opacity=".8"/>
<g fill="none" stroke="url(#hs-tg)" strokeLinecap="round" filter="url(#hs-b6)" opacity=".7">
<path d="M692.0 209.0 C752.0 275.0 1.2 480.0 -140.0 680" strokeWidth="4.192" strokeOpacity="0.294" />
<path d="M693.1 209.4 C756.0 277.1 63.8 480.0 -58.6 680" strokeWidth="5.792000000000001" strokeOpacity="0.354" />
<path d="M694.3 209.9 C760.0 279.3 126.4 480.0 22.9 680" strokeWidth="7.295999999999999" strokeOpacity="0.40800000000000003" />
<path d="M695.4 210.3 C764.0 281.4 189.0 480.0 104.3 680" strokeWidth="8.64" strokeOpacity="0.44999999999999996" />
<path d="M696.6 210.7 C768.0 283.6 251.7 480.0 185.7 680" strokeWidth="9.728000000000002" strokeOpacity="0.49199999999999994" />
<path d="M697.7 211.1 C772.0 285.7 314.3 480.0 267.1 680" strokeWidth="10.528" strokeOpacity="0.516" />
<path d="M698.9 211.6 C776.0 287.9 376.9 480.0 348.6 680" strokeWidth="11.040000000000001" strokeOpacity="0.534" />
<path d="M700.0 212.0 C780.0 290.0 439.5 480.0 430.0 680" strokeWidth="11.200000000000001" strokeOpacity="0.54" />
<path d="M701.1 212.4 C784.0 292.1 502.1 480.0 511.4 680" strokeWidth="11.040000000000001" strokeOpacity="0.534" />
<path d="M702.3 212.9 C788.0 294.3 564.7 480.0 592.9 680" strokeWidth="10.528" strokeOpacity="0.516" />
<path d="M703.4 213.3 C792.0 296.4 627.3 480.0 674.3 680" strokeWidth="9.728000000000002" strokeOpacity="0.486" />
<path d="M704.6 213.7 C796.0 298.6 690.0 480.0 755.7 680" strokeWidth="8.64" strokeOpacity="0.444" />
<path d="M705.7 214.1 C800.0 300.7 752.6 480.0 837.1 680" strokeWidth="7.295999999999999" strokeOpacity="0.396" />
<path d="M706.9 214.6 C804.0 302.9 815.2 480.0 918.6 680" strokeWidth="5.792000000000001" strokeOpacity="0.34199999999999997" />
<path d="M708.0 215.0 C808.0 305.0 877.8 480.0 1000.0 680" strokeWidth="4.192" strokeOpacity="0.282" />
</g>
<g fill="none" stroke="url(#hs-tg)" strokeLinecap="round">
<path d="M692.0 209.0 C752.0 275.0 1.2 480.0 -140.0 680" strokeWidth="1.31" strokeOpacity="0.49" />
<path d="M691.5 209.0 C746.0 275.0 -8.8 480.0 -155.0 680" strokeWidth="0.6" strokeOpacity="0.24" />
<path d="M692.6 209.0 C759.2 275.0 13.2 480.0 -122.0 680" strokeWidth="0.6" strokeOpacity="0.24" />
<path d="M693.1 209.4 C756.0 277.1 63.8 480.0 -58.6 680" strokeWidth="1.81" strokeOpacity="0.59" />
<path d="M692.6 209.4 C750.0 277.1 53.8 480.0 -73.6 680" strokeWidth="0.6" strokeOpacity="0.29" />
<path d="M693.7 209.4 C763.2 277.1 75.8 480.0 -40.6 680" strokeWidth="0.6" strokeOpacity="0.29" />
<path d="M694.3 209.9 C760.0 279.3 126.4 480.0 22.9 680" strokeWidth="2.28" strokeOpacity="0.68" />
<path d="M693.8 209.9 C754.0 279.3 116.4 480.0 7.9 680" strokeWidth="0.6" strokeOpacity="0.34" />
<path d="M694.9 209.9 C767.2 279.3 138.4 480.0 40.9 680" strokeWidth="0.6" strokeOpacity="0.34" />
<path d="M695.4 210.3 C764.0 281.4 189.0 480.0 104.3 680" strokeWidth="2.7" strokeOpacity="0.75" />
<path d="M694.9 210.3 C758.0 281.4 179.0 480.0 89.3 680" strokeWidth="0.6" strokeOpacity="0.38" />
<path d="M696.0 210.3 C771.2 281.4 201.0 480.0 122.3 680" strokeWidth="0.6" strokeOpacity="0.38" />
<path d="M696.6 210.7 C768.0 283.6 251.7 480.0 185.7 680" strokeWidth="3.04" strokeOpacity="0.82" />
<path d="M696.1 210.7 C762.0 283.6 241.7 480.0 170.7 680" strokeWidth="0.6" strokeOpacity="0.41" />
<path d="M697.2 210.7 C775.2 283.6 263.7 480.0 203.7 680" strokeWidth="0.6" strokeOpacity="0.41" />
<path d="M697.7 211.1 C772.0 285.7 314.3 480.0 267.1 680" strokeWidth="3.29" strokeOpacity="0.86" />
<path d="M697.2 211.1 C766.0 285.7 304.3 480.0 252.1 680" strokeWidth="0.6" strokeOpacity="0.43" />
<path d="M698.3 211.1 C779.2 285.7 326.3 480.0 285.1 680" strokeWidth="0.6" strokeOpacity="0.43" />
<path d="M698.9 211.6 C776.0 287.9 376.9 480.0 348.6 680" strokeWidth="3.45" strokeOpacity="0.89" />
<path d="M698.4 211.6 C770.0 287.9 366.9 480.0 333.6 680" strokeWidth="0.6" strokeOpacity="0.45" />
<path d="M699.5 211.6 C783.2 287.9 388.9 480.0 366.6 680" strokeWidth="0.6" strokeOpacity="0.45" />
<path d="M700.0 212.0 C780.0 290.0 439.5 480.0 430.0 680" strokeWidth="3.5" strokeOpacity="0.9" />
<path d="M699.5 212.0 C774.0 290.0 429.5 480.0 415.0 680" strokeWidth="0.6" strokeOpacity="0.45" />
<path d="M700.6 212.0 C787.2 290.0 451.5 480.0 448.0 680" strokeWidth="0.6" strokeOpacity="0.45" />
<path d="M701.1 212.4 C784.0 292.1 502.1 480.0 511.4 680" strokeWidth="3.45" strokeOpacity="0.89" />
<path d="M700.6 212.4 C778.0 292.1 492.1 480.0 496.4 680" strokeWidth="0.6" strokeOpacity="0.44" />
<path d="M701.7 212.4 C791.2 292.1 514.1 480.0 529.4 680" strokeWidth="0.6" strokeOpacity="0.44" />
<path d="M702.3 212.9 C788.0 294.3 564.7 480.0 592.9 680" strokeWidth="3.29" strokeOpacity="0.86" />
<path d="M701.8 212.9 C782.0 294.3 554.7 480.0 577.9 680" strokeWidth="0.6" strokeOpacity="0.43" />
<path d="M702.9 212.9 C795.2 294.3 576.7 480.0 610.9 680" strokeWidth="0.6" strokeOpacity="0.43" />
<path d="M703.4 213.3 C792.0 296.4 627.3 480.0 674.3 680" strokeWidth="3.04" strokeOpacity="0.81" />
<path d="M702.9 213.3 C786.0 296.4 617.3 480.0 659.3 680" strokeWidth="0.6" strokeOpacity="0.4" />
<path d="M704.0 213.3 C799.2 296.4 639.3 480.0 692.3 680" strokeWidth="0.6" strokeOpacity="0.4" />
<path d="M704.6 213.7 C796.0 298.6 690.0 480.0 755.7 680" strokeWidth="2.7" strokeOpacity="0.74" />
<path d="M704.1 213.7 C790.0 298.6 680.0 480.0 740.7 680" strokeWidth="0.6" strokeOpacity="0.37" />
<path d="M705.2 213.7 C803.2 298.6 702.0 480.0 773.7 680" strokeWidth="0.6" strokeOpacity="0.37" />
<path d="M705.7 214.1 C800.0 300.7 752.6 480.0 837.1 680" strokeWidth="2.28" strokeOpacity="0.66" />
<path d="M705.2 214.1 C794.0 300.7 742.6 480.0 822.1 680" strokeWidth="0.6" strokeOpacity="0.33" />
<path d="M706.3 214.1 C807.2 300.7 764.6 480.0 855.1 680" strokeWidth="0.6" strokeOpacity="0.33" />
<path d="M706.9 214.6 C804.0 302.9 815.2 480.0 918.6 680" strokeWidth="1.81" strokeOpacity="0.57" />
<path d="M706.4 214.6 C798.0 302.9 805.2 480.0 903.6 680" strokeWidth="0.6" strokeOpacity="0.28" />
<path d="M707.5 214.6 C811.2 302.9 827.2 480.0 936.6 680" strokeWidth="0.6" strokeOpacity="0.28" />
<path d="M708.0 215.0 C808.0 305.0 877.8 480.0 1000.0 680" strokeWidth="1.31" strokeOpacity="0.47" />
<path d="M707.5 215.0 C802.0 305.0 867.8 480.0 985.0 680" strokeWidth="0.6" strokeOpacity="0.23" />
<path d="M708.6 215.0 C815.2 305.0 889.8 480.0 1018.0 680" strokeWidth="0.6" strokeOpacity="0.23" />
</g>
<g fill="none" stroke="url(#hs-tp)" strokeLinecap="round">
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M692.0 209.0 C752.0 275.0 1.2 480.0 -140.0 680" strokeWidth="2.18" style={{"--d": "4.2s", "--delay": "-0.0s"}}/>
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M694.3 209.9 C760.0 279.3 126.4 480.0 22.9 680" strokeWidth="2.77" style={{"--d": "5.86s", "--delay": "-2.74s"}}/>
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M696.6 210.7 C768.0 283.6 251.7 480.0 185.7 680" strokeWidth="3.22" style={{"--d": "4.42s", "--delay": "-0.18s"}}/>
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M698.9 211.6 C776.0 287.9 376.9 480.0 348.6 680" strokeWidth="3.47" style={{"--d": "6.08s", "--delay": "-2.92s"}}/>
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M701.1 212.4 C784.0 292.1 502.1 480.0 511.4 680" strokeWidth="3.47" style={{"--d": "4.64s", "--delay": "-0.36s"}}/>
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M703.4 213.3 C792.0 296.4 627.3 480.0 674.3 680" strokeWidth="3.22" style={{"--d": "6.3s", "--delay": "-3.1s"}}/>
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M705.7 214.1 C800.0 300.7 752.6 480.0 837.1 680" strokeWidth="2.77" style={{"--d": "4.86s", "--delay": "-0.54s"}}/>
<path className="hs-pulse" pathLength="1" strokeDasharray=".12 2" d="M708.0 215.0 C808.0 305.0 877.8 480.0 1000.0 680" strokeWidth="2.18" style={{"--d": "6.52s", "--delay": "-3.28s"}}/>
</g>
<ellipse cx="700" cy="212" rx="230" ry="3" fill="url(#hs-lens)" opacity=".85" filter="url(#hs-b2)"/>
<circle cx="700" cy="212" r="9" fill="#fff" filter="url(#hs-b2)"/>
<g transform="translate(268 296) scale(.7)">
<g mask="url(#hs-carMaskX)"><g mask="url(#hs-carMask)">
<ellipse cx="400" cy="300" rx="360" ry="46" fill="url(#hs-ground)" className="hs-tail"/>
<rect x="66" y="236" width="86" height="150" rx="20" fill="#06030e"/>
<rect x="648" y="236" width="86" height="150" rx="20" fill="#06030e"/>
<path d="M92 252 C98 214 140 190 200 182 L600 182 C660 190 702 214 708 252 L716 322 C718 348 702 366 672 370 L128 370 C98 366 82 348 84 322 Z" fill="url(#hs-cb)"/>
<path d="M108 240 C130 206 170 190 232 184 L568 184 C630 190 670 206 692 240" fill="none" stroke="url(#hs-rim)" strokeWidth="3"/>
<path d="M232 190 C247 142 284 108 340 100 L460 100 C516 108 553 142 568 190 Z" fill="url(#hs-cc)"/>
<path d="M264 186 C276 152 302 126 345 118 L455 118 C498 126 524 152 536 186 Z" fill="#0b0618"/>
<path d="M290 182 C300 156 320 138 350 130 L400 128 L360 182 Z" fill="#fff" opacity=".05"/>
<path d="M250 152 C268 120 300 106 345 100 L455 100 C500 106 532 120 550 152" fill="none" stroke="#ffb3cf" strokeOpacity=".6" strokeWidth="2"/>
<path d="M92 252 C98 214 140 190 200 182" fill="none" stroke="#ff9cc0" strokeOpacity=".45" strokeWidth="2"/>
<path d="M708 252 C702 214 660 190 600 182" fill="none" stroke="#b98cff" strokeOpacity=".45" strokeWidth="2"/>
<path d="M146 198 C290 168 510 168 654 198 L648 210 C510 186 290 186 152 210 Z" fill="#090513"/>
<path d="M146 198 C290 168 510 168 654 198" fill="none" stroke="#ff9cc0" strokeOpacity=".5" strokeWidth="1.5"/>
<g className="hs-tail">
<ellipse cx="400" cy="238" rx="340" ry="34" fill="#f0447f" opacity=".4" filter="url(#hs-b12)"/>
<path d="M122 234 L318 214 L482 214 L678 234 L674 248 L482 229 L318 229 L126 248 Z" fill="#f0447f" filter="url(#hs-b12)" opacity=".9"/>
<path d="M122 234 L318 214 L482 214 L678 234 L674 248 L482 229 L318 229 L126 248 Z" fill="url(#hs-tl)"/>
<path d="M326 221.5 L474 221.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
<ellipse cx="150" cy="242" rx="26" ry="7" fill="#ff7aa6" transform="rotate(-9 150 242)"/>
<ellipse cx="650" cy="242" rx="26" ry="7" fill="#ff7aa6" transform="rotate(9 650 242)"/>
</g>
<rect x="330" y="254" width="140" height="38" rx="6" fill="#0a0517" stroke="#fff" strokeOpacity=".07"/>
<path d="M176 304 L624 304 L598 358 L202 358 Z" fill="#06030d"/>
<g stroke="#fff" strokeOpacity=".07" strokeWidth="2">
<path d="M232 308 L238 354"/><path d="M270 308 L274 354"/><path d="M310 308 L312 354"/><path d="M350 308 L350 354"/><path d="M450 308 L450 354"/><path d="M490 308 L488 354"/><path d="M530 308 L526 354"/><path d="M568 308 L562 354"/>
</g>
<g>
<circle cx="296" cy="326" r="16" fill="#030108" stroke="#8b7aa8" strokeOpacity=".55" strokeWidth="3"/><circle cx="296" cy="326" r="7" fill="#f0447f" opacity=".3"/>
<circle cx="358" cy="330" r="16" fill="#030108" stroke="#8b7aa8" strokeOpacity=".55" strokeWidth="3"/><circle cx="358" cy="330" r="7" fill="#f0447f" opacity=".3"/>
<circle cx="442" cy="330" r="16" fill="#030108" stroke="#8b7aa8" strokeOpacity=".55" strokeWidth="3"/><circle cx="442" cy="330" r="7" fill="#f0447f" opacity=".3"/>
<circle cx="504" cy="326" r="16" fill="#030108" stroke="#8b7aa8" strokeOpacity=".55" strokeWidth="3"/><circle cx="504" cy="326" r="7" fill="#f0447f" opacity=".3"/>
</g>
</g></g>
</g>

</svg>
  </div>;
}