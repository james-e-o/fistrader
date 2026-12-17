export const channels = [
  {
    id: "fis-trader",
    name: "FIS Trader",
    type: "official",
    verified: true,
    ownerName: "FIS Trader Team",
    ownerHandle: "fistrader",
    description: "Official signals from the FIS Trader algorithm.",
    followers: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    strategyType: "Algorithmic",
  },
  {
    id: "market-watch",
    name: "Market Watch",
    type: "community",
    verified: true,
    ownerName: "Alex Morgan",
    ownerHandle: "alexm",
    description:
      "Breakout setups on major pairs, posted with clear stop loss and take profit levels.",
    followers: 1240,
    createdAt: "2026-06-14T00:00:00.000Z",
    strategyType: "Breakout",
  },
  {
    id: "pip-focused",
    name: "Pip Focused",
    type: "community",
    verified: false,
    ownerName: "Jamie Lee",
    ownerHandle: "jamielee",
    description: "Short-term scalps during the London and New York sessions.",
    followers: 386,
    createdAt: "2026-09-02T00:00:00.000Z",
    strategyType: "Scalping",
  },
  {
    id: "swing-lab",
    name: "Swing Lab",
    type: "community",
    verified: false,
    ownerName: "Tunde Bello",
    ownerHandle: "tundeb",
    description: "Multi-day swing trades based on 4H and daily structure.",
    followers: 92,
    createdAt: "2026-11-05T00:00:00.000Z",
    strategyType: "Swing",
  },
];

export const getChannel = (channelId) => channels.find((c) => c.id === channelId);
export const getCommunityChannels = () => channels.filter((c) => c.type === "community");

export const signals = [
  {
    id: "s-1",
    pair: "EUR/USD",
    direction: "BUY",
    entry: "1.08420",
    stopLoss: "1.08180",
    takeProfit: "1.08900",
    rr: "1:2.0",
    timeframe: "4H",
    time: "09:42 UTC",
    status: "Active",
    channelId: "fis-trader",
    openedAt: "2026-12-11T09:42:00.000Z",
  },
  {
    id: "s-2",
    pair: "GBP/JPY",
    direction: "SELL",
    entry: "191.640",
    stopLoss: "192.140",
    takeProfit: "190.640",
    rr: "1:2.0",
    timeframe: "1H",
    time: "08:15 UTC",
    status: "Active",
    channelId: "fis-trader",
    openedAt: "2026-12-11T08:15:00.000Z",
  },
  {
    id: "s-3",
    pair: "AUD/USD",
    direction: "BUY",
    entry: "0.65810",
    stopLoss: "0.65560",
    takeProfit: "0.66310",
    rr: "1:2.0",
    timeframe: "4H",
    time: "Yesterday",
    status: "TP hit",
    channelId: "market-watch",
    openedAt: "2026-12-10T12:30:00.000Z",
  },
  {
    id: "s-4",
    pair: "USD/CAD",
    direction: "SELL",
    entry: "1.37280",
    stopLoss: "1.37530",
    takeProfit: "1.36780",
    rr: "1:2.0",
    timeframe: "1H",
    time: "Yesterday",
    status: "SL hit",
    channelId: "fis-trader",
    openedAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "s-5",
    pair: "EUR/GBP",
    direction: "BUY",
    entry: "0.85320",
    stopLoss: "0.85120",
    takeProfit: "0.85720",
    rr: "1:2.0",
    timeframe: "1H",
    time: "07:50 UTC",
    status: "Active",
    channelId: "market-watch",
    openedAt: "2026-12-11T07:50:00.000Z",
  },
  {
    id: "s-6",
    pair: "USD/JPY",
    direction: "SELL",
    entry: "150.420",
    stopLoss: "150.720",
    takeProfit: "149.820",
    rr: "1:2.0",
    timeframe: "15M",
    time: "2 days ago",
    status: "SL hit",
    channelId: "pip-focused",
    openedAt: "2026-12-09T14:10:00.000Z",
  },
  {
    id: "s-7",
    pair: "GBP/USD",
    direction: "BUY",
    entry: "1.26410",
    stopLoss: "1.26210",
    takeProfit: "1.26810",
    rr: "1:2.0",
    timeframe: "15M",
    time: "2 days ago",
    status: "TP hit",
    channelId: "pip-focused",
    openedAt: "2026-12-09T09:20:00.000Z",
  },
];

export function getSignalsByChannel(channelId) {
  return signals
    .filter((s) => s.channelId === channelId)
    .sort((a, b) => new Date(b.openedAt) - new Date(a.openedAt));
}

export function getChannelStats(channelId) {
  const list = getSignalsByChannel(channelId);
  const closed = list.filter((s) => s.status !== "Active");
  const wins = closed.filter((s) => s.status === "TP hit").length;
  return {
    totalSignals: list.length,
    activeSignals: list.length - closed.length,
    winRate: closed.length ? Math.round((wins / closed.length) * 100) : null,
  };
}

export const dashboardStats = [
  { label: "Active signals", value: "06", note: "Across 5 forex pairs", icon: "chart" },
  { label: "Signals closed", value: "24", note: "This month", icon: "check" },
  { label: "Win rate", value: "68%", note: "Last 30 days", icon: "trend" },
  { label: "Journal trades", value: "—", note: "Connect an MT account", icon: "book" },
];

export const sponsoredAd = {
  label: "Sponsored",
  eyebrow: "A partner offer for FIS Trader members",
  title: "Take your next step with a trading partner.",
  description:
    "Explore a limited-time offer from our selected trading partner. Always review terms and risks before signing up.",
  offers: [
    { title: "20% OFF", detail: "Select funded accounts" },
    { title: "BONUS", detail: "On eligible plans" },
  ],
  cta: "Explore offer",
  href: "https://example.com",
};

export const sidebarAd = {
  eyebrow: "Partner offer",
  title: "Make room to grow",
  description: "Discover opportunities with our trusted partners.",
  cta: "Learn more",
  href: "https://example.com",
};
