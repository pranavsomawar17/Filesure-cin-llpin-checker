import { MANDATORY_DISCLAIMER } from "../constants/validationMessages";
import type { BatchValidationResponse, ValidationResult } from "../types";

/**
 * Triggers a client-side download for any generated Blob.
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const FORMULA_INJECTION_PREFIX = /^[\s]*[=+\-@\t\r]/;
const NEEDS_CSV_QUOTES = /[",\n\r]/;

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) and formats values
 * according to RFC 4180 CSV rules.
 */
export function sanitizeCsvCell(
  value: string | number | boolean | undefined,
): string {
  if (value === undefined || value === null) {
    return "";
  }

  let str = String(value);
  if (FORMULA_INJECTION_PREFIX.test(str)) {
    str = `'${str}`;
  }

  if (NEEDS_CSV_QUOTES.test(str) || str.startsWith("'")) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

const CSV_HEADERS = [
  "Line",
  "Original Identifier",
  "Normalized Identifier",
  "Entity Type",
  "Validation Status",
  "Listing Status",
  "Industry Code",
  "State Code",
  "State Name",
  "Incorporation Year",
  "Company Type Code",
  "Company Type Name",
  "Registration Number",
  "Partial Decoding",
  "Validation Issues",
] as const;

function formatValidationStatusLabel(result: ValidationResult): string {
  if (result.status === "VALID") {
    return "Valid";
  }
  if (result.status === "UNRECOGNISED_CODE") {
    return "Unrecognised Code";
  }
  return "Invalid";
}

function formatEntityLabel(result: ValidationResult): string {
  if (result.entityType === "COMPANY") {
    return "Company (CIN)";
  }
  if (result.entityType === "LLP") {
    return "LLP (LLPIN)";
  }
  return "Unknown";
}

/**
 * Converts validation results into an RFC 4180 compliant, formula-safe CSV string.
 */
export function buildResultsCsv(results: ValidationResult[]): string {
  const rows: string[] = [CSV_HEADERS.map(sanitizeCsvCell).join(",")];

  for (const r of results) {
    const isLlp = r.entityType === "LLP";
    const listingValue = isLlp ? "Not applicable" : (r.listingStatus ?? "");
    const issuesSummary = r.issues.map((issue) => issue.message).join("; ");

    const cells = [
      r.lineNumber,
      r.original,
      r.identifier,
      formatEntityLabel(r),
      formatValidationStatusLabel(r),
      listingValue,
      isLlp ? "Not applicable" : (r.industryCode ?? ""),
      isLlp ? "Not applicable" : (r.stateCode ?? ""),
      isLlp ? "Not applicable" : (r.stateName ?? ""),
      isLlp ? "Not applicable" : (r.incorporationYear ?? ""),
      isLlp ? "Not applicable" : (r.companyTypeCode ?? ""),
      isLlp ? "Not applicable" : (r.companyTypeName ?? ""),
      isLlp ? "Not applicable" : (r.registrationNumber ?? ""),
      r.isPartialDecoding ? "Yes (Partial)" : "No",
      issuesSummary,
    ];

    rows.push(cells.map(sanitizeCsvCell).join(","));
  }

  return rows.join("\r\n");
}

/**
 * Triggers a browser download of the generated CSV file.
 */
export function downloadResultsCsv(
  results: ValidationResult[],
  filename = `filesure-cin-llpin-results-${new Date().toISOString().slice(0, 10)}.csv`,
): void {
  const csvContent = buildResultsCsv(results);
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, filename);
}

/**
 * Serializes the batch validation output as formatted JSON including the
 * mandatory format-only disclaimer.
 */
export function buildResultsJson(response: BatchValidationResponse): string {
  return JSON.stringify(
    {
      disclaimer: MANDATORY_DISCLAIMER,
      summary: response.summary,
      results: response.results,
    },
    null,
    2,
  );
}

export function downloadResultsJson(
  response: BatchValidationResponse,
  filename = `filesure-cin-llpin-results-${new Date().toISOString().slice(0, 10)}.json`,
): void {
  const jsonContent = buildResultsJson(response);
  const blob = new Blob([jsonContent], {
    type: "application/json;charset=utf-8;",
  });
  triggerBlobDownload(blob, filename);
}
