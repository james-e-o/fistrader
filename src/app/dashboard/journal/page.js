import Link from "next/link";
import { Icon } from "@/components/Icons";
import PageHeading from "@/components/dashboard/PageHeading";

const metrics = ["Trades recorded", "Win rate", "Net P&L", "Avg. risk/reward"];

export default function JournalPage() {
  return <main>
    <PageHeading eyebrow="Your trading journal" title="Journal overview" description="Review your trading history and reflect on your decisions." />
    <section className="grid grid-cols-4 gap-3.5 max-[1100px]:grid-cols-2 max-[460px]:gap-2.25" aria-label="Journal statistics">{metrics.map((metric) => <article className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-4.75 shadow-[0_12px_40px_rgba(0,0,0,.08)] max-[460px]:p-3.5" key={metric}><div className="flex items-center justify-between text-xs font-bold text-[var(--muted)] max-[460px]:text-[10px]">{metric}<Icon name="chart" size={16} /></div><div className="mt-4.25 text-[27px] font-extrabold tracking-[-.045em] max-[460px]:text-[23px]">—</div><div className="mt-1.25 text-[11px] text-[var(--muted)]">Connect a MetaTrader account to begin</div></article>)}</section>
    <section className="mx-auto mt-7 max-w-180 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 text-center shadow-[0_12px_40px_rgba(0,0,0,.08)]">
      <div className="mx-auto mb-3.75 grid h-12 w-12 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]"><Icon name="wallet" /></div><h2 className="m-0 mb-1.5 text-xl">Bring your trades into focus</h2><p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">Connect an MT4 or MT5 account to sync your trade history to the journal. FIS Trader only supports forex trading accounts at this time.</p>
      <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110" href="/dashboard/accounts">Connect MetaTrader account <Icon name="arrow" size={15} /></Link>
    </section>
  </main>;
}
