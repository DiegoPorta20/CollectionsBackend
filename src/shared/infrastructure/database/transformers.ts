import type { ValueTransformer } from 'typeorm';
import { centsToDecimalString, decimalStringToCents } from '../../domain/money.js';

/** DECIMAL(14,2) column <-> integer cents. */
export const centsTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => (value == null ? value : centsToDecimalString(value)),
  from: (value: string | null) => (value == null ? value : decimalStringToCents(value)),
};

/** DECIMAL column <-> JS number (for rates, not money). */
export const decimalNumberTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | null) => (value == null ? value : Number(value)),
};
