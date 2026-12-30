# FileSure CIN & LLPIN Checker

A client-side web application for validating and decoding Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

> **Important Notice:** Format validation only. This tool does not verify company existence, current registration status or official MCA records.

## Key Capabilities

- **Bulk Multiline & File Upload (`.xlsx`, `.csv`, `.tsv`, `.txt`, `.json`)**:
  - Paste up to **5,000** non-empty identifiers per batch (up to 100 characters per line), or drag and drop / upload Excel workbooks (`.xlsx`), CSV (comma or semicolon), TSV, JSON (string or object arrays), and plain text (`.txt`, `.log`, `.md`, `.list`) files.
  - Multi-sheet & multi-column spreadsheet uploads include automatic sheet/column detection plus inline **Sheet**, **Column**, and **First row is header** selectors.
  - Preserves input order, line numbers, and raw inputs while deduplicating repeated normalized identifiers into a single entry (with occurrence count).
- **21-Character CIN Validation & Decoding**:
  - Validates listing status (`L` / `U`), 5-digit industry code (preserving leading zeroes without inferring NIC activity), 2-letter State/UT/RoC code, 4-digit incorporation year (`1850`–current year), 3-letter company type classification, and 6-digit ROC registration number (preserving leading zeroes).
  - Supports canonical State/UT codes, transitional aliases (`OR`/`OD`, `UR`/`UT`/`UK`, `TG`/`TS`, `CT`/`CG`, `LA`/`LH`), and 2026 MCA RoC sub-jurisdiction codes (`DC`, `MR`, `ME`, `UW`, `WR`).
  - Collects **all** applicable errors simultaneously and clearly labels partial decoded segments on invalid CINs (`Partial info`) without ever marking them valid.
- **LLPIN Format Validation (`AAA-1234`)**:
  - Validates 3 uppercase letters + hyphen + 4 digits (8 characters total) and reports exact structural errors (missing hyphen, wrong prefix/suffix lengths, invalid characters, internal spaces).
  - Never decodes or fabricates listing status, industry code, state, incorporation year, or company type for LLPINs.
- **Interactive Filtering, Inspection & Exports**:
  - Clickable summary KPI cards (`Total submitted` / `Total unique`, `Valid`, `Invalid`, `Unrecognised codes`, `Companies (CIN)`, `LLPs (LLPIN)`, plus a conditional `Duplicates found` KPI card shown only when duplicates exist).
  - Search, status/entity filters, detail modal inspection with a color-coded CIN segment breakdown and deterministic zero-AI external lookup links (`Company profile`, `Copy ID & open MCA`, `Find official website`), pagination (50 rows per page) for smooth 5,000-row performance, and responsive desktop table + mobile card layouts.
  - Copy individual results or full batch summary, and export **CSV** (RFC 4180 + formula-injection safe), **Excel (`.xlsx`)** (two worksheets preserving leading zeroes), or **JSON** (automatically scoped to filtered rows when filters are active).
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

## GitHub Actions CI/CD

- **CI ([.github/workflows/ci.yml](.github/workflows/ci.yml))**: Runs parallel `quality` (`typecheck` + `lint`), `test` (`vitest run`), and `security` (`npm audit --omit=dev --audit-level=high`) jobs, followed by `build` (`dist-bundle` artifact).
- **CD ([.github/workflows/cd.yml](.github/workflows/cd.yml))**: Supports automated Vercel preview deployments on PRs and production deployments on `main` pushes using `--prebuilt` when `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` repository secrets are configured.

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
├── .github/
│   └── workflows/        # ci.yml (quality, tests, security, build) & cd.yml (Vercel deploy)
├── ai-chats/             # Unedited AI conversation exports (.md)
├── public/
│   └── favicon.svg
├── src/
│   ├── components/       # Header, InputPanel, SummaryCards, ResultsTable, ResultCard, ResultDetailModal, etc.
│   ├── constants/        # Extensible stateCodes.ts, companyTypes.ts, validationMessages.ts
│   ├── decoders/         # cinDecoder.ts
│   ├── types/            # Shared TypeScript interfaces
│   ├── utils/            # batchProcessor.ts, clipboard.ts, csvExport.ts, delimitedParser.ts, excelExport.ts, externalLookup.ts, fileImport.ts
│   ├── validators/       # inputNormalizer.ts, identifierDetector.ts, cinValidator.ts, llpinValidator.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── tests/                # Unit and React integration tests (Vitest + Testing Library)
├── ARCHITECTURE.md
├── PRD.md
├── RULES.md
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```
