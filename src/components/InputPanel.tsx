import { AlertTriangle, CheckSquare, Loader2, RotateCcw, Sparkles } from "lucide-react";
import type { RefObject } from "react";
import { VALIDATION_LIMITS } from "../constants/validationMessages";

interface InputPanelProps {
  value: string;
  onChange: (value: string) => void;
  onValidate: () => void;
  onClear: () => void;
  onLoadSample: () => void;
  isProcessing: boolean;
  nonEmptyLineCount: number;
  overlongLineCount: number;
  errorMessage?: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

export function InputPanel({
  value,
  onChange,
  onValidate,
  onClear,
  onLoadSample,
  isProcessing,
  nonEmptyLineCount,
  overlongLineCount,
  errorMessage,
  textareaRef,
}: InputPanelProps) {
  const isOverBatchLimit = nonEmptyLineCount > VALIDATION_LIMITS.MAX_BATCH_SIZE;
  const isNearBatchLimit =
    !isOverBatchLimit &&
    nonEmptyLineCount >= Math.floor(VALIDATION_LIMITS.MAX_BATCH_SIZE * 0.9);

  return (
    <section
      aria-label="Identifier input"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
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
        Paste one 21-character CIN or 8-character LLPIN (AAA-1234) per line.
        Empty lines are ignored, outer spaces are trimmed, and input order is
        preserved.
      </p>

      <div className="mt-3">
        <textarea
          ref={textareaRef}
          id="identifier-input"
          name="identifiers"
          rows={7}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          autoCapitalize="characters"
          aria-invalid={Boolean(errorMessage) || isOverBatchLimit}
          aria-describedby={
            errorMessage ? "identifier-help identifier-error" : "identifier-help"
          }
          placeholder={`L17110MH1973PLC019786\nU72900KA2020PTC134567\nAAA-1234`}
          className="block min-h-[168px] w-full rounded-lg border border-slate-300 bg-slate-50/40 px-3.5 py-2.5 font-mono text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0F294A] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F294A] sm:text-sm"
        />
      </div>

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

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onValidate}
            disabled={isProcessing}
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
                Validate identifiers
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
