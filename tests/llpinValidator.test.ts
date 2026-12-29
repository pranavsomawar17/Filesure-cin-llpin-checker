import { describe, expect, it } from "vitest";
import { ISSUE_CODES, LLPIN_EXPLANATION } from "../src/constants/validationMessages";
import { validateLlpin } from "../src/validators/llpinValidator";

function makeInput(raw: string, lineNumber = 1) {
  const trimmed = raw.trim();
  return {
    original: trimmed,
    normalized: trimmed.toUpperCase(),
    lineNumber,
  };
}

describe("llpinValidator", () => {
  it("validates a standard uppercase and normalized lowercase LLPIN without decoding CIN attributes", () => {
    const upper = validateLlpin(makeInput("AAA-1234"));
    expect(upper.isValid).toBe(true);
    expect(upper.status).toBe("VALID");
    expect(upper.entityType).toBe("LLP");
    expect(upper.issues).toEqual([]);
    expect(upper.llpinExplanation).toBe(LLPIN_EXPLANATION);
    expect(upper.listingStatus).toBeUndefined();
    expect(upper.industryCode).toBeUndefined();
    expect(upper.stateCode).toBeUndefined();
    expect(upper.incorporationYear).toBeUndefined();
    expect(upper.companyTypeCode).toBeUndefined();
    expect(upper.registrationNumber).toBeUndefined();

    const lower = validateLlpin(makeInput("aab-0042"));
    expect(lower.isValid).toBe(true);
    expect(lower.identifier).toBe("AAB-0042");
    expect(lower.original).toBe("aab-0042");
  });

  it("rejects missing hyphen", () => {
    const res = validateLlpin(makeInput("AAA1234"));
    expect(res.isValid).toBe(false);
    expect(res.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_MISSING_HYPHEN,
    );
  });

  it("rejects wrong prefix length", () => {
    const shortPrefix = validateLlpin(makeInput("AA-1234"));
    expect(shortPrefix.isValid).toBe(false);
    expect(shortPrefix.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_INVALID_PREFIX_LENGTH,
    );

    const longPrefix = validateLlpin(makeInput("AAAA-1234"));
    expect(longPrefix.isValid).toBe(false);
    expect(longPrefix.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_INVALID_PREFIX_LENGTH,
    );
  });

  it("rejects wrong suffix length", () => {
    const shortSuffix = validateLlpin(makeInput("AAA-123"));
    expect(shortSuffix.isValid).toBe(false);
    expect(shortSuffix.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_INVALID_SUFFIX_LENGTH,
    );

    const longSuffix = validateLlpin(makeInput("AAA-12345"));
    expect(longSuffix.isValid).toBe(false);
    expect(longSuffix.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_INVALID_SUFFIX_LENGTH,
    );
  });

  it("rejects alphabetic characters in suffix", () => {
    const res = validateLlpin(makeInput("AAA-12AB"));
    expect(res.isValid).toBe(false);
    expect(res.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_INVALID_SUFFIX_CHARS,
    );
  });

  it("rejects numeric characters in prefix", () => {
    const res = validateLlpin(makeInput("12A-1234"));
    expect(res.isValid).toBe(false);
    expect(res.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_INVALID_PREFIX_CHARS,
    );
  });

  it("rejects internal spaces without silently stripping them", () => {
    const res = validateLlpin(makeInput("AAA - 1234"));
    expect(res.isValid).toBe(false);
    expect(res.issues.map((i) => i.code)).toContain(
      ISSUE_CODES.LLPIN_INTERNAL_WHITESPACE,
    );
  });
});
