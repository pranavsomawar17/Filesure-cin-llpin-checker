import {
  AlertTriangle,
  Briefcase,
  Building2,
  CheckCircle2,
  HelpCircle,
  XCircle,
} from "lucide-react";
import type { EntityType, ValidationStatus } from "../types";

interface StatusBadgeProps {
  status: ValidationStatus;
  isPartialDecoding?: boolean;
}

export function ValidationBadge({
  status,
  isPartialDecoding = false,
}: StatusBadgeProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {status === "VALID" && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Valid format
        </span>
      )}
      {status === "INVALID" && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800">
          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Invalid
        </span>
      )}
      {status === "UNRECOGNISED_CODE" && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Unrecognised code
        </span>
      )}
      {isPartialDecoding && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-900">
          Partial info
        </span>
      )}
    </div>
  );
}

interface EntityBadgeProps {
  entityType: EntityType;
}

export function EntityBadge({ entityType }: EntityBadgeProps) {
  if (entityType === "COMPANY") {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-800">
        <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
        Company (CIN)
      </span>
    );
  }
  if (entityType === "LLP") {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-800">
        <Briefcase className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
        LLP (LLPIN)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
      <HelpCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
      Unknown
    </span>
  );
}
