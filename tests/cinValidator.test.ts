import { describe, expect, it } from "vitest";
import { ISSUE_CODES } from "../src/constants/validationMessages";
import { validateCin } from "../src/validators/cinValidator";

function makeInput(raw: string, lineNumber = 1) {
  const trimmed = raw.trim();
  return {
    original: trimmed,
    normalized: trimmed.toUpperCase(),
    lineNumber,
  };
}

describe("cinValidator", () => {
  const TEST_YEAR = 2026;

  it("validates a listed CIN and preserves leading zeroes", () => {
    const res = validateCin(makeInput("L17120MH1879PLC000037"), TEST_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.status).toBe("VALID");
    expect(res.entityType).toBe("COMPANY");
    expect(res.issues).toEqual([]);
    expect(res.listingStatus).toBe("Listed");
    expect(res.industryCode).toBe("17120");
    expect(res.stateCode).toBe("MH");
    expect(res.stateName).toBe("Maharashtra");
    expect(res.incorporationYear).toBe(1879);
    expect(res.companyTypeCode).toBe("PLC");
    expect(res.registrationNumber).toBe("000037");
  });

  it("validates unlisted CINs including leading-zero industry code and all maintained company types", () => {
    const codes = [
      "PLC",
      "PTC",
      "OPC",
      "GOI",
      "SGC",
      "FLC",
      "FTC",
      "NPL",
      "GAP",
      "GAT",
      "ULL",
      "ULT",
    ];

    for (const typeCode of codes) {
      const res = validateCin(
        makeInput(`U01100KA2020${typeCode}134567`),
        TEST_YEAR,
      );
      expect(res.isValid).toBe(true);
      expect(res.industryCode).toBe("01100");
      expect(res.companyTypeCode).toBe(typeCode);
      expect(res.companyTypeName).toBeTruthy();
    }
  });

  it("recognises transitional and 2026 RoC jurisdiction codes while preserving supplied code", () => {
    const transitional = validateCin(
      makeInput("U01100OD2021PTC035603"),
      TEST_YEAR,
    );
    expect(transitional.isValid).toBe(true);
    expect(transitional.stateCode).toBe("OD");
    expect(transitional.stateName).toBe("Odisha");
    expect(transitional.stateCodeStatus).toBe("transitional");

    const roc2026 = validateCin(
      makeInput("U72900DC2026PTC000123"),
      TEST_YEAR,
    );
    expect(roc2026.isValid).toBe(true);
    expect(roc2026.stateCode).toBe("DC");
    expect(roc2026.stateCodeStatus).toBe("roc-jurisdiction");
  });

  it("rejects wrong length without generating shifted-segment errors", () => {
    const shortRes = validateCin(makeInput("L17110MH1973PLC01978"), TEST_YEAR);
    expect(shortRes.isValid).toBe(false);
    expect(shortRes.status).toBe("INVALID");
    expect(shortRes.issues).toHaveLength(1);
    expect(shortRes.issues[0].code).toBe(ISSUE_CODES.CIN_INVALID_LENGTH);
  });

  it("rejects invalid listing status", () => {
    const res = validateCin(makeInput("X17110MH1973PLC019786"), TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.status).toBe("INVALID");
    expect(res.issues.map((i) => i.code)).toEqual([
      ISSUE_CODES.CIN_INVALID_LISTING_STATUS,
    ]);
  });

  it("rejects non-numeric industry code", () => {
    const res = validateCin(makeInput("U17A10MH1973PLC019786"), TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual([
      ISSUE_CODES.CIN_INVALID_INDUSTRY_CODE,
    ]);
  });

  it("marks unrecognised state code as UNRECOGNISED_CODE and invalid", () => {
    const res = validateCin(makeInput("U17110ZZ1973PLC019786"), TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.status).toBe("UNRECOGNISED_CODE");
    expect(res.issues.map((i) => i.code)).toEqual([
      ISSUE_CODES.CIN_UNRECOGNISED_STATE,
    ]);
    expect(res.stateCode).toBe("ZZ");
    expect(res.stateName).toBeUndefined();
    expect(res.isPartialDecoding).toBe(true);
  });

  it("rejects non-numeric, pre-1850, and future incorporation years", () => {
    const nonNumeric = validateCin(
      makeInput("U17110MH20ABPLC019786"),
      TEST_YEAR,
    );
    expect(nonNumeric.isValid).toBe(false);
    expect(nonNumeric.issues[0].code).toBe(ISSUE_CODES.CIN_INVALID_YEAR_FORMAT);

    const pre1850 = validateCin(
      makeInput("U17110MH1799PLC019786"),
      TEST_YEAR,
    );
    expect(pre1850.isValid).toBe(false);
    expect(pre1850.issues[0].code).toBe(ISSUE_CODES.CIN_PRE_HISTORICAL_YEAR);

    const future = validateCin(
      makeInput("U17110MH2099PLC019786"),
      TEST_YEAR,
    );
    expect(future.isValid).toBe(false);
    expect(future.issues[0].code).toBe(ISSUE_CODES.CIN_FUTURE_YEAR);
  });

  it("marks unknown company type as UNRECOGNISED_CODE and invalid", () => {
    const res = validateCin(makeInput("U17110MH1973XYZ019786"), TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.status).toBe("UNRECOGNISED_CODE");
    expect(res.issues.map((i) => i.code)).toEqual([
      ISSUE_CODES.CIN_UNRECOGNISED_COMPANY_TYPE,
    ]);
    expect(res.companyTypeName).toBeUndefined();
  });

  it("rejects invalid registration number", () => {
    const res = validateCin(makeInput("U17110MH1973PLC01978A"), TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual([
      ISSUE_CODES.CIN_INVALID_REGISTRATION_NUMBER,
    ]);
  });

  it("collects all multiple simultaneous errors and marks partial decoding cleanly", () => {
    const res = validateCin(makeInput("X17A10ZZ1973XYZ01978A"), TEST_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.status).toBe("INVALID");
    expect(res.isPartialDecoding).toBe(true);
    expect(res.incorporationYear).toBe(1973);
    expect(res.listingStatus).toBeUndefined();
    expect(res.industryCode).toBeUndefined();
    expect(res.stateName).toBeUndefined();
    expect(res.companyTypeName).toBeUndefined();
    expect(res.registrationNumber).toBeUndefined();

    expect(res.issues.map((i) => i.code)).toEqual([
      ISSUE_CODES.CIN_INVALID_LISTING_STATUS,
      ISSUE_CODES.CIN_INVALID_INDUSTRY_CODE,
      ISSUE_CODES.CIN_UNRECOGNISED_STATE,
      ISSUE_CODES.CIN_UNRECOGNISED_COMPANY_TYPE,
      ISSUE_CODES.CIN_INVALID_REGISTRATION_NUMBER,
    ]);
  });
});
