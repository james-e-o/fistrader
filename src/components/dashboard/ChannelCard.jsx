import Link from "next/link";
import { Icon } from "@/components/Icons";

export function ChannelAvatar({ name, large = false }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center border border-[var(--line)] bg-[var(--surface-strong)] font-extrabold text-[#ff85aa] ${large ? "h-16 w-16 rounded-[18px] text-lg" : "h-11 w-11 rounded-[13px] text-sm"}`}
    >
      {initials}
    </span>
  );
}

export default function ChannelCard({ channel }) {
  return (
    <Link
      href={`/signals/channels/${channel.id}`}
      className="flex flex-col gap-3.75 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-4.75 shadow-[0_12px_40px_rgba(0,0,0,.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff9ab7]"
    >
      <div className="flex items-center gap-3">
        <ChannelAvatar name={channel.name} />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[15px] font-extrabold">
            {channel.name}
            {channel.verified && (
              <span className="text-[#ff9ab7]" title="Verified">
                <Icon name="check" />
              </span>
            )}
          </div>
          <div className="text-[11px] text-[var(--muted)]">by {channel.ownerName}</div>
        </div>
      </div>
      <p className="m-0 line-clamp-2 text-xs text-[var(--muted)]">{channel.description}</p>
      <div className="mt-auto flex items-center justify-between gap-3 text-[11px]">
        <span className="rounded-full border border-[var(--line)] px-2 py-1 font-bold text-[var(--muted)]">
          {channel.strategyType}
        </span>
        <span className="text-[var(--muted)]">
          {channel.followers.toLocaleString("en-US")} followers
        </span>
      </div>
      <span className="text-xs font-extrabold text-[#ff9ab7]">View channel</span>
    </Link>
  );
}
