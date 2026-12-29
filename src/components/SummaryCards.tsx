import type { BatchSummary } from "../types";

interface SummaryCardsProps {
  summary: BatchSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    {
      label: "Total submitted",
      value: summary.total,
      cardClass: "border-slate-200 bg-white",
      valueClass: "text-slate-900",
    },
    {
      label: "Valid",
      value: summary.valid,
      cardClass: "border-emerald-200 bg-emerald-50/60",
      valueClass: "text-emerald-800",
    },
    {
      label: "Invalid",
      value: summary.invalid,
      cardClass: "border-rose-200 bg-rose-50/60",
      valueClass: "text-rose-800",
    },
    {
      label: "Unrecognised codes",
      value: summary.unrecognised,
      cardClass: "border-amber-200 bg-amber-50/70",
      valueClass: "text-amber-900",
    },
    {
      label: "Companies (CIN)",
      value: summary.companies,
      cardClass: "border-slate-200 bg-white",
      valueClass: "text-[#0F294A]",
    },
    {
      label: "LLPs (LLPIN)",
      value: summary.llps,
      cardClass: "border-slate-200 bg-white",
      valueClass: "text-[#0F294A]",
    },
  ];

  return (
    <section aria-label="Validation summary">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border p-4 shadow-2xs ${card.cardClass}`}
          >
            <div className="text-xs font-medium text-slate-600">
              {card.label}
            </div>
            <div
              className={`mt-1.5 text-2xl font-semibold tabular-nums ${card.valueClass}`}
            >
              {card.value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
