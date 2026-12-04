"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icons";
import PageHeading from "@/components/dashboard/PageHeading";
import supabase from "@/lib/supabaseClient";

const views = [
  { id: "sharedByYou", label: "Shared by you" },
  { id: "sharedWithYou", label: "Shared with you" },
  { id: "invitations", label: "Invitations" },
  { id: "sent", label: "Sent" },
  { id: "history", label: "History" },
];

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString();
}

function formatDateTime(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export default function PartnershipsPage() {
  const [userId, setUserId] = useState(null);
  const [partnerships, setPartnerships] = useState([]);
  const [labels, setLabels] = useState({});
  const [activeView, setActiveView] = useState("sharedByYou");
  const [respondingId, setRespondingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPartnerships = useCallback(async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("Your session could not be verified. Please sign in again.");
    }

    const { error: expiryError } = await supabase.rpc("expire_account_partnership_requests");
    if (expiryError) throw expiryError;

    const { data, error: partnershipError } = await supabase
      .from("account_partnerships")
      .select("id, trade_account, requester_id, target_id, status, can_chat, can_refresh_data, created_at, responded_at, updated_at, expires_at, ended_at, ended_by")
      .or(`requester_id.eq.${user.id},target_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (partnershipError) throw partnershipError;

    const rows = data ?? [];
    let labelMap = {};
    if (rows.length > 0) {
      const { data: labelRows, error: labelError } = await supabase.rpc(
        "get_partnership_labels",
        { p_partnership_ids: rows.map((row) => row.id) },
      );
      if (labelError) throw labelError;

      labelMap = Object.fromEntries(
        (labelRows ?? []).map((row) => [row.partnership_id, row]),
      );
    }

    return { userId: user.id, rows, labelMap };
  }, []);

  useEffect(() => {
    let active = true;

    loadPartnerships()
      .then(({ userId: loadedUserId, rows, labelMap }) => {
        if (!active) return;
        setUserId(loadedUserId);
        setPartnerships(rows);
        setLabels(labelMap);
      })
      .catch((loadError) => {
        if (active) setError(`Partnerships could not be loaded: ${loadError.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadPartnerships]);

  const groupedPartnerships = useMemo(() => ({
    sharedByYou: partnerships.filter(
      (row) => row.requester_id === userId && row.status === "accepted",
    ),
    sharedWithYou: partnerships.filter(
      (row) => row.target_id === userId && row.status === "accepted",
    ),
    invitations: partnerships.filter(
      (row) => row.target_id === userId && row.status === "pending",
    ),
    sent: partnerships.filter(
      (row) => row.requester_id === userId && row.status === "pending",
    ),
    history: partnerships.filter(
      (row) => ["declined", "expired", "revoked"].includes(row.status),
    ),
  }), [partnerships, userId]);

  async function respondToInvitation(partnershipId, status) {
    if (!userId) return;
    setRespondingId(partnershipId);
    setError("");

    try {
      const { data, error: responseError } = await supabase
        .from("account_partnerships")
        .update({ status, responded_at: new Date().toISOString() })
        .eq("id", partnershipId)
        .eq("target_id", userId)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

      if (responseError) throw responseError;
      if (!data) {
        throw new Error("This invitation is no longer pending or you cannot respond to it.");
      }

      setPartnerships((current) => current.map((row) => (
        row.id === partnershipId ? { ...row, status, responded_at: new Date().toISOString() } : row
      )));
    } catch (responseError) {
      setError(`Could not ${status === "accepted" ? "accept" : "decline"} invitation: ${responseError.message}`);
    } finally {
      setRespondingId(null);
    }
  }

  async function endPartnership(partnershipId) {
    if (!userId) return;
    if (!window.confirm("End this account partnership? Shared account access will stop.")) return;

    setRespondingId(partnershipId);
    setError("");

    try {
      const endedAt = new Date().toISOString();
      const { data, error: endError } = await supabase
        .from("account_partnerships")
        .update({ status: "revoked", ended_at: endedAt, ended_by: userId })
        .eq("id", partnershipId)
        .eq("status", "accepted")
        .select("id")
        .maybeSingle();

      if (endError) throw endError;
      if (!data) throw new Error("This partnership has already ended or you cannot end it.");

      setPartnerships((current) => current.map((row) => (
        row.id === partnershipId
          ? { ...row, status: "revoked", ended_at: endedAt, ended_by: userId }
          : row
      )));
    } catch (endError) {
      setError(`Partnership could not be ended: ${endError.message}`);
    } finally {
      setRespondingId(null);
    }
  }

  const records = groupedPartnerships[activeView];

  return (
    <main>
      <PageHeading
        eyebrow="Account access"
        title="Partnerships"
        description="Manage account-specific invitations and accepted partnerships."
      />

      <div className="mb-5 flex justify-end">
        <Link
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--gradient)] px-4.5 font-bold shadow-[0_9px_28px_rgba(179,54,161,.22)] hover:brightness-110"
          href="/dashboard/partnerships/new"
        >
          <Icon name="plus" size={16} />
          Invite a partner
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded-[11px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] px-3.5 py-3 text-[13px] text-[#ffc0cd]" role="alert">
          {error}
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Partnership categories">
        {views.map((view) => (
          <button
            aria-selected={activeView === view.id}
            className={`min-h-10 rounded-[10px] border px-3.5 text-[12px] font-bold ${
              activeView === view.id
                ? "border-[rgba(240,68,127,.5)] bg-[rgba(240,68,127,.12)] text-[var(--text)]"
                : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
            }`}
            key={view.id}
            onClick={() => setActiveView(view.id)}
            role="tab"
            type="button"
          >
            {view.label} <span className="ml-1 text-[10px]">{groupedPartnerships[view.id].length}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]" aria-live="polite">
          Loading partnerships…
        </section>
      ) : records.length === 0 ? (
        <section className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-center">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-[15px] border border-[var(--line)] bg-[var(--surface-strong)] text-[#ff85aa]">
            <Icon name="users" />
          </div>
          <h2 className="m-0 text-lg">Nothing here yet</h2>
          <p className="mb-0 mt-2 text-[13px] text-[var(--muted)]">
            {activeView === "invitations"
              ? "Account partnership invitations sent to you will appear here."
              : "Partnerships for this category will appear here."}
          </p>
        </section>
      ) : (
        <section className="grid gap-3" aria-label={views.find((view) => view.id === activeView)?.label}>
          {records.map((record) => {
            const label = labels[record.id];
            const isIncoming = activeView === "invitations";
            const isOwnerSide = record.requester_id === userId;
            const otherUserId = isOwnerSide ? record.target_id : record.requester_id;
            const partnerName = label?.partner_username
              ? `@${label.partner_username}`
              : `User ${(otherUserId || "").slice(0, 8)}`;
            const accountName = label?.account_name || `Account ${record.trade_account.slice(0, 8)}`;
            const statusLabel = record.status === "accepted"
              ? "Accepted"
              : record.status === "declined"
              ? "Declined"
              : record.status === "expired"
              ? "Expired"
              : record.status === "revoked"
              ? "Ended"
              : "Pending";

            return (
              <article
                className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_12px_40px_rgba(0,0,0,.08)]"
                key={record.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="m-0 text-base">{accountName}</h2>
                    <p className="mb-0 mt-1 text-xs text-[var(--muted)]">
                      Account ID: {record.trade_account}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    record.status === "accepted"
                      ? "bg-[rgba(52,211,153,.12)] text-[var(--green)]"
                      : record.status === "declined"
                      ? "bg-[rgba(251,113,133,.12)] text-[#ffc0cd]"
                      : "bg-[rgba(251,191,36,.12)] text-[var(--amber)]"
                  }`}>
                    {statusLabel}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-[var(--line)] pt-3 text-[12px]">
                  <span className="text-[var(--muted)]">
                    {isOwnerSide ? "Shared with" : "Shared by"}{" "}
                    <strong className="text-[var(--text)]">{partnerName}</strong>
                  </span>
                  {record.status === "pending" ? (
                    <time className="text-[var(--muted)]" dateTime={record.expires_at}>
                      Expires {formatDateTime(record.expires_at)}
                    </time>
                  ) : (
                    <time className="text-[var(--muted)]" dateTime={record.updated_at || record.created_at}>
                      {formatDate(record.updated_at || record.created_at)}
                    </time>
                  )}
                </div>
                {isIncoming && (
                  <div className="mt-4 flex gap-2">
                    <button
                      className="min-h-9 rounded-[9px] bg-[var(--gradient)] px-3.5 text-[12px] font-bold disabled:opacity-60"
                      disabled={respondingId === record.id}
                      onClick={() => respondToInvitation(record.id, "accepted")}
                      type="button"
                    >
                      {respondingId === record.id ? "Updating…" : "Accept"}
                    </button>
                    <button
                      className="min-h-9 rounded-[9px] border border-[var(--line)] px-3.5 text-[12px] font-bold text-[var(--muted)] disabled:opacity-60"
                      disabled={respondingId === record.id}
                      onClick={() => respondToInvitation(record.id, "declined")}
                      type="button"
                    >
                      Decline
                    </button>
                  </div>
                )}
                {record.status === "accepted" && (
                  <button
                    className="mt-4 min-h-9 rounded-[9px] border border-[var(--line)] px-3.5 text-[12px] font-bold text-[var(--muted)] disabled:opacity-60"
                    disabled={respondingId === record.id}
                    onClick={() => endPartnership(record.id)}
                    type="button"
                  >
                    {respondingId === record.id
                      ? "Ending…"
                      : record.requester_id === userId
                      ? "Revoke access"
                      : "Leave partnership"}
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
