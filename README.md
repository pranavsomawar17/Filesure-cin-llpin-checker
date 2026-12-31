# FileSure CIN & LLPIN Checker

A fast, 100% client-side web application for validating, diagnosing, and decoding Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

Built for Chartered Accountants, Company Secretaries, legal teams, and business owners—all validation, file parsing, and exports execute locally in the browser with zero backend transmission.

**Live Application:** [filesure-cin-llpin-checker-delta.vercel.app](https://filesure-cin-llpin-checker-delta.vercel.app/)

> **Scope Disclaimer:** Format validation only. This tool does not verify company existence, current registration status or official MCA records.

---

## Tech Stack

<table>
  <tr>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" /><br />
      <strong>React 19</strong><br />
      <sub>Component UI &amp; client state</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/TypeScript_5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8" /><br />
      <strong>TypeScript 5.8</strong><br />
      <sub>Strict end-to-end type safety</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/Tailwind_CSS_v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" /><br />
      <strong>Tailwind CSS v4</strong><br />
      <sub>Responsive desktop &amp; mobile layout</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 7" /><br />
      <strong>Vite 7</strong><br />
      <sub>Fast HMR &amp; static bundle build</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/Lucide_Icons-0F294A?style=for-the-badge" alt="Lucide React" /><br />
      <strong>Lucide React</strong><br />
      <sub>Crisp accessible UI iconography</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/Excel_%26_CSV-1D6F42?style=for-the-badge" alt="Excel and CSV Processing" /><br />
      <strong>XLSX &amp; Delimited I/O</strong><br />
      <sub>Browser sheet parsing &amp; export</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/Vitest_%26_RTL-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest and React Testing Library" /><br />
      <strong>Vitest &amp; Testing Library</strong><br />
      <sub>49 unit &amp; UI integration tests</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" /><br />
      <strong>Vercel</strong><br />
      <sub>Static edge hosting</sub>
    </td>
  </tr>
</table>

---

## Key Highlights

- **Bulk Paste & File Upload (`.xlsx`, `.csv`, `.tsv`, `.txt`, `.json`)**: Paste up to **5,000** non-empty identifiers per batch (with `100`-character line guards) or drag and drop spreadsheets up to **10 MB** with automatic **Sheet**, **Column**, and **Header** detection.
- **Multi-Error 21-Character CIN Validation**: Reports every segment-level structural, semantic, and reference issue simultaneously instead of failing on the first error, while preserving leading zeroes on NIC and RoC numbers.
- **Modern State & RoC Code Coverage**: Recognises canonical Indian State/UT codes, transitional aliases (`OR`/`OD`, `UR`/`UT`/`UK`, `TG`/`TS`, `CT`/`CG`, `LA`/`LH`, `DD`/`DN`), and 2026 MCA RoC jurisdictions (`DC`, `MR`, `ME`, `UW`, `WR`), flagging unrecognised codes separately (`UNRECOGNISED_CODE`).
- **Clear Partial Decoding**: Displays independently valid segments of malformed CINs with explicit **Partial info** warnings without ever marking invalid identifiers valid.
- **Strict LLPIN Separation (`AAA-1234`)**: Validates 8-character LLPIN syntax cleanly without routing LLPINs through CIN decoding or fabricating CIN-only fields.
- **Smart Deduplication & Conditional KPI**: Collapses duplicate normalized identifiers into a single result card with `Duplicate ×N` occurrence badges, and reveals the **Duplicates found** KPI card only when duplicates exist.
- **Interactive Inspection & Zero-AI Lookup**: Responsive cards across desktop and mobile, a detailed segment-breakdown modal, clickable KPI/search filters, and deterministic browser links (`Company profile`, `Copy ID & open MCA`, `Find official website`).
- **Formula-Safe Exports**: Download full or filtered batches as **CSV** (RFC 4180 + formula-injection safe), two-sheet **Excel (`.xlsx`)**, or **JSON**, or copy formatted summaries directly.

---

## CIN Structure Decoded

Every standard 21-character Indian CIN follows a fixed positional schema:

| Position | Length | Segment | Validation Rule |
| :---: | :---: | :--- | :--- |
| `1` | `1` | **Listing Status** | `L` (Listed) or `U` (Unlisted) |
| `2–6` | `5` | **Industry Code (NIC)** | 5 numeric digits (leading zeroes preserved) |
| `7–8` | `2` | **State / UT or RoC** | Maintained Indian State, UT, transitional, or RoC code |
| `9–12` | `4` | **Incorporation Year** | Plausible non-future calendar year (`1850` – current year) |
| `13–15` | `3` | **Company Type** | `PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `FLC`, `FTC`, `NPL`, `GAP`, `GAT`, `ULL`, `ULT` |
| `16–21` | `6` | **RoC Registration No.** | 6 numeric digits (leading zeroes preserved) |

> **LLPIN Format (`AAA-1234`):** 3 uppercase letters, a single hyphen, and 4 digits (`8` characters total). Does not encode state, industry, listing status, incorporation year, or company type.

---

## Architecture Overview

Pure TypeScript validation and decoding logic is strictly decoupled from React UI components:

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

**Submission Documents:** [Product Requirements (`PRD.md`)](ai-chats/PRD.md) · [Business Rules (`RULES.md`)](ai-chats/RULES.md) · [System Architecture (`ARCHITECTURE.md`)](ai-chats/ARCHITECTURE.md) · [AI Chat History (`ai-chats/`)](ai-chats/antigravity-coding-session.md)

---

## Quick Start

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit & integration suite
```

---

## License

Licensed under the [MIT License](LICENSE).
