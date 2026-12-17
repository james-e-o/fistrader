import Link from "next/link";

const sections = [
  { key: "overview", label: "Account info", suffix: "" },
  { key: "trades", label: "Trades", suffix: "/trades" },
  { key: "analytics", label: "Account analytics", suffix: "/analytics" },
  { key: "settings", label: "Settings", suffix: "/settings" },
];

export default function AccountSubnav({ accountId, active }) {
  const basePath = `/dashboard/accounts/${encodeURIComponent(accountId)}`;

  return (
    <nav className="mb-5 flex flex-wrap gap-2" aria-label="Account sections">
      {sections.map((section) => (
        <Link
          aria-current={active === section.key ? "page" : undefined}
          className={`inline-flex min-h-10 items-center justify-center rounded-xl border px-3.5 text-[13px] font-bold transition ${
            active === section.key
              ? "border-[rgba(240,68,127,.55)] bg-[rgba(240,68,127,.12)] text-[var(--text)]"
              : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-strong)] hover:text-[var(--text)]"
          }`}
          href={`${basePath}${section.suffix}`}
          key={section.key}
        >
          {section.label}
        </Link>
      ))}
    </nav>
  );
}
