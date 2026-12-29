import type { CompanyTypeInfo } from "../types";

/**
 * Extensible company classification reference dataset for positions 13–15 of a CIN.
 *
 * Definitions follow RULES.md §4 (which takes priority where external sources differ,
 * e.g., FLC is defined as "Public limited foreign company" per RULES.md & PRD.md).
 */
export const COMPANY_TYPES: Readonly<Record<string, CompanyTypeInfo>> = Object.freeze({
  PLC: {
    code: "PLC",
    name: "Public limited Indian non-government company",
    shortLabel: "Public Limited",
  },
  PTC: {
    code: "PTC",
    name: "Private limited Indian non-government company",
    shortLabel: "Private Limited",
  },
  OPC: {
    code: "OPC",
    name: "One Person Company",
    shortLabel: "One Person Company",
  },
  GOI: {
    code: "GOI",
    name: "Union Government company",
    shortLabel: "Union Government",
  },
  SGC: {
    code: "SGC",
    name: "State Government company",
    shortLabel: "State Government",
  },
  FLC: {
    code: "FLC",
    name: "Public limited foreign company",
    shortLabel: "Public Foreign Co.",
    notes: "Defined per RULES.md §4; some external guides describe FLC as Financial Lease Company.",
  },
  FTC: {
    code: "FTC",
    name: "Private limited foreign company",
    shortLabel: "Private Foreign Co.",
  },
  NPL: {
    code: "NPL",
    name: "Legacy Section 25 / Section 8 not-for-profit company",
    shortLabel: "Non-Profit (Sec. 25/8)",
  },
  GAP: {
    code: "GAP",
    name: "Guarantee and association public company",
    shortLabel: "Guarantee Public",
  },
  GAT: {
    code: "GAT",
    name: "Guarantee and association private company",
    shortLabel: "Guarantee Private",
  },
  ULL: {
    code: "ULL",
    name: "Unlimited liability public company",
    shortLabel: "Unlimited Public",
  },
  ULT: {
    code: "ULT",
    name: "Unlimited liability private company",
    shortLabel: "Unlimited Private",
  },
});

export function lookupCompanyType(code: string): CompanyTypeInfo | undefined {
  return Object.prototype.hasOwnProperty.call(COMPANY_TYPES, code)
    ? COMPANY_TYPES[code]
    : undefined;
}
