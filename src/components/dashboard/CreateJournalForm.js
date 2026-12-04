"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/supabaseClient";

const fieldClassName = "min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]";

export default function CreateJournalForm({ accounts, preferredAccountId, preferredTradeId }) {
  const router = useRouter();
  const initialAccountId = accounts.some((account) => String(account.id) === String(preferredAccountId))
    ? String(preferredAccountId)
    : String(accounts[0]?.id ?? "");
  const initialAccount = accounts.find((account) => String(account.id) === initialAccountId);
  const initialTradeId = initialAccount?.trades.some((trade) => String(trade.id) === String(preferredTradeId))
    ? String(preferredTradeId)
    : "";
  const [accountId, setAccountId] = useState(initialAccountId);
  const [tradeId, setTradeId] = useState(initialTradeId);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedAccount = useMemo(
    () => accounts.find((account) => String(account.id) === accountId) ?? null,
    [accounts, accountId],
  );
  const trades = selectedAccount?.trades ?? [];

  function changeAccount(event) {
    setAccountId(event.target.value);
    setTradeId("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!selectedAccount || !trades.some((trade) => String(trade.id) === tradeId)) {
      setError("Choose a trade from the selected account.");
      return;
    }

    if (!notes.trim()) {
      setError("Add a note before creating the journal entry.");
      return;
    }

    setSaving(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setError("Your session could not be verified. Please sign in again.");
        return;
      }

      const selectedTrade = trades.find((trade) => String(trade.id) === tradeId);
      const { error: insertError } = await supabase.from("journals").insert({
        trade_account: selectedAccount.id,
        trade_id: selectedTrade.id,
        user_id: user.id,
        trade_title: `${selectedTrade.symbol} ${selectedTrade.type}`.trim(),
        trade_notes: notes.trim(),
      });

      if (insertError) {
        setError(
          insertError.code === "23505"
            ? "A journal entry already exists for this trade."
            : `Journal entry could not be saved: ${insertError.message}`,
        );
        return;
      }

      router.push("/dashboard/journal");
      router.refresh();
    } catch (submitError) {
      setError(`Journal entry could not be saved: ${submitError.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="grid max-w-180 gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]"
      onSubmit={submit}
    >
      <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">
        Trade account
        <select className={fieldClassName} value={accountId} onChange={changeAccount} required>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">
        Trade
        <select
          className={fieldClassName}
          value={tradeId}
          onChange={(event) => setTradeId(event.target.value)}
          required
          disabled={trades.length === 0}
        >
          <option value="">Select a trade</option>
          {trades.map((trade) => (
            <option key={trade.id} value={trade.id}>
              {trade.symbol} {trade.type} · #{trade.id}
            </option>
          ))}
        </select>
        {trades.length === 0 && (
          <span className="text-xs font-normal text-[var(--muted)]">
            This account has no synced trades yet.
          </span>
        )}
      </label>

      <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">
        Journal note
        <textarea
          className="min-h-36 w-full resize-y rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 py-3 text-[var(--text)] outline-none placeholder:text-[#746b8b] focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Record your reasoning, observations, and lessons from this trade."
          required
        />
      </label>

      {error && (
        <p className="m-0 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
          {error}
        </p>
      )}

      <button
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={saving || trades.length === 0}
      >
        {saving ? "Saving journal…" : "Create journal"}
      </button>
    </form>
  );
}
