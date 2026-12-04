"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import PageHeading from "@/components/dashboard/PageHeading";

const inputClassName = "min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]";

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(true);
  const [form, setForm] = useState({ accountName: "", accountNumber: "", server: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const confirmationDialogRef = useRef(null);

  useEffect(() => {
    const dialog = confirmationDialogRef.current;
    if (!dialog) return;

    if (isConfirmationOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isConfirmationOpen && dialog.open) {
      dialog.close();
    }
  }, [isConfirmationOpen]);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.accountName.trim()) {
      setError("Enter a name for this trading account.");
      return;
    }
    if (!/^\d{4,20}$/.test(form.accountNumber.trim())) {
      setError("Enter a valid account number (4–20 digits).");
      return;
    }
    if (!form.server.trim()) {
      setError("Enter the broker server shown in your MetaTrader 5 account.");
      return;
    }
    if (!form.password) {
      setError("Enter the MT5 trading password for this account.");
      return;
    }

    setIsConfirmationOpen(true);
  }

  function confirmAccount() {
    setAccounts((current) => [...current, {
      id: `${Date.now()}-${form.accountNumber}`,
      name: form.accountName.trim(),
      accountNumber: form.accountNumber.trim(),
      server: form.server.trim(),
    }]);
    setForm({ accountName: "", accountNumber: "", server: "", password: "" });
    setIsConfirmationOpen(false);
    setIsFormOpen(false);
    setSuccess("Account added to this session. Secure MT5 account sync is not connected yet.");
  }

  return (
    <main>
      <PageHeading
        eyebrow="MetaTrader 5 connections"
        title="Trading accounts"
        description="Connect an MT5 account to sync trades into your journal."
      />

      <section className="mt-7">
        <div className="flex items-center justify-between gap-3 border-0 pb-3">
          <div>
            <h2 className="m-0 text-[15px]">Connected accounts</h2>
            <span className="mt-1 block text-[11px] text-[var(--muted)]">{accounts.length} accounts</span>
          </div>
          {accounts.length > 0 && (
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 text-[13px] font-bold hover:bg-[var(--surface-strong)]"
              type="button"
              onClick={() => {
                setIsFormOpen((isOpen) => !isOpen);
                setError("");
                setSuccess("");
              }}
            >
              <Icon name={isFormOpen ? "close" : "plus"} size={15} />
              {isFormOpen ? "Cancel" : "Add account"}
            </button>
          )}
        </div>

        {accounts.length === 0 ? (
          <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-[34px_20px] text-center">
            <div className="mx-auto mb-3.75 grid h-12 w-12 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]">
              <Icon name="wallet" />
            </div>
            <h3 className="mb-1.75 text-sm">No accounts connected</h3>
            <p className="m-0 text-xs text-[var(--muted)]">Connect an MT5 account to get started.</p>
          </div>
        ) : (
          <div className="grid gap-2.5">
            {accounts.map((account) => (
              <article
                className="flex justify-between gap-3.75 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 max-[460px]:items-start max-[460px]:flex-col"
                key={account.id}
              >
                <div>
                  <strong className="block text-[13px]">{account.name}</strong>
                  <strong className="text-[13px]">MT5 · {account.accountNumber}</strong>
                  <span className="mt-1 block text-[11px] text-[var(--muted)]">{account.server}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(251,191,36,.12)] px-2.25 py-1.25 text-[11px] font-extrabold text-[var(--amber)]">
                  Sync not active
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      {isFormOpen && (
        <section className="mt-6 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]">
          <h2 className="m-0 mb-1.5 text-xl">Connect an MT5 account</h2>
          <p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">
            Enter the actual MT5 trading password, not an investor/read-only password. This demo does not send or store credentials; secure account sync is not connected yet.
          </p>
          <form onSubmit={submit} noValidate>
            <div className="grid grid-cols-2 gap-4.25 max-[460px]:grid-cols-1">
              <label className="col-span-2 grid gap-2 text-[13px] font-bold text-[#e8e2f5] max-[460px]:col-span-1">
                Account name
                <input
                  className={inputClassName}
                  name="accountName"
                  autoComplete="off"
                  placeholder="e.g. Main live account"
                  value={form.accountName}
                  onChange={update}
                />
              </label>
              <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">
                Account number
                <input
                  className={inputClassName}
                  name="accountNumber"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 12345678"
                  value={form.accountNumber}
                  onChange={update}
                />
              </label>
              <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">
                Broker server
                <input
                  className={inputClassName}
                  name="server"
                  autoComplete="off"
                  placeholder="e.g. Broker-Live01"
                  value={form.server}
                  onChange={update}
                />
              </label>
              <label className="col-span-2 grid gap-2 text-[13px] font-bold text-[#e8e2f5] max-[460px]:col-span-1">
                MT5 trading password
                <input
                  className={inputClassName}
                  name="password"
                  type="password"
                  autoComplete="off"
                  value={form.password}
                  onChange={update}
                />
              </label>
            </div>
            {error && (
              <div className="mt-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
                {error}
              </div>
            )}
            {success && (
              <div className="mt-4 inline-flex rounded-[10px] bg-[rgba(52,211,153,.12)] p-2.5 text-[13px] text-[var(--green)]" role="status">
                {success}
              </div>
            )}
            <button
              className="mt-4.75 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110"
              type="submit"
            >
              <Icon name="link" size={16} />
              Connect account
            </button>
          </form>
        </section>
      )}
      <dialog
        ref={confirmationDialogRef}
        aria-labelledby="account-password-confirmation-title"
        aria-describedby="account-password-confirmation-description"
        className="w-[min(100%-2rem,30rem)] rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6 text-[var(--text)] shadow-[0_20px_70px_rgba(0,0,0,.45)] backdrop:bg-[rgba(0,0,0,.68)]"
        onCancel={(event) => {
          event.preventDefault();
          setIsConfirmationOpen(false);
        }}
      >
        <h2 id="account-password-confirmation-title" className="m-0 text-lg">Confirm your MT5 password</h2>
        <p id="account-password-confirmation-description" className="mb-5 mt-2 text-sm leading-6 text-[var(--muted)]">
          Confirm that this is the actual trading/master password for this MT5 account, not an investor or read-only password. The credential will not be sent or stored by this demo.
        </p>
        <div className="flex justify-end gap-3">
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 text-sm font-bold hover:brightness-110"
            type="button"
            onClick={() => setIsConfirmationOpen(false)}
          >
            Go back
          </button>
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--gradient)] px-4 text-sm font-bold hover:brightness-110"
            type="button"
            onClick={confirmAccount}
          >
            Confirm and add account
          </button>
        </div>
      </dialog>
    </main>
  );
}
