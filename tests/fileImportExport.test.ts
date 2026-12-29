import readXlsxFile from "read-excel-file/universal";
import { describe, expect, it } from "vitest";
import { processBatch } from "../src/utils/batchProcessor";
import { buildResultsJson } from "../src/utils/csvExport";
import {
  detectCsvDelimiter,
  extractIdentifiersFromSheet,
  parseDelimitedText,
  parseJsonIdentifiers,
  suggestColumnAndHeader,
} from "../src/utils/delimitedParser";
import { buildResultsXlsxArrayBuffer } from "../src/utils/excelExport";
import {
  MAX_IMPORT_FILE_SIZE_BYTES,
  parseImportFile,
} from "../src/utils/fileImport";

describe("delimitedParser & fileImport / excelExport", () => {
  it("parses RFC 4180 CSV with quotes, BOM, and semicolon auto-detection", () => {
    const csv = '\uFEFF"Company Name","CIN"\r\n"Acme, ""India"" Ltd","L17110MH1973PLC019786"\r\n"Beta LLP","AAA-1234"';
    expect(detectCsvDelimiter(csv)).toBe(",");
    const rows = parseDelimitedText(csv, ",");
    expect(rows).toEqual([
      ["Company Name", "CIN"],
      ['Acme, "India" Ltd', "L17110MH1973PLC019786"],
      ["Beta LLP", "AAA-1234"],
    ]);

    const semi = "Name;LLPIN\nAlpha;AAB-0042";
    expect(detectCsvDelimiter(semi)).toBe(";");
    expect(parseDelimitedText(semi, ";")).toEqual([
      ["Name", "LLPIN"],
      ["Alpha", "AAB-0042"],
    ]);
  });

  it("auto-detects identifier column and header in multi-column tables", () => {
    const rows = [
      ["Company Name", "Corporate ID", "City"],
      ["Reliance Industries", "L17110MH1973PLC019786", "Mumbai"],
      ["Sample Tech LLP", "AAA-1234", "Bengaluru"],
    ];
    const suggestion = suggestColumnAndHeader(rows);
    expect(suggestion.hasHeader).toBe(true);
    expect(suggestion.columnIndex).toBe(1);

    const extracted = extractIdentifiersFromSheet(
      { name: "CSV", rows },
      suggestion.columnIndex,
      suggestion.hasHeader,
    );
    expect(extracted).toEqual(["L17110MH1973PLC019786", "AAA-1234"]);

    const allCells = extractIdentifiersFromSheet(
      { name: "CSV", rows },
      -1,
      true,
    );
    expect(allCells).toHaveLength(6);
  });

  it("parses JSON string arrays and object arrays", () => {
    const stringArr = parseJsonIdentifiers('["L17110MH1973PLC019786", "AAA-1234"]');
    expect(stringArr.hasHeader).toBe(false);
    expect(stringArr.rows).toEqual([["L17110MH1973PLC019786"], ["AAA-1234"]]);

    const objArr = parseJsonIdentifiers(
      JSON.stringify([
        { name: "Org A", cin: "U01100OD2021OPC035603" },
        { name: "Org B", cin: "AAA-1234" },
      ]),
    );
    expect(objArr.hasHeader).toBe(true);
    expect(objArr.rows[0]).toEqual(["name", "cin"]);
    const suggestion = suggestColumnAndHeader(objArr.rows);
    expect(suggestion.columnIndex).toBe(1);
  });

  it("imports TXT, CSV, TSV, and JSON files while rejecting empty, legacy .xls, and oversized files", async () => {
    const txtFile = new File(["L17110MH1973PLC019786\nAAA-1234\n"], "list.txt", {
      type: "text/plain",
    });
    const parsedTxt = await parseImportFile(txtFile);
    expect(parsedTxt.format).toBe("txt");
    expect(parsedTxt.sheets[0].rows).toEqual([
      ["L17110MH1973PLC019786"],
      ["AAA-1234"],
    ]);

    const tsvFile = new File(["ID\tName\nAAA-1234\tAlpha"], "data.tsv", {
      type: "text/tab-separated-values",
    });
    const parsedTsv = await parseImportFile(tsvFile);
    expect(parsedTsv.format).toBe("tsv");
    expect(parsedTsv.suggestedHasHeader).toBe(true);
    expect(parsedTsv.suggestedColumnIndex).toBe(0);

    const legacyXls = new File(["binary"], "old.xls", {
      type: "application/vnd.ms-excel",
    });
    await expect(parseImportFile(legacyXls)).rejects.toThrow(/Legacy spreadsheet/i);

    const emptyFile = new File([""], "empty.txt", { type: "text/plain" });
    await expect(parseImportFile(emptyFile)).rejects.toThrow(/empty/i);

    const bigFile = new File(["x"], "huge.txt", { type: "text/plain" });
    Object.defineProperty(bigFile, "size", {
      value: MAX_IMPORT_FILE_SIZE_BYTES + 1,
    });
    await expect(parseImportFile(bigFile)).rejects.toThrow(/10 MB/i);
  });

  it("round-trips Excel (.xlsx) export and import with leading zeroes and formula neutralization", async () => {
    const batch = processBatch(
      "U01100OD2021OPC035603\nAAA-1234\n=1+1",
      2026,
    );
    const buffer = await buildResultsXlsxArrayBuffer(batch);
    const sheets = await readXlsxFile(buffer);

    expect(sheets.map((s) => s.sheet)).toEqual(["Results", "Summary"]);
    const resultsSheet = sheets[0].data;
    expect(resultsSheet[1][1]).toBe("U01100OD2021OPC035603");
    expect(resultsSheet[1][6]).toBe("01100");
    expect(resultsSheet[1][12]).toBe("035603");
    expect(resultsSheet[3][1]).toBe("'=1+1");

    const reimportFile = new File([buffer], "exported.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const parsedXlsx = await parseImportFile(reimportFile);
    expect(parsedXlsx.format).toBe("xlsx");
    expect(parsedXlsx.sheets).toHaveLength(2);
    expect(parsedXlsx.defaultSheetIndex).toBe(0);
    expect(parsedXlsx.suggestedHasHeader).toBe(true);
  });

  it("builds JSON export containing disclaimer, summary, and results", () => {
    const batch = processBatch("L17110MH1973PLC019786", 2026);
    const parsed = JSON.parse(buildResultsJson(batch)) as {
      disclaimer: string;
      summary: { total: number; valid: number };
      results: Array<{ identifier: string }>;
    };
    expect(parsed.disclaimer).toMatch(/Format validation only/i);
    expect(parsed.summary.total).toBe(1);
    expect(parsed.summary.valid).toBe(1);
    expect(parsed.results[0].identifier).toBe("L17110MH1973PLC019786");
  });
});
