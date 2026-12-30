import { ISSUE_CODES, VALIDATION_MESSAGES } from "../constants/validationMessages";
import type {
  BatchSummary,
  BatchValidationResponse,
  ValidationResult,
} from "../types";
import { validateCin } from "../validators/cinValidator";
import { detectIdentifierType } from "../validators/identifierDetector";
import { normalizeInput } from "../validators/inputNormalizer";
import { validateLlpin } from "../validators/llpinValidator";

function buildUnknownResult(
  lineNumber: number,
  original: string,
  normalized: string,
  code: string,
  message: string,
  category: "STRUCTURAL" | "INPUT_LIMIT",
): ValidationResult {
  return {
    lineNumber,
    identifier: normalized,
    original,
    entityType: "UNKNOWN",
    status: "INVALID",
    isValid: false,
    issues: [
      {
        code,
        message,
        field: "identifier",
        category,
      },
    ],
  };
}

/**
 * Processes multiline identifier input sequentially in original order,
 * deduplicates repeated normalized identifiers into single entries, and
 * computes summary counts. Enforces per-line and 5,000-line batch limits.
 */
export function processBatch(
  rawText: string,
  currentYear: number = new Date().getFullYear(),
): BatchValidationResponse {
  const normalizedBatch = normalizeInput(rawText);

  if (normalizedBatch.limitExceeded) {
    return {
      results: [],
      summary: {
        total: 0,
        valid: 0,
        invalid: 0,
        unrecognised: 0,
        companies: 0,
        llps: 0,
        unknown: 0,
        duplicates: 0,
      },
      batchError: normalizedBatch.batchError,
      limitExceeded: true,
      submittedCount: normalizedBatch.nonEmptyCount,
    };
  }

  const results: ValidationResult[] = [];
  const seenByNormalized = new Map<string, ValidationResult>();
  const summary: BatchSummary = {
    total: 0,
    valid: 0,
    invalid: 0,
    unrecognised: 0,
    companies: 0,
    llps: 0,
    unknown: 0,
    duplicates: 0,
  };

  for (const item of normalizedBatch.items) {
    const existing = seenByNormalized.get(item.normalized);
    if (existing) {
      existing.occurrenceCount = (existing.occurrenceCount ?? 1) + 1;
      existing.duplicateLineNumbers = existing.duplicateLineNumbers
        ? [...existing.duplicateLineNumbers, item.lineNumber]
        : [item.lineNumber];
      summary.duplicates += 1;
      continue;
    }

    let result: ValidationResult;

    if (item.exceedsMaxLength) {
      result = buildUnknownResult(
        item.lineNumber,
        item.original,
        item.normalized,
        ISSUE_CODES.LINE_TOO_LONG,
        VALIDATION_MESSAGES.lineTooLong(item.original.length),
        "INPUT_LIMIT",
      );
    } else {
      const candidateKind = detectIdentifierType(item.normalized);
      if (candidateKind === "CIN") {
        result = validateCin(item, currentYear);
      } else if (candidateKind === "LLPIN") {
        result = validateLlpin(item);
      } else {
        result = buildUnknownResult(
          item.lineNumber,
          item.original,
          item.normalized,
          ISSUE_CODES.UNKNOWN_FORMAT,
          VALIDATION_MESSAGES.unknownFormat(item.normalized.length),
          "STRUCTURAL",
        );
      }
    }

    result.occurrenceCount = 1;
    seenByNormalized.set(item.normalized, result);
    results.push(result);
    summary.total += 1;

    if (result.isValid) {
      summary.valid += 1;
    } else {
      summary.invalid += 1;
    }

    if (result.status === "UNRECOGNISED_CODE") {
      summary.unrecognised += 1;
    }

    if (result.entityType === "COMPANY") {
      summary.companies += 1;
    } else if (result.entityType === "LLP") {
      summary.llps += 1;
    } else {
      summary.unknown += 1;
    }
  }

  return {
    results,
    summary,
    limitExceeded: false,
    submittedCount: normalizedBatch.nonEmptyCount,
  };
}
