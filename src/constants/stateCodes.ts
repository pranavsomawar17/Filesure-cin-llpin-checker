import type { StateCodeInfo } from "../types";

/**
 * Extensible reference dataset of Indian State, Union Territory, transitional,
 * and 2026 RoC sub-jurisdiction codes used in positions 7–8 of an MCA CIN.
 *
 * Original supplied codes are always preserved verbatim during decoding.
 */
export const STATE_CODES: Readonly<Record<string, StateCodeInfo>> = Object.freeze({
  AN: { code: "AN", name: "Andaman and Nicobar Islands", status: "canonical" },
  AP: { code: "AP", name: "Andhra Pradesh", status: "canonical" },
  AR: { code: "AR", name: "Arunachal Pradesh", status: "canonical" },
  AS: { code: "AS", name: "Assam", status: "canonical" },
  BR: { code: "BR", name: "Bihar", status: "canonical" },
  CG: {
    code: "CG",
    name: "Chhattisgarh",
    status: "transitional",
    notes: "Alternate code used alongside canonical MCA code CT.",
  },
  CH: { code: "CH", name: "Chandigarh", status: "canonical" },
  CT: { code: "CT", name: "Chhattisgarh", status: "canonical" },
  DC: {
    code: "DC",
    name: "Delhi (RoC Delhi-II)",
    status: "roc-jurisdiction",
    notes: "Introduced under MCA RoC restructuring (effective Feb 16, 2026).",
  },
  DD: {
    code: "DD",
    name: "Daman and Diu",
    status: "canonical",
    notes: "Legacy/merged UT of Dadra & Nagar Haveli and Daman & Diu.",
  },
  DL: { code: "DL", name: "Delhi", status: "canonical" },
  DN: {
    code: "DN",
    name: "Dadra and Nagar Haveli",
    status: "canonical",
    notes: "Legacy/merged UT of Dadra & Nagar Haveli and Daman & Diu.",
  },
  GA: { code: "GA", name: "Goa", status: "canonical" },
  GJ: { code: "GJ", name: "Gujarat", status: "canonical" },
  HP: { code: "HP", name: "Himachal Pradesh", status: "canonical" },
  HR: { code: "HR", name: "Haryana", status: "canonical" },
  JH: { code: "JH", name: "Jharkhand", status: "canonical" },
  JK: { code: "JK", name: "Jammu and Kashmir", status: "canonical" },
  KA: { code: "KA", name: "Karnataka", status: "canonical" },
  KL: { code: "KL", name: "Kerala", status: "canonical" },
  LA: { code: "LA", name: "Ladakh", status: "canonical" },
  LD: { code: "LD", name: "Lakshadweep", status: "canonical" },
  LH: {
    code: "LH",
    name: "Ladakh",
    status: "transitional",
    notes: "Alternate Ladakh registration code observed alongside LA/JK.",
  },
  ME: {
    code: "ME",
    name: "Maharashtra (RoC Nagpur)",
    status: "roc-jurisdiction",
    notes: "Introduced under MCA RoC restructuring (effective Feb 16, 2026).",
  },
  MH: { code: "MH", name: "Maharashtra", status: "canonical" },
  ML: { code: "ML", name: "Meghalaya", status: "canonical" },
  MN: { code: "MN", name: "Manipur", status: "canonical" },
  MP: { code: "MP", name: "Madhya Pradesh", status: "canonical" },
  MR: {
    code: "MR",
    name: "Maharashtra (RoC Mumbai-II)",
    status: "roc-jurisdiction",
    notes: "Introduced under MCA RoC restructuring (effective Feb 16, 2026).",
  },
  MZ: { code: "MZ", name: "Mizoram", status: "canonical" },
  NL: { code: "NL", name: "Nagaland", status: "canonical" },
  OD: {
    code: "OD",
    name: "Odisha",
    status: "transitional",
    notes: "Updated Odisha code used alongside legacy MCA code OR.",
  },
  OR: { code: "OR", name: "Odisha", status: "canonical" },
  PB: { code: "PB", name: "Punjab", status: "canonical" },
  PY: { code: "PY", name: "Puducherry", status: "canonical" },
  RJ: { code: "RJ", name: "Rajasthan", status: "canonical" },
  SK: { code: "SK", name: "Sikkim", status: "canonical" },
  TG: { code: "TG", name: "Telangana", status: "canonical" },
  TN: { code: "TN", name: "Tamil Nadu", status: "canonical" },
  TR: { code: "TR", name: "Tripura", status: "canonical" },
  TS: {
    code: "TS",
    name: "Telangana",
    status: "transitional",
    notes: "Updated Telangana code used alongside initial MCA code TG.",
  },
  UK: {
    code: "UK",
    name: "Uttarakhand",
    status: "transitional",
    notes: "Alternate Uttarakhand code used alongside UR/UT.",
  },
  UP: { code: "UP", name: "Uttar Pradesh", status: "canonical" },
  UR: { code: "UR", name: "Uttarakhand", status: "canonical" },
  UT: {
    code: "UT",
    name: "Uttarakhand",
    status: "transitional",
    notes: "Updated Uttarakhand code used alongside legacy MCA code UR.",
  },
  UW: {
    code: "UW",
    name: "Uttar Pradesh (RoC UP-II / Noida)",
    status: "roc-jurisdiction",
    notes: "Introduced under MCA RoC restructuring (effective Feb 16, 2026).",
  },
  WB: { code: "WB", name: "West Bengal", status: "canonical" },
  WR: {
    code: "WR",
    name: "West Bengal (RoC Kolkata-II)",
    status: "roc-jurisdiction",
    notes: "Introduced under MCA RoC restructuring (effective Feb 16, 2026).",
  },
});

export function lookupStateCode(code: string): StateCodeInfo | undefined {
  return Object.prototype.hasOwnProperty.call(STATE_CODES, code)
    ? STATE_CODES[code]
    : undefined;
}
