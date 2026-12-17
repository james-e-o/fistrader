"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import PageHeading from "@/components/dashboard/PageHeading";
import AccountSubnav from "@/components/accounts/AccountSubnav";
import { useAccountData } from "@/components/context/AccountContext";
import supabase from "@/lib/supabaseClient";

const historyRanges = [
  { label: "1 Month", value: "1m" },
  { label: "3 Months", value: "3m" },
  { label: "6 Months", value: "6m" },
  { label: "1 Year", value: "1y" },
  { label: "2 Years", value: "2y" },
];

const fieldClass = "min-h-11 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3 text-sm text-[var(--text)] outline-none focus:border-[rgba(240,68,127,.72)] disabled:opacity-65";

function getErrorMessage(error) {
  return error?.message || "The request could not be completed.";
}

export default function AccountSettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--muted)]">Loading account settings…</p>}>
      <AccountSettings />
    </Suspense>
  );
}

function AccountSettings() {
  const { accountId } = useParams();
  const router = useRouter();
  const {
    accounts,
    loading,
    error,
    userId,
    refreshAccountData,
    setSelectedAccountId,
  } = useAccountData();
  const account = accounts.find((item) => item.id === accountId) ?? null;
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");
  const [formDraft, setFormDraft] = useState(null);
  const [range, setRange] = useState("1m");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [syncNotice, setSyncNotice] = useState("");
  const [deleteName, setDeleteName] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const initialForm = {
    accountName: account?.account_name || "",
    currency: account?.currency || "",
    broker: account?.broker || "",
    publicVisibility: Boolean(account?.public_visibility),
  };
  // FIXED: while accounts load (or if the account is missing) both `formDraft` and
  // `account` are empty, and `formDraft?.accountId === account?.id` was
  // `undefined === undefined`, which is true. That sent the code on to read
  // `formDraft.values` on a null draft and crashed. Both must exist now.
  const form =
    formDraft && account && formDraft.accountId === account.id
      ? formDraft.values
      : initialForm;

  useEffect(() => {
    if (!account) return;
    setSelectedAccountId(account.id);
  }, [account, setSelectedAccountId]);

  async function saveAccount(event) {
    event.preventDefault();
    setSaveError("");
    setSaveNotice("");

    const accountName = form.accountName.trim();
    if (!accountName) {
      setSaveError("Enter a name for this account.");
      return;
    }
    if (!userId) {
      setSaveError("Your session could not be verified. Please sign in again.");
      return;
    }

    setIsSaving(true);
    try {
      // CHANGED: currency is no longer sent. It comes from the MT5 connection and is a
      // foreign key to the currencies table, so free text could fail with a raw database
      // error. updated_at is also left out because a database trigger sets it.
      const { error: updateError } = await supabase
        .from("trade_accounts")
        .update({
          account_name: accountName,
          public_visibility: form.publicVisibility,
        })
        .eq("id", account.id)
        .eq("owner", userId);

      if (updateError) throw updateError;

      await refreshAccountData();
      setFormDraft(null);
      setIsEditing(false);
      setSaveNotice("Account information saved.");
    } catch (updateError) {
      setSaveError(`Could not save account information: ${getErrorMessage(updateError)}`);
    } finally {
      setIsSaving(false);
    }
  }

  async function syncHistory(event) {
    event.preventDefault();
    setSyncError("");
    setSyncNotice("");

    setIsSyncing(true);
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) {
        throw new Error("No active session. Please sign in again.");
      }

      const { data, error: functionError } = await supabase.functions.invoke("mt5-history", {
        body: {
          account_id: account.id,
          range,
        },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      // CHANGED: for any non-2xx response, invoke() only reports a generic
      // "non-2xx status code" error. The function's real message is in the response body.
      if (functionError) {
        let details = null;
        try {
          details = await functionError.context?.json();
        } catch {
          // the body was not JSON; fall back to the generic message
        }
        throw new Error(details?.error?.message || functionError.message);
      }

      const response = typeof data === "string" ? JSON.parse(data) : data;
      if (!response?.success) {
        throw new Error(response?.error?.message || "The history sync did not complete successfully.");
      }

      await refreshAccountData();
      setSyncNotice("Trade history synced successfully.");
    } catch (syncFailure) {
      setSyncError(`History sync failed: ${getErrorMessage(syncFailure)}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function deleteAccount() {
    setDeleteError("");
    if (deleteName !== account.name) {
      setDeleteError("Type the account name exactly to confirm deletion.");
      return;
    }
    if (!userId) {
      setDeleteError("Your session could not be verified. Please sign in again.");
      return;
    }

    setIsDeleting(true);
    try {
      const { error: deleteFailure } = await supabase
        .from("trade_accounts")
        .delete()
        .eq("id", account.id)
        .eq("owner", userId);
      if (deleteFailure) throw deleteFailure;

      await refreshAccountData();
      router.push("/dashboard/accounts");
    } catch (deletionFailure) {
      setDeleteError(`Could not delete the account: ${getErrorMessage(deletionFailure)}`);
      setIsDeleting(false);
    }
  }

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading account settings…</p>;

  if (error) {
    return (
      <section className="rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
        <p className="m-0">Account settings could not be loaded: {error}</p>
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

  return (
    <main>
      <PageHeading eyebrow="Account settings" title={account.name} description={`Account ID: ${account.id}`} />
      <AccountSubnav accountId={account.id} active="settings" />

      <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 text-lg font-bold">Edit account information</h2>
            <p className="mb-0 mt-1 text-sm text-[var(--muted)]">Update the account name and public profile preferences.</p>
          </div>
          {!isEditing && (
            <button className="min-h-10 rounded-xl border border-[var(--line)] px-4 text-sm font-bold hover:bg-[var(--surface-strong)]" type="button" onClick={() => setIsEditing(true)}>
              Edit
            </button>
          )}
        </div>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveAccount}>
          <label className="grid gap-2 text-sm font-semibold">
            Account name
            <input className={fieldClass} value={form.accountName} disabled={!isEditing || isSaving} onChange={(event) => setFormDraft({ accountId: account.id, values: { ...form, accountName: event.target.value } })} />
          </label>
          <label className="grid gap-2 text-sm font-semibold">
            Currency
            <input className={fieldClass} value={form.currency} disabled readOnly />
          </label>
          <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
            Broker
            <input className={fieldClass} value={form.broker} disabled readOnly />
            <span className="text-xs font-normal text-[var(--muted)]">Broker and currency details are provided by the MT5 connection.</span>
          </label>
          <label className="flex items-center justify-between gap-4 rounded-xl border border-[var(--line)] p-4 text-sm sm:col-span-2">
            <span>
              <span className="block font-semibold">Public visibility</span>
              <span className="mt-1 block text-xs text-[var(--muted)]">Allow other users to view this account&apos;s public information.</span>
            </span>
            <input
              aria-label="Enable public visibility"
              checked={form.publicVisibility}
              className="h-4 w-4 accent-[#f0447f]"
              disabled={!isEditing || isSaving}
              onChange={(event) => setFormDraft({ accountId: account.id, values: { ...form, publicVisibility: event.target.checked } })}
              type="checkbox"
            />
          </label>
          {saveError && <p className="m-0 text-sm text-[#ffc0cd] sm:col-span-2" role="alert">{saveError}</p>}
          {saveNotice && <p className="m-0 text-sm text-[var(--green)] sm:col-span-2" role="status">{saveNotice}</p>}
          {isEditing && (
            <div className="flex gap-2 sm:col-span-2">
              <button className="min-h-10 rounded-xl bg-[var(--gradient)] px-4 text-sm font-bold disabled:opacity-60" type="submit" disabled={isSaving}>
                {isSaving ? "Saving…" : "Save changes"}
              </button>
              <button
                className="min-h-10 rounded-xl border border-[var(--line)] px-4 text-sm font-bold"
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setFormDraft(null);
                  setSaveError("");
                  setIsEditing(false);
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </section>

      <section className="mt-5 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <h2 className="m-0 text-lg font-bold">Data management</h2>
        <p className="mb-4 mt-1 text-sm text-[var(--muted)]">Sync trade history using the credentials securely stored for this account.</p>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={syncHistory}>
          <label className="grid gap-2 text-sm font-semibold">
            History range
            <select className={fieldClass} value={range} disabled={isSyncing} onChange={(event) => setRange(event.target.value)}>
              {historyRanges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <p className="m-0 text-xs text-[var(--muted)] sm:col-span-2">
            The password remains on the server and is never loaded into this page. Existing history is not deleted before this sync.
          </p>
          {syncError && <p className="m-0 text-sm text-[#ffc0cd] sm:col-span-2" role="alert">{syncError}</p>}
          {syncNotice && <p className="m-0 text-sm text-[var(--green)] sm:col-span-2" role="status">{syncNotice}</p>}
          <div className="sm:col-span-2">
            <button className="min-h-10 rounded-xl border border-[var(--line)] px-4 text-sm font-bold disabled:opacity-60" type="submit" disabled={isSyncing}>
              {isSyncing ? "Syncing history…" : "Sync trade history"}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-5 rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.06)] p-5 sm:p-6">
        <h2 className="m-0 text-lg font-bold text-[#ffc0cd]">Danger zone</h2>
        <p className="mb-4 mt-2 text-sm text-[var(--muted)]">
          Permanently delete this account and its associated trades, balance history, and sync data. This cannot be undone.
        </p>
        <label className="grid max-w-lg gap-2 text-sm font-semibold">
          Type <span className="font-bold">{account.name}</span> to confirm
          <input className={fieldClass} value={deleteName} disabled={isDeleting} onChange={(event) => setDeleteName(event.target.value)} />
        </label>
        {deleteError && <p className="mb-0 mt-3 text-sm text-[#ffc0cd]" role="alert">{deleteError}</p>}
        <button className="mt-4 min-h-10 rounded-xl border border-[#fb7185] px-4 text-sm font-bold text-[#ffc0cd] disabled:cursor-not-allowed disabled:opacity-50" type="button" disabled={isDeleting || deleteName !== account.name} onClick={deleteAccount}>
          {isDeleting ? "Deleting account…" : "Delete account"}
        </button>
      </section>
    </main>
  );
}