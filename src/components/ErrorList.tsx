import { AlertCircle, AlertTriangle, Check } from "lucide-react";
import type { ValidationIssue } from "../types";

const FIELD_LABELS: Record<string, string> = {
  identifier: "Format",
  listingStatus: "Listing",
  industryCode: "Industry",
  stateCode: "State/UT",
  incorporationYear: "Year",
  companyTypeCode: "Company type",
  registrationNumber: "Reg. no.",
  prefix: "LLPIN prefix",
  suffix: "LLPIN suffix",
};

interface ErrorListProps {
  issues: ValidationIssue[];
  compact?: boolean;
  tone?: "error" | "warning";
}

export function ErrorList({
  issues,
  compact = false,
  tone = "error",
}: ErrorListProps) {
  if (issues.length === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        No format issues
      </span>
    );
  }

  const isWarning = tone === "warning";
  const textToneClass = isWarning ? "text-amber-950" : "text-rose-900";
  const badgeToneClass = isWarning
    ? "bg-amber-100 text-amber-950 ring-1 ring-amber-300/70"
    : "bg-rose-100 text-rose-900 ring-1 ring-rose-200";
  const Icon = isWarning ? AlertTriangle : AlertCircle;
  const iconToneClass = isWarning ? "text-amber-700" : "text-rose-600";

  return (
    <ul
      className={compact ? "space-y-1.5" : "space-y-2"}
      aria-label="Validation issues"
    >
      {issues.map((issue, idx) => (
        <li
          key={`${issue.code}-${idx}`}
          className={`flex items-start gap-2 text-xs leading-relaxed ${textToneClass}`}
        >
          <Icon
            className={`mt-1 h-3.5 w-3.5 shrink-0 ${iconToneClass}`}
            aria-hidden="true"
          />
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {issue.field && FIELD_LABELS[issue.field] && (
              <span
                className={`inline-block shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-semibold leading-none ${badgeToneClass}`}
              >
                {FIELD_LABELS[issue.field]}
              </span>
            )}
            <span className="min-w-0 break-words">{issue.message}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
