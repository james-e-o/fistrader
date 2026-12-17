// Converts a row from the `signals` table into the shape SignalCard expects.

function digitsFor(symbol) {
  if (symbol.includes("JPY")) return 3;
  if (symbol.startsWith("XAU")) return 2;
  return 5;
}

function formatTime(iso) {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return `${day}, ${hh}:${mm} UTC`;
}

export function mapSignalRow(row) {
  const symbol = row.symbol || "";
  const digits = digitsFor(symbol);
  const entry = Number(row.entry);
  const sl = Number(row.stop_loss);
  const tp = Number(row.take_profit);
  const risk = Math.abs(entry - sl);

  return {
    id: row.id,
    pair: symbol.length === 6 ? `${symbol.slice(0, 3)}/${symbol.slice(3)}` : symbol,
    direction: row.side,
    entry: entry.toFixed(digits),
    stopLoss: sl.toFixed(digits),
    takeProfit: tp.toFixed(digits),
    rr: risk > 0 ? `1:${(Math.abs(tp - entry) / risk).toFixed(1)}` : "—",
    timeframe: row.timeframe,
    time: formatTime(row.opened_at),
    status: row.status,
    channelId: row.channel_id,
    openedAt: row.opened_at,
  };
}
