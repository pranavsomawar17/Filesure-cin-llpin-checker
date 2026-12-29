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
User
  |
  v
React Application
  |
  v
Input Component
  |
  v
Input Normalization
  |
  v
Identifier Detection
  |
  +----------------------+
  |                      |
  v                      v
CIN Validator        LLPIN Validator
  |                      |
  v                      v
CIN Decoder          LLPIN Result
  |                      |
  +----------+-----------+
             |
             v
       Result Processor
             |
      +------+------+
      |             |
      v             v
   Summary       Result Table
      |             |
      +------+------+
             |
             v
       User Interface
             |
      +------+------+
      |             |
      v             v
   Copy Results   CSV Export

3. Project Folder Structure
filesure-cin-checker/
|
├── public/
|   └── favicon.svg
|
├── src/
|   |
|   ├── components/
|   |   ├── Header.tsx
|   |   ├── InputPanel.tsx
|   |   ├── SummaryCards.tsx
|   |   ├── ResultsTable.tsx
|   |   ├── ResultCard.tsx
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
|   |   ├── csvExport.ts
|   |   ├── clipboard.ts
|   |   └── batchProcessor.ts
|   |
|   ├── types/
|   |   └── index.ts
|   |
|   ├── App.tsx
|   ├── main.tsx
|   └── index.css
|
├── tests/
|   ├── cinValidator.test.ts
|   ├── llpinValidator.test.ts
|   ├── cinDecoder.test.ts
|   └── batchProcessor.test.ts
|
├── ai-chats/
|
├── PRD.md
├── Architecture.md
├── Rules.md
├── README.md
├── package.json
├── tsconfig.json
└── vite.config.ts

4. Core Modules
4.1 Input Normalizer

Responsibilities:

Receive multiline input.
Split input into individual lines.
Trim whitespace.
Convert identifiers to uppercase.
Ignore empty lines.
Preserve original values.
Detect input limits.

Normalization must not silently remove internal characters or alter the identifier's structure.

4.2 Identifier Detector

Determine which validation path should process the identifier.

Possible classifications:

CIN candidate.
LLPIN candidate.
Unknown.

The detector must not declare an identifier valid. Actual validation belongs to the dedicated validators.

4.3 CIN Validator

Responsibilities:

Check total length.
Validate listing status.
Validate numeric industry code.
Validate state/UT code.
Validate incorporation year.
Validate company type code.
Validate registration number.
Return all detected errors.

The validator must return structured data rather than UI text.

4.4 CIN Decoder

Extract the CIN segments using their fixed positions.

Field	JavaScript substring range
Listing status	0–1
Industry code	1–6
State code	6–8
Incorporation year	8–12
Company type	12–15
Registration number	15–21

The decoder must use reference data to translate codes into readable labels.

It must not infer unavailable company information.

4.5 LLPIN Validator

Responsibilities:

Check the expected format.
Check the three-letter prefix.
Check the four-digit suffix.
Return LLP-specific validation information.

Do not pass LLPINs into the CIN decoder.

4.6 Result Processor

Responsibilities:

Combine validation and decoding results.
Calculate summary statistics.
Preserve input order.
Associate errors with the correct identifier.
Prepare structured output for the UI and CSV exporter.
5. Data Models
Identifier Input
interface IdentifierInput {
  original: string;
  normalized: string;
  lineNumber: number;
}

Validation Issue
interface ValidationIssue {
  code: string;
  message: string;
  field?: string;
}

Validation Result
interface ValidationResult {
  identifier: string;
  original: string;
  entityType: "COMPANY" | "LLP" | "UNKNOWN";
  isValid: boolean;
  issues: ValidationIssue[];
  listingStatus?: string;
  industryCode?: string;
  stateCode?: string;
  stateName?: string;
  incorporationYear?: number;
  companyTypeCode?: string;
  companyTypeName?: string;
  registrationNumber?: string;
}

Batch Summary
interface BatchSummary {
  total: number;
  valid: number;
  invalid: number;
  companies: number;
  llps: number;
  unknown: number;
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


This expression checks the basic structure only. Additional reference-data and semantic checks are required.

LLPIN structure
^[A-Z]{3}-[0-9]{4}$


This checks the expected conventional display format, not MCA existence.

Important distinction

Validation has three possible outcomes:

Valid format: All applicable structural and reference checks pass.
Invalid format: One or more structural or semantic checks fail.
Unrecognised code: The identifier contains a segment not present in the maintained reference dataset.

Unrecognised reference codes must not be silently interpreted as known values.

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

Original identifier.
Normalized identifier.
Entity type.
Validation status.
Listing status.
Industry code.
State.
Incorporation year.
Company type.
Registration number.
Validation issues.

Requirements:

Proper CSV escaping.
Correct handling of commas and quotes.
Export all processed rows.
Avoid spreadsheet formula injection by safely encoding untrusted cell values.
10. Performance Strategy

For up to 5,000 identifiers:

Use efficient string operations.
Avoid unnecessary component re-renders.
Use memoization where useful.
Process large batches in chunks if needed.
Avoid expensive repeated reference-data lookups.

The initial implementation should favour simplicity and correctness over premature optimization.

11. Testing Strategy
Unit tests

CIN:

Valid listed CIN.
Valid unlisted CIN.
Invalid length.
Invalid listing character.
Non-numeric industry code.
Invalid state code.
Invalid year.
Unknown company type.
Non-numeric registration number.

LLPIN:

Valid LLPIN.
Missing hyphen.
Incorrect prefix length.
Incorrect suffix length.
Alphabetic characters in numeric section.

Batch:

Empty input.
Multiple valid identifiers.
Mixed valid and invalid identifiers.
Duplicate identifiers.
Whitespace.
Large batches.
Malformed input.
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