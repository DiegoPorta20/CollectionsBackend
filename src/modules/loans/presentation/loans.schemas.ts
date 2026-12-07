import { z } from 'zod';
import { dateOnly, money, optionalText, percent, uuid } from '../../../shared/presentation/schemas.js';
import { FREQUENCIES } from '../domain/loan.js';

export const loanTermsSchema = z
  .object({
    principal: money({ min: 0.01 }),
    interestRate: percent,
    frequency: z.enum(FREQUENCIES),
    installmentsCount: z.number().int().min(1).max(120),
    startDate: dateOnly,
    firstDueDate: dateOnly.nullish(),
  })
  .refine((v) => !v.firstDueDate || v.firstDueDate >= v.startDate, {
    path: ['firstDueDate'],
    message: 'no puede ser anterior a la fecha del préstamo',
  });

export const createLoanSchema = z
  .object({
    id: uuid.optional(),
    clientId: uuid,
    lateFeePerInstallment: money().default(0),
    notes: optionalText(2000),
  })
  .and(loanTermsSchema);
export type CreateLoanBody = z.infer<typeof createLoanSchema>;

/** Only what doesn't change the accounting. Absent fields stay as they are. */
export const updateLoanSchema = z.object({ notes: optionalText(2000).optional(), lateFeePerInstallment: money().optional() });

export const listLoansQuery = z.object({
  status: z.enum(['ACTIVE', 'OVERDUE', 'PAID']).optional(),
  clientId: uuid.optional(),
  today: dateOnly.optional(),
});

export const createPaymentSchema = z.object({
  id: uuid.optional(),
  amount: money({ min: 0.01 }),
  lateFee: money().optional(),
  paidAt: dateOnly,
  note: optionalText(500),
});
