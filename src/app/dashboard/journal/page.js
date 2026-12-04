import Link from "next/link";
import { Icon } from "@/components/Icons";
import PageHeading from "@/components/dashboard/PageHeading";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export default async function JournalPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <main>
        <PageHeading eyebrow="Your trading journal" title="Journal" />
        <p className="rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
          Your session could not be verified. Please sign in again.
        </p>
      </main>
    );
  }

  const { data: journals, error } = await supabase
    .from("journals")
    .select("id, trade_id, trade_account, trade_title, trade_notes, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main>
      <PageHeading
        eyebrow="Your trading journal"
        title="Journal"
        description="Review your notes linked to trades from your MT5 accounts."
      />

      <div className="mb-5 flex justify-end">
        <Link
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110"
          href="/dashboard/journal/new"
        >
          <Icon name="plus" size={16} />
          New journal
        </Link>
      </div>

      {error ? (
        <section className="rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
          Journal entries could not be loaded: {error.message}
        </section>
      ) : journals.length === 0 ? (
        <section className="mx-auto mt-7 max-w-180 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 text-center shadow-[0_12px_40px_rgba(0,0,0,.08)]">
          <div className="mx-auto mb-3.75 grid h-12 w-12 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]">
            <Icon name="book" />
          </div>
          <h2 className="m-0 mb-1.5 text-xl">No journal entries yet</h2>
          <p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">
            Create an entry and link it to a trade in one of your MT5 accounts.
          </p>
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold hover:brightness-110"
            href="/dashboard/journal/new"
          >
            Create your first journal
            <Icon name="arrow" size={15} />
          </Link>
        </section>
      ) : (
        <section className="grid gap-3" aria-label="Journal entries">
          {journals.map((journal) => (
            <article
              className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_12px_40px_rgba(0,0,0,.08)]"
              key={journal.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="m-0 text-base">{journal.trade_title || `Trade #${journal.trade_id}`}</h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Account #{journal.trade_account}
                  </p>
                </div>
                <time className="text-xs text-[var(--muted)]" dateTime={journal.created_at}>
                  {new Date(journal.created_at).toLocaleDateString()}
                </time>
              </div>
              {journal.trade_notes && (
                <p className="mb-0 mt-4 whitespace-pre-wrap text-[13px] leading-[1.6] text-[var(--text)]">
                  {journal.trade_notes}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
