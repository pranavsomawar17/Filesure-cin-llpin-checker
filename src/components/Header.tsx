import { ShieldAlert } from "lucide-react";
import { MANDATORY_DISCLAIMER } from "../constants/validationMessages";

export function Header() {
  return (
    <header className="bg-[#0F294A] text-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20"
              aria-hidden="true"
            >
              <svg viewBox="0 0 64 64" className="h-7 w-7" fill="none">
                <path
                  d="M18 18h20a4 4 0 0 1 4 4v4H24v6h14v6H24v12h-6V18Z"
                  fill="#FFFFFF"
                />
                <circle cx="45" cy="44" r="9" fill="#10B981" />
                <path
                  d="m41 44 2.8 2.8L49.5 41"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                FileSure CIN &amp; LLPIN Checker
              </h1>
              <p className="mt-0.5 text-sm text-slate-200">
                Bulk structural validation and decoding for Indian Corporate
                Identification Numbers (CIN) and LLPINs
              </p>
            </div>
          </div>

          <div
            role="note"
            aria-label="Validation scope disclaimer"
            className="flex items-start gap-2 rounded-lg border border-amber-300/35 bg-amber-400/15 px-3 py-2 text-[11px] leading-relaxed text-amber-100 sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-xs lg:max-w-md"
          >
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <span>{MANDATORY_DISCLAIMER}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
