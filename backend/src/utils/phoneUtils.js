/**
 * Phone number normalization and variant generation.
 * Single place for phone formatting rules (SOLID: Single Responsibility, Open/Closed).
 */

/**
 * @param {string|number|null|undefined} phone
 * @returns {string} Trimmed string, no internal spaces
 */
function normalize(phone) {
  if (phone === null || phone === undefined) return '';
  return String(phone).trim().replace(/\s/g, '');
}

/**
 * @param {string|number|null|undefined} phone
 * @returns {string} Digits only
 */
function digitsOnly(phone) {
  return String(phone ?? '').replace(/\D/g, '');
}

/**
 * Canonical form for comparison: last 10 digits (PK mobile).
 * @param {string|number|null|undefined} phone
 * @returns {string}
 */
function canonicalDigits(phone) {
  const d = digitsOnly(phone);
  const noLeadingZero = d.replace(/^0+/, '') || d;
  return noLeadingZero.length >= 10 ? noLeadingZero.slice(-10) : noLeadingZero;
}

/**
 * Normalize input for lookup: 10 digits → leading 0; 11 with leading 0 → as-is; >11 → 0 + last 10.
 * Used by controllers before calling services.
 * @param {string|number|null|undefined} phone
 * @returns {string}
 */
function normalizeForLookup(phone) {
  const raw = phone != null ? String(phone).trim() : '';
  if (!raw) return raw;
  const digits = digitsOnly(phone);
  if (digits.length === 10) return '0' + digits;
  if (digits.length === 11 && digits[0] === '0') return digits;
  if (digits.length > 11) return '0' + digits.slice(-10);
  return digits || raw;
}

/**
 * All string/number variants for DB lookup (exact match, with/without leading 0, etc.).
 * @param {string|number|null|undefined} phone
 * @returns {string[]}
 */
function phoneVariants(phone) {
  const normalized = normalize(phone);
  const variants = new Set();
  if (normalized) variants.add(normalized);
  const trimmed = typeof phone === 'string' ? phone.trim() : String(phone || '').trim();
  if (trimmed) variants.add(trimmed);
  const digits = (normalized || trimmed).replace(/\D/g, '');
  if (digits) {
    variants.add(digits);
    if (digits.length === 10) variants.add('0' + digits);
    if (digits.length === 11 && digits[0] === '0') variants.add(digits.slice(1));
  }
  const withoutPlus = (normalized || trimmed).startsWith('+')
    ? (normalized || trimmed).slice(1)
    : (normalized || trimmed);
  if (withoutPlus) variants.add('+' + withoutPlus);
  return [...variants].filter(Boolean);
}

module.exports = {
  normalize,
  digitsOnly,
  canonicalDigits,
  normalizeForLookup,
  phoneVariants,
};
