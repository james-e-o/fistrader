import Link from "next/link";
import AdBanner from "@/components/dashboard/AdBanner";
import { SignalRow, signals } from "@/components/dashboard/SignalCard";
import StatCard from "@/components/dashboard/StatCard";
import PageHeading from "@/components/dashboard/PageHeading";
import { dashboardStats } from "@/lib/data";
import { Icon } from "@/components/Icons";

export default function DashboardPage() {
  return <main>
    <AdBanner />
    <PageHeading eyebrow="Your trading space" title="Welcome back" description="A clear view of your signals and trading journal." />
    <section className="mb-6.25 grid grid-cols-4 gap-3.5 max-[1100px]:grid-cols-2 max-[460px]:gap-2.25" aria-label="Account overview">{dashboardStats.map((stat) => <StatCard key={stat.label} {...stat} />)}</section>
    <div className="grid grid-cols-[1.35fr_.85fr] gap-4 max-[1100px]:grid-cols-1">
      <section className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_12px_40px_rgba(0,0,0,.08)]">
        <div className="flex items-center justify-between gap-3.75 border-b border-[var(--line)] px-5 py-4.75"><h2 className="m-0 text-[15px] tracking-[-.02em]">Latest signals</h2><Link className="text-[11px] font-extrabold text-[#ff8cad]" href="/dashboard/signals">View all signals →</Link></div>
        <div className="px-5">{signals.slice(0, 3).map((signal) => <SignalRow key={signal.id} signal={signal} />)}</div>
      </section>
      <section className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_12px_40px_rgba(0,0,0,.08)]">
        <div className="flex items-center justify-between gap-3.75 border-b border-[var(--line)] px-5 py-4.75"><h2 className="m-0 text-[15px] tracking-[-.02em]">Journal snapshot</h2><Link className="text-[11px] font-extrabold text-[#ff8cad]" href="/dashboard/journal">Open journal →</Link></div>
        <div className="p-5.5 text-center"><div className="mx-auto mb-2.5 grid h-10.5 w-10.5 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]"><Icon name="book" /></div><h3 className="m-0 mb-1.5 text-sm">Your journal starts here</h3><p className="mx-auto mb-3.5 max-w-7 text-[11px] leading-[1.55] text-[var(--muted)]">Connect your MetaTrader account to see synced forex trades and build a clearer picture of your process.</p><Link className="inline-flex min-h-9.5 items-center justify-center gap-2 rounded-[10px] bg-[var(--gradient)] px-3.5 text-[13px] font-bold" href="/dashboard/accounts">Connect account <Icon name="arrow" size={14} /></Link></div>
      </section>
    </div>
  </main>;
}
