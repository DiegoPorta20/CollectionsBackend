import type { Loan, Payment } from './loan.js';
export interface LoanFilter {
    clientId?: string;
    clientIds?: string[];
}
export declare abstract class LoansRepository {
    abstract list(filter?: LoanFilter): Promise<Loan[]>;
    abstract findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Loan | null>;
    abstract save(loan: Loan): Promise<void>;
    abstract changedSince(since: Date | null): Promise<Loan[]>;
}
export declare abstract class PaymentsRepository {
    abstract listByLoanIds(loanIds: string[]): Promise<Payment[]>;
    abstract list(range?: {
        from?: string;
        to?: string;
    }): Promise<Payment[]>;
    abstract findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Payment | null>;
    abstract save(payment: Payment): Promise<void>;
    abstract changedSince(since: Date | null): Promise<Payment[]>;
}
