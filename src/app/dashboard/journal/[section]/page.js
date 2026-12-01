import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icons";
import { journalSections } from "@/lib/nav";
import PageHeading from "@/components/dashboard/PageHeading";

export default async function JournalSectionPage({ params }) {
  const { section } = await params;
  const page = journalSections.find((item) => item.href.endsWith(`/${section}`));
  if (!page || section === "journal") notFound();

  return <main>
    <PageHeading eyebrow="Trading journal" title={page.label} description={`Your ${page.label.toLowerCase()} workspace.`} />
    <section className="mx-auto my-13.75 max-w-185 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-7 py-11.25 text-center shadow-[0_12px_40px_rgba(0,0,0,.08)]">
      <div className="mx-auto mb-3.75 grid h-12 w-12 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]"><Icon name={page.icon} /></div>
      <h1 className="mb-2.25 text-[30px] tracking-[-.05em]">{page.label} will appear here</h1>
      <p className="mx-auto mb-5 leading-[1.6] text-[var(--muted)]">Connect an MT4 or MT5 trading account to start building your journal. This section will show your {page.label.toLowerCase()} once trade data is available.</p>
      <Link className="inline-flex min-h-9.5 items-center justify-center gap-2 rounded-[10px] bg-[var(--gradient)] px-3.5 text-[13px] font-bold" href="/dashboard/accounts">Connect account <Icon name="arrow" size={14} /></Link>
    </section>
  </main>;
}
