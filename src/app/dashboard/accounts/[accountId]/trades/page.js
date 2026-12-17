"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageHeading from "@/components/dashboard/PageHeading";
import AccountSubnav from "@/components/accounts/AccountSubnav";
import ActivityDetailSheet from "@/components/accounts/ActivityDetailSheet";
import { useAccountData } from "@/components/context/AccountContext";
import {
  ZONES,
  BALANCE_BADGE,
  BALANCE_CHIP,
  BALANCE_LABELS,
  JOURNAL_BADGE,
  PROFIT_CHIP,
  formatDate,
  formatDuration,
  formatPrice,
  formatSigned,
  formatTime,
  formatVolume,
  getJournalStatus,
  getTone,
  toMillis,
} from "@/components/accounts/activityFormat";

const PAGE_SIZE = 50;
const BALANCE_TYPES = ["DEPOSIT", "WITHDRAWAL", "ADJUSTMENT"];
const ACTIVITY_OPTIONS = [
  { value: "all", label: "All activity" },
  { value: "trades", label: "Trades only" },
  { value: "balances", label: "Balances only" },
  { value: "DEPOSIT", label: "Deposits" },
  { value: "WITHDRAWAL", label: "Withdrawals" },
  { value: "ADJUSTMENT", label: "Adjustments" },
];
const INITIAL_FILTERS = { activity: "all", symbol: "all", side: "all", journal: "all" };

const selectClass = "h-8 rounded-lg border border-[var(--line)] bg-[rgba(8,4,18,.55)] px-2 text-[12px] text-[var(--text)] outline-none [color-scheme:dark] focus:border-[rgba(240,68,127,.72)]";
const headCell = "sticky top-0 z-20 whitespace-nowrap border-b border-[var(--line)] bg-[#21153f] px-3 py-2 text-left text-[11px] font-bold text-[var(--muted)]";
const pagerButton = "h-8 rounded-lg border border-[var(--line)] px-3 text-[12px] font-bold hover:bg-white/[.05] disabled:cursor-not-allowed disabled:opacity-40";

// Trades and balance entries merged into one list, newest first.
// Trades are dated by close time (the MT5 deal time), balance entries by their own time.
function buildActivities(account) {
  if (!account) return [];

  const trades = (account.trades ?? []).map((trade) => {
    const openMs = toMillis(trade.open_time);
    const closeMs = toMillis(trade.close_time);
    return {
      kind: "trade",
      key: `trade:${trade.id}`,
      time: closeMs ?? openMs,
      openMs,
      closeMs,
      durationMs: openMs !== null && closeMs !== null ? closeMs - openMs : null,
      record: trade,
    };
  });

  const balances = (account.balances ?? []).map((balance) => {
    const ms = toMillis(balance.created_at);
    return {
      kind: "balance",
      key: `balance:${balance.id}`,
      time: ms,
      openMs: ms,
      closeMs: null,
      durationMs: null,
      record: balance,
    };
  });

  return [...trades, ...balances].sort((a, b) => {
    if (a.time === null && b.time === null) return 0;
    if (a.time === null) return 1;
    if (b.time === null) return -1;
    return b.time - a.time;
  });
}

function ActivityRow({ item, zone, selected, onSelect }) {
  const record = item.record;
  const isTrade = item.kind === "trade";
  const rowBg = selected ? "bg-[#2b1e55]" : "bg-[#1a1033] group-hover:bg-[#241847]";
  const cell = `whitespace-nowrap border-b border-[var(--line)] px-3 py-1.5 align-middle ${rowBg}`;
  const dash = <span className="text-[var(--muted)]">—</span>;

  let label;
  let amount;
  let chipClass;
  let sideLabel;
  let sideClass;
  let statusLabel;
  let statusClass;

  if (isTrade) {
    const side = String(record.type ?? "").toUpperCase();
    const profit = Number(record.profit ?? 0);
    const status = getJournalStatus(record);
    label = record.symbol || "—";
    amount = formatSigned(profit);
    chipClass = PROFIT_CHIP[getTone(profit)];
    sideLabel = side || "—";
    sideClass = side === "BUY" ? "text-[#4ade80]" : side === "SELL" ? "text-[#fb7185]" : "text-[var(--muted)]";
    statusLabel = status;
    statusClass = JOURNAL_BADGE[status];
  } else {
    const type = String(record.type ?? "").toUpperCase();
    label = BALANCE_LABELS[type] ?? "Balance";
    amount = formatSigned(record.amount);
    chipClass = BALANCE_CHIP[type] ?? BALANCE_CHIP.ADJUSTMENT;
    sideLabel = "BALANCE";
    sideClass = "text-[var(--muted)]";
    statusLabel = type || "BALANCE";
    statusClass = BALANCE_BADGE[type] ?? BALANCE_BADGE.ADJUSTMENT;
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(item.key);
    }
  }

  return (
    <tr
      className="group cursor-pointer"
      onClick={() => onSelect(item.key)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <td className={`sticky left-0 z-10 min-w-[324px] ${cell}`}>
        <div className="grid w-[300px] grid-cols-[1.35fr_1fr_.55fr] items-center gap-2">
          <span className="truncate font-semibold">{label}</span>
          <span className={`inline-block rounded-md px-2 py-0.5 text-center font-semibold ${chipClass}`}>{amount}</span>
          <span className={`text-center text-[11px] font-bold ${sideClass}`}>{sideLabel}</span>
        </div>
      </td>
      <td className={cell}>
        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusClass}`}>{statusLabel}</span>
      </td>
      <td className={cell}>
        {formatDate(item.openMs, zone)} <span className="text-[var(--muted)]">{formatTime(item.openMs, zone)}</span>
      </td>
      <td className={cell}>
        {isTrade ? (
          <>
            {formatPrice(record.open_price)} <span className="text-[11px] text-[var(--muted)]">{formatVolume(record.volume)} lots</span>
          </>
        ) : dash}
      </td>
      <td className={cell}>
        {isTrade ? (
          <>
            {formatDate(item.closeMs, zone)} <span className="text-[var(--muted)]">{formatTime(item.closeMs, zone)}</span>
          </>
        ) : dash}
      </td>
      <td className={cell}>{isTrade ? formatPrice(record.close_price) : dash}</td>
      <td className={cell}>{isTrade ? formatDuration(item.durationMs) : dash}</td>
      <td className={cell}>
        {isTrade ? (
          getJournalStatus(record) === "JOURNALED" ? (
            <span className="font-semibold text-[#86efac]">View journal</span>
          ) : (
            <span className="font-semibold text-[#fb7185]">Journal</span>
          )
        ) : dash}
      </td>
    </tr>
  );
}

export default function AccountTradesPage() {
  const { accountId } = useParams();
  const {
    accounts,
    loading,
    error,
    refreshAccountData,
    setSelectedAccountId,
  } = useAccountData();
  const account = accounts.find((item) => item.id === accountId) ?? null;

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [zone, setZone] = useState("GMT");
  const [page, setPage] = useState(0);
  const [durationSort, setDurationSort] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (account) setSelectedAccountId(account.id);
  }, [account, setSelectedAccountId]);

  const activities = useMemo(() => buildActivities(account), [account]);

  const symbols = useMemo(
    () => [...new Set(
      activities
        .filter((item) => item.kind === "trade")
        .map((item) => item.record.symbol)
        .filter(Boolean),
    )].sort(),
    [activities],
  );

  // Symbol, side and journal filters only make sense for trades
  const tradeOnlyFilterActive = filters.symbol !== "all" || filters.side !== "all" || filters.journal !== "all";

  const filtered = useMemo(() => activities.filter((item) => {
    if (filters.activity === "trades" && item.kind !== "trade") return false;
    if (filters.activity === "balances" && item.kind !== "balance") return false;
    if (BALANCE_TYPES.includes(filters.activity)) {
      if (item.kind !== "balance" || String(item.record.type).toUpperCase() !== filters.activity) return false;
    }
    if (tradeOnlyFilterActive) {
      if (item.kind !== "trade") return false;
      if (filters.symbol !== "all" && item.record.symbol !== filters.symbol) return false;
      if (filters.side !== "all" && String(item.record.type).toUpperCase() !== filters.side) return false;
      if (filters.journal !== "all" && getJournalStatus(item.record) !== filters.journal) return false;
    }
    return true;
  }), [activities, filters, tradeOnlyFilterActive]);

  const ordered = useMemo(() => {
    if (!durationSort) return filtered;
    return [...filtered].sort((a, b) => {
      if (a.durationMs === null && b.durationMs === null) return 0;
      if (a.durationMs === null) return 1;
      if (b.durationMs === null) return -1;
      return durationSort === "asc" ? a.durationMs - b.durationMs : b.durationMs - a.durationMs;
    });
  }, [filtered, durationSort]);

  const pageCount = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = ordered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const windowSize = Math.min(5, pageCount);
  const windowStart = Math.max(0, Math.min(safePage - 2, pageCount - windowSize));
  const pageNumbers = Array.from({ length: windowSize }, (_, index) => windowStart + index);

  const selectedActivity = useMemo(
    () => activities.find((item) => item.key === selectedKey) ?? null,
    [activities, selectedKey],
  );
  const closeSheet = useCallback(() => setSelectedKey(null), []);

  const filtersActive = filters.activity !== "all" || tradeOnlyFilterActive;
  const zoneLabel = ZONES[zone].label;

  function updateFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(0);
  }

  function clearFilters() {
    setFilters(INITIAL_FILTERS);
    setPage(0);
  }

  function changePage(next) {
    setPage(next);
    scrollRef.current?.scrollTo({ top: 0 });
  }

  function cycleDurationSort() {
    setDurationSort((current) => (current === null ? "desc" : current === "desc" ? "asc" : null));
    setPage(0);
  }

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading account trades…</p>;

  if (error) {
    return (
      <section className="rounded-[18px] border border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.09)] p-5 text-[13px] text-[#ffc0cd]" role="alert">
        <p className="m-0">Account trades could not be loaded: {error}</p>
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

  const tradeCount = account.trades?.length ?? 0;
  const balanceCount = account.balances?.length ?? 0;

  return (
    <main>
      <PageHeading eyebrow="Account trades" title={account.name} description="Trades and balance entries synced for this MT5 account." />
      <AccountSubnav accountId={account.id} active="trades" />

      {activities.length === 0 ? (
        <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6 text-[13px] text-[var(--muted)]">
          No synced trades or balance entries are available for this account yet.
        </div>
      ) : (
        <section className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[#1a1033]">
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--line)] px-4 py-3">
            <select aria-label="Activity type" className={selectClass} value={filters.activity} onChange={(event) => updateFilter("activity", event.target.value)}>
              {ACTIVITY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <select aria-label="Symbol" className={selectClass} value={filters.symbol} onChange={(event) => updateFilter("symbol", event.target.value)}>
              <option value="all">All symbols</option>
              {symbols.map((symbol) => <option key={symbol} value={symbol}>{symbol}</option>)}
            </select>
            <select aria-label="Side" className={selectClass} value={filters.side} onChange={(event) => updateFilter("side", event.target.value)}>
              <option value="all">All sides</option>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
            <select aria-label="Journal status" className={selectClass} value={filters.journal} onChange={(event) => updateFilter("journal", event.target.value)}>
              <option value="all">All journal statuses</option>
              <option value="JOURNALED">JOURNALED</option>
              <option value="NOT JOURNALED">NOT JOURNALED</option>
            </select>
            {filtersActive && (
              <button className="h-8 rounded-lg border border-[var(--line)] px-3 text-[12px] font-bold hover:bg-white/[.05]" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}

            <div
              className="ml-auto inline-flex rounded-lg border border-[var(--line)] p-0.5"
              role="group"
              aria-label="Time zone"
              title="EST is fixed at UTC-5 all year, with no daylight saving"
            >
              {Object.entries(ZONES).map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={zone === key}
                  className={`h-7 rounded-md px-3 text-[11px] font-bold ${zone === key ? "bg-[var(--gradient)] text-white" : "text-[var(--muted)] hover:text-[var(--text)]"}`}
                  onClick={() => setZone(key)}
                >
                  {value.label}
                </button>
              ))}
            </div>
          </div>

          {tradeOnlyFilterActive && (
            <p className="m-0 border-b border-[var(--line)] px-4 py-2 text-[11px] text-[var(--muted)]">
              Symbol, side and journal filters apply to trades, so balance entries are hidden while they are set.
            </p>
          )}

          {ordered.length === 0 ? (
            <div className="px-4 py-10 text-center text-[13px] text-[var(--muted)]">
              No activity matches these filters.{" "}
              <button className="font-bold text-[#ff8cad] underline" type="button" onClick={clearFilters}>Clear filters</button>
            </div>
          ) : (
            <div ref={scrollRef} className="h-[62vh] min-h-[320px] overflow-auto">
              <table className="w-full min-w-[1040px] border-separate border-spacing-0 text-[12px]">
                <thead>
                  <tr>
                    <th className={`${headCell} left-0 z-30 min-w-[324px]`}>
                      <div className="grid w-[300px] grid-cols-[1.35fr_1fr_.55fr] gap-2">
                        <span>Symbol</span>
                        <span className="text-center">Profit{account.currency ? ` (${account.currency})` : ""}</span>
                        <span className="text-center">Side</span>
                      </div>
                    </th>
                    <th className={headCell}>Status</th>
                    <th className={headCell}>Entry time ({zoneLabel})</th>
                    <th className={headCell}>Entry</th>
                    <th className={headCell}>Exit time ({zoneLabel})</th>
                    <th className={headCell}>Exit price</th>
                    <th className={headCell}>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 font-bold hover:text-[var(--text)]"
                        aria-label="Sort by duration"
                        onClick={cycleDurationSort}
                      >
                        Duration <span aria-hidden="true">{durationSort === "asc" ? "↑" : durationSort === "desc" ? "↓" : "↕"}</span>
                      </button>
                    </th>
                    <th className={headCell}>Journal</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((item) => (
                    <ActivityRow
                      key={item.key}
                      item={item}
                      zone={zone}
                      selected={item.key === selectedKey}
                      onSelect={setSelectedKey}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] px-4 py-3 text-[12px] text-[var(--muted)]">
            <span>
              {ordered.length} of {activities.length} rows · {tradeCount} trades · {balanceCount} balance entries
            </span>
            <div className="flex items-center gap-1.5">
              <button className={pagerButton} type="button" disabled={safePage === 0} onClick={() => changePage(safePage - 1)}>Previous</button>
              {pageNumbers.map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-current={number === safePage ? "page" : undefined}
                  className={`h-8 w-8 rounded-lg border text-[12px] font-bold ${number === safePage ? "border-transparent bg-[var(--gradient)] text-white" : "border-[var(--line)] hover:bg-white/[.05]"}`}
                  onClick={() => changePage(number)}
                >
                  {number + 1}
                </button>
              ))}
              <button className={pagerButton} type="button" disabled={safePage >= pageCount - 1} onClick={() => changePage(safePage + 1)}>Next</button>
              <span className="ml-2">Page {safePage + 1} of {pageCount}</span>
            </div>
          </div>
        </section>
      )}

      <ActivityDetailSheet activity={selectedActivity} account={account} zone={zone} onClose={closeSheet} />
    </main>
  );
}