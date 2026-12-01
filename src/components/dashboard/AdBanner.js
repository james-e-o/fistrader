"use client";

import { useState } from "react";
import { sponsoredAd } from "@/lib/data";

export default function AdBanner() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <aside className="relative mb-7.5 overflow-hidden rounded-[19px] border border-white/10 bg-[radial-gradient(ellipse_at_100%_0%,rgba(139,63,240,.36),transparent_40%),linear-gradient(110deg,#211138,#17102b_65%,#25123a)] px-8 py-7 max-[700px]:px-5 max-[700px]:py-6.25" aria-label="Sponsored offer">
      <button className="absolute top-3.75 right-3.75 z-[2] h-7.5 w-7.5 rounded-[9px] border-0 bg-white/[.07]" type="button" aria-label="Dismiss sponsored offer" onClick={() => setVisible(false)}>×</button>
      <div className="relative z-[1] grid grid-cols-[minmax(190px,1fr)_minmax(300px,1.1fr)] items-center gap-8 max-[1100px]:grid-cols-2 max-[700px]:grid-cols-1 max-[700px]:gap-5">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-[.15em] text-[#ff8cad]">{sponsoredAd.label} · {sponsoredAd.eyebrow}</div>
          <h2 className="my-2.75 max-w-122.5 text-[clamp(26px,3vw,39px)] leading-none tracking-[-.05em]">{sponsoredAd.title}</h2>
          <p className="m-0 max-w-110 text-xs leading-[1.6] text-[#c1b6d6]">{sponsoredAd.description}</p>
        </div>
        <div>
          <div className="mb-3 grid grid-cols-2 gap-2.5 max-[700px]:max-w-125">
            {sponsoredAd.offers.map((offer) => <div className="rounded-xl border border-white/10 bg-black/20 p-3.25" key={offer.title}>
              <strong className="block text-[19px] tracking-[-.03em] text-[#ff84a9]">{offer.title}</strong><span className="mt-1 block text-[10px] text-[#c1b6d6]">{offer.detail}</span>
            </div>)}
          </div>
          <div className="flex items-center gap-3 max-[460px]:items-start max-[460px]:flex-col">
            <a className="inline-flex min-h-9.5 items-center justify-center gap-2 rounded-[10px] bg-[var(--gradient)] px-3.5 text-[13px] font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110" href={sponsoredAd.href} target="_blank" rel="noopener noreferrer sponsored">
              {sponsoredAd.cta} <span aria-hidden="true">→</span>
            </a>
            <span className="text-[10px] text-[var(--muted)]">Partner terms apply</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
