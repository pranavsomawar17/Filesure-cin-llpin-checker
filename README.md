# FileSure CIN & LLPIN Checker

A client-side web application for validating and decoding Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

> **Important Notice:** Format validation only. This tool does not verify company existence, current registration status or official MCA records.

## Key Capabilities

- **Bulk Multiline Validation**: Paste up to **5,000** CINs and LLPINs (up to 100 characters per line), preserving input order, line numbers, original inputs, and duplicate rows.
- **21-Character CIN Validation & Decoding**:
  - Validates listing status (`L` / `U`), 5-digit industry code (preserving leading zeroes without inferring NIC activity), 2-letter State/UT/RoC code, 4-digit incorporation year (`1850`–current year), 3-letter company type classification, and 6-digit ROC registration number (preserving leading zeroes).
  - Supports canonical State/UT codes, transitional aliases (`OR`/`OD`, `UR`/`UT`/`UK`, `TG`/`TS`, `CT`/`CG`, `LA`/`LH`), and 2026 MCA RoC sub-jurisdiction codes (`DC`, `MR`, `ME`, `UW`, `WR`).
  - Collects **all** applicable errors simultaneously and clearly labels partial decoded segments on invalid CINs (`Partial info`) without ever marking them valid.
- **LLPIN Format Validation (`AAA-1234`)**:
  - Validates 3 uppercase letters + hyphen + 4 digits (8 characters total) and reports exact structural errors (missing hyphen, wrong prefix/suffix lengths, invalid characters, internal spaces).
  - Never decodes or fabricates listing status, industry code, state, incorporation year, or company type for LLPINs.
- **Interactive Filtering, Inspection & Exports**:
  - Summary counters (total, valid, invalid, unrecognised codes, companies, LLPs).
  - Search, status/entity filters, detail modal inspection, pagination (50 rows per page) for smooth 5,000-row performance, and responsive desktop table + mobile card layouts.
  - Copy individual results or full batch summary, and export RFC 4180 CSV protected against spreadsheet formula injection.
- **Privacy & Security**: Runs 100% in the browser — zero backend, zero database, and no user input transmitted externally.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Build & Tooling**: Vite, ESLint
- **Testing**: Vitest, React Testing Library, jsdom

## Local Setup

### Prerequisites

- Node.js `>= 20` (tested on `v22.23.4`)
- npm `>= 10`

### Install & Run

```bash
npm install
npm run dev
```

### Verification Commands

```bash
# Run unit and integration tests
npm test

# Type-check with TypeScript
npm run typecheck

# Run ESLint
npm run lint

# Build production static bundle
npm run build
```

## Deployment on Vercel

This is a static Vite + React application with no server-side dependencies.

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Vite framework preset:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Deploy — all validation and CSV exports run locally in each user's browser.

Or deploy directly via the Vercel CLI:

```bash
npx vercel --prod
```

## Project Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── components/       # Header, InputPanel, SummaryCards, ResultsTable, ResultCard, ResultDetailModal, etc.
│   ├── constants/        # Extensible stateCodes.ts, companyTypes.ts, validationMessages.ts
│   ├── decoders/         # cinDecoder.ts
│   ├── types/            # Shared TypeScript interfaces
│   ├── utils/            # batchProcessor.ts, csvExport.ts, clipboard.ts
│   └── validators/       # inputNormalizer.ts, identifierDetector.ts, cinValidator.ts, llpinValidator.ts
├── tests/                # Unit and React integration tests (Vitest)
├── PRD.md
├── ARCHITECTURE.md
└── RULES.md
```
