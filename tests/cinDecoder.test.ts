import { describe, expect, it } from "vitest";
import { decodeCinSegments, extractCinSegments } from "../src/decoders/cinDecoder";

describe("cinDecoder", () => {
  it("extracts fixed positional slices accurately", () => {
    const segments = extractCinSegments("L17110MH1973PLC019786");
    expect(segments).toEqual({
      listingChar: "L",
      industryCode: "17110",
      stateCode: "MH",
      yearCode: "1973",
      companyTypeCode: "PLC",
      registrationNumber: "019786",
    });
  });

  it("decodes recognised fields and preserves leading zeroes without setting partial flag on valid CIN", () => {
    const segments = extractCinSegments("U00123DL2020OPC000009");
    const decoded = decodeCinSegments(segments, true, 2026);
    expect(decoded).toEqual({
      listingStatusCode: "U",
      listingStatus: "Unlisted",
      industryCode: "00123",
      stateCode: "DL",
      stateName: "Delhi",
      stateCodeStatus: "canonical",
      incorporationYear: 2020,
      companyTypeCode: "OPC",
      companyTypeName: "One Person Company",
      registrationNumber: "000009",
    });
    expect(decoded.isPartialDecoding).toBeUndefined();
  });

  it("flags partial decoding when valid segments exist inside an invalid CIN", () => {
    const segments = extractCinSegments("X17A10ZZ1973XYZ01978A");
    const decoded = decodeCinSegments(segments, false, 2026);
    expect(decoded.incorporationYear).toBe(1973);
    expect(decoded.stateCode).toBe("ZZ");
    expect(decoded.stateName).toBeUndefined();
    expect(decoded.isPartialDecoding).toBe(true);
  });
});
