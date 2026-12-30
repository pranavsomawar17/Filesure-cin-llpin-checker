import type { ValidationResult } from "../types";

/**
 * Official MCA V3 Company/LLP Master Data lookup portal.
 * Opens directly in the browser without scraping or third-party AI.
 */
export const MCA_MASTER_DATA_URL =
  "https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html";

/**
 * Determine whether an identifier is safe and meaningful for external lookup.
 * Allows valid identifiers and structurally valid ones whose reference code
 * could not be matched locally (so users can verify new MCA codes directly).
 */
export function supportsExternalLookup(
  result: Pick<ValidationResult, "entityType" | "isValid" | "status" | "identifier">,
): boolean {
  return (
    result.entityType !== "UNKNOWN" &&
    result.identifier.trim().length > 0 &&
    (result.isValid || result.status === "UNRECOGNISED_CODE")
  );
}

/**
 * Build a direct public corporate profile URL on Tofler for a CIN or LLPIN.
 */
export function getCompanyDirectoryUrl(identifier: string): string {
  const clean = encodeURIComponent(identifier.trim().toUpperCase());
  return `https://www.tofler.in/company/${clean}`;
}

/**
 * Build a deterministic web-only search URL (udm=14 disables AI Overviews)
 * to locate official company details and websites without AI.
 */
export function getWebSearchUrl(identifier: string): string {
  const query = encodeURIComponent(`"${identifier.trim().toUpperCase()}"`);
  return `https://www.google.com/search?udm=14&q=${query}`;
}
