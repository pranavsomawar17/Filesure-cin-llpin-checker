import { describe, expect, it } from "vitest";
import { VALIDATION_LIMITS } from "../src/constants/validationMessages";
import { normalizeInput } from "../src/validators/inputNormalizer";

describe("inputNormalizer", () => {
  it("handles empty and whitespace-only inputs", () => {
    expect(normalizeInput("")).toEqual({
      items: [],
      nonEmptyCount: 0,
      limitExceeded: false,
    });
    expect(normalizeInput("   \n\t  \r\n   ")).toEqual({
      items: [],
      nonEmptyCount: 0,
      limitExceeded: false,
    });
  });

  it("trims outer whitespace, uppercases letters, preserves original, and tracks line numbers", () => {
    const result = normalizeInput(
      "\n  l17110mh1973plc019786  \r\n\r\n  aaa-1234\n  AAA - 1234  ",
    );

    expect(result.limitExceeded).toBe(false);
    expect(result.nonEmptyCount).toBe(3);
    expect(result.items).toEqual([
      {
        original: "l17110mh1973plc019786",
        normalized: "L17110MH1973PLC019786",
        lineNumber: 2,
        exceedsMaxLength: false,
      },
      {
        original: "aaa-1234",
        normalized: "AAA-1234",
        lineNumber: 4,
        exceedsMaxLength: false,
      },
      {
        original: "AAA - 1234",
        normalized: "AAA - 1234",
        lineNumber: 5,
        exceedsMaxLength: false,
      },
    ]);
  });

  it("flags lines exceeding 100 characters without aborting the batch", () => {
    const longLine = "A".repeat(VALIDATION_LIMITS.MAX_LINE_LENGTH + 1);
    const result = normalizeInput(`${longLine}\nAAA-1234`);

    expect(result.limitExceeded).toBe(false);
    expect(result.items).toHaveLength(2);
    expect(result.items[0].exceedsMaxLength).toBe(true);
    expect(result.items[1].exceedsMaxLength).toBe(false);
  });

  it("allows exactly 5,000 non-empty lines and rejects more than 5,000", () => {
    const fiveThousand = Array.from(
      { length: VALIDATION_LIMITS.MAX_BATCH_SIZE },
      () => "AAA-1234",
    ).join("\n");
    const okResult = normalizeInput(fiveThousand);
    expect(okResult.limitExceeded).toBe(false);
    expect(okResult.nonEmptyCount).toBe(5000);

    const fiveThousandOne = `${fiveThousand}\nAAA-1235`;
    const overResult = normalizeInput(fiveThousandOne);
    expect(overResult.limitExceeded).toBe(true);
    expect(overResult.nonEmptyCount).toBe(5001);
    expect(overResult.items).toEqual([]);
    expect(overResult.batchError).toContain("5,000");
  });
});
