"use client";

import { useState } from "react";
import { Icon } from "@/components/Icons";
import PageHeading from "@/components/dashboard/PageHeading";

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ platform: "MT5", accountNumber: "", server: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!/^\d{4,20}$/.test(form.accountNumber.trim())) {
      setError("Enter a valid account number (4–20 digits).");
      return;
    }
    if (!form.server.trim()) {
      setError("Enter the broker server shown in your MetaTrader account.");
      return;
    }
    if (!form.password) {
      setError("Enter the investor or read-only password for this account.");
      return;
    }
    // TODO: Send credentials only to the secure account-linking backend; never store the password in browser storage.
    setAccounts((current) => [...current, {
      id: `${Date.now()}-${form.accountNumber}`,
      platform: form.platform,
      accountNumber: form.accountNumber.trim(),
      server: form.server.trim(),
    }]);
    setForm((current) => ({ ...current, accountNumber: "", server: "", password: "" }));
    setSuccess("Account added to this session. Secure account sync is not connected yet.");
  }

  return <main>
    <PageHeading eyebrow="MetaTrader connections" title="Trading accounts" description="Connect an MT4 or MT5 account to sync trades into your journal." />
    <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]">
      <h2 className="m-0 mb-1.5 text-xl">Connect an account</h2>
      <p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">Use your investor/read-only password only. Do not enter your master trading password. Credentials are not sent or stored in this demo.</p>
      <form onSubmit={submit} noValidate>
        <div className="grid grid-cols-2 gap-4.25 max-[460px]:grid-cols-1">
          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">Platform
            <select className="min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]" name="platform" value={form.platform} onChange={update}><option value="MT5">MetaTrader 5</option><option value="MT4">MetaTrader 4</option></select>
          </label>
          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">Account number
            <input className="min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]" name="accountNumber" inputMode="numeric" autoComplete="off" placeholder="e.g. 12345678" value={form.accountNumber} onChange={update} />
          </label>
          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">Broker server
            <input className="min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]" name="server" autoComplete="off" placeholder="e.g. Broker-Live01" value={form.server} onChange={update} />
          </label>
          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">Investor / read-only password
            <input className="min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]" name="password" type="password" autoComplete="new-password" value={form.password} onChange={update} />
          </label>
        </div>
        {error && <div className="mt-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">{error}</div>}
        {success && <div className="mt-4 inline-flex rounded-[10px] bg-[rgba(52,211,153,.12)] p-2.5 text-[13px] text-[var(--green)]" role="status">{success}</div>}
        <button className="mt-4.75 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110" type="submit"><Icon name="link" size={16} /> Connect account</button>
      </form>
    </section>
    <section className="mt-8">
      <div className="flex items-center justify-between border-0 pb-3"><h2 className="m-0 text-[15px]">Connected accounts</h2><span className="text-[11px] text-[var(--muted)]">{accounts.length} accounts</span></div>
      {accounts.length === 0 ? <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-[34px_20px] text-center"><div className="mx-auto mb-3.75 grid h-12 w-12 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]"><Icon name="wallet" /></div><h3 className="mb-1.75 text-sm">No accounts connected</h3><p className="m-0 text-xs text-[var(--muted)]">Your connected MT4 and MT5 accounts will appear here.</p></div> :
        <div className="mt-2.75 grid gap-2.5">{accounts.map((account) => <article className="flex justify-between gap-3.75 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 max-[460px]:items-start max-[460px]:flex-col" key={account.id}><div><strong className="text-[13px]">{account.platform} · {account.accountNumber}</strong><span className="mt-1 block text-[11px] text-[var(--muted)]">{account.server}</span></div><span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(251,191,36,.12)] px-2.25 py-1.25 text-[11px] font-extrabold text-[var(--amber)]">Sync not active</span></article>)}</div>}
    </section>
  </main>;
}
