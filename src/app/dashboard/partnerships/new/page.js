"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeading from "@/components/dashboard/PageHeading";
import { useAccountData } from "@/components/context/AccountContext";
import supabase from "@/lib/supabaseClient";

const fieldClassName = "min-h-11.5 w-full rounded-[11px] border border-[var(--line)] bg-[rgba(8,4,18,.38)] px-3.25 text-[var(--text)] outline-none focus:border-[rgba(240,68,127,.72)] focus:ring-[3px] focus:ring-[rgba(240,68,127,.12)]";

export default function NewPartnershipPage() {
  const router = useRouter();
  const { accounts, loading: accountsLoading, error: accountsError } = useAccountData();
  const [user, setUser] = useState(null);
  const [accountId, setAccountId] = useState("");
  const [username, setUsername] = useState("");
  const [recipient, setRecipient] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const selectedAccountId = accountId || accounts[0]?.id || "";

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const {
          data: { user: authUser },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !authUser) {
          throw new Error("Your session could not be verified. Please sign in again.");
        }

        if (active) setUser(authUser);
      } catch (loadError) {
        if (active) setError(`Your session could not be loaded: ${loadError.message}`);
      } finally {
        if (active) setUserLoading(false);
      }
    }

    loadUser();
    return () => {
      active = false;
    };
  }, []);

  async function findRecipient(event) {
    event.preventDefault();
    setError("");
    setRecipient(null);
    setWorking(true);

    try {
      const { data, error: lookupError } = await supabase.rpc(
        "lookup_partnership_target",
        { p_username: username.trim() },
      );
      if (lookupError) throw lookupError;
      if (!data?.length) {
        setError("No other user was found with that exact username.");
        return;
      }
      setRecipient(data[0]);
    } catch (lookupError) {
      setError(`Could not look up that username: ${lookupError.message}`);
    } finally {
      setWorking(false);
    }
  }

  async function sendInvitation() {
    if (!user || !selectedAccountId || !recipient) {
      setError("Select one of your accounts and find a partner before sending.");
      return;
    }

    setError("");
    setWorking(true);
    try {
      const { error: expiryError } = await supabase.rpc("expire_account_partnership_requests");
      if (expiryError) throw expiryError;

      const { error: insertError } = await supabase
        .from("account_partnerships")
        .insert({
          trade_account: selectedAccountId,
          requester_id: user.id,
          target_id: recipient.id,
          status: "pending",
        });

      if (insertError) {
        if (insertError.code === "23505") {
          throw new Error("An active or pending invitation already exists for this account and user.");
        }
        throw insertError;
      }

      router.push("/dashboard/partnerships");
      router.refresh();
    } catch (insertError) {
      setError(`Invitation could not be sent: ${insertError.message}`);
    } finally {
      setWorking(false);
    }
  }

  return (
    <main>
      <PageHeading
        eyebrow="Account access"
        title="Invite a partner"
        description="Invitations are account-specific and expire after 48 hours. You can invite the same person to a different account separately."
      />

      {error && (
        <p className="mb-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
          {error}
        </p>
      )}

      {userLoading || accountsLoading ? (
        <section className="max-w-180 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-sm text-[var(--muted)]">
          Loading your accounts…
        </section>
      ) : accountsError ? (
        <section className="max-w-180 rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
          Your account context could not load your accounts: {accountsError}
        </section>
      ) : accounts.length === 0 ? (
        <section className="max-w-180 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5">
          <h2 className="m-0 text-lg">Connect an account first</h2>
          <p className="mb-4 mt-2 text-[13px] text-[var(--muted)]">
            You can invite a partner after you have an MT5 account.
          </p>
          <Link className="text-[13px] font-bold text-[#ff8cad]" href="/dashboard/accounts/new">
            Add an MT5 account →
          </Link>
        </section>
      ) : (
        <form
          className="grid max-w-180 gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6.5 shadow-[0_12px_40px_rgba(0,0,0,.08)]"
          onSubmit={findRecipient}
        >
          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">
            Account to share
            <select
              className={fieldClassName}
              value={selectedAccountId}
              onChange={(event) => setAccountId(event.target.value)}
              required
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-[13px] font-bold text-[#e8e2f5]">
            Partner username
            <input
              className={fieldClassName}
              autoComplete="off"
              minLength={3}
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setRecipient(null);
              }}
              placeholder="Enter their exact username"
              required
            />
            <span className="text-xs font-normal text-[var(--muted)]">
              Only the selected account is shared. Passwords and private journal notes are never shared.
            </span>
          </label>

          <button
            className="inline-flex min-h-10 items-center justify-center rounded-[10px] border border-[var(--line)] px-3.5 text-[13px] font-bold disabled:opacity-60"
            disabled={working || username.trim().length < 3}
            type="submit"
          >
            {working ? "Searching…" : "Find user"}
          </button>

          {recipient && (
            <div className="rounded-[11px] border border-[rgba(52,211,153,.25)] bg-[rgba(52,211,153,.08)] p-4">
              <p className="m-0 text-[13px] text-[var(--text)]">
                Send an account invitation to <strong>@{recipient.username}</strong>?
              </p>
              <button
                className="mt-3 inline-flex min-h-10 items-center justify-center rounded-[10px] bg-[var(--gradient)] px-3.5 text-[13px] font-bold disabled:opacity-60"
                disabled={working}
                onClick={sendInvitation}
                type="button"
              >
                {working ? "Sending…" : "Send invitation"}
              </button>
            </div>
          )}
        </form>
      )}
    </main>
  );
}
