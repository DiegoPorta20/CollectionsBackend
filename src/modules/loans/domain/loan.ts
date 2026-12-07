import type { DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';

export const FREQUENCIES = ['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY'] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export interface Loan {
  id: string;
  clientId: string;
  principal: Cents;
  /** Monthly interest rate in percent, e.g. 10 = 10 % per month. */
  interestRate: number;
  frequency: Frequency;
  installmentsCount: number;
  startDate: DateOnly;
  firstDueDate: DateOnly;
  interestAmount: Cents;
  totalAmount: Cents;
  /** Late fee per overdue installment printed on the cartilla ("MORA"). Informative: not part of accounting. */
  lateFeePerInstallment: Cents;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface Payment {
  id: string;
  loanId: string;
  amount: Cents;
  /** Optional late fee decided by the admin. Not part of accounting. */
  lateFee: Cents;
  paidAt: DateOnly;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export type InstallmentStatus = 'PAID' | 'PARTIAL' | 'PENDING' | 'OVERDUE';
export type LoanStatus = 'ACTIVE' | 'OVERDUE' | 'PAID';
