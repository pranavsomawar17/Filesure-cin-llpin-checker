export interface SheetData {
  name: string;
  rows: string[][];
}

export type SupportedImportFormat = "xlsx" | "csv" | "tsv" | "txt" | "json";

export interface ParsedImportFile {
  fileName: string;
  format: SupportedImportFormat;
  sheets: SheetData[];
  defaultSheetIndex: number;
  suggestedHasHeader: boolean;
  suggestedColumnIndex: number;
}

const CIN_QUICK_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/i;
const LLPIN_QUICK_REGEX = /^[A-Z]{3}-[0-9]{4}$/i;
const HEADER_HINT_REGEX =
  /^(cin|llpin|cin\s*\/\s*llpin|identifier|corporate\s*id|company\s*id|registration\s*(no|number)|id)$/i;

/**
 * Parses RFC 4180 delimited text (CSV, TSV, or semicolon-delimited) into a 2D
 * string matrix while preserving cell text verbatim (including leading zeroes).
 */
export function parseDelimitedText(
  content: string,
  delimiter: "," | "\t" | ";" = ",",
): string[][] {
  const cleaned = content.replace(/^\uFEFF/, "");
  if (cleaned.trim().length === 0) {
    return [];
  }

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      currentRow.push(currentCell);
      currentCell = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim().length > 0));
}

/**
 * Detects whether a CSV line uses semicolons instead of commas (common in
 * regional Excel CSV exports).
 */
export function detectCsvDelimiter(content: string): "," | ";" {
  const firstLine = content.replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] ?? "";
  const commaCount = (firstLine.match(/,/g) ?? []).length;
  const semicolonCount = (firstLine.match(/;/g) ?? []).length;
  return semicolonCount > commaCount ? ";" : ",";
}

/**
 * Normalizes a stringified JSON payload into tabular rows.
 * Supports string arrays, object arrays, or objects containing a primary array.
 */
export function parseJsonIdentifiers(content: string): {
  rows: string[][];
  hasHeader: boolean;
} {
  const parsed: unknown = JSON.parse(content);

  let records: unknown[] = [];
  if (Array.isArray(parsed)) {
    records = parsed;
  } else if (parsed && typeof parsed === "object") {
    const firstArray = Object.values(parsed as Record<string, unknown>).find(
      (value) => Array.isArray(value),
    );
    if (Array.isArray(firstArray)) {
      records = firstArray;
    } else {
      throw new Error(
        "JSON file must contain an array of identifiers or an array of objects.",
      );
    }
  } else {
    throw new Error(
      "JSON file must contain an array of identifiers or objects.",
    );
  }

  if (records.length === 0) {
    return { rows: [], hasHeader: false };
  }

  const allPrimitives = records.every(
    (item) =>
      typeof item === "string" ||
      typeof item === "number" ||
      item === null ||
      item === undefined,
  );
  if (allPrimitives) {
    const rows = records
      .map((item) => [item === null || item === undefined ? "" : String(item)])
      .filter((r) => r[0].trim().length > 0);
    return { rows, hasHeader: false };
  }

  const keys: string[] = [];
  const keySet = new Set<string>();
  for (const record of records) {
    if (record && typeof record === "object" && !Array.isArray(record)) {
      for (const key of Object.keys(record as Record<string, unknown>)) {
        if (!keySet.has(key)) {
          keySet.add(key);
          keys.push(key);
        }
      }
    }
  }

  if (keys.length === 0) {
    return { rows: [], hasHeader: false };
  }

  const rows: string[][] = [keys];
  for (const record of records) {
    if (record && typeof record === "object" && !Array.isArray(record)) {
      const obj = record as Record<string, unknown>;
      rows.push(
        keys.map((key) => {
          const val = obj[key];
          return val === null || val === undefined ? "" : String(val);
        }),
      );
    }
  }

  return { rows, hasHeader: true };
}

function looksLikeIdentifier(value: string): boolean {
  const trimmed = value.trim();
  return CIN_QUICK_REGEX.test(trimmed) || LLPIN_QUICK_REGEX.test(trimmed);
}

/**
 * Scores columns in a sheet to suggest whether row 0 is a header and which
 * column is most likely to hold CIN/LLPIN values.
 */
export function suggestColumnAndHeader(rows: string[][]): {
  hasHeader: boolean;
  columnIndex: number;
  score: number;
} {
  if (rows.length === 0) {
    return { hasHeader: false, columnIndex: 0, score: 0 };
  }

  const firstRow = rows[0];
  const maxCols = Math.max(...rows.map((r) => r.length), 1);

  const firstRowHasIdentifier = firstRow.some((cell) =>
    looksLikeIdentifier(cell),
  );
  const firstRowHasHeaderKeyword = firstRow.some((cell) =>
    HEADER_HINT_REGEX.test(cell.trim()),
  );
  const hasHeader =
    firstRowHasHeaderKeyword ||
    (!firstRowHasIdentifier && rows.length > 1 && maxCols >= 1);

  let bestCol = 0;
  let bestScore = -1;
  const startRow = hasHeader ? 1 : 0;
  const sampleLimit = Math.min(rows.length, startRow + 30);

  for (let col = 0; col < maxCols; col += 1) {
    let score = 0;
    const headerVal = (firstRow[col] ?? "").trim();
    if (hasHeader && HEADER_HINT_REGEX.test(headerVal)) {
      score += 10;
    } else if (
      hasHeader &&
      /\b(cin|llpin|identifier|reg)\b/i.test(headerVal)
    ) {
      score += 6;
    }

    for (let r = startRow; r < sampleLimit; r += 1) {
      const cell = (rows[r]?.[col] ?? "").trim();
      if (!cell) {
        continue;
      }
      if (looksLikeIdentifier(cell)) {
        score += 4;
      } else if (/^[A-Za-z0-9-]{7,21}$/.test(cell)) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestCol = col;
    }
  }

  return {
    hasHeader,
    columnIndex: bestCol,
    score: bestScore,
  };
}

/**
 * Extracts newline-separated identifier strings from the selected sheet and column.
 * Passing `columnIndex === -1` extracts every non-empty cell across all columns.
 */
export function extractIdentifiersFromSheet(
  sheet: SheetData,
  columnIndex: number,
  hasHeader: boolean,
): string[] {
  const startRow = hasHeader ? 1 : 0;
  const identifiers: string[] = [];

  for (let r = startRow; r < sheet.rows.length; r += 1) {
    const row = sheet.rows[r];
    if (!row) {
      continue;
    }

    if (columnIndex === -1) {
      for (const cell of row) {
        const trimmed = cell.trim();
        if (trimmed.length > 0) {
          identifiers.push(trimmed);
        }
      }
    } else {
      const value = (row[columnIndex] ?? "").trim();
      if (value.length > 0) {
        identifiers.push(value);
      }
    }
  }

  return identifiers;
}
