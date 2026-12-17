"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageHeading from "@/components/dashboard/PageHeading";
import AccountSubnav from "@/components/accounts/AccountSubnav";
import { useAccountData } from "@/components/context/AccountContext";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function formatAmount(value, currency) {
  const amount = Number(value ?? 0);
  return `${currency ? `${currency} ` : ""}${new Intl.NumberFormat().format(amount)}`;
}

export default function AccountDetailPage() {
  const params = useParams();
  const accountId = params.accountId;
  const {
    accounts,
    connectionModes,
    loading,
    error,
    setSelectedAccountId,
    refreshAccountData,
  } = useAccountData();
  const account = accounts.find((item) => item.id === accountId) ?? null;

  useEffect(() => {
    if (account) setSelectedAccountId(account.id);
  }, [account, setSelectedAccountId]);

  if (loading) {
    return <p className="text-sm text-[var(--muted)]">Loading account details…</p>;
  }

  if (error) {
    return (
      <section className="rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
        <p className="m-0">Account details could not be loaded: {error}</p>
        <button className="mt-3 font-bold underline" type="button" onClick={refreshAccountData}>
          Retry
        </button>
      </section>
    );
  }

  if (!account) {
    return (
      <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h1 className="m-0 text-xl">Account not found</h1>
        <p className="mb-4 mt-2 text-[13px] text-[var(--muted)]">
          This account is not available in your account context.
        </p>
        <Link className="text-[13px] font-bold text-[#ff8cad]" href="/dashboard/accounts">
          Back to accounts
        </Link>
      </section>
    );
  }

  const statusLabel = {
    pending: "Pending",
    connected: "Connected",
    connecting: "Connecting",
    error: "Error",
    disconnected: "Disconnected",
  }[account.connectionStatus] ?? account.connectionStatus;
  const modeLabel = connectionModes.find((mode) => mode.key === account.connectionMode)?.label
    ?? account.connectionMode;

  return (
    <main>
      <PageHeading
        eyebrow="MT5 account"
        title={account.name}
        description={`${modeLabel || "Unknown"} connection · ${account.server || "Broker server unavailable"}`}
      />

      <AccountSubnav accountId={account.id} active="overview" />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link className="text-[13px] font-bold text-[#ff8cad]" href="/dashboard/accounts">
          ← All accounts
        </Link>
      </div>

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Account metrics">
        {[
          ["Balance", account.balance],
          ["Equity", account.equity],
          ["Profit", account.profit],
        ].map(([label, amount]) => (
          <article className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5" key={label}>
            <p className="m-0 text-xs text-[var(--muted)]">{label}</p>
            <p className="mb-0 mt-2 text-xl font-bold">{formatAmount(amount, account.currency)}</p>
          </article>
        ))}
      </section>

      <section className="mt-5 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5">
        <h2 className="m-0 text-base">Account information</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            ["Account ID", account.id],
            ["MT5 login", account.accountNumber || "Unavailable"],
            ["Broker server", account.server || "Unavailable"],
            ["Broker", account.broker || "Unavailable"],
            ["Connection mode", modeLabel || "Unknown"],
            ["Connection status", statusLabel],
            ["Currency", account.currency || "Unavailable"],
            ["Leverage", account.leverage || "Unavailable"],
            ["Last MT5 sync", formatDate(account.fx_mt5_python_sync?.[0]?.last_sync_at)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-[var(--muted)]">{label}</dt>
              <dd className="mb-0 mt-1 break-all text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

    </main>
  );
}
