export type ValidationResult = {
  /** Hard verdict: the value is structurally acceptable. */
  valid: boolean
  /** Soft flag: accept the value but surface it for human review. */
  needsReview: boolean
  /** Stable machine codes, e.g. "bad_length", "checksum_mismatch_...". */
  reasons: string[]
  /** Normalised / canonical form when one can be derived. */
  normalized?: string
}

/** Expected ISO 3779 check digit for position 9, or null if charset invalid. */
export function computeVinCheckDigit(vin: string): string | null

/** Validate a 17-char VIN. Check-digit mismatch is a SOFT needsReview flag. */
export function validateVin(input: string): ValidationResult

/** Validate a French plate (SIV AA-123-AA, WW transit, or old FNI). */
export function validateFrenchPlate(input: string): ValidationResult

/** Validate a 5-digit French postal code. */
export function validateFrenchPostalCode(input: string): ValidationResult

/** Parse DD/MM/YYYY, DD-MM-YYYY or ISO YYYY-MM-DD to a UTC Date, or null. */
export function parseCalendarDate(input: string): Date | null

/** True if `input` is a real calendar date. */
export function isValidCalendarDate(input: string): boolean

/** Validate a real calendar date that must not be in the future. */
export function validateNotFutureDate(input: string, now?: Date): ValidationResult
