import { lookupCompanyType } from "../constants/companyTypes";
import { lookupStateCode } from "../constants/stateCodes";
import {
  ISSUE_CODES,
  VALIDATION_LIMITS,
  VALIDATION_MESSAGES,
} from "../constants/validationMessages";
import { decodeCinSegments, extractCinSegments } from "../decoders/cinDecoder";
import type {
  IdentifierInput,
  ValidationIssue,
  ValidationResult,
  ValidationStatus,
} from "../types";

const FIVE_DIGITS = /^[0-9]{5}$/;
const TWO_LETTERS = /^[A-Z]{2}$/;
const FOUR_DIGITS = /^[0-9]{4}$/;
const THREE_LETTERS = /^[A-Z]{3}$/;
const SIX_DIGITS = /^[0-9]{6}$/;
const CONTAINS_WHITESPACE = /\s/;

/**
 * Validates a normalized CIN candidate against structural, semantic, and
 * reference-data rules. Collects all segment errors on 21-character inputs
 * and avoids shifted-index false errors when total length != 21.
 */
export function validateCin(
  input: IdentifierInput,
  currentYear: number = new Date().getFullYear(),
): ValidationResult {
  const { normalized, original, lineNumber } = input;
  const issues: ValidationIssue[] = [];

  if (normalized.length !== VALIDATION_LIMITS.CIN_LENGTH) {
    if (CONTAINS_WHITESPACE.test(normalized)) {
      issues.push({
        code: ISSUE_CODES.CIN_INTERNAL_WHITESPACE,
        message: VALIDATION_MESSAGES.cinInternalWhitespace,
        field: "identifier",
        category: "STRUCTURAL",
      });
    }
    issues.push({
      code: ISSUE_CODES.CIN_INVALID_LENGTH,
      message: VALIDATION_MESSAGES.cinInvalidLength(normalized.length),
      field: "identifier",
      category: "STRUCTURAL",
    });

    return {
      lineNumber,
      identifier: normalized,
      original,
      entityType: "COMPANY",
      status: "INVALID",
      isValid: false,
      issues,
    };
  }

  if (CONTAINS_WHITESPACE.test(normalized)) {
    issues.push({
      code: ISSUE_CODES.CIN_INTERNAL_WHITESPACE,
      message: VALIDATION_MESSAGES.cinInternalWhitespace,
      field: "identifier",
      category: "STRUCTURAL",
    });
  }

  const segments = extractCinSegments(normalized);

  if (segments.listingChar !== "L" && segments.listingChar !== "U") {
    issues.push({
      code: ISSUE_CODES.CIN_INVALID_LISTING_STATUS,
      message: VALIDATION_MESSAGES.cinInvalidListingStatus(segments.listingChar),
      field: "listingStatus",
      category: "STRUCTURAL",
    });
  }

  if (!FIVE_DIGITS.test(segments.industryCode)) {
    issues.push({
      code: ISSUE_CODES.CIN_INVALID_INDUSTRY_CODE,
      message: VALIDATION_MESSAGES.cinInvalidIndustryCode(segments.industryCode),
      field: "industryCode",
      category: "STRUCTURAL",
    });
  }

  if (!TWO_LETTERS.test(segments.stateCode)) {
    issues.push({
      code: ISSUE_CODES.CIN_INVALID_STATE_FORMAT,
      message: VALIDATION_MESSAGES.cinInvalidStateFormat(segments.stateCode),
      field: "stateCode",
      category: "STRUCTURAL",
    });
  } else if (!lookupStateCode(segments.stateCode)) {
    issues.push({
      code: ISSUE_CODES.CIN_UNRECOGNISED_STATE,
      message: VALIDATION_MESSAGES.cinUnrecognisedState(segments.stateCode),
      field: "stateCode",
      category: "REFERENCE",
    });
  }

  if (!FOUR_DIGITS.test(segments.yearCode)) {
    issues.push({
      code: ISSUE_CODES.CIN_INVALID_YEAR_FORMAT,
      message: VALIDATION_MESSAGES.cinInvalidYearFormat(segments.yearCode),
      field: "incorporationYear",
      category: "STRUCTURAL",
    });
  } else {
    const year = Number.parseInt(segments.yearCode, 10);
    if (year < VALIDATION_LIMITS.MIN_INCORPORATION_YEAR) {
      issues.push({
        code: ISSUE_CODES.CIN_PRE_HISTORICAL_YEAR,
        message: VALIDATION_MESSAGES.cinPreHistoricalYear(year),
        field: "incorporationYear",
        category: "SEMANTIC",
      });
    } else if (year > currentYear) {
      issues.push({
        code: ISSUE_CODES.CIN_FUTURE_YEAR,
        message: VALIDATION_MESSAGES.cinFutureYear(year, currentYear),
        field: "incorporationYear",
        category: "SEMANTIC",
      });
    }
  }

  if (!THREE_LETTERS.test(segments.companyTypeCode)) {
    issues.push({
      code: ISSUE_CODES.CIN_INVALID_COMPANY_TYPE_FORMAT,
      message: VALIDATION_MESSAGES.cinInvalidCompanyTypeFormat(
        segments.companyTypeCode,
      ),
      field: "companyTypeCode",
      category: "STRUCTURAL",
    });
  } else if (!lookupCompanyType(segments.companyTypeCode)) {
    issues.push({
      code: ISSUE_CODES.CIN_UNRECOGNISED_COMPANY_TYPE,
      message: VALIDATION_MESSAGES.cinUnrecognisedCompanyType(
        segments.companyTypeCode,
      ),
      field: "companyTypeCode",
      category: "REFERENCE",
    });
  }

  if (!SIX_DIGITS.test(segments.registrationNumber)) {
    issues.push({
      code: ISSUE_CODES.CIN_INVALID_REGISTRATION_NUMBER,
      message: VALIDATION_MESSAGES.cinInvalidRegistrationNumber(
        segments.registrationNumber,
      ),
      field: "registrationNumber",
      category: "STRUCTURAL",
    });
  }

  const isValid = issues.length === 0;
  let status: ValidationStatus = "VALID";
  if (!isValid) {
    const onlyReferenceIssues = issues.every(
      (issue) => issue.category === "REFERENCE",
    );
    status = onlyReferenceIssues ? "UNRECOGNISED_CODE" : "INVALID";
  }

  const decoded = decodeCinSegments(segments, isValid, currentYear);

  return {
    lineNumber,
    identifier: normalized,
    original,
    entityType: "COMPANY",
    status,
    isValid,
    issues,
    ...decoded,
  };
}
