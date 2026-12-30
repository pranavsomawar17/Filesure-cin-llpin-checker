PRD — FileSure CIN & LLPIN Checker
1. Product Overview

Product name: FileSure CIN Checker
Product type: Web-based identifier validation and decoding tool
Platform: Responsive web application
Primary audience: Chartered Accountants, Company Secretaries, lawyers, business owners and compliance professionals.

Product vision

Build a fast, reliable and easy-to-use tool that allows anyone to paste multiple Indian company CINs and LLP LLPINs and immediately understand what each identifier represents.

The application should make corporate identifier validation simple, transparent and trustworthy.

2. Problem Statement

Professionals frequently receive CINs and LLPINs in spreadsheets, documents, emails and business records.

Manually checking each identifier is time-consuming and makes it easy to overlook:

Incorrect identifier lengths.
Invalid characters.
Incorrect state codes.
Invalid company type codes.
Incorrect identifier formats.
Confusion between CINs and LLPINs.

Users need one place where they can validate and decode multiple identifiers quickly.

3. Target Users
Primary users
Chartered Accountants
Checking company identifiers during audits.
Reviewing client documentation.
Validating identifiers in bulk.
Company Secretaries
Reviewing incorporation records.
Checking company classifications.
Validating compliance documentation.
Lawyers
Reviewing corporate agreements.
Checking company and LLP identification numbers.
Business Owners
Checking their own company information.
Validating vendor and business partner identifiers.
4. Product Goals
Accept multiple CINs and LLPINs in one input.
Validate each identifier independently.
Explain exactly why an identifier is invalid.
Decode all information available within a CIN.
Identify LLPINs separately from CINs.
Display understandable results for non-technical users.
Work smoothly on mobile and desktop.
Process large input lists without freezing the interface.
5. Out of Scope

For this assignment, the application will NOT:

Connect to the MCA database.
Verify whether a company legally exists.
Retrieve company directors or financial information.
Verify whether a CIN is currently active.
Retrieve official incorporation certificates.
Perform live stock exchange listing verification.
Claim that an identifier is officially verified.

These can be future enhancements.

6. Input Requirements

The application must provide a large multiline text input.

Input behaviour
One identifier per line.
Accept multiple CINs and LLPINs.
Ignore empty lines.
Trim leading and trailing whitespace.
Convert alphabetic characters to uppercase.
Support pasted spreadsheet data.
Preserve the original input for error reporting.
Example input
L17110MH1973PLC019786
U72900KA2020PTC134567
AAA-1234
INVALID123

Input limits
Maximum 5,000 non-empty identifiers per submission.
Maximum 100 characters per individual line.
Display a helpful error when limits are exceeded.
7. Functional Requirements
FR-01: Identifier Detection

Automatically identify whether the input is:

CIN candidate.
LLPIN candidate.
Unknown identifier.
FR-02: CIN Validation

A CIN must contain exactly 21 characters.

Structure:

Position	Length	Meaning
1	1	Listing status
2–6	5	Industry code
7–8	2	State/UT code
9–12	4	Incorporation year
13–15	3	Company type
16–21	6	ROC registration number

Allowed listing status:

L = Listed
U = Unlisted

Other segments must be checked against the application's maintained reference data and structural rules.

FR-03: CIN Decoding

For structurally valid CINs, display:

Validation status.
Identifier type: Company.
Listed or unlisted.
Industry code.
State or Union Territory.
Incorporation year.
Company type.
ROC registration number.

Recognised company types should include:

PLC — Public limited Indian non-government company.
PTC — Private limited Indian non-government company.
OPC — One Person Company.
GOI — Union Government company.
SGC — State Government company.
FLC — Public limited foreign company incorporated in India.
FTC — Private limited foreign company incorporated in India.
NPL — Section 25 / legacy non-profit company code.
GAP / GAT — Guarantee and association company codes.
ULL / ULT — Unlimited liability company codes.

The company type reference table must remain extensible.

FR-04: LLPIN Validation

LLPIN is a separate identifier and must not be decoded using CIN rules.

Expected conventional format:

AAA-1234


Rules:

Three alphabetic characters.
One hyphen separator.
Four numeric characters.
Total length of eight characters including the hyphen.

Display:

Validation status.
Identifier type: LLP.
LLPIN.
Explanation that LLPIN does not encode listing status, state, incorporation year or company type.

Do not invent information that cannot be derived from an LLPIN.

FR-05: Error Reporting

Every invalid identifier must show a specific reason.

Examples:

Input	Expected error
ABC123	Invalid length
X17110MH1973PLC019786	Invalid listing status
U17A10MH1973PLC019786	Industry code must contain five digits
U17110ZZ1973PLC019786	Unrecognised state/UT code
U17110MH20ABPLC019786	Incorporation year must contain four digits
U17110MH1973XYZ019786	Unrecognised company type code
AAA-12AB	LLPIN must end with four digits

Show multiple errors where applicable instead of stopping at the first error.

FR-06: Results Summary

Display:

Total identifiers submitted.
Valid identifiers.
Invalid identifiers.
Company CIN count.
LLPIN count.
FR-07: Results Table

Each row must show:

Column	Description
Identifier	Original identifier
Status	Valid / Invalid
Entity	Company / LLP / Unknown
Listing	Listed / Unlisted / Not applicable
State	Decoded state or unavailable
Year	Incorporation year or unavailable
Company type	Decoded type or unavailable
Issues	Specific validation errors

Allow users to inspect detailed information for each identifier.

FR-08: Actions
Validate identifiers.
Clear input.
Copy individual results.
Export results as CSV.
Validate another batch.
8. User Experience Requirements
Empty state

Show:

Clear product title.
Short explanation.
Example CIN and LLPIN.
Helpful placeholder text.
Primary validation button.
Loading state

Show a brief processing indicator when a batch is being validated.

Success state

Display summary cards and a readable results table.

Error state

Display exact validation errors beside the affected identifiers.

Large input state

Handle large lists without blocking the browser unnecessarily.

Mobile state
Stack summary cards vertically.
Use a scrollable results table or responsive result cards.
Keep buttons touch-friendly.
Prevent horizontal page overflow.
9. Design Direction

The product should look like a professional financial and compliance SaaS application.

Visual identity
Deep navy: primary brand colour.
White: main surface.
Soft grey: background and borders.
Green: valid identifiers.
Red: invalid identifiers.
Amber: warnings and incomplete information.
Design principles
Minimal and professional.
Clear visual hierarchy.
Generous spacing.
Readable typography.
Consistent components.
No unnecessary animations.
No excessive gradients or decorative elements.
10. Non-Functional Requirements
Fast client-side validation.
Responsive on mobile, tablet and desktop.
Accessible form labels and keyboard navigation.
No unnecessary external API dependencies.
No user input sent to external services.
No crashes from malformed input.
Predictable validation results.
Maintainable and testable code.
11. Success Criteria

The project is successful when:

Users can understand the page without instructions.
Multiple identifiers can be validated together.
CIN fields are decoded correctly.
LLPINs are recognised separately.
Invalid inputs show precise error messages.
Empty input is handled gracefully.
Large batches do not crash the application.
Results are easy to read on mobile.
CSV export and copy actions work.
The application is publicly accessible without login.
12. Future Enhancements
Official MCA master data integration.
Company name lookup.
Company status verification.
Director information.
Financial filings.
Historical CIN changes.
Bulk Excel upload.
API access.
Saved validation history.

Important: Future MCA integration must clearly distinguish official source verification from format-only validation.