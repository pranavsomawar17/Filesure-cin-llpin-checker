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
  const hasIssues = result.issues.length > 0;
  const isWarningOnly = result.status === "UNRECOGNISED_CODE";

  const hasNicOrRoc =
    Boolean(result.industryCode) || Boolean(result.registrationNumber);

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300 sm:p-5">
      {/* Header strip: line #, unbroken identifier, status/entity pills, and actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600 whitespace-nowrap">
              Line {result.lineNumber}
            </span>
            <ValidationBadge
              status={result.status}
              isPartialDecoding={result.isPartialDecoding}
            />
            <EntityBadge entityType={result.entityType} />
            {(result.occurrenceCount ?? 1) > 1 && (
              <span
                title={
                  result.duplicateLineNumbers &&
                  result.duplicateLineNumbers.length > 0
                    ? `Also appeared on ${
                        result.duplicateLineNumbers.length === 1
                          ? "line"
                          : "lines"
                      } ${result.duplicateLineNumbers.join(", ")}`
                    : undefined
                }
                className="inline-flex items-center whitespace-nowrap rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-indigo-800 ring-1 ring-indigo-200"
              >
                Duplicate ×{result.occurrenceCount}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div
              className={`font-mono text-[15px] font-semibold tracking-wide text-slate-900 ${
                result.original.length > 28 ? "break-all" : "break-words"
              }`}
            >
              {result.original}
            </div>
            {result.original !== result.identifier && (
              <div
                className={`mt-0.5 font-mono text-xs text-slate-500 ${
                  result.identifier.length > 28 ? "break-all" : "break-words"
                }`}
              >
                Normalized: {result.identifier}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => onInspect(result, e.currentTarget)}
            aria-label={`Inspect details for ${result.original}`}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A] sm:min-h-[36px] sm:flex-initial"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect</span>
          </button>

          <button
            type="button"
            onClick={() => onCopy(result)}
            aria-label={`Copy result for ${result.original}`}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A] sm:min-h-[36px] sm:flex-initial"
          >
            {isCopied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-emerald-700"
                  aria-hidden="true"
                />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          {canLookup && (
            <a
              href={getCompanyDirectoryUrl(result.identifier)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open external company profile for ${result.original}`}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0F294A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A] sm:min-h-[36px] sm:flex-initial"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Details</span>
            </a>
          )}
        </div>
      </div>

      {/* Decoded metadata grid for Company (CIN) */}
      {result.entityType === "COMPANY" && (
        <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 sm:grid-cols-6 lg:grid-cols-12">
          <div className="min-w-0 col-span-1 sm:col-span-2 lg:col-span-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Listing
            </dt>
            <dd
              className={`mt-0.5 text-sm font-medium ${
                result.listingStatus ? "text-slate-900" : "text-slate-500"
              }`}
            >
              {result.listingStatus ?? "Unavailable"}
            </dd>
          </div>

          <div className="min-w-0 col-span-1 sm:col-span-2 lg:col-span-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Year
            </dt>
            <dd
              className={`mt-0.5 text-sm font-medium tabular-nums ${
                result.incorporationYear !== undefined
                  ? "text-slate-900"
                  : "text-slate-500"
              }`}
            >
              {result.incorporationYear ?? "Unavailable"}
            </dd>
          </div>

          <div className="min-w-0 col-span-2 sm:col-span-2 lg:col-span-3">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              State / UT
            </dt>
            <dd className="mt-0.5 text-sm break-words">
              {result.stateName ? (
                <span>
                  <span className="font-medium text-slate-900">
                    {result.stateName}
                  </span>{" "}
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    ({result.stateCode})
                  </span>
                </span>
              ) : result.stateCode ? (
                <span className="font-medium text-amber-900">
                  Unrecognised ({result.stateCode})
                </span>
              ) : (
                <span className="font-medium text-slate-500">Unavailable</span>
              )}
            </dd>
          </div>

          <div className="min-w-0 col-span-2 sm:col-span-3 lg:col-span-3">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Company type
            </dt>
            <dd className="mt-0.5 text-sm break-words">
              {result.companyTypeName ? (
                <span>
                  <span className="font-medium text-slate-900">
                    {result.companyTypeName}
                  </span>{" "}
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    ({result.companyTypeCode})
                  </span>
                </span>
              ) : result.companyTypeCode ? (
                <span className="font-medium text-amber-900">
                  Unrecognised ({result.companyTypeCode})
                </span>
              ) : (
                <span className="font-medium text-slate-500">Unavailable</span>
              )}
            </dd>
          </div>

          <div className="min-w-0 col-span-2 sm:col-span-3 lg:col-span-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              NIC &amp; RoC Reg. No.
            </dt>
            <dd className="mt-0.5 font-mono text-xs font-medium text-slate-800">
              {hasNicOrRoc ? (
                <span className="flex flex-wrap gap-x-2.5 gap-y-0.5">
                  <span className="whitespace-nowrap">
                    {result.industryCode ? `NIC ${result.industryCode}` : "NIC —"}
                  </span>
                  <span className="whitespace-nowrap">
                    {result.registrationNumber
                      ? `RoC ${result.registrationNumber}`
                      : "RoC —"}
                  </span>
                </span>
              ) : (
                <span className="font-sans text-sm text-slate-500">
                  Unavailable
                </span>
              )}
            </dd>
          </div>
        </dl>
      )}

      {/* Format context for LLPIN */}
      {isLlp && result.llpinExplanation && (
        <p className="mt-3 rounded-lg border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
          {result.llpinExplanation}
        </p>
      )}

      {/* Full-width issues panel (or crisp valid footer) */}
      {hasIssues ? (
        <div
          className={`mt-3 rounded-lg border px-3.5 py-2.5 ${
            isWarningOnly
              ? "border-amber-200 bg-amber-50/60"
              : "border-rose-200/90 bg-rose-50/50"
          }`}
        >
          <ErrorList
            issues={result.issues}
            tone={isWarningOnly ? "warning" : "error"}
          />
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
          <ErrorList issues={result.issues} compact />
        </div>
      )}
    </article>
  );
}
