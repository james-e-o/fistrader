"use client";

import Link from "next/link";
import PageHeading from "@/components/dashboard/PageHeading";

const strategies = ["Breakout", "Scalping", "Swing", "Trend following", "Other"];
const field =
  "mt-1.5 w-full rounded-[11px] border border-[var(--line)] bg-black/10 px-3 py-2.5 text-xs text-[var(--text)] focus-visible:outline-2 focus-visible:outline-[#ff9ab7]";

export default function NewChannelPage() {
  return (
    <main>
      <Link href="/signals/channels" className="text-xs font-bold text-[var(--muted)]">
        Back to channels
      </Link>
      <PageHeading
        eyebrow="Signal channels"
        title="Create a channel"
        description="Set up the basics. You'll connect your strategy after this."
      />
      {/* TODO: Submit to the create-channel API when it exists. */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="grid max-w-xl gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5.25"
      >
        <label className="text-xs font-bold">
          Channel name
          <input name="name" required maxLength={40} className={field} />
        </label>
        <label className="text-xs font-bold">
          Short description
          <textarea name="description" rows={3} maxLength={160} className={field} />
        </label>
        <label className="text-xs font-bold">
          Strategy type
          <select name="strategy" className={field}>
            {strategies.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <p className="m-0 text-xs text-[var(--muted)]">
          Signals will be connected after your channel is created.
        </p>
        <button
          type="submit"
          className="justify-self-start rounded-[11px] border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-2.5 text-xs font-bold text-[var(--text)]"
        >
          Create channel
        </button>
      </form>
    </main>
  );
}
