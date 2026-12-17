"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PageHeading from "@/components/dashboard/PageHeading";
import CreateJournalForm from "@/components/dashboard/CreateJournalForm";
import { useAccountData } from "@/components/context/AccountContext";

export default function NewJournalPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--muted)]">Loading journal form…</p>}>
      <NewJournalContent />
    </Suspense>
  );
}

function NewJournalContent() {
  const searchParams = useSearchParams();
  const { accounts, loading, error, refreshAccountData } = useAccountData();
  const preferredAccountId = searchParams.get("accountId") ?? "";
  const preferredTradeId = searchParams.get("tradeId") ?? "";

  return (
    <main>
      <PageHeading
        eyebrow="Trading journal"
        title="New journal entry"
        description="Choose the MT5 account and trade this entry belongs to."
      />

      {loading ? (
        <section className="max-w-180 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-sm text-[var(--muted)]">
          Loading your accounts and trades…
        </section>
      ) : error ? (
        <section className="max-w-180 rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
          <p className="m-0">Accounts and trades could not be loaded: {error}</p>
          <button className="mt-3 font-bold underline" type="button" onClick={refreshAccountData}>
            Retry
          </button>
        </section>
      ) : accounts.length === 0 ? (
        <section className="mx-auto mt-7 max-w-180 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 text-center">
          <h2 className="m-0 mb-1.5 text-xl">Add an MT5 account first</h2>
          <p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">
            A journal entry must reference a trade from one of your accounts.
          </p>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--gradient)] px-4.5 font-bold"
            href="/dashboard/accounts/new"
          >
            Add account
          </Link>
        </section>
      ) : (
        <CreateJournalForm
          accounts={accounts.map((account) => ({
            id: account.id,
            name: account.name,
            trades: account.trades.map((trade) => ({
              id: trade.id,
              symbol: trade.symbol || "Trade",
              type: trade.type || "",
              profit: trade.profit,
              openTime: trade.openTime,
              closeTime: trade.closeTime,
            })),
          }))}
          preferredAccountId={preferredAccountId}
          preferredTradeId={preferredTradeId}
        />
      )}
    </main>
  );
}
