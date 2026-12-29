import { ISSUE_CODES, VALIDATION_LIMITS, VALIDATION_MESSAGES } from "../constants/validationMessages";
import type { IdentifierInput, NormalizedBatchResult } from "../types";

/**
 * Splits multiline input into non-empty normalized lines while preserving
 * original values (trimmed), 1-based line numbers, and input order.
 *
 * Internal spaces and punctuation are never silently stripped.
 */
export function normalizeInput(rawText: string): NormalizedBatchResult {
  if (!rawText) {
    return {
      items: [],
      nonEmptyCount: 0,
      limitExceeded: false,
    };
  }

  const lines = rawText.split(/\r?\n/);
  const items: IdentifierInput[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const trimmed = lines[index].trim();
    if (trimmed.length === 0) {
      continue;
    }

    const exceedsMaxLength = trimmed.length > VALIDATION_LIMITS.MAX_LINE_LENGTH;
    items.push({
      original: trimmed,
      normalized: trimmed.toUpperCase(),
      lineNumber: index + 1,
      exceedsMaxLength,
    });
  }

  if (items.length > VALIDATION_LIMITS.MAX_BATCH_SIZE) {
    return {
      items: [],
      nonEmptyCount: items.length,
      limitExceeded: true,
      batchError: `${ISSUE_CODES.BATCH_LIMIT_EXCEEDED}: ${VALIDATION_MESSAGES.batchLimitExceeded(items.length)}`,
    };
  }

  return {
    items,
    nonEmptyCount: items.length,
    limitExceeded: false,
  };
}
