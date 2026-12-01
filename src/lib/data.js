export const signals = [
  { id: "s-1", pair: "EUR/USD", direction: "BUY", entry: "1.08420", stopLoss: "1.08180", takeProfit: "1.08900", rr: "1:2.0", timeframe: "4H", time: "09:42 UTC", status: "Active" },
  { id: "s-2", pair: "GBP/JPY", direction: "SELL", entry: "191.640", stopLoss: "192.140", takeProfit: "190.640", rr: "1:2.0", timeframe: "1H", time: "08:15 UTC", status: "Active" },
  { id: "s-3", pair: "AUD/USD", direction: "BUY", entry: "0.65810", stopLoss: "0.65560", takeProfit: "0.66310", rr: "1:2.0", timeframe: "4H", time: "Yesterday", status: "TP hit" },
  { id: "s-4", pair: "USD/CAD", direction: "SELL", entry: "1.37280", stopLoss: "1.37530", takeProfit: "1.36780", rr: "1:2.0", timeframe: "1H", time: "Yesterday", status: "SL hit" },
];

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
  description: "Explore a limited-time offer from our selected trading partner. Always review terms and risks before signing up.",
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
