import {
  ISSUE_CODES,
  LLPIN_EXPLANATION,
  VALIDATION_LIMITS,
  VALIDATION_MESSAGES,
} from "../constants/validationMessages";
import type { IdentifierInput, ValidationIssue, ValidationResult } from "../types";

const VALID_LLPIN_REGEX = /^[A-Z]{3}-[0-9]{4}$/;
const LETTERS_ONLY = /^[A-Z]+$/;
const DIGITS_ONLY = /^[0-9]+$/;
const CONTAINS_WHITESPACE = /\s/;

/**
 * Validates a domestic Indian LLPIN against the conventional `AAA-1234` format.
 * Never passes LLPINs to the CIN decoder or infers CIN-specific attributes.
 */
export function validateLlpin(input: IdentifierInput): ValidationResult {
  const { normalized, original, lineNumber } = input;
  const issues: ValidationIssue[] = [];

  if (CONTAINS_WHITESPACE.test(normalized)) {
    issues.push({
      code: ISSUE_CODES.LLPIN_INTERNAL_WHITESPACE,
      message: VALIDATION_MESSAGES.llpinInternalWhitespace,
      field: "identifier",
      category: "STRUCTURAL",
    });
  }

  if (!normalized.includes("-")) {
    issues.push({
      code: ISSUE_CODES.LLPIN_MISSING_HYPHEN,
      message: VALIDATION_MESSAGES.llpinMissingHyphen,
      field: "identifier",
      category: "STRUCTURAL",
    });
    if (
      !/^[A-Z]{3}[0-9]{4}$/.test(normalized) &&
      normalized.length !== VALIDATION_LIMITS.LLPIN_LENGTH
    ) {
      issues.push({
        code: ISSUE_CODES.LLPIN_INVALID_LENGTH,
        message: VALIDATION_MESSAGES.llpinInvalidLength(normalized.length),
        field: "identifier",
        category: "STRUCTURAL",
      });
    }
  } else {
    const parts = normalized.split("-");
    if (parts.length !== 2) {
      issues.push({
        code: ISSUE_CODES.LLPIN_INVALID_STRUCTURE,
        message: VALIDATION_MESSAGES.llpinInvalidStructure,
        field: "identifier",
        category: "STRUCTURAL",
      });
    } else {
      const [prefix, suffix] = parts;
      const cleanPrefix = prefix.trim();
      const cleanSuffix = suffix.trim();

      if (cleanPrefix.length !== VALIDATION_LIMITS.LLPIN_PREFIX_LENGTH) {
        issues.push({
          code: ISSUE_CODES.LLPIN_INVALID_PREFIX_LENGTH,
          message: VALIDATION_MESSAGES.llpinInvalidPrefixLength(prefix),
          field: "prefix",
          category: "STRUCTURAL",
        });
      }
      if (cleanPrefix.length > 0 && !LETTERS_ONLY.test(cleanPrefix)) {
        issues.push({
          code: ISSUE_CODES.LLPIN_INVALID_PREFIX_CHARS,
          message: VALIDATION_MESSAGES.llpinInvalidPrefixChars(prefix),
          field: "prefix",
          category: "STRUCTURAL",
        });
      }

      if (cleanSuffix.length !== VALIDATION_LIMITS.LLPIN_SUFFIX_LENGTH) {
        issues.push({
          code: ISSUE_CODES.LLPIN_INVALID_SUFFIX_LENGTH,
          message: VALIDATION_MESSAGES.llpinInvalidSuffixLength(suffix),
          field: "suffix",
          category: "STRUCTURAL",
        });
      }
      if (cleanSuffix.length > 0 && !DIGITS_ONLY.test(cleanSuffix)) {
        issues.push({
          code: ISSUE_CODES.LLPIN_INVALID_SUFFIX_CHARS,
          message: VALIDATION_MESSAGES.llpinInvalidSuffixChars(suffix),
          field: "suffix",
          category: "STRUCTURAL",
        });
      }
    }
  }

  const isValid = issues.length === 0 && VALID_LLPIN_REGEX.test(normalized);

  return {
    lineNumber,
    identifier: normalized,
    original,
    entityType: "LLP",
    status: isValid ? "VALID" : "INVALID",
    isValid,
    issues,
    llpinExplanation: LLPIN_EXPLANATION,
  };
}
