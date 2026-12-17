"use client";

import Link from "next/link";
import { Icon } from "@/components/Icons";
import PageHeading from "@/components/dashboard/PageHeading";
import { useAccountData } from "@/components/context/AccountContext";

export default function AccountsPage() {
  const {
    accounts,
    connectionModes,
    loading,
    error,
    refreshAccountData,
    setSelectedAccountId,
  } = useAccountData();

  return (
    <main>
      <PageHeading
        eyebrow="MetaTrader 5 connections"
        title="Trading accounts"
        description="Manage your MT5 accounts and their connection modes."
      />

      <section className="mt-7">
        <div className="flex items-center justify-between gap-3 border-0 pb-3">
          <div>
            <h2 className="m-0 text-[15px]">Your accounts</h2>
            <span className="mt-1 block text-[11px] text-[var(--muted)]">{accounts.length} accounts</span>
          </div>
          <Link
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 text-[13px] font-bold hover:bg-[var(--surface-strong)]"
            href="/dashboard/accounts/new"
          >
            <Icon name="plus" size={15} />
            Add account
          </Link>
        </div>

        {loading ? (
          <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
            Loading your accounts, trades, and balance history…
          </section>
        ) : error ? (
          <section className="rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
            <p className="m-0">Account data could not be loaded: {error}</p>
            <button className="mt-3 font-bold underline" type="button" onClick={refreshAccountData}>
              Retry
            </button>
          </section>
        ) : accounts.length === 0 ? (
          <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-[34px_20px] text-center">
            <div className="mx-auto mb-3.75 grid h-12 w-12 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]">
              <Icon name="wallet" />
            </div>
            <h3 className="mb-1.75 text-sm">No accounts added yet</h3>
            <p className="mb-4 text-xs text-[var(--muted)]">Add an MT5 account to get started.</p>
            <Link
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4 text-[13px] font-bold"
              href="/dashboard/accounts/new"
            >
              <Icon name="plus" size={15} />
              Create account
            </Link>
          </div>
        ) : (
          <div className="grid gap-2.5">
            {accounts.map((account) => {
              const statusLabels = {
                pending: "Pending",
                connecting: "Connecting",
                connected: "Connected",
                disconnected: "Disconnected",
                error: "Error",
              };
              const statusColors = {
                pending: "bg-[rgba(251,191,36,.12)] text-[var(--amber)]",
                connecting: "bg-[rgba(96,165,250,.12)] text-[#93c5fd]",
                connected: "bg-[rgba(52,211,153,.12)] text-[var(--green)]",
                disconnected: "bg-[rgba(167,159,192,.12)] text-[var(--muted)]",
                error: "bg-[rgba(251,113,133,.12)] text-[#ffc0cd]",
              };
              const status = account.connectionStatus;
              const connectionModeLabel = connectionModes.find(
                (mode) => mode.key === account.connectionMode,
              )?.label ?? account.connectionMode ?? "";
              return (
                <Link
                  className="block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff85aa]"
                  href={`/dashboard/accounts/${encodeURIComponent(account.id)}`}
                  key={account.id}
                  onClick={() => setSelectedAccountId(account.id)}
                >
                  <article
                    className="flex justify-between gap-3.75 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 transition hover:bg-[var(--surface-strong)] max-[460px]:items-start max-[460px]:flex-col"
                  >
                    <div>
                      <strong className="block text-[13px]">{account.name}</strong>
                      <strong className="text-[13px]">MT5 · {account.accountNumber || "Login unavailable"}</strong>
                      <span className="mt-1 block text-[11px] text-[var(--muted)]">{account.server || "Broker server unavailable"}</span>
                      <span className="mt-1 block text-[11px] text-[var(--muted)]">
                        {connectionModeLabel}
                      </span>
                    </div>
                    <span className={`inline-flex h-fit items-center gap-1.5 rounded-full px-2.25 py-1.25 text-[11px] font-extrabold ${statusColors[status] ?? statusColors.pending}`}>
                      {statusLabels[status] ?? status}
                    </span>
                  </article>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
