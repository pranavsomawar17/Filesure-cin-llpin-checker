import { describe, expect, it } from "vitest";
import { detectIdentifierType } from "../src/validators/identifierDetector";

describe("identifierDetector", () => {
  it("classifies valid and malformed CIN candidates", () => {
    expect(detectIdentifierType("L17110MH1973PLC019786")).toBe("CIN");
    expect(detectIdentifierType("U72900KA2020PTC134567")).toBe("CIN");
    expect(detectIdentifierType("X17A10ZZ1973XYZ01978A")).toBe("CIN");
    expect(detectIdentifierType("L17110MH1973PLC01978")).toBe("CIN");
    expect(detectIdentifierType("L17110MH1973PLC0197860")).toBe("CIN");
  });

  it("classifies valid and malformed LLPIN candidates", () => {
    expect(detectIdentifierType("AAA-1234")).toBe("LLPIN");
    expect(detectIdentifierType("AAA1234")).toBe("LLPIN");
    expect(detectIdentifierType("AAA 1234")).toBe("LLPIN");
    expect(detectIdentifierType("AA-1234")).toBe("LLPIN");
    expect(detectIdentifierType("AAA-12AB")).toBe("LLPIN");
    expect(detectIdentifierType("12A-1234")).toBe("LLPIN");
  });

  it("classifies unrecognised short strings as UNKNOWN", () => {
    expect(detectIdentifierType("ABC123")).toBe("UNKNOWN");
    expect(detectIdentifierType("INVALID123")).toBe("UNKNOWN");
    expect(detectIdentifierType("")).toBe("UNKNOWN");
  });
});
