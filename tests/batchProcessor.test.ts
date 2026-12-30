import { describe, expect, it } from "vitest";
import { ISSUE_CODES, VALIDATION_LIMITS } from "../src/constants/validationMessages";
import { processBatch } from "../src/utils/batchProcessor";

describe("batchProcessor", () => {
  it("handles empty and whitespace-only inputs", () => {
    const empty = processBatch("");
    expect(empty.results).toEqual([]);
    expect(empty.summary).toEqual({
      total: 0,
      valid: 0,
      invalid: 0,
      unrecognised: 0,
      companies: 0,
      llps: 0,
      unknown: 0,
      duplicates: 0,
    });

    const whitespace = processBatch("   \n  \t \r\n ");
    expect(whitespace.results).toEqual([]);
    expect(whitespace.summary.total).toBe(0);
    expect(whitespace.summary.duplicates).toBe(0);
  });

  it("deduplicates repeated CIN/LLPIN entries while preserving original order", () => {
    const input = [
      "L17110MH1973PLC019786",
      "u72900ka2020ptc134567",
      "AAA-1234",
      "  l17110mh1973plc019786  ",
      "U17110ZZ1973PLC019786",
      "ABC123",
    ].join("\n");

    const response = processBatch(input, 2026);
    expect(response.limitExceeded).toBe(false);
    expect(response.submittedCount).toBe(6);
    expect(response.summary).toEqual({
      total: 5,
      valid: 3,
      invalid: 2,
      unrecognised: 1,
      companies: 3,
      llps: 1,
      unknown: 1,
      duplicates: 1,
    });
    expect(response.results.map((r) => r.lineNumber)).toEqual([1, 2, 3, 5, 6]);
    expect(response.results[0].occurrenceCount).toBe(2);
    expect(response.results[0].duplicateLineNumbers).toEqual([4]);
    expect(response.results[1].identifier).toBe("U72900KA2020PTC134567");
    expect(response.results[1].original).toBe("u72900ka2020ptc134567");
    expect(response.results[3].status).toBe("UNRECOGNISED_CODE");
    expect(response.results[4].entityType).toBe("UNKNOWN");
  });

  it("rejects individual lines longer than 100 chars without halting remaining rows", () => {
    const overlong = `L${"1".repeat(105)}`;
    const response = processBatch(`${overlong}\nAAA-1234`, 2026);

    expect(response.summary.total).toBe(2);
    expect(response.results[0].isValid).toBe(false);
    expect(response.results[0].issues[0].code).toBe(ISSUE_CODES.LINE_TOO_LONG);
    expect(response.results[1].isValid).toBe(true);
  });

  it("processes 5,000 identifiers cleanly and rejects > 5,000 identifiers", () => {
    const batch5000 = Array.from(
      { length: VALIDATION_LIMITS.MAX_BATCH_SIZE },
      (_, idx) => (idx % 2 === 0 ? "L17110MH1973PLC019786" : "AAA-1234"),
    ).join("\n");

    const ok = processBatch(batch5000, 2026);
    expect(ok.limitExceeded).toBe(false);
    expect(ok.submittedCount).toBe(5000);
    expect(ok.summary.total).toBe(2);
    expect(ok.summary.valid).toBe(2);
    expect(ok.summary.companies).toBe(1);
    expect(ok.summary.llps).toBe(1);
    expect(ok.summary.duplicates).toBe(4998);

    const over = processBatch(`${batch5000}\nAAA-9999`, 2026);
    expect(over.limitExceeded).toBe(true);
    expect(over.submittedCount).toBe(5001);
    expect(over.results).toEqual([]);
    expect(over.batchError).toContain("5,000");
  });
});
