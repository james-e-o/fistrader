export const journalSections = [
  { label: "Overview", href: "/dashboard/journal", icon: "book" },
  { label: "Trades", href: "/dashboard/journal/trades", icon: "chart" },
  { label: "Analytics", href: "/dashboard/journal/analytics", icon: "trend" },
  { label: "Calendar", href: "/dashboard/journal/calendar", icon: "calendar" },
  { label: "Notes", href: "/dashboard/journal/notes", icon: "note" },
];

export const sidebarItems = [
  { label: "Dashboard", href: "/dashboard", icon: "grid" },
  { label: "Signals", href: "/dashboard/signals", icon: "chart" },
  { label: "Journal", href: "/dashboard/journal", icon: "book", children: journalSections },
  { label: "MT Accounts", href: "/dashboard/accounts", icon: "wallet" },
  { label: "Partnerships", href: "/dashboard/partnerships", icon: "users" },
  { label: "Settings", href: "/dashboard/settings", icon: "settings" },
];
