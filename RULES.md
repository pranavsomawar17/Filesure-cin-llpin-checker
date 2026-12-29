Rules — FileSure CIN & LLPIN Checker
1. Purpose

This document defines the mandatory rules that developers and AI coding assistants must follow when building the FileSure CIN & LLPIN Checker.

These rules take priority over individual implementation preferences.

The objective is to build a correct, maintainable, professional and reliable application.

2. General Development Rules
Read PRD.md before implementing any feature.
Read Architecture.md before creating the project structure.
Follow this Rules.md document throughout development.
Do not introduce features outside the agreed scope without approval.
Do not overengineer the application.
Prioritise correctness over visual effects.
Use TypeScript wherever possible.
Keep business logic separate from UI components.
Write reusable components.
Keep the code readable and understandable.
3. AI Assistant Rules

Every AI coding assistant must follow these instructions.

Before writing code
Understand the product requirements.
Review the architecture.
Identify the relevant business rules.
Explain the proposed implementation briefly.
Ask for clarification only when an essential requirement is genuinely unclear.
While writing code
Implement one logical feature at a time.
Do not rewrite unrelated working files.
Do not silently change existing business logic.
Avoid unnecessary dependencies.
Avoid duplicate validation logic.
Use meaningful variable and function names.
Add comments where business logic is not obvious.
Maintain TypeScript type safety.
After writing code
Explain what changed.
Identify files created or modified.
Run relevant tests.
Check for TypeScript errors.
Check for linting errors.
Identify any untested assumptions.
Never claim a test passed without actually running it.
AI must never
Invent MCA verification results.
Invent company information.
Treat LLPIN as a CIN.
Claim format validation proves legal existence.
Hardcode fake API responses as real company data.
Remove tests to make implementation pass.
Hide validation errors.
Ignore mobile responsiveness.
Introduce an unnecessary backend or database.
4. CIN Business Rules
CIN structure

A CIN contains exactly 21 characters.

Position	Length	Rule
1	1	L or U
2–6	5	Numeric
7–8	2	Recognised state/UT code
9–12	4	Numeric incorporation year
13–15	3	Recognised company type code
16–21	6	Numeric registration number
Listing status
L means Listed.
U means Unlisted.
Any other first character is invalid.
Industry code
Must contain exactly five digits.
Alphabetic characters are invalid.
Preserve leading zeroes.
Do not claim that the industry activity has been verified against an official NIC database.
Do not infer a company's actual business activity from the code without a maintained mapping.
State code
Must contain exactly two alphabetic characters.
Must exist in the maintained state/UT reference dataset.
Display the corresponding full name.
Preserve the original code.
Incorporation year
Must contain exactly four digits.
Must represent a plausible calendar year.
Future incorporation years are invalid.
Do not replace or modify the supplied year.
Company type

Recognise maintained codes, including:

Code	Meaning
PLC	Public limited Indian non-government company
PTC	Private limited Indian non-government company
OPC	One Person Company
GOI	Union Government company
SGC	State Government company
FLC	Public limited foreign company
FTC	Private limited foreign company
NPL	Legacy Section 25 company code
GAP	Guarantee and association public
GAT	Guarantee and association private
ULL	Unlimited liability public
ULT	Unlimited liability private

The reference dataset must be extensible.

An unrecognised code must produce a clear validation error. It must not be assigned a guessed company type.

Registration number
Must contain exactly six digits.
Leading zeroes must be preserved.
Alphabetic characters are invalid.
5. LLPIN Business Rules

Expected format:

AAA-1234


Rules:

Three uppercase alphabetic characters.
One hyphen.
Four numeric digits.
Eight characters including the hyphen.
No spaces inside the identifier.
No automatic removal of internal punctuation.

Important:

An LLPIN does not encode:

Listing status.
Industry classification.
State.
Incorporation year.
Company type.

Never generate these fields for an LLPIN.

The LLPIN validation checks its expected format, not whether MCA has actually issued that identifier.

6. Input Handling Rules
Accept multiline input.
Process one non-empty line as one identifier.
Trim leading and trailing whitespace.
Convert letters to uppercase.
Preserve the original input.
Ignore empty lines.
Preserve input order.
Do not silently remove internal spaces or special characters.
Handle duplicate identifiers independently.
Reject lines exceeding the configured maximum length.
Enforce the 5,000 identifier batch limit.

A malformed line must not prevent other lines from being processed.

7. Validation Rules

Validation must be deterministic.

The same input must always produce the same result under the same reference-data version.

Validation categories
Valid.
Invalid.
Unrecognised reference code.

For every processed identifier:

Return a validation status.
Return the entity type where identifiable.
Return all detected errors.
Return decoded information where safely available.
Preserve the original identifier.
Multiple errors

Do not stop at the first error.

Example:

X17A10ZZ1973XYZ01978A


The application should identify applicable errors in:

Listing status.
Industry code.
State code.
Company type.
Registration number.

Only perform checks that are meaningful for the available input. Do not generate misleading downstream errors from incomplete segments.

Partial decoding

When an identifier is malformed, independently valid segments may still be displayed as partial information.

However:

Never mark the entire identifier valid because some segments are valid.
Clearly identify partial information.
Never guess missing fields.
8. Important Distinction: Validation vs Verification

This is a mandatory product rule.

Format validation is not official MCA verification.

The application checks whether an identifier follows expected CIN or LLPIN conventions.

It does not establish:

Whether the company exists.
Whether the company is active.
Whether the company is struck off.
Whether the company is currently listed.
Whether the supplied details match MCA master data.

The UI must include a visible disclaimer:

"Format validation only. This tool does not verify company existence, current registration status or official MCA records."

Do not use labels such as:

MCA verified.
Officially verified.
Government approved.
Active company.

Unless a genuine official verification integration is implemented.

9. UI and Design Rules
General
Professional SaaS appearance.
Consistent spacing.
Clear typography.
Consistent colours.
Good visual hierarchy.
No unnecessary animations.
No clutter.
Status colours
Green: valid.
Red: invalid.
Amber: warning or incomplete information.
Grey: neutral or unavailable.
Input
Clear label.
Helpful placeholder.
Visible character or identifier limit where useful.
Accessible validation button.
Clear/reset action.
Results
Easy-to-scan status badges.
Clear error messages.
Readable column headings.
Consistent alignment.
Responsive mobile presentation.
Responsive design

Test at:

375px mobile width.
768px tablet width.
1024px laptop width.
1440px desktop width.

Never allow the main page to develop unintended horizontal scrolling.

10. Accessibility Rules
Use semantic HTML.
Provide labels for all inputs.
Support keyboard navigation.
Use sufficient colour contrast.
Do not communicate status through colour alone.
Provide accessible button names.
Make error messages understandable.
Support screen-reader-friendly status announcements.
11. Security Rules
Never use eval().
Never inject user input through unsafe HTML rendering.
Treat all input as untrusted.
Escape CSV values correctly.
Prevent spreadsheet formula injection.
Do not expose secrets or API keys.
Do not transmit user input to unnecessary external services.
Do not log sensitive input unnecessarily.
12. Code Quality Rules
Prefer small functions.
Use descriptive names.
Avoid deeply nested conditions.
Avoid duplicate code.
Keep constants separate.
Avoid unexplained magic numbers.
Define TypeScript interfaces for shared data structures.
Handle unexpected input safely.
Keep dependencies minimal.
13. Testing Rules

Before considering the project complete, test:

CIN
Valid listed CIN.
Valid unlisted CIN.
Wrong length.
Invalid listing status.
Invalid industry code.
Invalid state.
Invalid year.
Future year.
Unknown company type.
Invalid registration number.
Multiple simultaneous errors.
LLPIN
Valid LLPIN.
Missing hyphen.
Wrong prefix length.
Wrong suffix length.
Alphabetic suffix.
Numeric prefix.
Lowercase input.
Application
Empty input.
Whitespace-only input.
Duplicate identifiers.
Mixed CIN and LLPIN input.
Very long input.
5,000 identifiers.
More than 5,000 identifiers.
Copy functionality.
CSV export.
Mobile layout.
14. Git and Documentation Rules
Maintain a meaningful Git commit history.
Use descriptive commit messages.
Do not commit node_modules.
Do not commit environment secrets.
Keep README.md updated.
Include setup instructions.
Include deployment instructions.
Keep all genuine AI conversation exports inside ai-chats/.
Never fabricate or reconstruct AI conversation exports.
15. Definition of Done

The application is ready for submission only when:

CIN validation works.
LLPIN validation works.
CIN decoding works.
All expected errors are displayed correctly.
Multiple identifiers work together.
Summary statistics are correct.
CSV export works.
Copy functionality works.
Empty state works.
Error state works.
Large batches are handled.
Mobile layout is responsive.
Unit tests pass.
Production build succeeds.
Public deployment works.
README is complete.
AI chats are genuinely exported.
No fake official verification claims exist.
16. Final Principle

Build a small product that works correctly rather than a large product that only looks impressive.

Correctness, transparency, simplicity and user trust take priority over unnecessary features.