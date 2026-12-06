import { z } from 'zod';
import { isValidDateOnly } from '../domain/date-only.js';
import { toCents } from '../domain/money.js';
export const dateOnly = z.string().refine(isValidDateOnly, 'debe ser una fecha YYYY-MM-DD válida');
export const uuid = z.uuid();
export const idParam = z.uuid();
const twoDecimals = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
export const percent = z.number().min(0).max(100).refine(twoDecimals, 'máximo 2 decimales');
export const money = (options = {}) => z
    .number()
    .min(options.min ?? 0)
    .max(options.max ?? 10_000_000)
    .refine(twoDecimals, 'máximo 2 decimales')
    .transform(toCents);
export const optionalText = (max) => z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));
export const todayQuery = z.object({ today: dateOnly.optional() });
//# sourceMappingURL=schemas.js.map