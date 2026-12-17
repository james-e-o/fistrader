"use client";

import { useMemo, useState } from "react";
import ChannelCard from "@/components/dashboard/ChannelCard";

export default function ChannelsExplorer({ channels }) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return channels;
    return channels.filter((c) =>
      [c.name, c.ownerName, c.description, c.strategyType].some((f) => f.toLowerCase().includes(q)),
    );
  }, [channels, query]);

  return (
    <>
      <div className="relative mb-4 max-w-md">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search channels"
          placeholder="Search by channel, trader or strategy"
          className="w-full rounded-[11px] border border-[var(--line)] bg-black/10 py-2.5 pl-9 pr-16 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[#ff9ab7]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[11px] font-bold text-[var(--muted)]"
          >
            Clear
          </button>
        )}
      </div>
      {visible.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((c) => (
            <ChannelCard key={c.id} channel={c} />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-center text-[var(--muted)]">
          No channels match your search. Try a different name or strategy.
        </div>
      )}
    </>
  );
}
