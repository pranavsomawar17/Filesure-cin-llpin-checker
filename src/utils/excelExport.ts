import writeXlsxFile, { type Row } from "write-excel-file/universal";
import { MANDATORY_DISCLAIMER } from "../constants/validationMessages";
import type { BatchValidationResponse, ValidationResult } from "../types";
import { triggerBlobDownload } from "./csvExport";

const FORMULA_INJECTION_PREFIX = /^[\s]*[=+\-@\t\r]/;

function safeExcelString(value: string | undefined): string {
  if (!value) {
    return "";
  }
  return FORMULA_INJECTION_PREFIX.test(value) ? `'${value}` : value;
}

function formatStatusLabel(result: ValidationResult): string {
  if (result.status === "VALID") {
    return "Valid";
  }
  if (result.status === "UNRECOGNISED_CODE") {
    return "Unrecognised Code";
  }
  return "Invalid";
}

function formatEntityLabel(result: ValidationResult): string {
  if (result.entityType === "COMPANY") {
    return "Company (CIN)";
  }
  if (result.entityType === "LLP") {
    return "LLP (LLPIN)";
  }
  return "Unknown";
}

const RESULTS_HEADER_TITLES = [
  "Line",
  "Original Identifier",
  "Normalized Identifier",
  "Entity Type",
  "Validation Status",
  "Listing Status",
  "Industry Code",
  "State Code",
  "State Name",
  "Incorporation Year",
  "Company Type Code",
  "Company Type Name",
  "Registration Number",
  "Partial Decoding",
  "Validation Issues",
] as const;

function buildExcelWorkbookData(response: BatchValidationResponse) {
  const resultsHeaderRow: Row = RESULTS_HEADER_TITLES.map((title) => ({
    value: title,
    fontWeight: "bold" as const,
  }));

  const resultsRows: Row[] = response.results.map((r) => {
    const isLlp = r.entityType === "LLP";
    const issuesSummary = r.issues.map((issue) => issue.message).join("; ");

    return [
      { type: Number, value: r.lineNumber },
      { type: String, value: safeExcelString(r.original) },
      { type: String, value: safeExcelString(r.identifier) },
      { type: String, value: formatEntityLabel(r) },
      { type: String, value: formatStatusLabel(r) },
      {
        type: String,
        value: isLlp ? "Not applicable" : (r.listingStatus ?? ""),
      },
      {
        type: String,
        value: isLlp ? "Not applicable" : (r.industryCode ?? ""),
      },
      {
        type: String,
        value: isLlp ? "Not applicable" : (r.stateCode ?? ""),
      },
      {
        type: String,
        value: isLlp ? "Not applicable" : (r.stateName ?? ""),
      },
      isLlp || r.incorporationYear === undefined
        ? {
            type: String,
            value: isLlp ? "Not applicable" : "",
          }
        : { type: Number, value: r.incorporationYear },
      {
        type: String,
        value: isLlp ? "Not applicable" : (r.companyTypeCode ?? ""),
      },
      {
        type: String,
        value: isLlp ? "Not applicable" : (r.companyTypeName ?? ""),
      },
      {
        type: String,
        value: isLlp ? "Not applicable" : (r.registrationNumber ?? ""),
      },
      {
        type: String,
        value: r.isPartialDecoding ? "Yes (Partial)" : "No",
      },
      { type: String, value: safeExcelString(issuesSummary) },
    ];
  });

  const { summary } = response;
  const summaryRows: Row[] = [
    [
      { value: "Metric", fontWeight: "bold" as const },
      { value: "Count", fontWeight: "bold" as const },
    ],
    [{ type: String, value: "Total submitted" }, { type: Number, value: summary.total }],
    [{ type: String, value: "Valid" }, { type: Number, value: summary.valid }],
    [{ type: String, value: "Invalid" }, { type: Number, value: summary.invalid }],
    [
      { type: String, value: "Unrecognised codes" },
      { type: Number, value: summary.unrecognised },
    ],
    [
      { type: String, value: "Companies (CIN)" },
      { type: Number, value: summary.companies },
    ],
    [{ type: String, value: "LLPs (LLPIN)" }, { type: Number, value: summary.llps }],
    [{ type: String, value: "Unknown" }, { type: Number, value: summary.unknown }],
    ...(summary.duplicates > 0
      ? [
          [
            { type: String, value: "Duplicates found" },
            { type: Number, value: summary.duplicates },
          ] satisfies Row,
        ]
      : []),
    [{ type: String, value: "" }, { type: String, value: "" }],
    [
      { type: String, value: "Disclaimer", fontWeight: "bold" as const },
      { type: String, value: MANDATORY_DISCLAIMER },
    ],
  ];

  return [
    {
      sheet: "Results",
      data: [resultsHeaderRow, ...resultsRows],
    },
    {
      sheet: "Summary",
      data: summaryRows,
    },
  ];
}

/**
 * Generates an Excel (.xlsx) Blob with two worksheets ("Results" and "Summary"),
 * preserving leading zeroes in codes and neutralizing spreadsheet formulas.
 */
export async function buildResultsXlsxBlob(
  response: BatchValidationResponse,
): Promise<Blob> {
  return writeXlsxFile(buildExcelWorkbookData(response), {
    fontFamily: "Calibri",
    fontSize: 11,
  }).toBlob();
}

export async function buildResultsXlsxArrayBuffer(
  response: BatchValidationResponse,
): Promise<ArrayBuffer> {
  return writeXlsxFile(buildExcelWorkbookData(response), {
    fontFamily: "Calibri",
    fontSize: 11,
  }).toArrayBuffer();
}

export async function downloadResultsXlsx(
  response: BatchValidationResponse,
  filename = `filesure-cin-llpin-results-${new Date().toISOString().slice(0, 10)}.xlsx`,
): Promise<void> {
  const blob = await buildResultsXlsxBlob(response);
  triggerBlobDownload(blob, filename);
}
