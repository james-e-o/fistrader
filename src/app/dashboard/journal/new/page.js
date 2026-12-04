import Link from "next/link";
import PageHeading from "@/components/dashboard/PageHeading";
import CreateJournalForm from "@/components/dashboard/CreateJournalForm";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export default async function NewJournalPage({ searchParams }) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <main>
        <PageHeading eyebrow="Trading journal" title="New journal entry" />
        <p className="rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
          Your session could not be verified. Please sign in again.
        </p>
      </main>
    );
  }

  const { data: accounts, error } = await supabase
    .from("trade_accounts")
    .select("id, account_name, mt_trade_history(id, symbol, type, profit, open_time, close_time)")
    .eq("owner", user.id);

  const query = await searchParams;
  const preferredAccountId = query?.accountId ?? "";
  const preferredTradeId = query?.tradeId ?? "";

  return (
    <main>
      <PageHeading
        eyebrow="Trading journal"
        title="New journal entry"
        description="Choose the MT5 account and trade this entry belongs to."
      />

      {error ? (
        <section className="rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
          Accounts and trades could not be loaded: {error.message}
        </section>
      ) : accounts.length === 0 ? (
        <section className="mx-auto mt-7 max-w-180 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 text-center">
          <h2 className="m-0 mb-1.5 text-xl">Connect an MT5 account first</h2>
          <p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">
            A journal entry must reference a trade from one of your connected accounts.
          </p>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--gradient)] px-4.5 font-bold"
            href="/dashboard/accounts"
          >
            Go to accounts
          </Link>
        </section>
      ) : (
        <CreateJournalForm
          accounts={accounts.map((account) => ({
            id: account.id,
            name: account.account_name || `Account ${account.id}`,
            trades: (account.mt_trade_history || []).map((trade) => ({
              id: trade.id,
              symbol: trade.symbol || "Trade",
              type: trade.type || "",
              profit: trade.profit,
              openTime: trade.open_time,
              closeTime: trade.close_time,
            })),
          }))}
          preferredAccountId={preferredAccountId}
          preferredTradeId={preferredTradeId}
        />
      )}
    </main>
  );
}
