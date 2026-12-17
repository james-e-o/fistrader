import { Icon } from "@/components/Icons";

export function SignalRow({ signal }) {
  return (
    <div className="grid grid-cols-[1.2fr_.65fr_.7fr_.7fr_auto] items-center gap-3 border-b border-white/[.06] py-3.75 last:border-0 max-[700px]:grid-cols-[1fr_auto_auto]">
      <div>
        <div className="text-[13px] font-extrabold">{signal.pair}</div>
        <span
          className={`mt-1 block text-[10px] font-extrabold ${signal.direction === "SELL" ? "text-[var(--red)]" : "text-[var(--green)]"}`}
        >
          {signal.direction}
        </span>
      </div>
      <div className="text-[10px] text-[var(--muted)] max-[700px]:hidden">
        Entry
        <strong className="mt-1 block text-[11px] font-bold text-[var(--text)]">
          {signal.entry}
        </strong>
      </div>
      <div className="text-[10px] text-[var(--muted)]">
        Take profit
        <strong className="mt-1 block text-[11px] font-bold text-[var(--text)]">
          {signal.takeProfit}
        </strong>
      </div>
      <div className="text-[10px] text-[var(--muted)] max-[700px]:hidden">
        {signal.timeframe}
        <strong className="mt-1 block text-[11px] font-bold text-[var(--text)]">
          {signal.time}
        </strong>
      </div>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.25 py-1.25 text-[11px] font-extrabold ${signal.status === "Active" ? "bg-[rgba(251,191,36,.12)] text-[var(--amber)]" : signal.status === "TP hit" ? "bg-[rgba(52,211,153,.12)] text-[var(--green)]" : "bg-[rgba(251,113,133,.12)] text-[var(--red)]"}`}
      >
        {signal.status}
      </span>
    </div>
  );
}

export default function SignalCard({ signal, channel, showChannel = false }) {
  return (
    <article className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-4.75 shadow-[0_12px_40px_rgba(0,0,0,.08)]">
      <div className="flex items-start justify-between gap-3.75">
        <div>
          <div className="text-[18px] font-extrabold tracking-[-.03em]">
            {signal.pair}{" "}
            <span
              className={`ml-1.75 inline text-[10px] font-extrabold ${signal.direction === "SELL" ? "text-[var(--red)]" : "text-[var(--green)]"}`}
            >
              {signal.direction}
            </span>
          </div>
          <div className="mt-1.25 text-[11px] text-[var(--muted)]">
            {signal.timeframe} timeframe · {signal.time}
          </div>
          {showChannel && channel && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-[var(--line)] px-2 py-1 text-[10px] font-bold text-[var(--muted)]">
                {channel.name}
              </span>
              {channel.type === "official" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold text-[var(--text)]">
                  <Icon name="check" size={12} />
                  Official
                </span>
              )}
            </div>
          )}
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.25 py-1.25 text-[11px] font-extrabold ${signal.status === "Active" ? "bg-[rgba(251,191,36,.12)] text-[var(--amber)]" : signal.status === "TP hit" ? "bg-[rgba(52,211,153,.12)] text-[var(--green)]" : "bg-[rgba(251,113,133,.12)] text-[var(--red)]"}`}
        >
          {signal.status}
        </span>
      </div>
      <div className="mt-4.75 grid grid-cols-5 gap-3 border-t border-[var(--line)] pt-4 max-[700px]:grid-cols-3 max-[700px]:gap-y-4 max-[460px]:grid-cols-2">
        <div>
          <span className="block text-[10px] text-[var(--muted)]">Entry</span>
          <strong className="mt-1.5 block text-xs">{signal.entry}</strong>
        </div>
        <div>
          <span className="block text-[10px] text-[var(--muted)]">Stop loss</span>
          <strong className="mt-1.5 block text-xs">{signal.stopLoss}</strong>
        </div>
        <div>
          <span className="block text-[10px] text-[var(--muted)]">Take profit</span>
          <strong className="mt-1.5 block text-xs">{signal.takeProfit}</strong>
        </div>
        <div>
          <span className="block text-[10px] text-[var(--muted)]">Risk : reward</span>
          <strong className="mt-1.5 block text-xs">{signal.rr}</strong>
        </div>
        <div>
          <span className="block text-[10px] text-[var(--muted)]">Timeframe</span>
          <strong className="mt-1.5 block text-xs">{signal.timeframe}</strong>
        </div>
      </div>
    </article>
  );
}
