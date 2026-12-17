"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import PageHeading from "@/components/dashboard/PageHeading";
import AccountSubnav from "@/components/accounts/AccountSubnav";
import { useAccountData } from "@/components/context/AccountContext";

function formatAmount(value, currency) {
  return `${currency ? `${currency} ` : ""}${new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

export default function AccountAnalyticsPage() {
  const { accountId } = useParams();
  const {
    accounts,
    loading,
    error,
    refreshAccountData,
    setSelectedAccountId,
  } = useAccountData();
  const account = accounts.find((item) => item.id === accountId) ?? null;

  useEffect(() => {
    if (account) setSelectedAccountId(account.id);
  }, [account, setSelectedAccountId]);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading account analytics…</p>;

  if (error) {
    return (
      <section className="rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
        <p className="m-0">Account analytics could not be loaded: {error}</p>
        <button className="mt-3 font-bold underline" type="button" onClick={refreshAccountData}>Retry</button>
      </section>
    );
  }

  if (!account) {
    return (
      <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h1 className="m-0 text-xl">Account not found</h1>
        <Link className="mt-4 inline-block text-[13px] font-bold text-[#ff8cad]" href="/dashboard/accounts">Back to accounts</Link>
      </section>
    );
  }

  const closedTrades = account.trades.filter((trade) => trade.closeTime);
  const profits = closedTrades.map((trade) => Number(trade.profit ?? 0));
  const winners = profits.filter((profit) => profit > 0);
  const losers = profits.filter((profit) => profit < 0);
  const totalProfit = profits.reduce((total, profit) => total + profit, 0);
  const grossProfit = winners.reduce((total, profit) => total + profit, 0);
  const grossLoss = Math.abs(losers.reduce((total, profit) => total + profit, 0));
  const winRate = closedTrades.length ? (winners.length / closedTrades.length) * 100 : 0;
  const profitFactor = grossLoss ? grossProfit / grossLoss : null;
  const stats = [
    ["Closed trades", closedTrades.length],
    ["Win rate", `${winRate.toFixed(1)}%`],
    ["Net profit", formatAmount(totalProfit, account.currency)],
    ["Profit factor", profitFactor == null ? "—" : profitFactor.toFixed(2)],
  ];

  const symbolTotals = closedTrades.reduce((totals, trade) => {
    const symbol = trade.symbol || "Unknown";
    totals[symbol] = (totals[symbol] ?? 0) + Number(trade.profit ?? 0);
    return totals;
  }, {});
  const symbols = Object.entries(symbolTotals).sort((left, right) => right[1] - left[1]);

  return (
    <main>
      <PageHeading eyebrow="Account analytics" title={account.name} description="Performance summaries based on closed trades in this account." />
      <AccountSubnav accountId={account.id} active="analytics" />

      {closedTrades.length === 0 ? (
        <div className="mb-5 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 text-[13px] text-[var(--muted)]">
          Analytics will appear after closed trade history is available.
        </div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Account performance summary">
            {stats.map(([label, value]) => (
              <article className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5" key={label}>
                <p className="m-0 text-xs text-[var(--muted)]">{label}</p>
                <p className="mb-0 mt-2 text-xl font-bold">{value}</p>
              </article>
            ))}
          </section>

          <section className="mt-5 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="m-0 text-base">Profit by symbol</h2>
            <div className="mt-4 divide-y divide-[var(--line)]">
              {symbols.map(([symbol, profit]) => (
                <div className="flex items-center justify-between gap-4 py-3 text-sm" key={symbol}>
                  <span className="font-semibold">{symbol}</span>
                  <span className={profit < 0 ? "font-semibold text-[#ff8b9b]" : "font-semibold text-[var(--green)]"}>
                    {formatAmount(profit, account.currency)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
