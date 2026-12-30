import { useCallback, useMemo, useRef, useState } from "react";
import { EmptyState } from "./components/EmptyState";
import { Header } from "./components/Header";
import { InputPanel, type ImportedSourceInfo } from "./components/InputPanel";
import { ResultDetailModal } from "./components/ResultDetailModal";
import {
  ResultsTable,
  type EntityFilterValue,
  type StatusFilterValue,
} from "./components/ResultsTable";
import { SummaryCards } from "./components/SummaryCards";
import {
  MANDATORY_DISCLAIMER,
  VALIDATION_LIMITS,
} from "./constants/validationMessages";
import type { BatchValidationResponse, ValidationResult } from "./types";
import { processBatch } from "./utils/batchProcessor";
import {
  copyTextToClipboard,
  formatBatchSummaryForClipboard,
  formatResultForClipboard,
} from "./utils/clipboard";
import { downloadResultsCsv, downloadResultsJson } from "./utils/csvExport";
import {
  extractIdentifiersFromSheet,
  suggestColumnAndHeader,
  type ParsedImportFile,
} from "./utils/delimitedParser";
import { downloadResultsXlsx } from "./utils/excelExport";
import { parseImportFile } from "./utils/fileImport";

const PAGE_SIZE = 50;

const SAMPLE_IDENTIFIERS = [
  "L17110MH1973PLC019786",
  "U72900KA2020PTC134567",
  "U01100OD2021OPC035603",
  "AAA-1234",
  "U17110ZZ1973PLC019786",
  "X17A10ZZ1973XYZ01978A",
  "AAA-12AB",
].join("\n");

function countInputMetrics(rawText: string): {
  nonEmptyLineCount: number;
  overlongLineCount: number;
} {
  if (!rawText) {
    return { nonEmptyLineCount: 0, overlongLineCount: 0 };
  }
  const lines = rawText.split(/\r?\n/);
  let nonEmptyLineCount = 0;
  let overlongLineCount = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      continue;
    }
    nonEmptyLineCount += 1;
    if (trimmed.length > VALIDATION_LIMITS.MAX_LINE_LENGTH) {
      overlongLineCount += 1;
    }
  }
  return { nonEmptyLineCount, overlongLineCount };
}

export default function App() {
  const [inputText, setInputText] = useState("");
  const [response, setResponse] = useState<BatchValidationResponse | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputError, setInputError] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("ALL");
  const [entityFilter, setEntityFilter] = useState<EntityFilterValue>("ALL");
  const [duplicatesOnly, setDuplicatesOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedResult, setSelectedResult] = useState<ValidationResult | null>(
    null,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedBatch, setCopiedBatch] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [isImportingFile, setIsImportingFile] = useState(false);
  const [parsedImport, setParsedImport] = useState<ParsedImportFile | null>(
    null,
  );
  const [selectedSheetIndex, setSelectedSheetIndex] = useState(0);
  const [selectedColumnIndex, setSelectedColumnIndex] = useState(0);
  const [importHasHeader, setImportHasHeader] = useState(false);
  const [extractedImportCount, setExtractedImportCount] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const modalTriggerRef = useRef<HTMLButtonElement | null>(null);
  const resultsSectionRef = useRef<HTMLDivElement | null>(null);

  const { nonEmptyLineCount, overlongLineCount } = useMemo(
    () => countInputMetrics(inputText),
    [inputText],
  );

  const runValidation = useCallback((textToValidate: string) => {
    const { nonEmptyLineCount: lineCount } = countInputMetrics(textToValidate);
    if (lineCount === 0) {
      setInputError("Enter at least one CIN or LLPIN to validate.");
      setAnnouncement("No identifiers entered. Enter at least one CIN or LLPIN.");
      textareaRef.current?.focus();
      return;
    }

    setInputError(undefined);
    setIsProcessing(true);

    const execute = () => {
      const batchResult = processBatch(textToValidate);
      setIsProcessing(false);
      setCurrentPage(1);
      setSearchQuery("");
      setStatusFilter("ALL");
      setEntityFilter("ALL");
      setDuplicatesOnly(false);

      if (batchResult.limitExceeded) {
        setResponse(null);
        setInputError(batchResult.batchError);
        setAnnouncement(
          batchResult.batchError ??
            "Batch exceeds maximum limit of 5,000 identifiers.",
        );
        return;
      }

      setResponse(batchResult);
      const duplicateNote =
        batchResult.summary.duplicates > 0
          ? ` (${batchResult.summary.duplicates} duplicates collapsed)`
          : "";
      setAnnouncement(
        `Validated ${batchResult.summary.total} identifiers${duplicateNote}: ${batchResult.summary.valid} valid, ${batchResult.summary.invalid} invalid.`,
      );
      window.setTimeout(() => {
        if (typeof resultsSectionRef.current?.scrollIntoView === "function") {
          resultsSectionRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 40);
    };

    if (lineCount >= 250) {
      window.setTimeout(execute, 0);
    } else {
      execute();
    }
  }, []);

  const handleValidate = useCallback(() => {
    runValidation(inputText);
  }, [inputText, runValidation]);

  const handleClear = useCallback(() => {
    setInputText("");
    setResponse(null);
    setInputError(undefined);
    setParsedImport(null);
    setExtractedImportCount(0);
    setSearchQuery("");
    setStatusFilter("ALL");
    setEntityFilter("ALL");
    setDuplicatesOnly(false);
    setCurrentPage(1);
    setSelectedResult(null);
    setAnnouncement("Cleared input and validation results.");
    textareaRef.current?.focus();
  }, []);

  const handleLoadSample = useCallback(() => {
    setParsedImport(null);
    setExtractedImportCount(0);
    setInputText(SAMPLE_IDENTIFIERS);
    setInputError(undefined);
    runValidation(SAMPLE_IDENTIFIERS);
  }, [runValidation]);

  const applyImportSelection = useCallback(
    (
      parsed: ParsedImportFile,
      sheetIdx: number,
      colIdx: number,
      hasHeader: boolean,
    ) => {
      const sheet = parsed.sheets[sheetIdx];
      if (!sheet) {
        return;
      }
      const extracted = extractIdentifiersFromSheet(sheet, colIdx, hasHeader);
      const joined = extracted.join("\n");
      setSelectedSheetIndex(sheetIdx);
      setSelectedColumnIndex(colIdx);
      setImportHasHeader(hasHeader);
      setExtractedImportCount(extracted.length);
      setInputText(joined);

      if (extracted.length === 0) {
        setResponse(null);
        setInputError(
          `No identifiers found in "${parsed.fileName}" for the selected column.`,
        );
        return;
      }

      setInputError(undefined);
      runValidation(joined);
    },
    [runValidation],
  );

  const handleFileSelect = useCallback(
    async (file: File) => {
      setIsImportingFile(true);
      setInputError(undefined);
      try {
        const parsed = await parseImportFile(file);
        setParsedImport(parsed);
        applyImportSelection(
          parsed,
          parsed.defaultSheetIndex,
          parsed.suggestedColumnIndex,
          parsed.suggestedHasHeader,
        );
        setAnnouncement(`Loaded identifiers from ${file.name}.`);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Unable to read the uploaded file.";
        setParsedImport(null);
        setInputError(msg);
        setAnnouncement(msg);
      } finally {
        setIsImportingFile(false);
      }
    },
    [applyImportSelection],
  );

  const handleImportSheetChange = useCallback(
    (sheetIdx: number) => {
      if (!parsedImport) {
        return;
      }
      const sheet = parsedImport.sheets[sheetIdx];
      if (!sheet) {
        return;
      }
      const suggestion = suggestColumnAndHeader(sheet.rows);
      applyImportSelection(
        parsedImport,
        sheetIdx,
        suggestion.columnIndex,
        suggestion.hasHeader,
      );
    },
    [parsedImport, applyImportSelection],
  );

  const handleImportColumnChange = useCallback(
    (colIdx: number) => {
      if (!parsedImport) {
        return;
      }
      applyImportSelection(
        parsedImport,
        selectedSheetIndex,
        colIdx,
        importHasHeader,
      );
    },
    [parsedImport, selectedSheetIndex, importHasHeader, applyImportSelection],
  );

  const handleImportHeaderToggle = useCallback(
    (hasHeader: boolean) => {
      if (!parsedImport) {
        return;
      }
      applyImportSelection(
        parsedImport,
        selectedSheetIndex,
        selectedColumnIndex,
        hasHeader,
      );
    },
    [parsedImport, selectedSheetIndex, selectedColumnIndex, applyImportSelection],
  );

  const importedSourceInfo: ImportedSourceInfo | undefined = useMemo(() => {
    if (!parsedImport) {
      return undefined;
    }
    return {
      fileName: parsedImport.fileName,
      extractedCount: extractedImportCount,
      sheets: parsedImport.sheets,
      selectedSheetIndex,
      selectedColumnIndex,
      hasHeader: importHasHeader,
      isTabular: parsedImport.format !== "txt",
    };
  }, [
    parsedImport,
    extractedImportCount,
    selectedSheetIndex,
    selectedColumnIndex,
    importHasHeader,
  ]);

  const handleValidateAnother = useCallback(() => {
    setInputText("");
    setInputError(undefined);
    textareaRef.current?.focus();
    if (typeof textareaRef.current?.scrollIntoView === "function") {
      textareaRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const filteredResults = useMemo(() => {
    if (!response) {
      return [];
    }
    const query = searchQuery.trim().toLowerCase();
    return response.results.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      if (entityFilter !== "ALL" && item.entityType !== entityFilter) {
        return false;
      }
      if (duplicatesOnly && (item.occurrenceCount ?? 1) <= 1) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        item.original,
        item.identifier,
        item.stateCode,
        item.stateName,
        item.companyTypeCode,
        item.companyTypeName,
        item.incorporationYear?.toString(),
        ...item.issues.map((i) => i.message),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [response, searchQuery, statusFilter, entityFilter, duplicatesOnly]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredResults.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredResults.slice(start, start + PAGE_SIZE);
  }, [filteredResults, safePage]);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((status: StatusFilterValue) => {
    setStatusFilter(status);
    setCurrentPage(1);
  }, []);

  const handleEntityFilterChange = useCallback((entity: EntityFilterValue) => {
    setEntityFilter(entity);
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setEntityFilter("ALL");
    setDuplicatesOnly(false);
    setCurrentPage(1);
  }, []);

  const handleCopyRow = useCallback(async (result: ValidationResult) => {
    const formatted = formatResultForClipboard(result);
    const copied = await copyTextToClipboard(formatted);
    if (copied) {
      const key = `${result.lineNumber}-${result.identifier}`;
      setCopiedKey(key);
      setAnnouncement(`Copied validation details for ${result.original}.`);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } else {
      setAnnouncement("Unable to copy to clipboard.");
    }
  }, []);

  const handleCopySummary = useCallback(async () => {
    if (!response) {
      return;
    }
    const formatted = formatBatchSummaryForClipboard(response);
    const copied = await copyTextToClipboard(formatted);
    if (copied) {
      setCopiedBatch(true);
      setAnnouncement("Copied batch validation summary.");
      window.setTimeout(() => setCopiedBatch(false), 2000);
    } else {
      setAnnouncement("Unable to copy summary to clipboard.");
    }
  }, [response]);

  const isFiltered =
    statusFilter !== "ALL" ||
    entityFilter !== "ALL" ||
    duplicatesOnly ||
    searchQuery.trim().length > 0;

  const handleSelectSummaryCard = useCallback(
    (
      nextStatus: StatusFilterValue,
      nextEntity: EntityFilterValue,
      nextDuplicatesOnly = false,
    ) => {
      setStatusFilter(nextStatus);
      setEntityFilter(nextEntity);
      setDuplicatesOnly(nextDuplicatesOnly);
      setCurrentPage(1);
    },
    [],
  );

  const handleExportCsv = useCallback(() => {
    if (!response) {
      return;
    }
    const exportRows = isFiltered ? filteredResults : response.results;
    if (exportRows.length === 0) {
      return;
    }
    downloadResultsCsv(exportRows);
    setAnnouncement(
      `Exported ${exportRows.length} validation results to CSV.`,
    );
  }, [response, isFiltered, filteredResults]);

  const handleExportXlsx = useCallback(async () => {
    if (!response) {
      return;
    }
    const exportRows = isFiltered ? filteredResults : response.results;
    if (exportRows.length === 0) {
      return;
    }
    await downloadResultsXlsx({ ...response, results: exportRows });
    setAnnouncement(
      `Exported ${exportRows.length} validation results to Excel.`,
    );
  }, [response, isFiltered, filteredResults]);

  const handleExportJson = useCallback(() => {
    if (!response) {
      return;
    }
    const exportRows = isFiltered ? filteredResults : response.results;
    if (exportRows.length === 0) {
      return;
    }
    downloadResultsJson({ ...response, results: exportRows });
    setAnnouncement(
      `Exported ${exportRows.length} validation results to JSON.`,
    );
  }, [response, isFiltered, filteredResults]);

  const handleInspect = useCallback(
    (result: ValidationResult, trigger: HTMLButtonElement | null) => {
      modalTriggerRef.current = trigger;
      setSelectedResult(result);
    },
    [],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedResult(null);
    modalTriggerRef.current?.focus();
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0F294A] focus:shadow-lg focus:outline-2 focus:outline-[#0F294A]"
      >
        Skip to main content
      </a>

      <Header />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8"
      >
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>

        <InputPanel
          value={inputText}
          onChange={(val) => {
            setInputText(val);
            if (inputError) {
              setInputError(undefined);
            }
          }}
          onValidate={handleValidate}
          onClear={handleClear}
          onLoadSample={handleLoadSample}
          onFileSelect={handleFileSelect}
          isProcessing={isProcessing}
          isImportingFile={isImportingFile}
          nonEmptyLineCount={nonEmptyLineCount}
          overlongLineCount={overlongLineCount}
          errorMessage={inputError}
          textareaRef={textareaRef}
          importedSourceInfo={importedSourceInfo}
          onImportSheetChange={handleImportSheetChange}
          onImportColumnChange={handleImportColumnChange}
          onImportHeaderToggle={handleImportHeaderToggle}
        />

        {response ? (
          <div ref={resultsSectionRef} className="space-y-6 scroll-mt-4">
            <SummaryCards
              summary={response.summary}
              statusFilter={statusFilter}
              entityFilter={entityFilter}
              duplicatesOnly={duplicatesOnly}
              onSelectCard={handleSelectSummaryCard}
            />
            <ResultsTable
              results={response.results}
              filteredResults={filteredResults}
              paginatedResults={paginatedResults}
              currentPage={safePage}
              totalPages={totalPages}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              statusFilter={statusFilter}
              onStatusFilterChange={handleStatusFilterChange}
              entityFilter={entityFilter}
              onEntityFilterChange={handleEntityFilterChange}
              onResetFilters={handleResetFilters}
              copiedKey={copiedKey}
              copiedBatch={copiedBatch}
              onCopyRow={handleCopyRow}
              onCopySummary={handleCopySummary}
              onExportCsv={handleExportCsv}
              onExportXlsx={handleExportXlsx}
              onExportJson={handleExportJson}
              onInspect={handleInspect}
              onValidateAnother={handleValidateAnother}
              isFiltered={isFiltered}
              exportCount={isFiltered ? filteredResults.length : response.results.length}
            />
          </div>
        ) : (
          <EmptyState onLoadSample={handleLoadSample} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>FileSure CIN &amp; LLPIN Checker — Client-side validator</span>
          <span>{MANDATORY_DISCLAIMER}</span>
        </div>
      </footer>

      <ResultDetailModal
        result={selectedResult}
        isCopied={
          selectedResult !== null &&
          copiedKey ===
            `${selectedResult.lineNumber}-${selectedResult.identifier}`
        }
        onCopy={handleCopyRow}
        onClose={handleCloseModal}
      />
    </div>
  );
}
