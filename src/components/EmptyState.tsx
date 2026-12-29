import { FileSearch, Sparkles } from "lucide-react";

interface EmptyStateProps {
  onLoadSample: () => void;
}

export function EmptyState({ onLoadSample }: EmptyStateProps) {
  return (
    <section
      aria-label="Identifier format guide"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-[#0F294A]">
          <FileSearch className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Validate and decode Indian CINs and LLPINs
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Paste one or more identifiers above to verify format conventions,
          catch every segment-level issue, decode company metadata, and export
          clean CSV reports. All checks run locally in your browser.
        </p>

        <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-[#0F294A]">
              Company CIN (21 characters)
            </div>
            <div className="mt-2 font-mono text-sm font-semibold tracking-wider text-slate-900 break-all">
              L 17110 MH 1973 PLC 019786
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
              <div>
                <dt className="inline font-semibold text-slate-800">L/U:</dt>{" "}
                <dd className="inline">Listed / Unlisted</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-slate-800">17110:</dt>{" "}
                <dd className="inline">5-digit NIC code</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-slate-800">MH:</dt>{" "}
                <dd className="inline">State/UT or RoC</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-slate-800">1973:</dt>{" "}
                <dd className="inline">Incorp. year</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-slate-800">PLC:</dt>{" "}
                <dd className="inline">Company type</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-slate-800">019786:</dt>{" "}
                <dd className="inline">6-digit RoC no.</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-[#0F294A]">
              LLP LLPIN (8 characters)
            </div>
            <div className="mt-2 font-mono text-sm font-semibold tracking-wider text-slate-900">
              AAA-1234
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Three uppercase letters, one hyphen, and four digits. Unlike a
              CIN, an LLPIN does not encode listing status, industry code,
              state, incorporation year, or company type.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            <Sparkles className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
            Try sample identifiers
          </button>
        </div>
      </div>
    </section>
  );
}
