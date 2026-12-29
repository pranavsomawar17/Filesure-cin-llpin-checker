import { lookupCompanyType } from "../constants/companyTypes";
import { lookupStateCode } from "../constants/stateCodes";
import { VALIDATION_LIMITS } from "../constants/validationMessages";
import type { ValidationResult } from "../types";

export interface CinSegments {
  listingChar: string;
  industryCode: string;
  stateCode: string;
  yearCode: string;
  companyTypeCode: string;
  registrationNumber: string;
}

const FIVE_DIGITS = /^[0-9]{5}$/;
const TWO_LETTERS = /^[A-Z]{2}$/;
const FOUR_DIGITS = /^[0-9]{4}$/;
const THREE_LETTERS = /^[A-Z]{3}$/;
const SIX_DIGITS = /^[0-9]{6}$/;

/**
 * Extracts fixed positional segments from a 21-character normalized CIN string.
 */
export function extractCinSegments(normalizedCin: string): CinSegments {
  return {
    listingChar: normalizedCin.slice(0, 1),
    industryCode: normalizedCin.slice(1, 6),
    stateCode: normalizedCin.slice(6, 8),
    yearCode: normalizedCin.slice(8, 12),
    companyTypeCode: normalizedCin.slice(12, 15),
    registrationNumber: normalizedCin.slice(15, 21),
  };
}

type DecodedCinFields = Pick<
  ValidationResult,
  | "listingStatus"
  | "listingStatusCode"
  | "industryCode"
  | "stateCode"
  | "stateName"
  | "stateCodeStatus"
  | "incorporationYear"
  | "companyTypeCode"
  | "companyTypeName"
  | "registrationNumber"
  | "isPartialDecoding"
>;

/**
 * Decodes independently valid segments of a 21-character CIN using maintained
 * reference datasets. When the overall CIN is invalid, valid decoded segments
 * are explicitly flagged with `isPartialDecoding: true`.
 */
export function decodeCinSegments(
  segments: CinSegments,
  overallValid: boolean,
  currentYear: number,
): DecodedCinFields {
  const decoded: DecodedCinFields = {};

  if (segments.listingChar === "L") {
    decoded.listingStatusCode = "L";
    decoded.listingStatus = "Listed";
  } else if (segments.listingChar === "U") {
    decoded.listingStatusCode = "U";
    decoded.listingStatus = "Unlisted";
  }

  if (FIVE_DIGITS.test(segments.industryCode)) {
    decoded.industryCode = segments.industryCode;
  }

  if (TWO_LETTERS.test(segments.stateCode)) {
    decoded.stateCode = segments.stateCode;
    const stateInfo = lookupStateCode(segments.stateCode);
    if (stateInfo) {
      decoded.stateName = stateInfo.name;
      decoded.stateCodeStatus = stateInfo.status;
    }
  }

  if (FOUR_DIGITS.test(segments.yearCode)) {
    const parsedYear = Number.parseInt(segments.yearCode, 10);
    if (
      parsedYear >= VALIDATION_LIMITS.MIN_INCORPORATION_YEAR &&
      parsedYear <= currentYear
    ) {
      decoded.incorporationYear = parsedYear;
    }
  }

  if (THREE_LETTERS.test(segments.companyTypeCode)) {
    decoded.companyTypeCode = segments.companyTypeCode;
    const companyTypeInfo = lookupCompanyType(segments.companyTypeCode);
    if (companyTypeInfo) {
      decoded.companyTypeName = companyTypeInfo.name;
    }
  }

  if (SIX_DIGITS.test(segments.registrationNumber)) {
    decoded.registrationNumber = segments.registrationNumber;
  }

  if (!overallValid) {
    const hasAnyDecodedData = Boolean(
      decoded.listingStatus ||
        decoded.industryCode ||
        decoded.stateName ||
        decoded.incorporationYear !== undefined ||
        decoded.companyTypeName ||
        decoded.registrationNumber,
    );
    if (hasAnyDecodedData) {
      decoded.isPartialDecoding = true;
    }
  }

  return decoded;
}
