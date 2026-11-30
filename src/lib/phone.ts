/** Indian mobile numbers are kept as 10 bare digits everywhere; the +91 country code is only shown in the field. */
export const INDIA_CC = "+91";
export const PHONE_MAX_DIGITS = 10;

/** Strip everything but digits, and drop a pasted country code / trunk prefix so only the 10 digits remain. */
export function normalizePhoneInput(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length > PHONE_MAX_DIGITS && d.startsWith("91")) d = d.slice(2);
  if (d.length > PHONE_MAX_DIGITS && d.startsWith("0")) d = d.slice(1);
  return d.slice(0, PHONE_MAX_DIGITS);
}

export const isFullPhone = (digits: string) => digits.length === PHONE_MAX_DIGITS;

/** Display form with the country code, e.g. "+91 9876543210". */
export const phoneWithCC = (digits: string) => `${INDIA_CC}${digits ? ` ${digits}` : ""}`;
