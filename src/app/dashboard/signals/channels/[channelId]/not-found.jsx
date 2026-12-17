import Link from "next/link";

export default function ChannelNotFound() {
  return (
    <main className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-center">
      <h1 className="m-0 text-xl font-extrabold">Channel not found</h1>
      <p className="mb-4 mt-2 text-xs text-[var(--muted)]">
        This channel may have been removed or the link is wrong.
      </p>
      <Link href="/signals/channels" className="text-xs font-bold text-[#ff9ab7]">
        Browse channels
      </Link>
    </main>
  );
}
