import { VALIDATION_LIMITS } from "../constants/validationMessages";
import type { IdentifierCandidateKind } from "../types";

const MISSING_HYPHEN_LLPIN_PATTERN = /^[A-Z]{3}[0-9]{4}$/;
const SPACED_LLPIN_PATTERN = /^[A-Z]{3}\s+[0-9]{4}$/;
const CIN_PREFIX_PATTERN = /^[LU][0-9]{3,}/;
const MALFORMED_CIN_PREFIX_PATTERN = /^[A-Z][0-9]{4,}/;

/**
 * Classifies a normalized (trimmed, uppercase) identifier into a candidate
 * validation path without declaring validity.
 */
export function detectIdentifierType(normalized: string): IdentifierCandidateKind {
  if (!normalized) {
    return "UNKNOWN";
  }

  if (normalized.includes("-")) {
    if (normalized.length >= 14 && CIN_PREFIX_PATTERN.test(normalized)) {
      return "CIN";
    }
    return "LLPIN";
  }

  if (
    MISSING_HYPHEN_LLPIN_PATTERN.test(normalized) ||
    SPACED_LLPIN_PATTERN.test(normalized)
  ) {
    return "LLPIN";
  }

  if (
    normalized.length === VALIDATION_LIMITS.CIN_LENGTH ||
    normalized.length >= 12 ||
    CIN_PREFIX_PATTERN.test(normalized) ||
    MALFORMED_CIN_PREFIX_PATTERN.test(normalized)
  ) {
    return "CIN";
  }

  return "UNKNOWN";
}
