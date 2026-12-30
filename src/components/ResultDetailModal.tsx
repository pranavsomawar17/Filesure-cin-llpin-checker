import {
  AlertTriangle,
  Building2,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Info,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MANDATORY_DISCLAIMER } from "../constants/validationMessages";
import type { ValidationResult } from "../types";
import { copyTextToClipboard } from "../utils/clipboard";
import {
  getCompanyDirectoryUrl,
  getWebSearchUrl,
  MCA_MASTER_DATA_URL,
  supportsExternalLookup,
} from "../utils/externalLookup";
import { ErrorList } from "./ErrorList";
import { EntityBadge, ValidationBadge } from "./ValidationBadge";

interface ResultDetailModalProps {
  result: ValidationResult | null;
  isCopied: boolean;
  onCopy: (result: ValidationResult) => void;
  onClose: () => void;
}

export function ResultDetailModal({
  result,
  isCopied,
  onCopy,
  onClose,
}: ResultDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [mcaCopied, setMcaCopied] = useState(false);

  useEffect(() => {
    setMcaCopied(false);
    if (!result) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) {
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [result, onClose]);

  if (!result) {
    return null;
  }

  const canLookup = supportsExternalLookup(result);
  const handleOpenMcaPortal = () => {
    window.open(MCA_MASTER_DATA_URL, "_blank", "noopener,noreferrer");
    void copyTextToClipboard(result.identifier).then((copied) => {
      if (copied) {
        setMcaCopied(true);
        window.setTimeout(() => setMcaCopied(false), 2500);
      }
    });
  };

  const cinSegments =
    result.entityType === "COMPANY" && result.identifier.length === 21
      ? [
          { label: "Listing", value: result.identifier.slice(0, 1), field: "listingStatus" },
          { label: "NIC", value: result.identifier.slice(1, 6), field: "industryCode" },
          { label: "State", value: result.identifier.slice(6, 8), field: "stateCode" },
          { label: "Year", value: result.identifier.slice(8, 12), field: "incorporationYear" },
          { label: "Type", value: result.identifier.slice(12, 15), field: "companyTypeCode" },
          { label: "RoC No.", value: result.identifier.slice(15, 21), field: "registrationNumber" },
        ]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>Line {result.lineNumber} inspection</span>
              {result.duplicateLineNumbers &&
                result.duplicateLineNumbers.length > 0 && (
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-200">
                    Duplicate ×{result.occurrenceCount} (also on{" "}
                    {result.duplicateLineNumbers.length === 1 ? "line" : "lines"}{" "}
                    {result.duplicateLineNumbers.join(", ")})
                  </span>
                )}
            </div>
            <h2
              id="detail-modal-title"
              className="mt-0.5 font-mono text-base font-semibold text-slate-900 break-all sm:text-lg"
            >
              {result.identifier}
            </h2>
            {result.original !== result.identifier && (
              <div className="mt-0.5 font-mono text-xs text-slate-500 break-all">
                Original input: {result.original}
              </div>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close detail dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <ValidationBadge
              status={result.status}
              isPartialDecoding={result.isPartialDecoding}
            />
            <EntityBadge entityType={result.entityType} />
          </div>

          {result.isPartialDecoding && (
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <span className="font-semibold">Partial information only: </span>
                This identifier failed validation. Independently valid segments
                below are displayed for diagnostic clarity and do not establish
                a valid CIN.
              </div>
            </div>
          )}

          {cinSegments && (
            <div aria-label="CIN structure breakdown">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Segment Breakdown
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {cinSegments.map((seg) => {
                  const fieldIssues = result.issues.filter(
                    (i) => i.field === seg.field,
                  );
                  const hasError = fieldIssues.some(
                    (i) => i.category !== "REFERENCE",
                  );
                  const hasWarning =
                    !hasError &&
                    fieldIssues.some((i) => i.category === "REFERENCE");

                  const toneClass = hasError
                    ? "border-rose-300 bg-rose-50 text-rose-900"
                    : hasWarning
                      ? "border-amber-300 bg-amber-50 text-amber-900"
                      : "border-emerald-200 bg-emerald-50/70 text-emerald-950";

                  return (
                    <div
                      key={seg.field}
                      className={`rounded-lg border px-2 py-2 text-center ${toneClass}`}
                    >
                      <div className="font-mono text-sm font-bold tracking-wider">
                        {seg.value}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium opacity-80">
                        {seg.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {result.entityType === "COMPANY" && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                CIN Decoded Segments
              </h3>
              <dl className="mt-2.5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <dt className="text-xs text-slate-500">
                    1. Listing status (Pos 1)
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    {result.listingStatus
                      ? `${result.listingStatus} (${result.listingStatusCode})`
                      : "Unavailable"}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <dt className="text-xs text-slate-500">
                    2. Industry code (Pos 2–6)
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    {result.industryCode ?? "Unavailable"}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <dt className="text-xs text-slate-500">
                    3. State / UT or RoC (Pos 7–8)
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    {result.stateName
                      ? `${result.stateName} (${result.stateCode})`
                      : result.stateCode
                        ? `Unrecognised code (${result.stateCode})`
                        : "Unavailable"}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <dt className="text-xs text-slate-500">
                    4. Incorporation year (Pos 9–12)
                  </dt>
                  <dd className="mt-1 text-sm font-semibold tabular-nums text-slate-900">
                    {result.incorporationYear ?? "Unavailable"}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:col-span-2">
                  <dt className="text-xs text-slate-500">
                    5. Company type (Pos 13–15)
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    {result.companyTypeName
                      ? `${result.companyTypeName} (${result.companyTypeCode})`
                      : result.companyTypeCode
                        ? `Unrecognised code (${result.companyTypeCode})`
                        : "Unavailable"}
                  </dd>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:col-span-2">
                  <dt className="text-xs text-slate-500">
                    6. ROC registration number (Pos 16–21)
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    {result.registrationNumber ?? "Unavailable"}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {result.entityType === "LLP" && result.llpinExplanation && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
              <div className="font-semibold text-slate-900">
                LLPIN Format Details
              </div>
              <p className="mt-1">{result.llpinExplanation}</p>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Validation Issues
            </h3>
            <div
              className={`mt-2 rounded-lg border p-3.5 ${
                result.status === "UNRECOGNISED_CODE"
                  ? "border-amber-200 bg-amber-50/50"
                  : result.issues.length > 0
                    ? "border-rose-200 bg-rose-50/40"
                    : "border-slate-200 bg-white"
              }`}
            >
              <ErrorList
                issues={result.issues}
                tone={result.status === "UNRECOGNISED_CODE" ? "warning" : "error"}
              />
            </div>
          </div>

          {canLookup && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                External Company &amp; MCA Lookup
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Direct browser links using this {result.entityType === "LLP" ? "LLPIN" : "CIN"} — no AI or background API calls.
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                <a
                  href={getCompanyDirectoryUrl(result.identifier)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                >
                  <Building2 className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
                  <span>Company profile</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleOpenMcaPortal}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                >
                  {mcaCopied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>Copied ID &amp; opened MCA</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
                      <span>Copy ID &amp; open MCA</span>
                    </>
                  )}
                </button>

                <a
                  href={getWebSearchUrl(result.identifier)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                >
                  <Globe className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
                  <span>Find official website</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-lg bg-slate-100 px-3.5 py-2.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <span>{MANDATORY_DISCLAIMER}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => onCopy(result)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            {isCopied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy details
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
