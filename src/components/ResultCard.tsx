import { Check, Copy, ExternalLink, Eye } from "lucide-react";
import type { ValidationResult } from "../types";
import {
  getCompanyDirectoryUrl,
  supportsExternalLookup,
} from "../utils/externalLookup";
import { ErrorList } from "./ErrorList";
import { EntityBadge, ValidationBadge } from "./ValidationBadge";

interface ResultCardProps {
  result: ValidationResult;
  isCopied: boolean;
  onCopy: (result: ValidationResult) => void;
  onInspect: (result: ValidationResult, trigger: HTMLButtonElement | null) => void;
}

export function ResultCard({
  result,
  isCopied,
  onCopy,
  onInspect,
}: ResultCardProps) {
  const isLlp = result.entityType === "LLP";
  const canLookup = supportsExternalLookup(result);

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium tabular-nums text-slate-500">
            Line {result.lineNumber}
          </span>
          <EntityBadge entityType={result.entityType} />
          {(result.occurrenceCount ?? 1) > 1 && (
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-200 tabular-nums">
              Duplicate ×{result.occurrenceCount}
            </span>
          )}
        </div>
        <ValidationBadge
          status={result.status}
          isPartialDecoding={result.isPartialDecoding}
        />
      </div>

      <div className="mt-2.5 min-w-0">
        <div className="font-mono text-base font-semibold tracking-wide text-slate-900 break-all">
          {result.original}
        </div>
        {result.original !== result.identifier && (
          <div className="mt-0.5 font-mono text-xs text-slate-500 break-all">
            Normalized: {result.identifier}
          </div>
        )}
      </div>

      {result.entityType === "COMPANY" && (
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-lg bg-slate-50 p-3.5">
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Listing</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {result.listingStatus ?? "Unavailable"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Year</dt>
            <dd className="mt-0.5 text-sm font-medium tabular-nums text-slate-900">
              {result.incorporationYear ?? "Unavailable"}
            </dd>
          </div>
          <div className="min-w-0 col-span-2">
            <dt className="text-xs text-slate-500">State / UT</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900 break-words">
              {result.stateName
                ? `${result.stateName} (${result.stateCode})`
                : result.stateCode
                  ? `Unrecognised (${result.stateCode})`
                  : "Unavailable"}
            </dd>
          </div>
          <div className="min-w-0 col-span-2">
            <dt className="text-xs text-slate-500">Company type</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900 break-words">
              {result.companyTypeName
                ? `${result.companyTypeName} (${result.companyTypeCode})`
                : result.companyTypeCode
                  ? `Unrecognised (${result.companyTypeCode})`
                  : "Unavailable"}
            </dd>
          </div>
        </dl>
      )}

      {isLlp && result.llpinExplanation && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
          {result.llpinExplanation}
        </p>
      )}

      <div className="mt-3 border-t border-slate-100 pt-3">
        <ErrorList issues={result.issues} compact />
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={(e) => onInspect(result, e.currentTarget)}
          aria-label={`Inspect details for ${result.original}`}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          Inspect
        </button>
        <button
          type="button"
          onClick={() => onCopy(result)}
          aria-label={`Copy result for ${result.original}`}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
        >
          {isCopied ? (
            <>
              <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
        {canLookup && (
          <a
            href={getCompanyDirectoryUrl(result.identifier)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open external company profile for ${result.original}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#0F294A] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Details
          </a>
        )}
      </div>
    </article>
  );
}
