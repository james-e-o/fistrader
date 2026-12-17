// src/components/accounts/ActivityDetailSheet.js
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  BALANCE_BADGE,
  BALANCE_CHIP,
  BALANCE_LABELS,
  JOURNAL_BADGE,
  PROFIT_CHIP,
  ZONES,
  formatDateTime,
  formatDuration,
  formatMoney,
  formatPrice,
  formatVolume,
  getJournalHref,
  getJournalStatus,
  getNetResult,
  getPriceReturn,
  getTone,
  getViewJournalHref,
  toMillis,
} from "@/components/accounts/activityFormat";

function Section({ title, children }) {
  return (
    <section className="mb-5">
      <h3 className="mb-1 text-[10px] font-extrabold uppercase tracking-[.14em] text-[#ff8cad]">{title}</h3>
      <dl className="m-0 divide-y divide-[var(--line)]">{children}</dl>
    </section>
  );
}

function DetailRow({ label, children, valueClass = "" }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-[12px]">
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd className={`m-0 text-right font-semibold ${valueClass}`}>{children}</dd>
    </div>
  );
}

const toneText = {
  positive: "text-[#6ee7b7]",
  negative: "text-[#fda4af]",
  neutral: "",
};

function TradeDetails({ trade, account, zone }) {
  const currency = account.currency ?? "";
  const side = String(trade.type ?? "").toUpperCase();
  const profit = Number(trade.profit ?? 0);
  const commission = Number(trade.commission ?? 0);
  const swap = Number(trade.swap ?? 0);
  const net = getNetResult(trade);
  const priceReturn = getPriceReturn(trade);
  const openMs = toMillis(trade.open_time);
  const closeMs = toMillis(trade.close_time);
  const journaled = getJournalStatus(trade) === "JOURNALED";
  const optionalPrice = (value) => (Number(value) > 0 ? formatPrice(value) : "—");

  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className={`mb-5 rounded-xl px-4 py-3 ${PROFIT_CHIP[getTone(profit)]}`}>
          <div className="text-[11px] opacity-80">Profit</div>
          <div className="text-xl font-extrabold">{formatMoney(profit, currency)}</div>
        </div>

        <Section title="Result">
          <DetailRow label="Profit" valueClass={toneText[getTone(profit)]}>{formatMoney(profit, currency)}</DetailRow>
          <DetailRow label="Commission" valueClass={toneText[getTone(commission)]}>{formatMoney(commission, currency)}</DetailRow>
          <DetailRow label="Swap" valueClass={toneText[getTone(swap)]}>{formatMoney(swap, currency)}</DetailRow>
          <DetailRow label="Net result" valueClass={toneText[getTone(net)]}>{formatMoney(net, currency)}</DetailRow>
          <DetailRow label="Price return" valueClass={priceReturn === null ? "" : toneText[getTone(priceReturn)]}>
            {priceReturn === null ? "—" : `${priceReturn > 0 ? "+" : ""}${priceReturn.toFixed(2)}%`}
          </DetailRow>
        </Section>
        <p className="-mt-3 mb-5 text-[11px] leading-[1.5] text-[var(--muted)]">
          Net result is profit plus commission and swap. MT5 records charges as negative numbers. Price return is the
          move from entry to exit in the trade&apos;s direction and ignores lot size.
        </p>

        <Section title="Execution">
          <DetailRow label="Volume">{formatVolume(trade.volume)} lots</DetailRow>
          <DetailRow label="Entry price">{formatPrice(trade.open_price)}</DetailRow>
          <DetailRow label="Exit price">{formatPrice(trade.close_price)}</DetailRow>
          <DetailRow label="Stop loss">{optionalPrice(trade.sl)}</DetailRow>
          <DetailRow label="Take profit">{optionalPrice(trade.tp)}</DetailRow>
          <DetailRow label="Duration">{closeMs !== null && openMs !== null ? formatDuration(closeMs - openMs) : "—"}</DetailRow>
        </Section>

        <Section title={`Timing (${ZONES[zone]?.label ?? "GMT"})`}>
          <DetailRow label="Opened">{formatDateTime(openMs, zone)}</DetailRow>
          <DetailRow label="Closed">{formatDateTime(closeMs, zone)}</DetailRow>
        </Section>

        <Section title="Details">
          <DetailRow label="Position ID">{trade.position_id ?? "—"}</DetailRow>
          <DetailRow label="MT5 status">{trade.status ?? "—"}</DetailRow>
          <DetailRow label="Magic number">{trade.magic ?? "—"}</DetailRow>
          <DetailRow label="Comment">{trade.comment || "—"}</DetailRow>
        </Section>

        <span className="sr-only">{side}</span>
      </div>

      <footer className="border-t border-[var(--line)] px-5 py-4">
        {journaled ? (
          <Link
            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-[rgba(134,239,172,.35)] bg-[rgba(134,239,172,.16)] px-4 text-[13px] font-bold text-[#86efac] transition hover:bg-[rgba(134,239,172,.24)]"
            href={getViewJournalHref(account.id, trade.id)}
          >
            View journal
          </Link>
        ) : (
          <Link
            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-[#f97316] px-4 text-[13px] font-bold text-white transition hover:brightness-110"
            href={getJournalHref(account.id, trade.id)}
          >
            Journal
          </Link>
        )}
      </footer>
    </>
  );
}

function BalanceDetails({ balance, account, zone }) {
  const currency = account.currency ?? "";
  const type = String(balance.type ?? "").toUpperCase();
  const amount = Number(balance.amount ?? 0);

  return (
    <div className="flex-1 overflow-y-auto px-5 py-4">
      <div className={`mb-5 rounded-xl px-4 py-3 ${BALANCE_CHIP[type] ?? BALANCE_CHIP.ADJUSTMENT}`}>
        <div className="text-[11px] opacity-80">{BALANCE_LABELS[type] ?? "Balance entry"}</div>
        <div className="text-xl font-extrabold">{formatMoney(amount, currency)}</div>
      </div>

      <Section title="Details">
        <DetailRow label="Type">
          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${BALANCE_BADGE[type] ?? BALANCE_BADGE.ADJUSTMENT}`}>
            {type || "BALANCE"}
          </span>
        </DetailRow>
        <DetailRow label="Amount" valueClass={toneText[getTone(amount)]}>{formatMoney(amount, currency)}</DetailRow>
        <DetailRow label={`Date and time (${ZONES[zone]?.label ?? "GMT"})`}>{formatDateTime(toMillis(balance.created_at), zone)}</DetailRow>
        <DetailRow label="Ticket">{balance.ticket ?? "—"}</DetailRow>
        <DetailRow label="Comment">{balance.comment || "—"}</DetailRow>
      </Section>

      <p className="m-0 text-[11px] leading-[1.5] text-[var(--muted)]">Balance entries are not journaled.</p>
    </div>
  );
}

export default function ActivityDetailSheet({ activity, account, zone, onClose }) {
  const closeRef = useRef(null);
  const open = Boolean(activity);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!activity) return null;

  const isTrade = activity.kind === "trade";
  const record = activity.record;
  const side = String(record.type ?? "").toUpperCase();
  const title = isTrade
    ? record.symbol || "Trade"
    : BALANCE_LABELS[side] ?? "Balance entry";
  const journalStatus = isTrade ? getJournalStatus(record) : null;
  const subtitle = isTrade
    ? `${side || "Trade"}${record.position_id ? ` · Position ${record.position_id}` : ""}`
    : `Ticket ${record.ticket ?? "—"}`;

  return (
    <div className="fixed inset-0 z-50">
      <style>{`
        @keyframes sheet-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes sheet-fade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      <button
        type="button"
        aria-label="Close details"
        className="absolute inset-0 cursor-default bg-[#080412]/70"
        style={{ animation: "sheet-fade .2s ease-out" }}
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-sheet-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col border-l border-[var(--line)] bg-[#1a1033] shadow-[-24px_0_70px_rgba(0,0,0,.45)]"
        style={{ animation: "sheet-in .22s ease-out" }}
      >
        <header className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="m-0 truncate text-[17px] font-bold" id="activity-sheet-title">{title}</h2>
            <p className="mb-0 mt-1 text-[12px] text-[var(--muted)]">{subtitle}</p>
            {journalStatus && (
              <span className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${JOURNAL_BADGE[journalStatus]}`}>
                {journalStatus}
              </span>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close details"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--line)] text-[16px] text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f0447f]"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        {isTrade ? (
          <TradeDetails trade={record} account={account} zone={zone} />
        ) : (
          <BalanceDetails balance={record} account={account} zone={zone} />
        )}
      </aside>
    </div>
  );
}