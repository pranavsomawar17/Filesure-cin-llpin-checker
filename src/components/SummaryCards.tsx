import type { BatchSummary } from "../types";
import type { EntityFilterValue, StatusFilterValue } from "./ResultsTable";

interface SummaryCardsProps {
  summary: BatchSummary;
  statusFilter: StatusFilterValue;
  entityFilter: EntityFilterValue;
  duplicatesOnly: boolean;
  onSelectCard: (
    nextStatus: StatusFilterValue,
    nextEntity: EntityFilterValue,
    nextDuplicatesOnly?: boolean,
  ) => void;
}

export function SummaryCards({
  summary,
  statusFilter,
  entityFilter,
  duplicatesOnly,
  onSelectCard,
}: SummaryCardsProps) {
  const hasDuplicates = summary.duplicates > 0;

  const cards: Array<{
    label: string;
    value: number;
    cardClass: string;
    activeRingClass: string;
    valueClass: string;
    isActive: boolean;
    nextStatus: StatusFilterValue;
    nextEntity: EntityFilterValue;
    nextDuplicatesOnly: boolean;
  }> = [
    {
      label: hasDuplicates ? "Total unique" : "Total submitted",
      value: summary.total,
      cardClass: "border-slate-200 bg-white hover:border-slate-300",
      activeRingClass: "border-[#0F294A] bg-slate-50 ring-2 ring-[#0F294A]/20",
      valueClass: "text-slate-900",
      isActive: statusFilter === "ALL" && entityFilter === "ALL" && !duplicatesOnly,
      nextStatus: "ALL",
      nextEntity: "ALL",
      nextDuplicatesOnly: false,
    },
    {
      label: "Valid",
      value: summary.valid,
      cardClass: "border-emerald-200 bg-emerald-50/60 hover:border-emerald-300",
      activeRingClass: "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/25",
      valueClass: "text-emerald-800",
      isActive: statusFilter === "VALID" && entityFilter === "ALL" && !duplicatesOnly,
      nextStatus: statusFilter === "VALID" ? "ALL" : "VALID",
      nextEntity: "ALL",
      nextDuplicatesOnly: false,
    },
    {
      label: "Invalid",
      value: summary.invalid,
      cardClass: "border-rose-200 bg-rose-50/60 hover:border-rose-300",
      activeRingClass: "border-rose-600 bg-rose-50 ring-2 ring-rose-500/25",
      valueClass: "text-rose-800",
      isActive: statusFilter === "INVALID" && entityFilter === "ALL" && !duplicatesOnly,
      nextStatus: statusFilter === "INVALID" ? "ALL" : "INVALID",
      nextEntity: "ALL",
      nextDuplicatesOnly: false,
    },
    {
      label: "Unrecognised codes",
      value: summary.unrecognised,
      cardClass: "border-amber-200 bg-amber-50/70 hover:border-amber-300",
      activeRingClass: "border-amber-600 bg-amber-50 ring-2 ring-amber-500/25",
      valueClass: "text-amber-900",
      isActive:
        statusFilter === "UNRECOGNISED_CODE" &&
        entityFilter === "ALL" &&
        !duplicatesOnly,
      nextStatus:
        statusFilter === "UNRECOGNISED_CODE" ? "ALL" : "UNRECOGNISED_CODE",
      nextEntity: "ALL",
      nextDuplicatesOnly: false,
    },
    {
      label: "Companies (CIN)",
      value: summary.companies,
      cardClass: "border-slate-200 bg-white hover:border-slate-300",
      activeRingClass: "border-[#0F294A] bg-slate-50 ring-2 ring-[#0F294A]/20",
      valueClass: "text-[#0F294A]",
      isActive: entityFilter === "COMPANY" && statusFilter === "ALL" && !duplicatesOnly,
      nextStatus: "ALL",
      nextEntity: entityFilter === "COMPANY" ? "ALL" : "COMPANY",
      nextDuplicatesOnly: false,
    },
    {
      label: "LLPs (LLPIN)",
      value: summary.llps,
      cardClass: "border-slate-200 bg-white hover:border-slate-300",
      activeRingClass: "border-[#0F294A] bg-slate-50 ring-2 ring-[#0F294A]/20",
      valueClass: "text-[#0F294A]",
      isActive: entityFilter === "LLP" && statusFilter === "ALL" && !duplicatesOnly,
      nextStatus: "ALL",
      nextEntity: entityFilter === "LLP" ? "ALL" : "LLP",
      nextDuplicatesOnly: false,
    },
    ...(hasDuplicates
      ? [
          {
            label: "Duplicates found",
            value: summary.duplicates,
            cardClass: "border-indigo-200 bg-indigo-50/70 hover:border-indigo-300",
            activeRingClass:
              "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/25",
            valueClass: "text-indigo-900",
            isActive:
              duplicatesOnly && statusFilter === "ALL" && entityFilter === "ALL",
            nextStatus: "ALL" as const,
            nextEntity: "ALL" as const,
            nextDuplicatesOnly: !duplicatesOnly,
          },
        ]
      : []),
  ];

  return (
    <section aria-label="Validation summary">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
        <span>Tap or click a summary card to filter results</span>
      </div>
      <div
        className={`grid grid-cols-2 gap-3 ${
          hasDuplicates
            ? "sm:grid-cols-4 lg:grid-cols-7"
            : "sm:grid-cols-3 lg:grid-cols-6"
        }`}
      >
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            aria-pressed={card.isActive}
            onClick={() =>
              onSelectCard(
                card.nextStatus,
                card.nextEntity,
                card.nextDuplicatesOnly,
              )
            }
            className={`min-h-[76px] rounded-xl border p-3.5 text-left shadow-2xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A] sm:p-4 ${
              card.isActive ? card.activeRingClass : card.cardClass
            }`}
          >
            <div className="text-xs font-medium text-slate-600">
              {card.label}
            </div>
            <div
              className={`mt-1.5 text-2xl font-semibold tabular-nums ${card.valueClass}`}
            >
              {card.value.toLocaleString()}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
