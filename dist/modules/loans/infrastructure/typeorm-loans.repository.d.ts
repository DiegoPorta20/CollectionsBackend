import { Repository } from 'typeorm';
import type { Loan, Payment } from '../domain/loan.js';
import { LoansRepository, PaymentsRepository, type LoanFilter } from '../domain/loans.repository.js';
import { LoanOrmEntity, PaymentOrmEntity } from './loan.orm-entity.js';
export declare class TypeOrmLoansRepository extends LoansRepository {
    private readonly repo;
    constructor(repo: Repository<LoanOrmEntity>);
    list(filter?: LoanFilter): Promise<Loan[]>;
    findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Loan | null>;
    save(loan: Loan): Promise<void>;
    changedSince(since: Date | null): Promise<Loan[]>;
}
export declare class TypeOrmPaymentsRepository extends PaymentsRepository {
    private readonly repo;
    constructor(repo: Repository<PaymentOrmEntity>);
    listByLoanIds(loanIds: string[]): Promise<Payment[]>;
    list(range?: {
        from?: string;
        to?: string;
    }): Promise<Payment[]>;
    findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Payment | null>;
    save(payment: Payment): Promise<void>;
    changedSince(since: Date | null): Promise<Payment[]>;
}
