import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileJson,
  FileSpreadsheet,
  PlusCircle,
  Search,
} from "lucide-react";
import type { EntityType, ValidationResult, ValidationStatus } from "../types";
import {
  getCompanyDirectoryUrl,
  supportsExternalLookup,
} from "../utils/externalLookup";
import { ErrorList } from "./ErrorList";
import { ResultCard } from "./ResultCard";
import { EntityBadge, ValidationBadge } from "./ValidationBadge";

export type StatusFilterValue = "ALL" | ValidationStatus;
export type EntityFilterValue = "ALL" | EntityType;

interface ResultsTableProps {
  results: ValidationResult[];
  filteredResults: ValidationResult[];
  paginatedResults: ValidationResult[];
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: StatusFilterValue;
  onStatusFilterChange: (status: StatusFilterValue) => void;
  entityFilter: EntityFilterValue;
  onEntityFilterChange: (entity: EntityFilterValue) => void;
  onResetFilters: () => void;
  copiedKey: string | null;
  copiedBatch: boolean;
  onCopyRow: (result: ValidationResult) => void;
  onCopySummary: () => void;
  onExportCsv: () => void;
  onExportXlsx: () => void;
  onExportJson: () => void;
  onInspect: (result: ValidationResult, trigger: HTMLButtonElement | null) => void;
  onValidateAnother: () => void;
  isFiltered?: boolean;
  exportCount?: number;
}

function getRowKey(result: ValidationResult): string {
  return `${result.lineNumber}-${result.identifier}`;
}

export function ResultsTable({
  results,
  filteredResults,
  paginatedResults,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  entityFilter,
  onEntityFilterChange,
  onResetFilters,
  copiedKey,
  copiedBatch,
  onCopyRow,
  onCopySummary,
  onExportCsv,
  onExportXlsx,
  onExportJson,
  onInspect,
  onValidateAnother,
  isFiltered = false,
  exportCount,
}: ResultsTableProps) {
  const startItem =
    filteredResults.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, filteredResults.length);
  const resolvedExportCount = exportCount ?? results.length;

  return (
    <section
      aria-label="Validation results"
      className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-xs"
    >
      {/* Toolbar */}
      <div className="border-b border-slate-200 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                Results ({results.length.toLocaleString()})
              </h2>
              {isFiltered && (
                <span className="rounded-full bg-[#0F294A]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F294A]">
                  Exporting {resolvedExportCount.toLocaleString()} filtered
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of{" "}
              {filteredResults.length.toLocaleString()} matching{" "}
              {filteredResults.length === 1 ? "identifier" : "identifiers"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onValidateAnother}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
            >
              <PlusCircle className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
              Validate another batch
            </button>

            <button
              type="button"
              onClick={onCopySummary}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
            >
              {copiedBatch ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  Copied summary
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy summary
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
            >
              <FileJson className="h-4 w-4 text-slate-600" aria-hidden="true" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={onExportXlsx}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              Export Excel
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="results-search" className="sr-only">
              Filter results by identifier, state, company type, or issue
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="results-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search identifier, state, company type, or issue"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0F294A] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F294A] sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <label htmlFor="status-filter" className="sr-only">
              Filter by validation status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) =>
                onStatusFilterChange(e.target.value as StatusFilterValue)
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0F294A] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F294A]"
            >
              <option value="ALL">All statuses</option>
              <option value="VALID">Valid only</option>
              <option value="INVALID">Invalid only</option>
              <option value="UNRECOGNISED_CODE">Unrecognised codes</option>
            </select>

            <label htmlFor="entity-filter" className="sr-only">
              Filter by entity type
            </label>
            <select
              id="entity-filter"
              value={entityFilter}
              onChange={(e) =>
                onEntityFilterChange(e.target.value as EntityFilterValue)
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0F294A] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F294A]"
            >
              <option value="ALL">All entities</option>
              <option value="COMPANY">Companies (CIN)</option>
              <option value="LLP">LLPs (LLPIN)</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Empty filter match state */}
      {filteredResults.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-slate-900">
            No results match your current search or filter settings.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Mobile card layout (< 768px) */}
          <div className="space-y-3 bg-slate-50 p-4 md:hidden">
            {paginatedResults.map((result) => {
              const rowKey = getRowKey(result);
              return (
                <ResultCard
                  key={rowKey}
                  result={result}
                  isCopied={copiedKey === rowKey}
                  onCopy={onCopyRow}
                  onInspect={onInspect}
                />
              );
            })}
          </div>

          {/* Tablet / Desktop table (>= 768px) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    #
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Identifier
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Entity
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Listing
                  </th>
                  <th scope="col" className="px-4 py-3">
                    State / UT
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Year
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Company type
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Issues
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedResults.map((result) => {
                  const rowKey = getRowKey(result);
                  const isLlp = result.entityType === "LLP";
                  const isCopied = copiedKey === rowKey;

                  return (
                    <tr
                      key={rowKey}
                      className="align-top transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3.5 text-xs tabular-nums text-slate-500">
                        {result.lineNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-xs font-semibold text-slate-900 break-all">
                          {result.original}
                        </div>
                        {result.original !== result.identifier && (
                          <div className="mt-0.5 font-mono text-[11px] text-slate-500 break-all">
                            {result.identifier}
                          </div>
                        )}
                        {(result.occurrenceCount ?? 1) > 1 && (
                          <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-200 tabular-nums">
                            Duplicate ×{result.occurrenceCount}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <ValidationBadge
                          status={result.status}
                          isPartialDecoding={result.isPartialDecoding}
                        />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <EntityBadge entityType={result.entityType} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                        {isLlp
                          ? "Not applicable"
                          : (result.listingStatus ?? "Unavailable")}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        {isLlp ? (
                          <span className="text-slate-500">Not applicable</span>
                        ) : result.stateName ? (
                          <div>
                            <div className="font-medium text-slate-900">
                              {result.stateName}
                            </div>
                            <div className="font-mono text-[11px] text-slate-500">
                              {result.stateCode}
                            </div>
                          </div>
                        ) : result.stateCode ? (
                          <span className="font-medium text-amber-900">
                            Unrecognised ({result.stateCode})
                          </span>
                        ) : (
                          <span className="text-slate-500">Unavailable</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {isLlp
                          ? "Not applicable"
                          : (result.incorporationYear ?? "Unavailable")}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        {isLlp ? (
                          <span className="text-slate-500">Not applicable</span>
                        ) : result.companyTypeName ? (
                          <div>
                            <div className="font-medium text-slate-900">
                              {result.companyTypeCode}
                            </div>
                            <div className="max-w-[190px] text-[11px] text-slate-600">
                              {result.companyTypeName}
                            </div>
                          </div>
                        ) : result.companyTypeCode ? (
                          <span className="font-medium text-amber-900">
                            Unrecognised ({result.companyTypeCode})
                          </span>
                        ) : (
                          <span className="text-slate-500">Unavailable</span>
                        )}
                      </td>
                      <td className="max-w-xs px-4 py-3.5">
                        {isLlp && result.isValid ? (
                          <div className="space-y-1">
                            <ErrorList issues={result.issues} compact />
                            <p className="text-[11px] leading-snug text-slate-500">
                              Does not encode state, year, listing, or type.
                            </p>
                          </div>
                        ) : (
                          <ErrorList issues={result.issues} compact />
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => onInspect(result, e.currentTarget)}
                            aria-label={`Inspect details for ${result.original}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => onCopyRow(result)}
                            aria-label={`Copy result for ${result.original}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                          >
                            {isCopied ? (
                              <>
                                <Check
                                  className="h-3.5 w-3.5 text-emerald-700"
                                  aria-hidden="true"
                                />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                Copy
                              </>
                            )}
                          </button>
                          {supportsExternalLookup(result) && (
                            <a
                              href={getCompanyDirectoryUrl(result.identifier)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open external company profile for ${result.original}`}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F294A] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                            >
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Details
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3.5 sm:flex-row sm:px-5">
              <div className="text-xs text-slate-600 tabular-nums">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
