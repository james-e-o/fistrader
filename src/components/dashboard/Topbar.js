"use client";

import { useDashboard } from "@/components/dashboard/DashboardContext";
import { Icon } from "@/components/Icons";

export default function Topbar({ onMenuClick }) {
  // Server-provided profile: available on first paint, so no "Trader" placeholder flash
  const { profile } = useDashboard();
  const initials = (profile.name || profile.email || "Trader").slice(0, 1).toUpperCase();
  const iconButton = "inline-grid h-10 w-10 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)]";
  return <header className="sticky top-0 z-[25] flex h-17.5 items-center justify-end gap-4 border-b border-[var(--line)] bg-[rgba(18,10,36,.78)] px-8.5 backdrop-blur-xl max-[860px]:h-15.5 max-[860px]:justify-between max-[860px]:px-5 max-[700px]:px-4">
    <button className={`${iconButton} hidden max-[860px]:inline-grid`} type="button" aria-label="Open navigation menu" onClick={onMenuClick}>
      <Icon name="menu" />
    </button>
    <button className={iconButton} type="button" aria-label="Notifications"><Icon name="bell" /></button>
    <div className="flex items-center gap-2.5 border-l border-[var(--line)] pl-3.25">
      <div className="grid h-8.5 w-8.5 place-items-center rounded-full bg-[var(--gradient)] text-xs font-extrabold" aria-hidden="true">{initials}</div>
      <div><div className="text-xs font-extrabold">{profile.name || "Trader"}</div><div className="mt-0.5 text-[10px] text-[var(--muted)]">{profile.email}</div></div>
    </div>
  </header>;
}