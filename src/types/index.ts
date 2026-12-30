export type EntityType = "COMPANY" | "LLP" | "UNKNOWN";

export type IdentifierCandidateKind = "CIN" | "LLPIN" | "UNKNOWN";

export type ValidationStatus = "VALID" | "INVALID" | "UNRECOGNISED_CODE";

export type IssueCategory = "STRUCTURAL" | "SEMANTIC" | "REFERENCE" | "INPUT_LIMIT";

export type StateCodeStatus = "canonical" | "transitional" | "roc-jurisdiction";

export interface StateCodeInfo {
  code: string;
  name: string;
  status: StateCodeStatus;
  notes?: string;
}

export interface CompanyTypeInfo {
  code: string;
  name: string;
  shortLabel: string;
  notes?: string;
}

export interface IdentifierInput {
  original: string;
  normalized: string;
  lineNumber: number;
  exceedsMaxLength?: boolean;
}

export interface NormalizedBatchResult {
  items: IdentifierInput[];
  nonEmptyCount: number;
  limitExceeded: boolean;
  batchError?: string;
}

export interface ValidationIssue {
  code: string;
  message: string;
  field?: string;
  category?: IssueCategory;
}

export interface ValidationResult {
  lineNumber: number;
  occurrenceCount?: number;
  duplicateLineNumbers?: number[];
  identifier: string;
  original: string;
  entityType: EntityType;
  status: ValidationStatus;
  isValid: boolean;
  isPartialDecoding?: boolean;
  issues: ValidationIssue[];
  listingStatus?: "Listed" | "Unlisted";
  listingStatusCode?: "L" | "U";
  industryCode?: string;
  stateCode?: string;
  stateName?: string;
  stateCodeStatus?: StateCodeStatus;
  incorporationYear?: number;
  companyTypeCode?: string;
  companyTypeName?: string;
  registrationNumber?: string;
  llpinExplanation?: string;
}

export interface BatchSummary {
  total: number;
  valid: number;
  invalid: number;
  unrecognised: number;
  companies: number;
  llps: number;
  unknown: number;
  duplicates: number;
}

export interface BatchValidationResponse {
  results: ValidationResult[];
  summary: BatchSummary;
  batchError?: string;
  limitExceeded?: boolean;
  submittedCount: number;
}
