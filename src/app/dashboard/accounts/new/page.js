"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import PageHeading from "@/components/dashboard/PageHeading";
import { useAccountData } from "@/components/context/AccountContext";
import supabase from "@/lib/supabaseClient";

const inputClassName = "min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]";
const dialogClassName = "fixed inset-0 m-auto max-w-[30rem] overflow-y-auto rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6 text-[var(--text)] shadow-[0_20px_70px_rgba(0,0,0,.45)] backdrop:bg-[rgba(0,0,0,.68)]";
const dialogStyle = {
  width: "min(30rem, calc(100vw - 2rem))",
  maxHeight: "calc(100dvh - 2rem)",
};
const historyRanges = [
  { label: "1 Month", code: "1m", disabled: false },
  { label: "3 Months", code: "3m", disabled: false },
  { label: "6 Months", code: "6m", disabled: false },
  { label: "1 Year", code: "1y", disabled: true },
  { label: "2 Years (Max)", code: "2y", disabled: true },
];

async function getFunctionError(error) {
  const fallbackMessage = error?.message || "The Supabase request failed.";
  if (!error?.context || typeof error.context.clone !== "function") {
    return { code: null, message: fallbackMessage };
  }

  try {
    const body = await error.context.clone().json();
    const details = body?.error && typeof body.error === "object" ? body.error : body;
    return {
      code: details?.code ?? body?.code ?? null,
      message: details?.message ?? (typeof body?.error === "string" ? body.error : fallbackMessage),
    };
  } catch {
    return { code: null, message: fallbackMessage };
  }
}

async function invokeMt5Function(name, body, accessToken) {
  const { data, error } = await supabase.functions.invoke(name, {
    body,
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (error) {
    const details = await getFunctionError(error);
    const functionError = new Error(details.message);
    functionError.code = details.code;
    throw functionError;
  }

  const response = typeof data === "string" ? JSON.parse(data) : data;
  if (!response?.success) {
    const details = response?.error;
    const functionError = new Error(
      details?.message ?? (typeof details === "string" ? details : "The MT5 request was not successful."),
    );
    functionError.code = details?.code ?? response?.code;
    throw functionError;
  }

  return response;
}

function isFullAccessPasswordError(error) {
  return error?.code === "LIVE_PASSWORD_NOT_ALLOWED"
    || /master password|full[- ]access password|master credentials/i.test(error?.message ?? "");
}

export default function NewAccountPage() {
  const router = useRouter();
  const {
    connectionModes,
    connectionModesLoading,
    connectionModesError,
    refreshAccountData,
    refreshConnectionModes,
  } = useAccountData();
  const [form, setForm] = useState({ accountName: "", accountNumber: "", server: "", password: "" });
  const [selectedModeKey, setSelectedModeKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [passwordConfirmed, setPasswordConfirmed] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);
  const confirmationDialogRef = useRef(null);
  const historyDialogRef = useRef(null);
  const connectionRef = useRef(null);
  const enabledModes = connectionModes.filter((mode) => mode.is_enabled);
  const selectedMode = connectionModes.find(
    (mode) => mode.key === selectedModeKey && mode.is_enabled,
  ) ?? enabledModes[0] ?? null;

  useEffect(() => {
    const confirmationDialog = confirmationDialogRef.current;
    if (confirmationDialog) {
      if (isConfirmationOpen && !confirmationDialog.open) confirmationDialog.showModal();
      else if (!isConfirmationOpen && confirmationDialog.open) confirmationDialog.close();
    }

    const historyDialog = historyDialogRef.current;
    if (historyDialog) {
      if (isHistoryOpen && !historyDialog.open) historyDialog.showModal();
      else if (!isHistoryOpen && historyDialog.open) historyDialog.close();
    }
  }, [isConfirmationOpen, isHistoryOpen]);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    setError("");

    if (!form.accountName.trim()) {
      setError("Enter a name for this trading account.");
      return;
    }
    if (!/^\d{4,20}$/.test(form.accountNumber.trim())) {
      setError("Enter a valid MT5 login (4–20 digits).");
      return;
    }
    if (!form.server.trim()) {
      setError("Enter the broker server shown in your MetaTrader 5 account.");
      return;
    }
    if (!form.password) {
      setError("Enter the MT5 investor/read-only password for this account.");
      return;
    }
    if (!selectedMode) {
      setError(connectionModesError
        ? `Connection modes could not be loaded: ${connectionModesError}`
        : "No connection modes are currently available.");
      return;
    }

    setPasswordConfirmed(false);
    setIsConfirmationOpen(true);
  }

  async function connectAccount() {
    if (!selectedMode) {
      setIsConfirmationOpen(false);
      setError("No connection modes are currently available.");
      return;
    }

    setIsConfirmationOpen(false);
    setPasswordConfirmed(false);
    setIsSubmitting(true);
    setError("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        throw new Error("No active session. Please sign in again.");
      }

      const result = await invokeMt5Function("mt5_python", {
        account_name: form.accountName.trim(),
        login: form.accountNumber.trim(),
        password: form.password,
        server: form.server.trim(),
        connection_mode: selectedMode.key,
      }, session.access_token);

      const accountId = result?.data?.trade_account?.id;
      if (!accountId) {
        throw new Error("The MT5 service did not return the saved account ID.");
      }

      connectionRef.current = {
        accountId,
        login: form.accountNumber.trim(),
        password: form.password,
        server: form.server.trim(),
        accessToken: session.access_token,
      };
      setSelectedRange("");
      setHistoryError("");
      setIsHistoryOpen(true);
    } catch (connectError) {
      if (connectError.code === "23514" || connectError.code === "CONNECTION_MODE_UNAVAILABLE") {
        setError("That connection mode is no longer available. Please choose another.");
        await refreshConnectionModes();
      } else {
        setError(isFullAccessPasswordError(connectError)
          ? "The connection rejected these credentials. Use only your MT5 investor/read-only password."
          : `MT5 connection failed: ${connectError.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function finishConnection() {
    const connection = connectionRef.current;
    if (!connection) {
      setIsHistoryOpen(false);
      router.push("/dashboard/accounts");
      return;
    }

    setIsHistoryOpen(false);
    setHistoryLoading(true);
    setForm((current) => ({ ...current, password: "" }));
    connectionRef.current = null;

    const accounts = await refreshAccountData();
    setHistoryLoading(false);
    const savedAccount = accounts?.find((account) => account.id === connection.accountId);
    router.push(savedAccount
      ? `/dashboard/accounts/${encodeURIComponent(savedAccount.id)}`
      : "/dashboard/accounts");
  }

  async function fetchHistory() {
    const connection = connectionRef.current;
    const range = historyRanges.find((option) => option.code === selectedRange && !option.disabled);
    if (!connection || !range) return;

    setHistoryLoading(true);
    setHistoryError("");

    try {
      await invokeMt5Function("mt5-history", {
        login: connection.login,
        password: connection.password,
        server: connection.server,
        account_id: connection.accountId,
        range: range.code,
      }, connection.accessToken);

      const accountId = connection.accountId;
      connectionRef.current = null;
      setForm((current) => ({ ...current, password: "" }));
      setIsHistoryOpen(false);
      const accounts = await refreshAccountData();
      const savedAccount = accounts?.find((account) => account.id === accountId);
      router.push(savedAccount
        ? `/dashboard/accounts/${encodeURIComponent(savedAccount.id)}`
        : "/dashboard/accounts");
    } catch (loadError) {
      setHistoryError(`History sync failed: ${loadError.message}`);
    } finally {
      setHistoryLoading(false);
    }
  }

  return (
    <main>
      <PageHeading
        eyebrow="MetaTrader 5 connections"
        title="Add trading account"
        description="Connect an MT5 account using an investor password and select its sync mode."
      />

      <section className="mt-6 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]">
        <h2 className="m-0 mb-1.5 text-xl">Connect an MT5 account</h2>
        <p className="mb-5.25 text-[13px] leading-[1.6] text-[var(--muted)]">
          Choose an available MT5 connection mode.
        </p>
        <fieldset className="mb-5 grid grid-cols-2 gap-3 border-0 p-0 max-[460px]:grid-cols-1">
          <legend className="mb-2 text-[13px] font-bold text-[#e8e2f5]">Connection mode</legend>
          {connectionModes.map((mode) => (
            <button
              className={`rounded-xl border p-4 text-left transition ${selectedMode?.key === mode.key
                ? "border-[rgba(240,68,127,.72)] bg-[rgba(240,68,127,.1)]"
                : mode.is_enabled
                  ? "border-[var(--line)] bg-[rgba(8,4,18,.24)] hover:bg-[var(--surface-strong)]"
                  : "cursor-not-allowed border-[var(--line)] bg-[rgba(8,4,18,.24)] opacity-60"}`}
              key={mode.key}
              type="button"
              disabled={!mode.is_enabled}
              aria-pressed={selectedMode?.key === mode.key}
              onClick={() => setSelectedModeKey(mode.key)}
            >
              <span className="block text-sm font-bold text-[var(--text)]">{mode.label}</span>
              <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                {mode.is_enabled ? mode.description : mode.disabled_reason}
              </span>
            </button>
          ))}
        </fieldset>
        {connectionModesLoading ? (
          <p className="mb-4 text-sm text-[var(--muted)]" role="status">Loading connection modes…</p>
        ) : connectionModesError ? (
          <p className="mb-4 text-sm text-[#ffc0cd]" role="alert">
            Connection modes could not be loaded: {connectionModesError}
          </p>
        ) : enabledModes.length === 0 ? (
          <p className="mb-4 text-sm text-[#ffc0cd]" role="alert">
            No connection modes are currently available.
          </p>
        ) : null}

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
              MT5 login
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
              MT5 investor/read-only password
              <span className="relative block">
                <input
                  className={`${inputClassName} pr-16`}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="off"
                  value={form.password}
                  onChange={update}
                />
                <button
                  className="absolute inset-y-0 right-3 text-xs font-bold text-[var(--muted)] hover:text-[var(--text)]"
                  type="button"
                  aria-label={showPassword ? "Hide investor password" : "Show investor password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            <p className="col-span-2 -mt-2 text-xs leading-5 text-[var(--muted)] max-[460px]:col-span-1">
              Provide only the investor/read-only password. Do not enter your master/live password. FISTrader is not responsible for trading activity performed using a master/live password you share.
            </p>
          </div>
          {error && (
            <div className="mt-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
              {error}
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
              type="submit"
              disabled={isSubmitting || connectionModesLoading || Boolean(connectionModesError) || !selectedMode}
            >
              <Icon name="link" size={16} />
              {isSubmitting ? "Connecting to MT5…" : "Review and connect"}
            </button>
            <Link
              className="text-[13px] font-bold text-[var(--muted)] hover:text-[var(--text)]"
              href="/dashboard/accounts"
            >
              Cancel
            </Link>
          </div>
        </form>
      </section>

      <dialog
        ref={confirmationDialogRef}
        aria-labelledby="account-password-confirmation-title"
        aria-describedby="account-password-confirmation-description"
        className={dialogClassName}
        style={dialogStyle}
        onCancel={(event) => {
          event.preventDefault();
          setPasswordConfirmed(false);
          setIsConfirmationOpen(false);
        }}
      >
        <h2 id="account-password-confirmation-title" className="m-0 text-lg text-[#ff9a61]">
          Confirm investor password sync
        </h2>
        <p id="account-password-confirmation-description" className="mb-4 mt-2 text-sm leading-6 text-[var(--muted)]">
          Review this before creating and syncing your account.
        </p>
        <p className="mb-4 text-sm leading-6 text-[var(--text)]">
          For security, use only your MT5 investor (read-only) password. If you don&apos;t have one, contact your broker. Never enter your full trading password.
        </p>
        <div className="mb-5 grid grid-cols-[1.25rem_1fr] gap-3 rounded-xl border border-[rgba(251,191,36,.65)] bg-[rgba(251,191,36,.12)] p-4 text-sm leading-6">
          <input
            className="mt-1 h-4 w-4 accent-[#f0447f]"
            type="checkbox"
            checked={passwordConfirmed}
            onChange={(event) => setPasswordConfirmed(event.target.checked)}
            aria-label="Confirm investor password and acknowledge full-access password risk"
          />
          <ul className="m-0 list-disc space-y-2 pl-4">
            <li>I confirm that I am using an investor (read-only) password.</li>
            <li>I understand FISTrader is not liable for losses or unauthorized trades resulting from full-access password use.</li>
          </ul>
        </div>
        <div className="flex justify-end gap-3">
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 text-sm font-bold hover:brightness-110"
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setPasswordConfirmed(false);
              setIsConfirmationOpen(false);
            }}
          >
            Cancel
          </button>
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--gradient)] px-4 text-sm font-bold hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={connectAccount}
            disabled={!passwordConfirmed || isSubmitting}
          >
            {isSubmitting ? "Connecting…" : "Confirm and connect"}
          </button>
        </div>
      </dialog>

      <dialog
        ref={historyDialogRef}
        aria-labelledby="history-range-title"
        aria-describedby="history-range-description"
        className={dialogClassName}
        style={dialogStyle}
        onCancel={(event) => {
          event.preventDefault();
          if (!historyLoading) finishConnection();
        }}
      >
        <h2 id="history-range-title" className="m-0 text-lg">Select history period</h2>
        <p id="history-range-description" className="mb-5 mt-2 text-sm leading-6 text-[var(--muted)]">
          Your MT5 account is connected. Choose how much trade history to sync.
        </p>
        <div className="grid gap-2">
          {historyRanges.map((range) => (
            <button
              className={`flex min-h-12 items-center justify-between rounded-xl border px-4 text-left text-sm font-semibold ${range.disabled
                ? "cursor-not-allowed border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] opacity-50"
                : selectedRange === range.code
                  ? "border-[rgba(240,68,127,.72)] bg-[rgba(240,68,127,.1)]"
                  : "border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-strong)]"}`}
              key={range.code}
              type="button"
              disabled={range.disabled || historyLoading}
              aria-pressed={selectedRange === range.code}
              onClick={() => setSelectedRange(range.code)}
            >
              {range.label}
              {range.disabled && <span className="text-xs font-normal">Coming soon</span>}
            </button>
          ))}
        </div>
        {historyError && (
          <p className="mt-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
            {historyError}
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 text-sm font-bold hover:brightness-110"
            type="button"
            disabled={historyLoading}
            onClick={finishConnection}
          >
            Not now
          </button>
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--gradient)] px-4 text-sm font-bold hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            disabled={!selectedRange || historyLoading}
            onClick={fetchHistory}
          >
            {historyLoading ? "Syncing history…" : "Fetch history"}
          </button>
        </div>
      </dialog>
    </main>
  );
}
