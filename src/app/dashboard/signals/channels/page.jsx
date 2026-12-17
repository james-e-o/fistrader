import Link from "next/link";
import PageHeading from "@/components/dashboard/PageHeading";
import ChannelsExplorer from "@/components/dashboard/ChannelsExplorer";
import { getCommunityChannels } from "@/lib/data";

export default function ChannelsPage() {
  return (
    <main>
      <PageHeading
        eyebrow="Signal channels"
        title="Explore channels"
        description="Follow community traders and the strategies behind their signals."
      >
        <Link
          href="/signals/channels/new"
          className="rounded-[11px] border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-2.5 text-xs font-bold text-[var(--text)] focus-visible:outline-2 focus-visible:outline-[#ff9ab7]"
        >
          Create channel
        </Link>
      </PageHeading>
      <ChannelsExplorer channels={getCommunityChannels()} />
    </main>
  );
}
