/**
 * Dependency-free validation utilities for French vehicle-registration data.
 *
 * Scope: VIN (numero de serie / VIN), French number plates (SIV + old FNI),
 * French postal codes, and dates used on a carte grise / controle technique.
 *
 * Design note: these helpers return structured results that distinguish a HARD
 * failure (`valid: false`) from a SOFT review flag (`needsReview: true`). The
 * distinction matters for imports (e.g. CPI / WW transit plates) where a value
 * can be perfectly legitimate yet fail a North-American-centric check.
 *
 * Authored as CommonJS (.js + .d.ts) to match the repo convention for logic
 * that is imported by both server code and the scripts/verify-*.mjs tests.
 */

function ok(normalized) {
  return { valid: true, needsReview: false, reasons: [], normalized }
}

function review(reasons, normalized) {
  return { valid: true, needsReview: true, reasons, normalized }
}

function fail(reasons) {
  return { valid: false, needsReview: false, reasons }
}

/* -------------------------------------------------------------------------- */
/* 1. VIN (ISO 3779 / ISO 3780)                                               */
/* -------------------------------------------------------------------------- */

/**
 * Transliteration table for the VIN check digit (ISO 3779, NHTSA 49 CFR 565).
 * Letters I, O, Q are intentionally absent: they are forbidden in a VIN because
 * they are visually ambiguous with 1, 0 and 0.
 */
const VIN_TRANSLITERATION = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
  "0": 0, "1": 1, "2": 2, "3": 3, "4": 4,
  "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
}

/** Positional weights, 1..17. Position 9 (the check digit itself) has weight 0. */
const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2]

/** A VIN is 17 chars, uppercase A-Z and 0-9, excluding I, O and Q. */
const VIN_CHARSET = /^[A-HJ-NPR-Z0-9]{17}$/

/**
 * Compute the ISO 3779 check digit for a 17-char VIN.
 * Returns the expected character for position 9 ("0".."9" or "X"), or null if
 * the input charset is invalid.
 */
function computeVinCheckDigit(vin) {
  const v = String(vin || "").toUpperCase()
  if (!VIN_CHARSET.test(v)) return null

  let sum = 0
  for (let i = 0; i < 17; i++) {
    const value = VIN_TRANSLITERATION[v[i]]
    if (value === undefined) return null
    sum += value * VIN_WEIGHTS[i]
  }

  const remainder = sum % 11
  return remainder === 10 ? "X" : String(remainder)
}

/**
 * Validate a VIN.
 *
 * HARD rules (cause `valid: false`):
 *   - must be exactly 17 characters
 *   - must contain only [A-H J-N P-R-Z 0-9] (i.e. no I, O, Q)
 *
 * SOFT rule (cause `needsReview: true`, NEVER a hard reject):
 *   - check-digit (position 9) mismatch.
 *
 *   >>> IMPORTANT <<<
 *   The ISO 3779 check digit is MANDATORY only in North America (USA / Canada,
 *   NHTSA 49 CFR 565). It is OPTIONAL elsewhere. The vast majority of European
 *   and many Asian manufacturers do NOT encode a valid check digit in position
 *   9 -- they place a model-year, plant or sequential character there instead.
 *   A mismatch on a French/EU import is therefore EXPECTED and is not evidence
 *   of a fraudulent or mistyped VIN. We surface it as `needsReview` so a human
 *   can glance at it, but we must never hard-reject on this basis.
 */
function validateVin(input) {
  const vin = String(input == null ? "" : input).trim().toUpperCase()

  if (vin.length !== 17) {
    return fail(["bad_length"])
  }
  if (!VIN_CHARSET.test(vin)) {
    // Distinguish the common "contains I/O/Q" case for clearer messaging.
    return fail(/[IOQ]/.test(vin) ? ["forbidden_letter_ioq"] : ["bad_charset"])
  }

  const expected = computeVinCheckDigit(vin)
  if (expected !== null && vin[8] !== expected) {
    // SOFT flag only -- see the big comment above. Do NOT turn this into fail().
    return review(["checksum_mismatch_soft_eu_vins_often_skip_check_digit"], vin)
  }

  return ok(vin)
}

/* -------------------------------------------------------------------------- */
/* 2. French number plates (immatriculation)                                  */
/* -------------------------------------------------------------------------- */

/**
 * SIV format (Systeme d'Immatriculation des Vehicules, since 2009): AA-123-AA
 * 2 letters - 3 digits - 2 letters.
 *
 * Real-world constraints encoded below:
 *   - The letters I, O and U are never used in a SIV serial (ambiguity with
 *     1 / 0 and with V).
 *   - SS is forbidden (historical connotation) and the WW combination is
 *     reserved (see WW handling further down).
 *   - The numeric block 000 does not exist (series start at 001).
 *   - Plates are issued strictly sequentially, so the departement on the plate
 *     is purely a "logo" choice and is NOT validated here.
 */
const SIV_LETTER = "[A-HJ-NP-TV-Z]" // excludes I, O, U
const SIV_REGEX = new RegExp(`^(${SIV_LETTER}{2})-?([0-9]{3})-?(${SIV_LETTER}{2})$`)

/**
 * Old FNI format (Fichier National des Immatriculations, pre-2009):
 * 1-4 digits, 2-3 letters, 2-digit departement. e.g. 1234 AB 75, 123 ABC 2A.
 * Still seen on vehicles registered before 15 April 2009 that never changed
 * owner. Departement 2A / 2B (Corsica) and overseas codes are allowed.
 */
const FNI_REGEX =
  /^([0-9]{1,4})[ -]?([A-Z]{2,3})[ -]?(2[AB]|9[0-5]|0[1-9]|[1-8][0-9]|97[1-8]|98[4-9])$/

/**
 * Provisional / transit plate: "WW" SIV plate, e.g. WW-123-AB or WW-123-WW.
 * These are issued to vehicles awaiting their definitive registration --
 * typically NEW IMPORTS (directly relevant to CPI / imported-vehicle flows).
 * WW plates are LEGITIMATE and must be treated as valid here.
 */
const WW_REGEX = new RegExp(`^WW-?([0-9]{3})-?(${SIV_LETTER}{2}|WW)$`)

function normalizePlate(raw) {
  return String(raw == null ? "" : raw)
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/[‐-―]/g, "-") // normalise unicode dashes to ASCII hyphen
    .trim()
}

/**
 * Validate a French plate (SIV, WW transit, or old FNI). Returns `normalized`
 * in canonical hyphenated SIV form (AA-123-AA) when applicable.
 */
function validateFrenchPlate(input) {
  const plate = normalizePlate(input)
  if (!plate) return fail(["empty"])

  // --- WW transit / provisional plates (imports) -------------------------
  const ww = plate.match(WW_REGEX)
  if (ww) {
    return ok(`WW-${ww[1]}-${ww[2]}`)
  }

  // --- Standard SIV ------------------------------------------------------
  const siv = plate.match(SIV_REGEX)
  if (siv) {
    const head = siv[1]
    const digits = siv[2]
    const tail = siv[3]
    const reasons = []
    if (digits === "000") reasons.push("invalid_serial_000")
    if (head === "SS" || tail === "SS") reasons.push("forbidden_combination_ss")
    const normalized = `${head}-${digits}-${tail}`
    return reasons.length ? review(reasons, normalized) : ok(normalized)
  }

  // --- Old FNI -----------------------------------------------------------
  const fni = plate.match(FNI_REGEX)
  if (fni) {
    return ok(`${fni[1]} ${fni[2]} ${fni[3]}`)
  }

  return fail(["unrecognized_format"])
}

/* -------------------------------------------------------------------------- */
/* 3. French postal code (code postal)                                        */
/* -------------------------------------------------------------------------- */

/**
 * French postal codes are 5 digits.
 *
 * Note on Corsica: the DEPARTEMENT codes are 2A and 2B, but POSTAL codes for
 * Corsica remain purely numeric -- they start with 20 (e.g. 20000 Ajaccio,
 * 20200 Bastia). So a postal-code validator must NOT accept "2A"/"2B" inside
 * the 5-digit code. The leading "00" range is not assigned, so we softly flag
 * it rather than hard-rejecting.
 */
const POSTCODE_REGEX = /^[0-9]{5}$/

function validateFrenchPostalCode(input) {
  const code = String(input == null ? "" : input).trim()
  if (!POSTCODE_REGEX.test(code)) {
    return fail(["bad_format_expected_5_digits"])
  }
  if (code.startsWith("00")) {
    return review(["unassigned_leading_00"], code)
  }
  return ok(code)
}

/* -------------------------------------------------------------------------- */
/* 4. Dates (date de 1re immatriculation, controle technique)                 */
/* -------------------------------------------------------------------------- */

/**
 * Parse a calendar date that may arrive as DD/MM/YYYY, DD-MM-YYYY or ISO
 * YYYY-MM-DD (the formats seen on a carte grise and in form input). Returns a
 * UTC Date at midnight, or null if the date is not a real calendar date (this
 * rejects 31/02, 30/02, day 00, month 13, etc. -- `new Date` alone silently
 * rolls those over, so we verify the round-trip).
 */
function parseCalendarDate(input) {
  const s = String(input == null ? "" : input).trim()
  let y
  let m
  let d

  let match = s.match(/^(\d{4})-(\d{2})-(\d{2})$/) // ISO
  if (match) {
    y = +match[1]
    m = +match[2]
    d = +match[3]
  } else {
    match = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/) // DD/MM/YYYY or DD-MM-YYYY
    if (!match) return null
    d = +match[1]
    m = +match[2]
    y = +match[3]
  }

  if (m < 1 || m > 12 || d < 1 || d > 31) return null

  const date = new Date(Date.UTC(y, m - 1, d))
  // Round-trip check: catches overflow (e.g. 31 Feb -> 2/3 Mar).
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null
  }
  return date
}

/** True if `input` is a real calendar date. */
function isValidCalendarDate(input) {
  return parseCalendarDate(input) !== null
}

/**
 * Validate a date that must be a real calendar date AND not in the future
 * (first-registration and controle-technique dates can never be in the future).
 *
 * `now` is injectable for deterministic tests. Comparison is date-granular
 * (today is allowed), using UTC midnight to avoid timezone off-by-one issues.
 */
function validateNotFutureDate(input, now = new Date()) {
  const date = parseCalendarDate(input)
  if (!date) return fail(["invalid_calendar_date"])

  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  if (date.getTime() > todayUtc) {
    return fail(["date_in_future"])
  }
  return ok(date.toISOString().slice(0, 10))
}

module.exports = {
  computeVinCheckDigit,
  validateVin,
  validateFrenchPlate,
  validateFrenchPostalCode,
  parseCalendarDate,
  isValidCalendarDate,
  validateNotFutureDate,
}
