import { MANDATORY_DISCLAIMER } from "../constants/validationMessages";
import type { BatchValidationResponse, ValidationResult } from "../types";

export function formatResultForClipboard(result: ValidationResult): string {
  const statusLabel =
    result.status === "VALID"
      ? "Valid"
      : result.status === "UNRECOGNISED_CODE"
        ? "Unrecognised Code (Invalid)"
        : "Invalid";

  const lines: string[] = [
    `Identifier: ${result.original}`,
    `Normalized: ${result.identifier}`,
    `Entity Type: ${result.entityType}`,
    `Status: ${statusLabel}`,
  ];

  if (result.entityType === "COMPANY") {
    if (result.isPartialDecoding) {
      lines.push("Note: Partial information decoded from malformed CIN.");
    }
    lines.push(`Listing Status: ${result.listingStatus ?? "Unavailable"}`);
    lines.push(`Industry Code: ${result.industryCode ?? "Unavailable"}`);
    lines.push(
      `State/UT: ${result.stateName ? `${result.stateName} (${result.stateCode})` : (result.stateCode ?? "Unavailable")}`,
    );
    lines.push(
      `Incorporation Year: ${result.incorporationYear ?? "Unavailable"}`,
    );
    lines.push(
      `Company Type: ${result.companyTypeName ? `${result.companyTypeName} (${result.companyTypeCode})` : (result.companyTypeCode ?? "Unavailable")}`,
    );
    lines.push(
      `Registration Number: ${result.registrationNumber ?? "Unavailable"}`,
    );
  } else if (result.entityType === "LLP" && result.llpinExplanation) {
    lines.push(`Details: ${result.llpinExplanation}`);
  }

  if (result.duplicateLineNumbers && result.duplicateLineNumbers.length > 0) {
    lines.push(
      `Occurrences: ${result.occurrenceCount ?? result.duplicateLineNumbers.length + 1} (lines ${[result.lineNumber, ...result.duplicateLineNumbers].join(", ")})`,
    );
  }

  if (result.issues.length > 0) {
    lines.push("Issues:");
    for (const issue of result.issues) {
      lines.push(`- ${issue.message}`);
    }
  }

  lines.push(`Disclaimer: ${MANDATORY_DISCLAIMER}`);
  return lines.join("\n");
}

export function formatBatchSummaryForClipboard(
  response: BatchValidationResponse,
): string {
  const { summary } = response;
  const duplicateSuffix =
    summary.duplicates > 0 ? ` | Duplicates Found: ${summary.duplicates}` : "";
  const header = [
    `FileSure CIN & LLPIN Validation Summary`,
    `Total: ${summary.total} | Valid: ${summary.valid} | Invalid: ${summary.invalid} (Unrecognised Codes: ${summary.unrecognised}) | Companies: ${summary.companies} | LLPs: ${summary.llps} | Unknown: ${summary.unknown}${duplicateSuffix}`,
    `Disclaimer: ${MANDATORY_DISCLAIMER}`,
    "",
  ];

  const rows = response.results.map((r) => {
    const status = r.isValid ? "VALID" : r.status;
    const issues =
      r.issues.length > 0
        ? ` | Issues: ${r.issues.map((i) => i.message).join("; ")}`
        : "";
    return `Line ${r.lineNumber}: ${r.identifier} [${r.entityType}] -> ${status}${issues}`;
  });

  return [...header, ...rows].join("\n");
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when Clipboard API is denied in restricted contexts.
    }
  }

  if (typeof document === "undefined") {
    return false;
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}
