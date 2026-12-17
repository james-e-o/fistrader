// Shared formatting, time-zone and colour helpers for the trades table and the detail sheet.

export const ZONES = {
  GMT: { label: "GMT", offsetHours: 0 },
  // Fixed UTC-5 all year (no daylight saving)
  EST: { label: "EST", offsetHours: -5 },
};

// Times are stored in timestamp-without-time-zone columns and treated as GMT.
// A string with no zone designator must be read as UTC.
export function toMillis(value) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value > 1e12 ? value : value * 1000;

  const text = String(value).trim();
  if (!text) return null;
  if (/^\d+$/.test(text)) {
    const number = Number(text);
    return number > 1e12 ? number : number * 1000;
  }

  let normalized = text.replace(" ", "T");
  if (!/(Z|[+-]\d{2}:?\d{2})$/i.test(normalized)) normalized += "Z";
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
  timeZone: "UTC",
});

function shifted(ms, zone) {
  const offset = ZONES[zone]?.offsetHours ?? 0;
  return new Date(ms + offset * 3600000);
}

export function formatDate(ms, zone = "GMT") {
  if (ms === null || ms === undefined) return "—";
  return dateFormatter.format(shifted(ms, zone));
}

export function formatTime(ms, zone = "GMT") {
  if (ms === null || ms === undefined) return "—";
  return timeFormatter.format(shifted(ms, zone));
}

export function formatDateTime(ms, zone = "GMT") {
  if (ms === null || ms === undefined) return "—";
  return `${formatDate(ms, zone)}, ${formatTime(ms, zone)} ${ZONES[zone]?.label ?? "GMT"}`;
}

export function formatPrice(value) {
  const number = Number(value);
  if (value === null || value === undefined || !Number.isFinite(number)) return "—";
  return number.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 5 });
}

export function formatVolume(value) {
  const number = Number(value);
  if (value === null || value === undefined || !Number.isFinite(number)) return "—";
  return number.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatSigned(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  const sign = number > 0 ? "+" : number < 0 ? "-" : "";
  return `${sign}${Math.abs(number).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatMoney(value, currency) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  const sign = number < 0 ? "-" : "";
  const amount = Math.abs(number).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${currency ? `${currency} ` : ""}${amount}`;
}

export function formatDuration(ms) {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) return "—";
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  if (days > 0) return `${days}d:${hours}h:${minutes}m`;
  if (hours > 0) return `${hours}h:${minutes}m`;
  return minutes > 0 ? `${minutes}m` : "<1m";
}

export function getJournalStatus(trade) {
  return String(trade?.journal_status ?? "").toUpperCase() === "JOURNALED"
    ? "JOURNALED"
    : "NOT JOURNALED";
}

export function getNetResult(trade) {
  return Number(trade?.profit ?? 0) + Number(trade?.commission ?? 0) + Number(trade?.swap ?? 0);
}

export function getPriceReturn(trade) {
  const open = Number(trade?.open_price);
  const close = Number(trade?.close_price);
  if (!Number.isFinite(open) || !Number.isFinite(close) || open === 0) return null;
  const direction = String(trade?.type ?? "").toUpperCase() === "SELL" ? -1 : 1;
  return direction * ((close - open) / open) * 100;
}

export function getTone(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number === 0) return "neutral";
  return number > 0 ? "positive" : "negative";
}

export const PROFIT_CHIP = {
  positive: "bg-[rgba(52,211,153,.16)] text-[#6ee7b7]",
  negative: "bg-[rgba(251,113,133,.16)] text-[#fda4af]",
  neutral: "bg-white/[.07] text-[var(--muted)]",
};

export const BALANCE_CHIP = {
  DEPOSIT: "bg-[rgba(96,165,250,.16)] text-[#93c5fd]",
  WITHDRAWAL: "bg-[rgba(251,146,60,.16)] text-[#fdba74]",
  ADJUSTMENT: "bg-white/[.07] text-[var(--muted)]",
};

export const BALANCE_BADGE = {
  DEPOSIT: "border-[rgba(96,165,250,.35)] bg-[rgba(96,165,250,.12)] text-[#93c5fd]",
  WITHDRAWAL: "border-[rgba(251,146,60,.35)] bg-[rgba(251,146,60,.12)] text-[#fdba74]",
  ADJUSTMENT: "border-[var(--line)] bg-white/[.05] text-[var(--muted)]",
};

export const JOURNAL_BADGE = {
  JOURNALED: "border-[rgba(52,211,153,.35)] bg-[rgba(52,211,153,.12)] text-[#86efac]",
  "NOT JOURNALED": "border-[rgba(251,146,60,.35)] bg-[rgba(251,146,60,.12)] text-[#fdba74]",
};

export const BALANCE_LABELS = {
  DEPOSIT: "Deposit",
  WITHDRAWAL: "Withdrawal",
  ADJUSTMENT: "Adjustment",
};

export function getJournalHref(accountId, tradeId) {
  return `/dashboard/journal/new?accountId=${encodeURIComponent(accountId)}&tradeId=${encodeURIComponent(tradeId)}`;
}

export function getViewJournalHref(accountId, tradeId) {
  return `/dashboard/journal?accountId=${encodeURIComponent(accountId)}&tradeId=${encodeURIComponent(tradeId)}`;
}
