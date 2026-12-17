import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChannelAvatar } from "@/components/dashboard/ChannelCard";
import ChannelSignals from "@/components/dashboard/ChannelSignals";
import { Icon } from "@/components/Icons";
import { getChannel, getChannelStats, getSignalsByChannel } from "@/lib/data";

export default async function ChannelPage({ params }) {
  const { channelId } = await params;
  const channel = getChannel(channelId);
  if (!channel) notFound();
  if (channel.type === "official") redirect("/signals");

  const stats = getChannelStats(channel.id);
  const since = new Date(channel.createdAt).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  const statItems = [
    ["Total signals", stats.totalSignals],
    ["Active signals", stats.activeSignals],
    ["Win rate", stats.winRate === null ? "—" : `${stats.winRate}%`],
  ];

  return (
    <main>
      <Link href="/signals/channels" className="text-xs font-bold text-[var(--muted)]">
        Back to channels
      </Link>
      <header className="mt-3 flex flex-wrap items-start justify-between gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5.25">
        <div className="flex min-w-0 items-start gap-4">
          <ChannelAvatar name={channel.name} large />
          <div className="min-w-0">
            <h1 className="m-0 flex items-center gap-2 text-xl font-extrabold tracking-[-.02em]">
              {channel.name}
              {channel.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold">
                  <Icon name="check" />
                  Verified
                </span>
              )}
            </h1>
            <div className="mt-1 text-xs text-[var(--muted)]">
              by {channel.ownerName} (@{channel.ownerHandle})
            </div>
            <p className="mb-0 mt-2.5 max-w-xl text-xs text-[var(--muted)]">
              {channel.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full border border-[var(--line)] px-2 py-1 font-bold text-[var(--muted)]">
                {channel.strategyType}
              </span>
              <span className="py-1 text-[var(--muted)]">
                {channel.followers.toLocaleString("en-US")} followers
              </span>
              <span className="py-1 text-[var(--muted)]">Since {since}</span>
            </div>
          </div>
        </div>
        {/* TODO: Connect follow when channels are live. */}
        <button
          type="button"
          disabled
          className="cursor-not-allowed rounded-[11px] border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-2.5 text-xs font-bold text-[var(--muted)] opacity-60"
        >
          Follow
        </button>
      </header>
      <div className="mt-3 grid grid-cols-3 gap-3 max-[460px]:grid-cols-1">
        {statItems.map(([label, value]) => (
          <div
            key={label}
            className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-4"
          >
            <span className="block text-[10px] text-[var(--muted)]">{label}</span>
            <strong className="mt-1.5 block text-lg">{value}</strong>
          </div>
        ))}
      </div>
      <ChannelSignals signals={getSignalsByChannel(channel.id)} />
    </main>
  );
}
