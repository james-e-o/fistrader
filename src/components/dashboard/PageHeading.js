export default function PageHeading({ eyebrow, title, description, children }) {
  return <div className="mb-6 flex items-end justify-between gap-5 max-[700px]:items-start max-[700px]:flex-col">
    <div><span className="text-[11px] font-extrabold uppercase tracking-[.15em] text-[#ff8cad]">{eyebrow}</span><h1 className="mt-1.75 mb-0 text-[clamp(25px,3vw,34px)] tracking-[-.05em]">{title}</h1><p className="mt-1.75 mb-0 text-[13px] text-[var(--muted)]">{description}</p></div>
    {children}
  </div>;
}
