"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import PageHeading from "@/components/dashboard/PageHeading";

function Toggle({ label, description, checked, onChange }) {
  return <div className="flex items-center justify-between gap-3.75 border-b border-[var(--line)] py-3.75 last:border-0">
    <div><strong className="block text-[13px]">{label}</strong><span className="mt-1 block text-[11px] text-[var(--muted)]">{description}</span></div>
    <button className={`relative h-6 w-10.5 shrink-0 rounded-full transition-colors after:absolute after:top-0.75 after:left-0.75 after:h-4.5 after:w-4.5 after:rounded-full after:bg-white after:transition-transform after:content-[''] ${checked ? "bg-[var(--pink)] after:translate-x-4.5" : "bg-[#433954]"}`} type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} />
  </div>;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [notifications, setNotifications] = useState({ signals: true, journal: false, product: true });
  const [saved, setSaved] = useState(false);

  function update(event) {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }));
    setSaved(false);
  }

  function save(event) {
    event.preventDefault();
    // TODO: Persist profile and notification preferences through the user settings API.
    setSaved(true);
  }

  return <main>
    <PageHeading eyebrow="Your preferences" title="Settings" description="Manage your profile and notification preferences." />
    <div className="grid grid-cols-2 gap-4 max-[700px]:grid-cols-1">
      <form className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]" onSubmit={save}>
        <h2 className="m-0 mb-1.5 text-xl">Profile</h2><p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">Update the details associated with your FIS Trader account.</p>
        <div className="grid gap-4">
          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">Full name<input className="min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]" name="name" autoComplete="name" value={profile.name} onChange={update} /></label>
          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">Email address<input className="min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]" name="email" type="email" autoComplete="email" value={profile.email} onChange={update} /></label>
        </div>
        <button className="mt-4.75 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110" type="submit">Save profile</button>
        {saved && <span role="status" className="ml-3 inline-flex items-center gap-1.5 rounded-full bg-[rgba(52,211,153,.12)] px-2.25 py-1.25 text-[11px] font-extrabold text-[var(--green)]">Saved for this session</span>}
      </form>
      <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]">
        <h2 className="m-0 mb-1.5 text-xl">Notifications</h2><p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">Choose the updates you would like to receive.</p>
        <div className="mt-3">
          <Toggle label="Signal updates" description="When new forex signals are published." checked={notifications.signals} onChange={(value) => setNotifications({ ...notifications, signals: value })} />
          <Toggle label="Journal reminders" description="Occasional prompts to review your journal." checked={notifications.journal} onChange={(value) => setNotifications({ ...notifications, journal: value })} />
          <Toggle label="Product news" description="Important FIS Trader feature updates." checked={notifications.product} onChange={(value) => setNotifications({ ...notifications, product: value })} />
        </div>
        <p className="mt-3.75 mb-0 text-[10px] text-[var(--muted)]">Preferences are local demo state and are not persisted.</p>
      </section>
    </div>
  </main>;
}
