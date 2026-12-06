/** Money is handled as integer cents everywhere inside the domain. */
export type Cents = number;

/** Converts a currency amount with at most 2 decimals (e.g. 275.5) to cents. */
export function toCents(amount: number): Cents {
  return Math.round(Number((amount * 100).toFixed(4)));
}

export function fromCents(cents: Cents): number {
  return cents / 100;
}

/** "1234.50" (MySQL DECIMAL as returned by mysql2) -> 123450. */
export function decimalStringToCents(value: string | number): Cents {
  if (typeof value === 'number') return toCents(value);
  const negative = value.startsWith('-');
  const [whole, fraction = ''] = value.replace('-', '').split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2));
  return negative ? -cents : cents;
}

export function centsToDecimalString(cents: Cents): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** Integer division rounded half up, exact for big values. */
export function divideRoundHalfUp(numerator: bigint, denominator: bigint): bigint {
  const quotient = numerator / denominator;
  const remainder = numerator % denominator;
  return remainder * 2n >= denominator ? quotient + 1n : quotient;
}

/** round(value × part / whole), half up, without floating point error. */
export function proportion(value: Cents, part: Cents, whole: Cents): Cents {
  if (whole === 0) return 0;
  return Number(divideRoundHalfUp(BigInt(value) * BigInt(part), BigInt(whole)));
}
