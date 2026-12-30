# FileSure CIN & LLPIN Checker

A production-grade, 100% client-side web application for validating, diagnosing, and decoding Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

Built for Chartered Accountants, Company Secretaries, legal teams, and compliance professionals who need fast, transparent bulk validation without sending sensitive client lists to external servers.

**Live App:** [filesure-cin-llpin-checker-delta.vercel.app](https://filesure-cin-llpin-checker-delta.vercel.app/)

> **Scope Disclaimer:** Format validation only. This tool does not verify company existence, current registration status or official MCA records.

---

## Highlights

- **Bulk Paste & Spreadsheet Import (`.xlsx`, `.csv`, `.tsv`, `.txt`, `.json`)**
  - Paste up to **5,000** non-empty identifiers per batch (100-character per-line guard) or drag and drop files up to **10 MB**.
  - Automatic sheet and column detection for multi-sheet Excel workbooks and multi-column CSV/TSV/JSON files, with interactive **Sheet**, **Column**, and **First row is header** selectors.
  - Yields to the event loop on larger batches (`>= 250` lines) and paginates results (50 cards per page) so large audits stay responsive.
- **Exhaustive 21-Character CIN Validation & Decoding**
  - Collects **all** segment-level structural, semantic, and reference-data errors in a single pass instead of stopping at the first error.
  - Preserves leading zeroes on **5-digit NIC industry codes** and **6-digit RoC registration numbers** without fabricating unverified industry descriptions.
  - Supports canonical State/UT codes, documented transitional variants (`OR`/`OD`, `UR`/`UT`/`UK`, `TG`/`TS`, `CT`/`CG`, `LA`/`LH`, `DD`/`DN`), and 2026 MCA RoC restructuring jurisdictions (`DC`, `MR`, `ME`, `UW`, `WR`).
  - Explicitly distinguishes **Valid format**, **Invalid**, and **Unrecognised code**, and labels independently decoded fields on malformed CINs with **Partial info**.
- **Strict LLPIN Separation (`AAA-1234`)**
  - Validates the 8-character `AAA-1234` pattern and pinpoints exact formatting issues (missing hyphen, internal spaces, wrong prefix/suffix lengths, invalid characters).
  - Never routes LLPINs through the CIN decoder or fabricates listing status, industry, state, incorporation year, or company type fields.
- **Smart Deduplication & Conditional KPI**
  - Automatically collapses duplicate normalized identifiers (trimmed, case-insensitive) into single result cards with a `Duplicate ×N` occurrence indicator and duplicate line numbers.
  - Reveals the **Duplicates found** KPI card (and switches **Total submitted** → **Total unique**) if and only if duplicates exist in the batch.
- **Interactive Filtering, Inspection & Zero-AI External Lookups**
  - Clickable KPI cards, instant search (identifier, state, company type, year, or issue text), and status/entity dropdowns.
  - Responsive, scannable result cards on both desktop and mobile, plus an accessible inspection modal with a visual segment breakdown.
  - Deterministic browser-only reference links (`Company profile`, `Copy ID & open MCA`, `Find official website`) for valid and unrecognised-code identifiers—zero AI or background scraping.
- **Formula-Safe Exports**
  - Export full or currently filtered results as **CSV** (RFC 4180 compliant with CWE-1236 formula-injection neutralization), **Excel (`.xlsx`)** (two worksheets: `Results` and `Summary`, preserving leading zeroes), or **JSON**, or copy formatted single-row / batch summaries to the clipboard.

---

## CIN Structure Reference

Every standard 21-character Indian CIN follows a fixed positional schema:

| Position | Length | Segment | Rule Checked |
| :---: | :---: | :--- | :--- |
| `1` | `1` | **Listing Status** | `L` (Listed) or `U` (Unlisted) |
| `2–6` | `5` | **Industry Code (NIC)** | 5 numeric digits (leading zeroes preserved) |
| `7–8` | `2` | **State / UT or RoC Code** | Maintained MCA State, UT, transitional, or RoC code |
| `9–12` | `4` | **Incorporation Year** | Plausible non-future calendar year (`1850` – current year) |
| `13–15` | `3` | **Company Type** | `PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `FLC`, `FTC`, `NPL`, `GAP`, `GAT`, `ULL`, `ULT` |
| `16–21` | `6` | **RoC Registration No.** | 6 numeric digits (leading zeroes preserved) |

---

## Architecture Overview

Validation and decoding logic live cleanly in pure TypeScript modules isolated from React UI components:

```mermaid
flowchart LR
  Input["InputPanel / File Import\n(.xlsx, .csv, .tsv, .txt, .json)"] --> Norm["inputNormalizer.ts\nTrim, uppercase, line numbers, limits"]
  Norm --> Proc["batchProcessor.ts\nDeduplicate normalized IDs & summarize"]
  Proc --> Detect["identifierDetector.ts\nRoute CIN vs LLPIN vs Unknown"]
  Detect -->|CIN| CinVal["cinValidator.ts + cinDecoder.ts\nMulti-error check & segment decode"]
  Detect -->|LLPIN| LlpVal["llpinValidator.ts\nAAA-1234 structural check"]
  Detect -->|Unknown| Unk["Invalid Length / Format Builder"]
  CinVal --> UI["SummaryCards + ResultCard + ResultDetailModal\nFilter, inspect, copy, CSV / XLSX / JSON export"]
  LlpVal --> UI
  Unk --> UI
```

See [PRD.md](PRD.md), [RULES.md](RULES.md), and [ARCHITECTURE.md](ARCHITECTURE.md) for full product requirements, business rules, and design trade-offs.

---

## Tech Stack

- **UI & Styling**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Spreadsheets & Tooling**: Vite 7, `read-excel-file`, `write-excel-file`, ESLint
- **Testing**: Vitest 3, React Testing Library, jsdom

---

## Local Development

### Prerequisites

- Node.js `>= 20` (tested on `v22.23.4`)
- npm `>= 10`

### Run Locally

```bash
npm install
npm run dev
```

### Verification Commands

```bash
# Run all unit and React integration tests
npm test

# Type-check with TypeScript
npm run typecheck

# Run ESLint
npm run lint

# Build production static bundle
npm run build
```

---

## CI/CD & Deployment

- **GitHub Actions CI** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)): Runs `typecheck`, `lint`, `npm test`, `npm audit --omit=dev --audit-level=high`, and verifies the Vite production build (`dist/index.html`).
- **GitHub Actions CD** ([`.github/workflows/cd.yml`](.github/workflows/cd.yml)): Builds with `--prebuilt` and deploys preview builds on pull requests and production releases on pushes to `main` when `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` secrets are configured.
- **Static Vercel Deployment** ([`vercel.json`](vercel.json)): Zero backend or environment variables required (`npm run build` → `dist`).

---

## Repository Structure

```text
├── .github/workflows/    # CI (quality, tests, security, build) & Vercel CD pipelines
├── ai-chats/             # Unedited Markdown export of AI coding conversations
├── public/               # Static assets (favicon.svg)
├── src/
│   ├── components/       # Header, InputPanel, SummaryCards, ResultsTable, ResultCard, ResultDetailModal, ValidationBadge, ErrorList, EmptyState
│   ├── constants/        # Maintained stateCodes.ts, companyTypes.ts, and validationMessages.ts
│   ├── decoders/         # Fixed-slice CIN segment extractor & partial-info decoder
│   ├── types/            # Shared TypeScript interfaces
│   ├── utils/            # Batch processor, file/delimited parsers, CSV/XLSX/JSON exporters, clipboard & external lookup helpers
│   └── validators/       # Input normalizer, type detector, CIN validator, LLPIN validator
├── tests/                # Vitest unit & React Testing Library integration suites
├── ARCHITECTURE.md       # System architecture & security notes
├── PRD.md                # Product requirements document
├── RULES.md              # Validation & engineering rules
├── package.json
└── vercel.json
```

---

## AI Conversation Logs

Unedited conversation exports documenting prompting, architecture review, and debugging iterations are stored in [`ai-chats/`](ai-chats/antigravity-coding-session.md).
