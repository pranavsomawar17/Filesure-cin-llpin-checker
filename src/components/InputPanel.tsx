import {
  AlertTriangle,
  CheckSquare,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { useRef, useState, type DragEvent, type RefObject } from "react";
import { VALIDATION_LIMITS } from "../constants/validationMessages";
import type { SheetData } from "../utils/delimitedParser";
import { SUPPORTED_FILE_ACCEPT } from "../utils/fileImport";

export interface ImportedSourceInfo {
  fileName: string;
  extractedCount: number;
  sheets: SheetData[];
  selectedSheetIndex: number;
  selectedColumnIndex: number;
  hasHeader: boolean;
  isTabular: boolean;
}

interface InputPanelProps {
  value: string;
  onChange: (value: string) => void;
  onValidate: () => void;
  onClear: () => void;
  onLoadSample: () => void;
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  isImportingFile: boolean;
  nonEmptyLineCount: number;
  overlongLineCount: number;
  errorMessage?: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  importedSourceInfo?: ImportedSourceInfo;
  onImportSheetChange?: (sheetIndex: number) => void;
  onImportColumnChange?: (columnIndex: number) => void;
  onImportHeaderToggle?: (hasHeader: boolean) => void;
}

function getColumnLabel(
  sheet: SheetData,
  colIndex: number,
  hasHeader: boolean,
): string {
  const letter = String.fromCharCode(65 + (colIndex % 26));
  const headerText = hasHeader ? (sheet.rows[0]?.[colIndex] ?? "").trim() : "";
  if (headerText) {
    return `Col ${letter}: ${headerText.slice(0, 28)}${headerText.length > 28 ? "..." : ""}`;
  }
  const sample = (sheet.rows[hasHeader ? 1 : 0]?.[colIndex] ?? "").trim();
  return sample
    ? `Col ${letter} (e.g. ${sample.slice(0, 18)}${sample.length > 18 ? "..." : ""})`
    : `Column ${letter}`;
}

export function InputPanel({
  value,
  onChange,
  onValidate,
  onClear,
  onLoadSample,
  onFileSelect,
  isProcessing,
  isImportingFile,
  nonEmptyLineCount,
  overlongLineCount,
  errorMessage,
  textareaRef,
  importedSourceInfo,
  onImportSheetChange,
  onImportColumnChange,
  onImportHeaderToggle,
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isOverBatchLimit = nonEmptyLineCount > VALIDATION_LIMITS.MAX_BATCH_SIZE;
  const isNearBatchLimit =
    !isOverBatchLimit &&
    nonEmptyLineCount >= Math.floor(VALIDATION_LIMITS.MAX_BATCH_SIZE * 0.9);

  const activeSheet =
    importedSourceInfo?.sheets[importedSourceInfo.selectedSheetIndex];
  const columnCount = activeSheet
    ? Math.max(...activeSheet.rows.slice(0, 20).map((r) => r.length), 1)
    : 0;

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <section
      aria-label="Identifier input"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-xl border bg-white p-4 shadow-xs transition-colors sm:p-6 ${
        isDragging
          ? "border-[#0F294A] bg-slate-50 ring-2 ring-[#0F294A]/20"
          : "border-slate-200"
      }`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <label
          htmlFor="identifier-input"
          className="text-sm font-semibold text-slate-900"
        >
          Corporate identifiers (one per line)
        </label>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span
            className={`font-medium tabular-nums ${
              isOverBatchLimit
                ? "text-rose-700"
                : isNearBatchLimit
                  ? "text-amber-800"
                  : "text-slate-600"
            }`}
          >
            {nonEmptyLineCount.toLocaleString()} /{" "}
            {VALIDATION_LIMITS.MAX_BATCH_SIZE.toLocaleString()} identifiers
          </span>
          {overlongLineCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-900 ring-1 ring-amber-200">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {overlongLineCount}{" "}
              {overlongLineCount === 1 ? "line exceeds" : "lines exceed"}{" "}
              {VALIDATION_LIMITS.MAX_LINE_LENGTH} chars
            </span>
          )}
        </div>
      </div>

      <p id="identifier-help" className="mt-1 text-xs leading-relaxed text-slate-600">
        Paste one 21-character CIN or 8-character LLPIN (AAA-1234) per line, or
        drag and drop an Excel (.xlsx), CSV, TSV, TXT, or JSON file (up to 10 MB).
      </p>

      <div className="mt-3">
        <textarea
          ref={textareaRef}
          id="identifier-input"
          name="identifiers"
          rows={7}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              if (!isProcessing && !isImportingFile) {
                onValidate();
              }
            }
          }}
          spellCheck={false}
          autoCapitalize="characters"
          aria-keyshortcuts="Control+Enter Meta+Enter"
          aria-invalid={Boolean(errorMessage) || isOverBatchLimit}
          aria-describedby={
            errorMessage ? "identifier-help identifier-error" : "identifier-help"
          }
          placeholder={`L17110MH1973PLC019786\nU72900KA2020PTC134567\nAAA-1234`}
          className="block min-h-[168px] w-full rounded-lg border border-slate-300 bg-slate-50/40 px-3.5 py-2.5 font-mono text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0F294A] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F294A] sm:text-sm"
        />
      </div>

      {importedSourceInfo && activeSheet && (
        <div className="mt-3 flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-medium text-slate-800">
            <FileSpreadsheet
              className="h-4 w-4 shrink-0 text-[#0F294A]"
              aria-hidden="true"
            />
            <span className="break-all">{importedSourceInfo.fileName}</span>
            <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 tabular-nums">
              {importedSourceInfo.extractedCount.toLocaleString()} extracted
            </span>
          </div>

          {importedSourceInfo.isTabular && (
            <div className="flex flex-wrap items-center gap-2.5">
              {importedSourceInfo.sheets.length > 1 && onImportSheetChange && (
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="import-sheet-select"
                    className="font-medium text-slate-600"
                  >
                    Sheet
                  </label>
                  <select
                    id="import-sheet-select"
                    value={importedSourceInfo.selectedSheetIndex}
                    onChange={(e) =>
                      onImportSheetChange(Number.parseInt(e.target.value, 10))
                    }
                    className="min-h-[36px] rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#0F294A] focus-visible:outline-2 focus-visible:outline-[#0F294A]"
                  >
                    {importedSourceInfo.sheets.map((sheet, idx) => (
                      <option key={`${sheet.name}-${idx}`} value={idx}>
                        {sheet.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {columnCount > 1 && onImportColumnChange && (
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="import-column-select"
                    className="font-medium text-slate-600"
                  >
                    Column
                  </label>
                  <select
                    id="import-column-select"
                    value={importedSourceInfo.selectedColumnIndex}
                    onChange={(e) =>
                      onImportColumnChange(Number.parseInt(e.target.value, 10))
                    }
                    className="min-h-[36px] max-w-[220px] rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#0F294A] focus-visible:outline-2 focus-visible:outline-[#0F294A]"
                  >
                    {Array.from({ length: columnCount }, (_, colIdx) => (
                      <option key={colIdx} value={colIdx}>
                        {getColumnLabel(
                          activeSheet,
                          colIdx,
                          importedSourceInfo.hasHeader,
                        )}
                      </option>
                    ))}
                    <option value={-1}>All non-empty cells</option>
                  </select>
                </div>
              )}

              {onImportHeaderToggle && (
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-slate-700">
                  <input
                    type="checkbox"
                    checked={importedSourceInfo.hasHeader}
                    onChange={(e) => onImportHeaderToggle(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0F294A]"
                  />
                  First row is header
                </label>
              )}
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <div
          id="identifier-error"
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={SUPPORTED_FILE_ACCEPT}
        aria-label="Upload Excel, CSV, TSV, TXT, or JSON file"
        className="sr-only"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) {
            onFileSelect(selected);
          }
          e.target.value = "";
        }}
      />

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onValidate}
            disabled={isProcessing || isImportingFile}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#163A66] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Validating...
              </>
            ) : (
              <>
                <CheckSquare className="h-4 w-4" aria-hidden="true" />
                <span>Validate identifiers</span>
                <kbd className="hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-100 sm:inline">
                  Ctrl+↵
                </kbd>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImportingFile}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            {isImportingFile ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Reading file...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
                Upload file
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={isProcessing && value.length === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear input
          </button>
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
        >
          <Sparkles className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
          Load sample batch
        </button>
      </div>
    </section>
  );
}
