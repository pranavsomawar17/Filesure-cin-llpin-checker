import readXlsxFile from "read-excel-file/universal";
import {
  detectCsvDelimiter,
  parseDelimitedText,
  parseJsonIdentifiers,
  suggestColumnAndHeader,
  type ParsedImportFile,
  type SheetData,
} from "./delimitedParser";

export const MAX_IMPORT_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_FILE_ACCEPT =
  ".xlsx,.csv,.tsv,.txt,.json,.log,.md,.list,text/plain,text/csv,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const UNSUPPORTED_LEGACY_EXTENSIONS = new Set([".xls", ".xlsm", ".xlsb", ".ods"]);

function getExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : "";
}

async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === "function") {
    return file.arrayBuffer();
  }
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () =>
      reject(reader.error ?? new Error("Unable to read file bytes."));
    reader.readAsArrayBuffer(file);
  });
}

async function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === "function") {
    return file.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () =>
      reject(reader.error ?? new Error("Unable to read text file."));
    reader.readAsText(file);
  });
}

function buildParsedFromSingleSheet(
  fileName: string,
  format: ParsedImportFile["format"],
  sheetName: string,
  rows: string[][],
  forceNoHeader = false,
): ParsedImportFile {
  if (rows.length === 0) {
    throw new Error(`No data found in "${fileName}".`);
  }

  const suggestion = suggestColumnAndHeader(rows);
  return {
    fileName,
    format,
    sheets: [{ name: sheetName, rows }],
    defaultSheetIndex: 0,
    suggestedHasHeader: forceNoHeader ? false : suggestion.hasHeader,
    suggestedColumnIndex: suggestion.columnIndex,
  };
}

/**
 * Parses an uploaded Excel (.xlsx), CSV, TSV, JSON, or plain-text file
 * completely client-side into a normalized multi-sheet/tabular representation.
 */
export async function parseImportFile(file: File): Promise<ParsedImportFile> {
  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }
  if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
    throw new Error(
      `"${file.name}" exceeds the 10 MB client-side upload limit.`,
    );
  }

  const ext = getExtension(file.name);

  if (UNSUPPORTED_LEGACY_EXTENSIONS.has(ext)) {
    throw new Error(
      `Legacy spreadsheet format (${ext}) cannot be parsed directly in the browser. Save or export as .xlsx or .csv and upload again.`,
    );
  }

  if (
    ext === ".xlsx" ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    const buffer = await readFileAsArrayBuffer(file);
    let rawSheets;
    try {
      rawSheets = await readXlsxFile(buffer);
    } catch {
      throw new Error(
        `Unable to read Excel workbook "${file.name}". Ensure it is a valid .xlsx file.`,
      );
    }

    const sheets: SheetData[] = [];
    for (const sheet of rawSheets) {
      const stringRows = sheet.data
        .map((row) =>
          row.map((cell) =>
            cell === null || cell === undefined ? "" : String(cell),
          ),
        )
        .filter((row) => row.some((cell) => cell.trim().length > 0));
      if (stringRows.length > 0) {
        sheets.push({ name: sheet.sheet, rows: stringRows });
      }
    }

    if (sheets.length === 0) {
      throw new Error(`Workbook "${file.name}" contains no non-empty rows.`);
    }

    let bestSheetIndex = 0;
    let bestSuggestion = suggestColumnAndHeader(sheets[0].rows);
    for (let i = 1; i < sheets.length; i += 1) {
      const candidate = suggestColumnAndHeader(sheets[i].rows);
      if (candidate.score > bestSuggestion.score) {
        bestSheetIndex = i;
        bestSuggestion = candidate;
      }
    }

    return {
      fileName: file.name,
      format: "xlsx",
      sheets,
      defaultSheetIndex: bestSheetIndex,
      suggestedHasHeader: bestSuggestion.hasHeader,
      suggestedColumnIndex: bestSuggestion.columnIndex,
    };
  }

  const text = await readFileAsText(file);

  if (ext === ".csv" || file.type === "text/csv") {
    const delimiter = detectCsvDelimiter(text);
    const rows = parseDelimitedText(text, delimiter);
    return buildParsedFromSingleSheet(file.name, "csv", "CSV", rows);
  }

  if (ext === ".tsv" || file.type === "text/tab-separated-values") {
    const rows = parseDelimitedText(text, "\t");
    return buildParsedFromSingleSheet(file.name, "tsv", "TSV", rows);
  }

  if (ext === ".json" || file.type === "application/json") {
    let parsedJson;
    try {
      parsedJson = parseJsonIdentifiers(text);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid JSON syntax.";
      throw new Error(`Unable to parse JSON file "${file.name}": ${msg}`);
    }
    const result = buildParsedFromSingleSheet(
      file.name,
      "json",
      "JSON",
      parsedJson.rows,
      !parsedJson.hasHeader,
    );
    result.suggestedHasHeader = parsedJson.hasHeader;
    return result;
  }

  if (
    ext === ".txt" ||
    ext === ".log" ||
    ext === ".md" ||
    ext === ".list" ||
    ext === "" ||
    file.type.startsWith("text/")
  ) {
    const lines = text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => [line]);

    return buildParsedFromSingleSheet(
      file.name,
      "txt",
      "Text lines",
      lines,
      true,
    );
  }

  throw new Error(
    `Unsupported file type "${ext || file.type}". Upload .xlsx, .csv, .tsv, .txt, or .json files.`,
  );
}
