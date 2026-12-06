import { z } from 'zod';
import { isValidDateOnly } from '../domain/date-only.js';
import { toCents } from '../domain/money.js';

/** Reusable request schemas. Money arrives as a decimal number and leaves the schema as integer cents. */

export const dateOnly = z.string().refine(isValidDateOnly, 'debe ser una fecha YYYY-MM-DD válida');

export const uuid = z.uuid();

export const idParam = z.uuid();

const twoDecimals = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

/** A percentage with at most 2 decimals. */
export const percent = z.number().min(0).max(100).refine(twoDecimals, 'máximo 2 decimales');

export const money = (options: { min?: number; max?: number } = {}) =>
  z
    .number()
    .min(options.min ?? 0)
    .max(options.max ?? 10_000_000)
    .refine(twoDecimals, 'máximo 2 decimales')
    .transform(toCents);

/** Optional free text: trims, turns '' into null. */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

export const todayQuery = z.object({ today: dateOnly.optional() });
