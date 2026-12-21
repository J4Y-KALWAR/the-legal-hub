/**
 * Nepali Currency Formatter Utility
 * Supports standard Nepali Rupee formatting (Rs. / रु.)
 * and South Asian numbering conventions (Lakhs & Crores).
 */

export const CURRENCY_CODE = 'NPR';
export const CURRENCY_SYMBOL = 'Rs.';
export const CURRENCY_DEVANAGARI = 'रु.';

/**
 * Formats a numeric value into standard Nepali Rupee notation:
 * e.g., 2000 -> "Rs. 2,000", 150000 -> "Rs. 1,50,000"
 */
export function formatRs(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null || amount === '') return 'Rs. 0';
  const numeric = typeof amount === 'number' ? amount : Number(amount);
  if (isNaN(numeric)) return 'Rs. 0';
  return `Rs. ${numeric.toLocaleString('en-IN')}`;
}

/**
 * Formats a numeric value in Devanagari script:
 * e.g., 2000 -> "रु. २,०००" or "रु. 2,000"
 */
export function formatDevanagariRs(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null || amount === '') return 'रु. ०';
  const numeric = typeof amount === 'number' ? amount : Number(amount);
  if (isNaN(numeric)) return 'रु. ०';
  return `रु. ${numeric.toLocaleString('en-IN')}`;
}

/**
 * Formats large amounts using Nepali/South Asian numbering (Lakhs & Crores):
 * e.g., 4200000 -> "Rs. 42 Lakhs+ (रु ४२ लाख+)"
 */
export function formatNepaliLakhs(amount: number): string {
  if (!amount || isNaN(amount)) return 'Rs. 0';
  if (amount >= 10000000) {
    const crores = (amount / 10000000).toFixed(1);
    return `Rs. ${crores} Crores+ (रु ${crores} करोड+)`;
  }
  if (amount >= 100000) {
    const lakhs = (amount / 100000).toFixed(1);
    return `Rs. ${lakhs} Lakhs+ (रु ${lakhs} लाख+)`;
  }
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}
