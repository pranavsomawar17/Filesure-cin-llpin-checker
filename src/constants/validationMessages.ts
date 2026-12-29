export const VALIDATION_LIMITS = Object.freeze({
  MAX_BATCH_SIZE: 5000,
  MAX_LINE_LENGTH: 100,
  CIN_LENGTH: 21,
  LLPIN_LENGTH: 8,
  LLPIN_PREFIX_LENGTH: 3,
  LLPIN_SUFFIX_LENGTH: 4,
  MIN_INCORPORATION_YEAR: 1850,
});

export const MANDATORY_DISCLAIMER =
  "Format validation only. This tool does not verify company existence, current registration status or official MCA records.";

export const LLPIN_EXPLANATION =
  "LLPIN validates the conventional AAA-1234 format only and does not encode listing status, industry classification, state, incorporation year or company type.";

export const ISSUE_CODES = Object.freeze({
  LINE_TOO_LONG: "INPUT_LINE_TOO_LONG",
  BATCH_LIMIT_EXCEEDED: "INPUT_BATCH_LIMIT_EXCEEDED",
  UNKNOWN_FORMAT: "IDENTIFIER_UNKNOWN_FORMAT",
  INVALID_LENGTH: "IDENTIFIER_INVALID_LENGTH",

  CIN_INVALID_LENGTH: "CIN_INVALID_LENGTH",
  CIN_INTERNAL_WHITESPACE: "CIN_INTERNAL_WHITESPACE",
  CIN_INVALID_LISTING_STATUS: "CIN_INVALID_LISTING_STATUS",
  CIN_INVALID_INDUSTRY_CODE: "CIN_INVALID_INDUSTRY_CODE",
  CIN_INVALID_STATE_FORMAT: "CIN_INVALID_STATE_FORMAT",
  CIN_UNRECOGNISED_STATE: "CIN_UNRECOGNISED_STATE",
  CIN_INVALID_YEAR_FORMAT: "CIN_INVALID_YEAR_FORMAT",
  CIN_PRE_HISTORICAL_YEAR: "CIN_PRE_HISTORICAL_YEAR",
  CIN_FUTURE_YEAR: "CIN_FUTURE_YEAR",
  CIN_INVALID_COMPANY_TYPE_FORMAT: "CIN_INVALID_COMPANY_TYPE_FORMAT",
  CIN_UNRECOGNISED_COMPANY_TYPE: "CIN_UNRECOGNISED_COMPANY_TYPE",
  CIN_INVALID_REGISTRATION_NUMBER: "CIN_INVALID_REGISTRATION_NUMBER",

  LLPIN_INTERNAL_WHITESPACE: "LLPIN_INTERNAL_WHITESPACE",
  LLPIN_MISSING_HYPHEN: "LLPIN_MISSING_HYPHEN",
  LLPIN_INVALID_LENGTH: "LLPIN_INVALID_LENGTH",
  LLPIN_INVALID_PREFIX_LENGTH: "LLPIN_INVALID_PREFIX_LENGTH",
  LLPIN_INVALID_PREFIX_CHARS: "LLPIN_INVALID_PREFIX_CHARS",
  LLPIN_INVALID_SUFFIX_LENGTH: "LLPIN_INVALID_SUFFIX_LENGTH",
  LLPIN_INVALID_SUFFIX_CHARS: "LLPIN_INVALID_SUFFIX_CHARS",
  LLPIN_INVALID_STRUCTURE: "LLPIN_INVALID_STRUCTURE",
});

export const VALIDATION_MESSAGES = Object.freeze({
  batchLimitExceeded: (count: number) =>
    `Batch exceeds the maximum limit of ${VALIDATION_LIMITS.MAX_BATCH_SIZE.toLocaleString()} non-empty identifiers (submitted ${count.toLocaleString()}). Please split your list into smaller batches.`,
  lineTooLong: (length: number) =>
    `Line exceeds maximum allowed length of ${VALIDATION_LIMITS.MAX_LINE_LENGTH} characters (received ${length}).`,
  unknownFormat: (length: number) =>
    `Invalid length or unrecognised format (received ${length} characters). Expected a 21-character CIN or an 8-character LLPIN (AAA-1234).`,

  cinInvalidLength: (length: number) =>
    `Invalid length: CIN must contain exactly ${VALIDATION_LIMITS.CIN_LENGTH} characters (received ${length}).`,
  cinInternalWhitespace: "CIN must not contain internal spaces or whitespace characters.",
  cinInvalidListingStatus: (char: string) =>
    `Invalid listing status "${char}": first character must be L (Listed) or U (Unlisted).`,
  cinInvalidIndustryCode: (segment: string) =>
    `Industry code must contain five numeric digits (received "${segment}").`,
  cinInvalidStateFormat: (segment: string) =>
    `State/UT code must contain two alphabetic characters (received "${segment}").`,
  cinUnrecognisedState: (segment: string) =>
    `Unrecognised state/UT or RoC code "${segment}".`,
  cinInvalidYearFormat: (segment: string) =>
    `Incorporation year must contain four numeric digits (received "${segment}").`,
  cinPreHistoricalYear: (year: number) =>
    `Incorporation year ${year} is earlier than ${VALIDATION_LIMITS.MIN_INCORPORATION_YEAR} (Joint Stock Companies Act, 1850).`,
  cinFutureYear: (year: number, currentYear: number) =>
    `Future incorporation year ${year} is invalid (current year is ${currentYear}).`,
  cinInvalidCompanyTypeFormat: (segment: string) =>
    `Company type code must contain three alphabetic characters (received "${segment}").`,
  cinUnrecognisedCompanyType: (segment: string) =>
    `Unrecognised company type code "${segment}".`,
  cinInvalidRegistrationNumber: (segment: string) =>
    `Registration number must contain six numeric digits (received "${segment}").`,

  llpinInternalWhitespace: "LLPIN must not contain internal spaces.",
  llpinMissingHyphen:
    "Missing hyphen: LLPIN must follow the AAA-1234 format with a hyphen separating the 3 letters and 4 digits.",
  llpinInvalidLength: (length: number) =>
    `LLPIN must contain exactly ${VALIDATION_LIMITS.LLPIN_LENGTH} characters including the hyphen (received ${length}).`,
  llpinInvalidPrefixLength: (prefix: string) =>
    `LLPIN prefix before hyphen must contain exactly 3 letters (received "${prefix}").`,
  llpinInvalidPrefixChars: (prefix: string) =>
    `LLPIN prefix must contain alphabetic letters only (received "${prefix}").`,
  llpinInvalidSuffixLength: (suffix: string) =>
    `LLPIN suffix after hyphen must contain exactly 4 digits (received "${suffix}").`,
  llpinInvalidSuffixChars: (suffix: string) =>
    `LLPIN must end with four digits (received "${suffix}").`,
  llpinInvalidStructure:
    "Invalid LLPIN structure: expected 3 letters, a single hyphen, and 4 digits (AAA-1234).",
});
