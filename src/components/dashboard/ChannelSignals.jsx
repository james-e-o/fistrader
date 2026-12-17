"use client";

import { useMemo, useState } from "react";
import SignalCard from "@/components/dashboard/SignalCard";
import StatusTabs, { filterByStatus } from "@/components/dashboard/StatusTabs";

export default function ChannelSignals({ signals }) {
  const [status, setStatus] = useState("All");
  const visible = useMemo(() => filterByStatus(signals, status), [signals, status]);
  return (
    <section className="mt-5.5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="m-0 text-[15px]">Signals</h2>
        <StatusTabs value={status} onChange={setStatus} />
      </div>
      <div className="grid gap-3">
        {visible.map((s) => (
          <SignalCard key={s.id} signal={s} />
        ))}
      </div>
      {visible.length === 0 && (
        <div className="mt-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-center text-[var(--muted)]">
          This channel has no signals in this view yet.
        </div>
      )}
    </section>
  );
}
