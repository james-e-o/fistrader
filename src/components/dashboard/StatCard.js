import { Icon } from "@/components/Icons";

export default function StatCard({ label, value, note, icon }) {
  return <article className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-4.75 shadow-[0_12px_40px_rgba(0,0,0,.08)] max-[460px]:p-3.5">
    <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)] max-[460px]:text-[10px]"><span>{label}</span><Icon name={icon} size={16} /></div>
    <div className="mt-4.25 text-[27px] font-extrabold tracking-[-.045em] max-[460px]:text-[23px]">{value}</div>
    <div className="mt-1.25 text-[11px] text-[var(--muted)]">{note}</div>
  </article>;
}
