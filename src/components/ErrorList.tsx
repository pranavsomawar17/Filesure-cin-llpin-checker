import { AlertCircle, Check } from "lucide-react";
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
}

export function ErrorList({ issues, compact = false }: ErrorListProps) {
  if (issues.length === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        No format issues
      </span>
    );
  }

  return (
    <ul className={compact ? "space-y-1" : "space-y-1.5"} aria-label="Validation issues">
      {issues.map((issue, idx) => (
        <li
          key={`${issue.code}-${idx}`}
          className="flex items-start gap-1.5 text-xs leading-snug text-rose-800"
        >
          <AlertCircle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">
            {issue.field && FIELD_LABELS[issue.field] && (
              <span className="mr-1.5 inline-block rounded bg-rose-100 px-1.5 py-0.2 text-[11px] font-semibold text-rose-900">
                {FIELD_LABELS[issue.field]}
              </span>
            )}
            {issue.message}
          </span>
        </li>
      ))}
    </ul>
  );
}
