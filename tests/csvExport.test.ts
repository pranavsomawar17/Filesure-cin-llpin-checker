import { describe, expect, it } from "vitest";
import { processBatch } from "../src/utils/batchProcessor";
import { buildResultsCsv, sanitizeCsvCell } from "../src/utils/csvExport";

describe("csvExport", () => {
  it("neutralizes spreadsheet formula injection prefixes", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe(
      `"'=CMD|' /C calc'!A0"`,
    );
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe(`"'+SUM(A1:A2)"`);
    expect(sanitizeCsvCell("-1+1")).toBe(`"'-1+1"`);
    expect(sanitizeCsvCell("@SUM(1,2)")).toBe(`"'@SUM(1,2)"`);
    expect(sanitizeCsvCell("\t=1+1")).toBe(`"'\t=1+1"`);
    expect(sanitizeCsvCell("  =HYPERLINK()")).toBe(`"'  =HYPERLINK()"`);
  });

  it("escapes commas, quotes, and exports all rows accurately", () => {
    const batch = processBatch(
      'L17110MH1973PLC019786\nAAA-1234\n=1+1,quote"test',
      2026,
    );
    const csv = buildResultsCsv(batch.results);
    const lines = csv.split("\r\n");

    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain("Line,Original Identifier,Normalized Identifier");
    expect(lines[1]).toContain("L17110MH1973PLC019786");
    expect(lines[1]).toContain("Maharashtra");
    expect(lines[2]).toContain("AAA-1234,AAA-1234,LLP (LLPIN),Valid,Not applicable");
    expect(lines[3]).toContain(`"'=1+1,QUOTE""TEST"`);
  });
});
