Architecture — FileSure CIN & LLPIN Checker
1. Architecture Overview
Technology Stack
Layer	Technology	Purpose
Frontend	React	UI components
Language	TypeScript	Type safety
Build tool	Vite	Development and production builds
Styling	Tailwind CSS	Responsive styling
Icons	Lucide React	Consistent interface icons
Validation	Pure TypeScript functions	CIN and LLPIN validation
Testing	Vitest	Unit testing
Deployment	Vercel	Public hosting
Version control	GitHub	Source code repository

No backend is required for the initial version.

2. High-Level Architecture

All validation, decoding, summary computation, and export generation run strictly inside the user's browser with zero backend or external network transmission.

```mermaid
flowchart TD
    User(["User (Browser)"]) --> App["React UI Layer (App.tsx)"]
    App --> Header["Header & Format-Only Disclaimer"]
    App --> InputPanel["InputPanel (Multiline Textarea, Sample Loader, Limits)"]

    InputPanel --> Normalizer["inputNormalizer.ts\nTrim, uppercase, preserve original, check 100-char & 5,000-line limits"]
    Normalizer --> Detector["identifierDetector.ts\nClassify CIN candidate, LLPIN candidate, or Unknown"]

    Detector -->|CIN Candidate| CinVal["cinValidator.ts\nValidate length, listing, NIC digits, state/RoC, year >= 1850, company type, reg no."]
    Detector -->|LLPIN Candidate| LlpinVal["llpinValidator.ts\nValidate AAA-1234 format (3 letters, hyphen, 4 digits)"]
    Detector -->|Unknown| UnknownRes["Unknown Result Builder\nReport unrecognised format / invalid length"]

    CinVal --> CinDec["cinDecoder.ts\nDecode segments using reference tables;\nmark partial decoding if invalid"]
    CinDec --> Processor["batchProcessor.ts\nAggregate results, preserve order, compute BatchSummary"]
    LlpinVal --> Processor
    UnknownRes --> Processor

    Constants[("Reference Datasets\nstateCodes.ts\ncompanyTypes.ts\nvalidationMessages.ts")] -.-> CinVal
    Constants -.-> CinDec
    Constants -.-> LlpinVal

    Processor --> Summary["SummaryCards.tsx\nTotal, Valid, Invalid, Unrecognised, Companies, LLPs"]
    Processor --> FilterView["ResultsTable.tsx / ResultCard.tsx\nSearch, status filter, pagination, detail drawer, ValidationBadge, ErrorList"]
    Processor --> Actions["Export & Copy Utils\ncsvExport.ts (RFC 4180 + formula-safe)\nclipboard.ts"]
```

```
User
  |
  v
React Application (App.tsx)
  |
  v
InputPanel
  |
  v
inputNormalizer (trim, uppercase, preserve raw, enforce 100-char & 5,000-line caps)
  |
  v
identifierDetector
  |
  +----------------------+----------------------+
  |                      |                      |
  v                      v                      v
cinValidator        llpinValidator         Unknown Handler
  |                      |                      |
  v                      |                      |
cinDecoder               |                      |
  |                      |                      |
  +----------------------+----------------------+
                         |
                         v
                  batchProcessor
                         |
          +--------------+--------------+
          |                             |
          v                             v
    SummaryCards             ResultsTable / ResultCard
                                        |
                         +--------------+--------------+
                         |                             |
                         v                             v
                    clipboard.ts                  csvExport.ts
```

3. Project Folder Structure
CIN Checker/
|
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── cd.yml
|
├── public/
│   └── favicon.svg
|
├── src/
|   |
|   ├── components/
|   |   ├── Header.tsx
|   |   ├── InputPanel.tsx
|   |   ├── SummaryCards.tsx
|   |   ├── ResultsTable.tsx
|   |   ├── ResultCard.tsx
|   |   ├── ResultDetailModal.tsx
|   |   ├── ValidationBadge.tsx
|   |   ├── ErrorList.tsx
|   |   └── EmptyState.tsx
|   |
|   ├── validators/
|   |   ├── cinValidator.ts
|   |   ├── llpinValidator.ts
|   |   ├── identifierDetector.ts
|   |   └── inputNormalizer.ts
|   |
|   ├── decoders/
|   |   └── cinDecoder.ts
|   |
|   ├── constants/
|   |   ├── stateCodes.ts
|   |   ├── companyTypes.ts
|   |   └── validationMessages.ts
|   |
|   ├── utils/
|   |   ├── batchProcessor.ts
|   |   ├── clipboard.ts
|   |   ├── csvExport.ts
|   |   ├── delimitedParser.ts
|   |   ├── excelExport.ts
|   |   ├── externalLookup.ts
|   |   └── fileImport.ts
|   |
|   ├── types/
|   |   └── index.ts
|   |
|   ├── App.tsx
|   ├── main.tsx
|   ├── index.css
|   └── vite-env.d.ts
|
├── tests/
|   ├── setup.ts
|   ├── inputNormalizer.test.ts
|   ├── identifierDetector.test.ts
|   ├── cinValidator.test.ts
|   ├── llpinValidator.test.ts
|   ├── cinDecoder.test.ts
|   ├── batchProcessor.test.ts
|   ├── csvExport.test.ts
|   ├── fileImportExport.test.ts
|   └── App.test.tsx
|
├── ai-chats/
|
├── .gitignore
├── index.html
├── PRD.md
├── ARCHITECTURE.md
├── RULES.md
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── eslint.config.js
├── vercel.json
└── vite.config.ts

4. Core Modules
4.1 Input Normalizer

Responsibilities:

Receive multiline input.
Split input into individual lines (handling both `\n` and `\r\n`).
Trim leading and trailing whitespace.
Convert ASCII alphabetic characters to uppercase.
Ignore empty/whitespace-only lines while tracking 1-based original line numbers.
Preserve original raw line values.
Flag individual lines exceeding 100 characters (`exceedsMaxLength`) without aborting remaining lines.
Detect and report batch-level limit violations when non-empty lines exceed 5,000 identifiers.

Normalization must not silently remove internal spaces, hyphens, or special characters or alter the identifier's structure.

4.2 Identifier Detector

Determine which validation path should process the identifier:

- **LLPIN candidate**: Contains a hyphen (e.g., `AAA-1234`, `AA-1234`, `AAA-12AB`, `12A-1234`), OR matches 7-character unhyphenated LLPIN shape (`^[A-Z]{3}[0-9]{4}$` missing its hyphen).
- **CIN candidate**: Has length 21, OR has no hyphen and length > 8 (so malformed/truncated/oversized CIN strings are diagnosed by CIN length checks without emitting misleading segment errors), OR starts with `L`/`U` followed by digits.
- **Unknown**: Unclassifiable short/malformed strings (e.g., `ABC123`) that do not match CIN or LLPIN shapes.

The detector must not declare an identifier valid. Actual validation belongs to the dedicated validators.

4.3 CIN Validator

Responsibilities:

Check total length (must be exactly 21 characters). When length != 21, return the length error immediately without running downstream fixed-offset checks on shifted segments.
When length == 21, validate all 6 segments independently and collect all detected errors:
- Listing status (`L` or `U`).
- Numeric 5-digit industry code (`[0-9]{5}`, leading zeroes preserved).
- Recognised 2-letter state/UT/RoC code in `stateCodes.ts`.
- Numeric 4-digit incorporation year (`1850 <= year <= currentYear`, rejecting future years and pre-1850 values).
- Recognised 3-letter company type code in `companyTypes.ts`.
- Numeric 6-digit ROC registration number (`[0-9]{6}`, leading zeroes preserved).

The validator must return structured `ValidationIssue[]` and outcome status (`VALID`, `INVALID`, or `UNRECOGNISED_CODE`) rather than UI text.

4.4 CIN Decoder

Extract the CIN segments using their fixed positions (only when total length is 21):

Field	JavaScript substring range
Listing status	0–1
Industry code	1–6
State code	6–8
Incorporation year	8–12
Company type	12–15
Registration number	15–21

The decoder must use reference data (`stateCodes.ts`, `companyTypes.ts`) to translate recognised codes into readable labels, preserve leading zeroes and original codes, and mark decoded fields on malformed CINs with `isPartialDecoding = true` so partial information is clearly distinguished from a valid CIN.

It must never infer unavailable company information (including NIC business activity without a maintained NIC dataset).

4.5 LLPIN Validator

Responsibilities:

Check the expected format (`^[A-Z]{3}-[0-9]{4}$`, 8 characters including hyphen).
Report specific structural errors where applicable:
- Internal spaces.
- Missing hyphen (e.g., `AAA1234`).
- Incorrect total length or prefix/suffix lengths.
- Non-alphabetic characters in the 3-letter prefix.
- Non-numeric characters in the 4-digit suffix.

Do not pass LLPINs into the CIN decoder, and never populate listing status, industry code, state, incorporation year, or company type for an LLPIN.

4.6 Result Processor (`batchProcessor.ts`)

Responsibilities:

Enforce batch limit (reject submission cleanly if > 5,000 non-empty lines).
Coordinate normalization, detection, validation, and decoding per line.
Handle lines > 100 characters cleanly with line-level error results without halting remaining lines.
Calculate summary statistics (`total`, `valid`, `invalid`, `unrecognised`, `companies`, `llps`, `unknown`).
Preserve input order and 1-based line numbers.
Prepare structured output for the UI and CSV/clipboard utilities.
5. Data Models
Identifier Input
interface IdentifierInput {
  original: string;
  normalized: string;
  lineNumber: number;
  exceedsMaxLength?: boolean;
}

Validation Status & Issue
type ValidationStatus = "VALID" | "INVALID" | "UNRECOGNISED_CODE";
type IssueCategory = "STRUCTURAL" | "SEMANTIC" | "REFERENCE" | "INPUT_LIMIT";

interface ValidationIssue {
  code: string;
  message: string;
  field?: string;
  category?: IssueCategory;
}

Validation Result
interface ValidationResult {
  lineNumber: number;
  identifier: string;
  original: string;
  entityType: "COMPANY" | "LLP" | "UNKNOWN";
  status: ValidationStatus;
  isValid: boolean;
  isPartialDecoding?: boolean;
  issues: ValidationIssue[];
  listingStatus?: "Listed" | "Unlisted";
  listingStatusCode?: "L" | "U";
  industryCode?: string;
  stateCode?: string;
  stateName?: string;
  incorporationYear?: number;
  companyTypeCode?: string;
  companyTypeName?: string;
  registrationNumber?: string;
}

Batch Summary & Output
interface BatchSummary {
  total: number;
  valid: number;
  invalid: number; // All results where isValid === false (includes UNRECOGNISED_CODE)
  unrecognised: number; // Subset with status === "UNRECOGNISED_CODE"
  companies: number;
  llps: number;
  unknown: number;
}

interface BatchValidationResponse {
  results: ValidationResult[];
  summary: BatchSummary;
  batchError?: string;
  limitExceeded?: boolean;
  submittedCount: number;
}

6. Validation Data Flow

Example:

Input:

L17110MH1973PLC019786


Processing:

Normalize input.
Detect CIN candidate.
Check 21-character length.
Extract six CIN segments.
Validate each segment.
Decode recognised reference codes.
Create structured result.
Update summary.
Render result in the interface.

The result must be generated from deterministic validation functions.

7. Validation Logic Design
CIN structure
^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$


This expression checks the basic structure only. Additional reference-data and semantic checks are required:
- **Incorporation Year**: `1850 <= year <= currentYear` (anchored to India's Joint Stock Companies Act of 1850; future years are invalid).
- **State/UT/RoC Codes (`src/constants/stateCodes.ts`)**: Extensible reference table covering standard Indian State and Union Territory codes, documented transitional/legacy variants (such as `OR`/`OD`, `UR`/`UT`/`UK`, `TG`/`TS`, `CT`/`CG`, `LA`/`LH`, `DD`/`DN`), and 2026 MCA RoC sub-jurisdiction codes (`DC`, `MR`, `ME`, `UW`, `WR` per Gazette Notifications S.O. 4850(E) / S.O. 6112(E)), annotated with metadata (`canonical`, `transitional`, or `roc-jurisdiction`) while preserving the supplied code verbatim.
- **Company Type Codes (`src/constants/companyTypes.ts`)**: Extensible reference table covering the 12 classifications defined in `RULES.md` §4 (`PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `FLC`, `FTC`, `NPL`, `GAP`, `GAT`, `ULL`, `ULT`). Per `RULES.md` §1, `FLC` follows `RULES.md` ("Public limited foreign company").

LLPIN structure
^[A-Z]{3}-[0-9]{4}$


This checks the expected conventional domestic LLPIN display format (8 characters including hyphen), not MCA existence. Foreign entity identifiers (`FCRN`, `FLLPIN`) are out of scope for the initial version.

Important distinction

Validation has three possible outcomes:

- **Valid format (`VALID`)**: All applicable structural, semantic, and reference checks pass (`isValid: true`).
- **Invalid format (`INVALID`)**: One or more structural, length, or semantic checks fail (`isValid: false`).
- **Unrecognised code (`UNRECOGNISED_CODE`)**: Structural and semantic formats pass (or no structural errors occur on a 21-char CIN), but state or company type code is not present in the maintained reference dataset (`isValid: false`).

Unrecognised reference codes must not be silently interpreted as known values. When a 21-character CIN is invalid or has an unrecognised code, independently valid segments may be surfaced with `isPartialDecoding = true` and clearly labeled in the UI as partial information only.

8. State and UI Management

Use React state for:

Input text.
Validation results.
Processing status.
Validation errors.
Selected result details.

Keep business logic outside React components.

The UI should only display the output returned by the validation layer.

9. CSV Export

CSV export should include:

Line number.
Original identifier.
Normalized identifier.
Entity type.
Validation status.
Listing status.
Industry code.
State code and state name.
Incorporation year.
Company type code and company type name.
Registration number.
Partial decoding flag.
Validation issues.

Requirements:

Proper RFC 4180 CSV escaping.
Correct handling of commas, newlines, and quotes.
Export all processed rows (not only the current UI page).
Prevent spreadsheet formula injection by prefixing any cell whose trimmed or raw value starts with `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote (`'`) before quoting.
10. Performance Strategy

For up to 5,000 identifiers:

Use efficient O(1) `Map`/`Record` reference-data lookups and pure string operations.
Yield to the browser event loop before processing large batches so loading indicators render smoothly.
Paginate rendered table/card rows in the UI (e.g., 50 rows per page with search and status/entity filters) while keeping summary statistics, copy-all, and CSV export wired to the complete result list.
Avoid unnecessary component re-renders via memoization.

11. Testing Strategy
Unit tests

Input & Detection:

Line splitting (`\n` / `\r\n`), trimming, uppercase conversion, empty-line skipping, 100-char line limit, 5,000-identifier batch limit, and candidate classification (`cinValidator` vs `llpinValidator` vs `UNKNOWN`).

CIN:

Valid listed CIN.
Valid unlisted CIN.
Invalid length (without shifted-index false errors).
Invalid listing character.
Non-numeric industry code (and leading zero preservation).
Invalid / unrecognised state code and transitional/RoC codes.
Invalid year, pre-1850 year, and future year.
Unknown company type.
Non-numeric registration number (and leading zero preservation).
Multiple simultaneous errors + partial decoding flag.

LLPIN:

Valid LLPIN.
Missing hyphen (`AAA1234`).
Incorrect prefix length.
Incorrect suffix length.
Alphabetic characters in numeric section.
Numeric characters in alphabetic prefix.
Lowercase input and internal spaces.

Batch & Utilities:

Empty input and whitespace-only input.
Multiple valid identifiers.
Mixed valid and invalid identifiers.
Duplicate identifiers handled independently.
5,000 identifiers and > 5,000 identifier limit enforcement.
CSV quoting/escaping and spreadsheet formula-injection neutralization.
Integration tests
Input to results flow.
Summary calculations.
Clear input.
Copy result.
CSV export.
Mobile layout.
12. Deployment Architecture

GitHub repository | v Vercel deployment | v Static React application | v User's browser | v Local validation engine

No server-side database or API is required.

13. Future Architecture

Possible future additions:

MCA API or authorised data integration.
Backend verification service.
Database for company master data.
Authentication.
Saved validation history.
Excel uploads.
Company profile pages.

These should be introduced only when the product requirements justify them.

14. Architecture Principles
Keep validation logic independent of UI.
Use TypeScript types for all major data structures.
Keep reference datasets separate from validation functions.
Make validators deterministic.
Never confuse format validity with official verification.
Avoid unnecessary external dependencies.
Write unit tests for business rules.
Keep the application deployable as a static website.