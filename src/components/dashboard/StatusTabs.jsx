"use client";

export const statusOptions = ["All", "Active", "Closed", "TP hit", "SL hit"];

// "Closed" means anything that is no longer Active (TP hit, SL hit, reversal, expired).
export const filterByStatus = (list, status) =>
  list.filter((s) => {
    if (status === "All") return true;
    if (status === "Active") return s.status === "Active";
    if (status === "Closed") return s.status !== "Active";
    return s.status === status;
  });

export default function StatusTabs({
  options = statusOptions,
  value,
  onChange,
  label = "Filter signals by status",
}) {
  return (
    <div
      className="flex gap-1.25 rounded-[11px] border border-[var(--line)] bg-black/10 p-1.25"
      role="tablist"
      aria-label={label}
    >
      {options.map((item) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={value === item}
          className={`rounded-lg px-3.25 py-2 text-xs font-bold ${
            value === item
              ? "bg-white/10 text-[var(--text)]"
              : "bg-transparent text-[var(--muted)]"
          }`}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
