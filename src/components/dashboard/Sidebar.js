"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icons";
import { Logo } from "@/components/Logo";
import { sidebarAd } from "@/lib/data";
import { journalSections, sidebarItems } from "@/lib/nav";

export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();
  const [journalOpen, setJournalOpen] = useState(pathname.startsWith("/dashboard/journal"));
  const activeClasses = "bg-white/[.07] text-[var(--text)] before:absolute before:top-2.25 before:bottom-2.25 before:-left-3.75 before:w-0.75 before:rounded-r before:bg-[var(--pink)] before:content-['']";
  const linkClasses = "relative flex min-h-10.5 items-center gap-3 rounded-[10px] px-3 text-[13px] font-bold text-[var(--muted)] transition hover:bg-white/[.07] hover:text-[var(--text)]";

  return <>
    {open && <button className="fixed inset-0 z-[35] border-0 bg-black/55" aria-label="Close navigation menu" onClick={onClose} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-63 flex-col border-r border-[var(--line)] bg-[rgba(18,10,36,.94)] px-3.75 pt-5.75 pb-3.75 backdrop-blur-xl transition-transform duration-300 max-[860px]:-translate-x-full ${open ? "max-[860px]:translate-x-0" : ""}`} aria-label="Dashboard navigation">
      <div className="px-2.5 pt-px pb-6"><Logo href="/dashboard" /></div>
      <nav className="grid gap-1.25">
        {sidebarItems.map((item) => {
          if (item.children) {
            const active = pathname.startsWith(item.href);
            return <div key={item.label}>
              <button type="button" className={`${linkClasses} w-full border-0 bg-transparent text-left ${active ? activeClasses : ""}`} aria-expanded={journalOpen} onClick={() => setJournalOpen((value) => !value)}>
                <Icon name={item.icon} /><span className="flex-1">{item.label}</span><span aria-hidden="true">{journalOpen ? "⌄" : "›"}</span>
              </button>
              {journalOpen && <div className="my-1 ml-6.5 grid gap-0.5">
                {journalSections.map((section) => <Link key={section.href} className={`rounded-lg px-2.75 py-2 text-xs ${pathname === section.href ? "bg-white/[.06] text-[var(--text)]" : "text-[var(--muted)] hover:bg-white/[.06] hover:text-[var(--text)]"}`} href={section.href} onClick={onClose}>{section.label}</Link>)}
              </div>}
            </div>;
          }
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          return <Link key={item.href} className={`${linkClasses} ${active ? activeClasses : ""}`} href={item.href} onClick={onClose}>
            <Icon name={item.icon} /><span>{item.label}</span>
          </Link>;
        })}
      </nav>
      <div className="mt-auto rounded-[15px] border border-[rgba(240,68,127,.2)] bg-[linear-gradient(145deg,rgba(240,68,127,.13),rgba(139,63,240,.12))] p-4">
        <div className="text-[9px] font-extrabold uppercase tracking-[.15em] text-[#ff8cad]">Ad · {sidebarAd.eyebrow}</div>
        <h3 className="mt-2.25 mb-1.25 text-[15px] font-bold">{sidebarAd.title}</h3>
        <p className="mb-3 text-[11px] leading-[1.5] text-[var(--muted)]">{sidebarAd.description}</p>
        <a className="text-[11px] font-extrabold text-[#ff9ab7]" href={sidebarAd.href} target="_blank" rel="noopener noreferrer sponsored">{sidebarAd.cta} →</a>
      </div>
    </aside>
  </>;
}
