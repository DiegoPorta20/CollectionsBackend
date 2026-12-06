import type { Loan, Payment } from './loan.js';

export interface LoanFilter {
  clientId?: string;
  clientIds?: string[];
}

/** Persistence ports for loans and payments. */
export abstract class LoansRepository {
  /** Not deleted, newest start date first. */
  abstract list(filter?: LoanFilter): Promise<Loan[]>;
  abstract findById(id: string, options?: { withDeleted?: boolean }): Promise<Loan | null>;
  abstract save(loan: Loan): Promise<void>;
  abstract changedSince(since: Date | null): Promise<Loan[]>;
}

export abstract class PaymentsRepository {
  /** Not deleted. */
  abstract listByLoanIds(loanIds: string[]): Promise<Payment[]>;
  /** Not deleted, optionally within a paidAt range (inclusive). */
  abstract list(range?: { from?: string; to?: string }): Promise<Payment[]>;
  abstract findById(id: string, options?: { withDeleted?: boolean }): Promise<Payment | null>;
  abstract save(payment: Payment): Promise<void>;
  abstract changedSince(since: Date | null): Promise<Payment[]>;
}
